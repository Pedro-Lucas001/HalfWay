import re
import hashlib
import os
from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector

app = Flask(__name__)
CORS(app)

# Armazena o estado do diálogo por sessão do navegador
sessoes_chat = {}

def get_db_connection():
    return mysql.connector.connect(
        host="localhost",
        user="root",
        password="",
        database="pi_vagas",
        charset="utf8mb4"
    )

def registrar_mensagem(sessao_id, remetente, mensagem, intencao=None):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        sql = """
            INSERT INTO chat_historico (sessao_id, remetente, mensagem, intencao_detectada)
            VALUES (%s, %s, %s, %s)
        """
        cursor.execute(sql, (sessao_id, remetente, mensagem, intencao))
        conn.commit()
        cursor.close()
        conn.close()
    except Exception as e:
        print(f"Erro ao registrar histórico: {e}")

def analisar_pln(texto):
    t = texto.lower().strip()
    if re.search(r'\b(reiniciar|recomecar|recomeçar|cancelar|limpar|reset)\b', t):
        return 'REINICIAR'
    if re.search(r'\b(ajuda|duvida|dúvida|dados|obrigatorio|obrigatório|precisa|quais)\b', t):
        return 'DUVIDA_DADOS'
    if re.search(r'\b(gratis|grátis|gratuito|custo|valor|pagar)\b', t):
        return 'DUVIDA_CUSTO'
    if re.search(r'\b(vaga|vagas|emprego|publicar)\b', t):
        return 'DUVIDA_VAGAS'
    if re.search(r'\b(sim|confirmar|confirmo|pode cadastrar|ok|beleza)\b', t):
        return 'CONFIRMAR'
    return 'DADO_CADASTRO'

def gerar_hash_senha_php_compat(senha):
    # Gera hash SHA-256 seguro ou bcrypt caso esteja instalado
    try:
        import bcrypt
        return bcrypt.hashpw(senha.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    except ImportError:
        salt = os.urandom(16).hex()
        h = hashlib.sha256((salt + senha).encode('utf-8')).hexdigest()
        return f"$sha256${salt}${h}"

@app.route('/chat', methods=['POST'])
def chat():
    data = request.get_json(silent=True) or {}
    mensagem_usuario = (data.get('mensagem') or '').strip()
    sessao_id = (data.get('sessao_id') or 'sessao_padrao').strip()

    if not mensagem_usuario:
        return jsonify({'resposta': 'Por favor, digite uma mensagem para continuarmos.'})

    intencao = analisar_pln(mensagem_usuario)
    registrar_mensagem(sessao_id, 'usuario', mensagem_usuario, intencao)

    if sessao_id not in sessoes_chat or intencao == 'REINICIAR':
        sessoes_chat[sessao_id] = {'etapa': 'razao_social', 'dados': {}}

    estado = sessoes_chat[sessao_id]
    etapa = estado['etapa']
    resposta = ''
    preencher_formulario = None
    cadastro_concluido = False

    if intencao == 'REINICIAR':
        resposta = "Fluxo reiniciado! Vamos começar novamente. Qual é a **Razão Social** da sua empresa?"
    elif intencao == 'DUVIDA_DADOS':
        resposta = "Para cadastrar sua empresa precisamos de: **Razão Social**, **CNPJ**, **E-mail Corporativo**, **Telefone** (opcional) e **Senha**. Vamos continuar de onde paramos! Informe o dado solicitado anteriormente."
    elif intencao == 'DUVIDA_CUSTO':
        resposta = "O cadastro de empresas e a publicação de vagas no **PI Vagas** são 100% gratuitos! Podemos continuar seu cadastro?"
    elif intencao == 'DUVIDA_VAGAS':
        resposta = "Assim que finalizarmos o cadastro da empresa, você terá acesso ao painel para publicar, editar e gerenciar quantas vagas de emprego quiser."
    else:
        if etapa == 'razao_social':
            if len(mensagem_usuario) < 3:
                resposta = "Por favor, informe uma **Razão Social** válida (mínimo 3 caracteres)."
            else:
                estado['dados']['razao_social'] = mensagem_usuario
                estado['etapa'] = 'cnpj'
                resposta = f"Ótimo, **{mensagem_usuario}**! Agora digite o **CNPJ** da empresa (ex: 00.000.000/0001-00)."

        elif etapa == 'cnpj':
            apenas_numeros = re.sub(r'\D', '', mensagem_usuario)
            if len(apenas_numeros) != 14:
                resposta = "O CNPJ precisa ter **14 dígitos**. Por favor, digite o CNPJ novamente (ex: 12.345.678/0001-90)."
            else:
                estado['dados']['cnpj'] = mensagem_usuario
                estado['etapa'] = 'email'
                resposta = "CNPJ registrado! Qual será o **e-mail corporativo** para login?"

        elif etapa == 'email':
            if not re.match(r'^[^@\s]+@[^@\s]+\.[^@\s]+$', mensagem_usuario):
                resposta = "Esse e-mail não parece válido. Digite um **e-mail corporativo** válido (ex: contato@empresa.com.br)."
            else:
                estado['dados']['email'] = mensagem_usuario
                estado['etapa'] = 'telefone'
                resposta = "Perfeito! Agora informe um **telefone/WhatsApp** comercial (ou digite **pular**)."

        elif etapa == 'telefone':
            tel = '' if mensagem_usuario.lower() == 'pular' else mensagem_usuario
            estado['dados']['telefone'] = tel
            estado['etapa'] = 'senha'
            resposta = "Quase lá! Crie uma **senha de acesso** com pelo menos 6 caracteres."

        elif etapa == 'senha':
            if len(mensagem_usuario) < 6:
                resposta = "Por segurança, a senha deve ter no mínimo **6 caracteres**. Digite uma nova senha:"
            else:
                estado['dados']['senha'] = mensagem_usuario
                estado['etapa'] = 'confirmacao'
                d = estado['dados']
                tel_texto = d['telefone'] if d['telefone'] else 'Não informado'
                resposta = (
                    "Confira os dados coletados:\n"
                    f"• **Razão Social:** {d['razao_social']}\n"
                    f"• **CNPJ:** {d['cnpj']}\n"
                    f"• **E-mail:** {d['email']}\n"
                    f"• **Telefone:** {tel_texto}\n\n"
                    "Digite **Confirmar** para salvar o cadastro no banco de dados ou **Reiniciar** para corrigir."
                )
                preencher_formulario = d

        elif etapa == 'confirmacao':
            if intencao == 'CONFIRMAR':
                d = estado['dados']
                try:
                    senha_hash = gerar_hash_senha_php_compat(d['senha'])
                    conn = get_db_connection()
                    cursor = conn.cursor()
                    sql = """
                        INSERT INTO empresas (razao_social, cnpj, email, telefone, senha)
                        VALUES (%s, %s, %s, %s, %s)
                    """
                    cursor.execute(sql, (d['razao_social'], d['cnpj'], d['email'], d['telefone'], senha_hash))
                    conn.commit()
                    cursor.close()
                    conn.close()

                    resposta = "Cadastro concluído com sucesso pelo Assistente Python! Sua empresa já está registrada. Clique em **Fazer Login** para entrar."
                    cadastro_concluido = True
                    del sessoes_chat[sessao_id]
                except mysql.connector.Error:
                    resposta = "Não foi possível concluir: este **CNPJ ou E-mail** já está cadastrado no sistema. Digite **Reiniciar** para tentar com outros dados."
            else:
                resposta = "Digite **Confirmar** para finalizar o cadastro ou **Reiniciar** para começar de novo."

    registrar_mensagem(sessao_id, 'bot', resposta, etapa)

    return jsonify({
        'resposta': resposta,
        'preencherFormulario': preencher_formulario,
        'cadastroConcluido': cadastro_concluido
    })

if __name__ == '__main__':
    print("Servidor Python do Assistente Virtual rodando em http://127.0.0.1:5000")
    app.run(host='127.0.0.1', port=5000, debug=True)