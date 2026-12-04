import re
import os
import hashlib
from decimal import Decimal
from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector

app = Flask(__name__)
CORS(app)

sessoes_cadastro = {}
sessoes_vagas = {}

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

# ==========================================================
# MÓDULO 1: ASSISTENTE DE CADASTRO DE EMPRESAS (/chat)
# ==========================================================
def analisar_pln_cadastro(texto):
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

def gerar_hash_senha(senha):
    try:
        import bcrypt
        return bcrypt.hashpw(senha.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    except ImportError:
        salt = os.urandom(16).hex()
        h = hashlib.sha256((salt + senha).encode('utf-8')).hexdigest()
        return f"$sha256${salt}${h}"

@app.route('/chat', methods=['POST'])
def chat_cadastro():
    data = request.get_json(silent=True) or {}
    mensagem_usuario = (data.get('mensagem') or '').strip()
    sessao_id = (data.get('sessao_id') or 'sessao_padrao').strip()

    if not mensagem_usuario:
        return jsonify({'resposta': 'Por favor, digite uma mensagem.'})

    intencao = analisar_pln_cadastro(mensagem_usuario)
    estado_atual = sessoes_cadastro.get(sessao_id)
    mensagem_historico = '[senha omitida]' if estado_atual and estado_atual.get('etapa') == 'senha' else mensagem_usuario
    registrar_mensagem(sessao_id, 'usuario', mensagem_historico, intencao)

    if sessao_id not in sessoes_cadastro or intencao == 'REINICIAR':
        sessoes_cadastro[sessao_id] = {'etapa': 'razao_social', 'dados': {}}

    estado = sessoes_cadastro[sessao_id]
    etapa = estado['etapa']
    resposta = ''
    preencher_formulario = None
    cadastro_concluido = False

    if intencao == 'REINICIAR':
        resposta = "Fluxo reiniciado! Qual é a **Razão Social** da sua empresa?"
    elif intencao == 'DUVIDA_DADOS':
        resposta = "Precisamos de: **Razão Social**, **CNPJ**, **E-mail Corporativo**, **Telefone** (opcional) e **Senha**. Informe o dado solicitado anteriormente."
    elif intencao == 'DUVIDA_CUSTO':
        resposta = "O cadastro de empresas e a publicação de vagas no **PI Vagas** são 100% gratuitos!"
    elif intencao == 'DUVIDA_VAGAS':
        resposta = "Após concluir o cadastro, você poderá publicar e gerenciar vagas manualmente ou pelo Assistente Virtual."
    else:
        if etapa == 'razao_social':
            if len(mensagem_usuario) < 3:
                resposta = "Informe uma **Razão Social** válida (mínimo 3 caracteres)."
            else:
                estado['dados']['razao_social'] = mensagem_usuario
                estado['etapa'] = 'cnpj'
                resposta = f"Ótimo, **{mensagem_usuario}**! Agora digite o **CNPJ** (ex: 00.000.000/0001-00)."
        elif etapa == 'cnpj':
            if len(re.sub(r'\D', '', mensagem_usuario)) != 14:
                resposta = "O CNPJ precisa ter **14 dígitos**. Digite novamente:"
            else:
                estado['dados']['cnpj'] = mensagem_usuario
                estado['etapa'] = 'email'
                resposta = "CNPJ registrado! Qual será o **e-mail corporativo**?"
        elif etapa == 'email':
            if not re.match(r'^[^@\s]+@[^@\s]+\.[^@\s]+$', mensagem_usuario):
                resposta = "Digite um **e-mail corporativo** válido (ex: contato@empresa.com.br)."
            else:
                estado['dados']['email'] = mensagem_usuario
                estado['etapa'] = 'telefone'
                resposta = "Informe o **telefone/WhatsApp** comercial (ou digite **pular**)."
        elif etapa == 'telefone':
            estado['dados']['telefone'] = '' if mensagem_usuario.lower() == 'pular' else mensagem_usuario
            estado['etapa'] = 'senha'
            resposta = "Crie uma **senha de acesso** (mínimo 6 caracteres)."
        elif etapa == 'senha':
            if len(mensagem_usuario) < 6:
                resposta = "A senha deve ter no mínimo **6 caracteres**. Digite outra:"
            else:
                estado['dados']['senha'] = mensagem_usuario
                estado['etapa'] = 'confirmacao'
                d = estado['dados']
                resposta = (
                    f"Confira os dados:\n• **Razão Social:** {d['razao_social']}\n"
                    f"• **CNPJ:** {d['cnpj']}\n• **E-mail:** {d['email']}\n"
                    "Digite **Confirmar** para salvar ou **Reiniciar** para corrigir."
                )
                preencher_formulario = d
        elif etapa == 'confirmacao':
            if intencao == 'CONFIRMAR':
                d = estado['dados']
                try:
                    conn = get_db_connection()
                    cursor = conn.cursor()
                    cursor.execute(
                        "INSERT INTO empresas (razao_social, cnpj, email, telefone, senha) VALUES (%s, %s, %s, %s, %s)",
                        (d['razao_social'], d['cnpj'], d['email'], d['telefone'], gerar_hash_senha(d['senha']))
                    )
                    conn.commit()
                    cursor.close()
                    conn.close()
                    resposta = "Cadastro concluído! Clique em **Fazer Login** para entrar."
                    cadastro_concluido = True
                    del sessoes_cadastro[sessao_id]
                except mysql.connector.Error:
                    resposta = "Este **CNPJ ou E-mail** já existe no sistema. Digite **Reiniciar**."
            else:
                resposta = "Digite **Confirmar** para finalizar ou **Reiniciar** para recomeçar."

    registrar_mensagem(sessao_id, 'bot', resposta, etapa)
    return jsonify({'resposta': resposta, 'preencherFormulario': preencher_formulario, 'cadastroConcluido': cadastro_concluido})


# ==========================================================
# MÓDULO 2: COPILOTO INTERATIVO DE VAGAS (/chat-vagas)
# ==========================================================
def gerar_descricao_ia(titulo, modelo):
    t_lower = titulo.lower()
    if any(k in t_lower for k in ['dev', 'desenvolvedor', 'programador', 'front', 'back', 'full']):
        requisitos = "Conhecimento em lógica de programação, versionamento Git, bancos de dados relacionais e boas práticas de desenvolvimento."
    elif any(k in t_lower for k in ['dados', 'analista', 'bi', 'sql']):
        requisitos = "Domínio de SQL, análise de indicadores, modelagem de dados e elaboração de relatórios gerenciais."
    elif any(k in t_lower for k in ['suporte', 'atendimento', 'helpdesk']):
        requisitos = "Boa comunicação, resolução de chamados técnicos, empatia e organização."
    else:
        requisitos = "Proatividade, trabalho em equipe, boa comunicação e vontade de crescer junto com a empresa."

    return (
        f"Estamos em busca de {titulo} para atuar em modelo {modelo}. "
        f"Principais requisitos: {requisitos} "
        f"Oferecemos ambiente colaborativo e oportunidade de desenvolvimento profissional."
    )

def extrair_entidades_vaga(texto):
    dados = {}
    t_lower = texto.lower()

    # Extrai modelo de trabalho
    if 'remoto' in t_lower or 'home office' in t_lower:
        dados['modelo'] = 'Remoto'
    elif 'hibrido' in t_lower or 'híbrido' in t_lower:
        dados['modelo'] = 'Híbrido'
    elif 'presencial' in t_lower:
        dados['modelo'] = 'Presencial'

    # Extrai salário (ex: "salário 4500", "R$ 3.200,50", "valor 2500")
    match_sal = re.search(r'(?:sal[aá]rio|r\$|valor)\s*[:=]?\s*([\d\.,]+)', t_lower)
    if match_sal:
        valor_limpo = match_sal.group(1).replace('.', '').replace(',', '.')
        try:
            dados['salario'] = float(valor_limpo)
        except ValueError:
            pass

    # Extrai título após palavras-chave ("vaga de ...", "cargo ...")
    match_titulo = re.search(r'(?:vaga\s+(?:de|para)|cargo\s+de|criar\s+vaga)\s+([a-zA-ZÀ-ÿ0-9\s\-/]+?)(?=\s+(?:remoto|h[ií]brido|presencial|sal[aá]rio|r\$|com|$))', texto, re.IGNORECASE)
    if match_titulo:
        dados['titulo'] = match_titulo.group(1).strip().title()

    return dados

@app.route('/chat-vagas', methods=['POST'])
def chat_vagas():
    data = request.get_json(silent=True) or {}
    mensagem = (data.get('mensagem') or '').strip()
    empresa_id = data.get('empresa_id')
    sessao_id = f"vagas_{empresa_id}"

    if not empresa_id:
        return jsonify({'resposta': 'Sessão expirada. Faça login novamente.'})

    t_lower = mensagem.lower()
    registrar_mensagem(sessao_id, 'usuario', mensagem, 'PLN_VAGAS')

    if sessao_id not in sessoes_vagas:
        sessoes_vagas[sessao_id] = {'etapa': 'livre', 'rascunho': {}}

    estado = sessoes_vagas[sessao_id]
    rascunho = estado['rascunho']
    resposta = ''
    opcoes = []
    recarregar_tabela = False
    preencher_vaga = None

    # 1. Cancelar / Reiniciar fluxo
    if re.search(r'\b(cancelar|reiniciar|limpar|menu)\b', t_lower):
        sessoes_vagas[sessao_id] = {'etapa': 'livre', 'rascunho': {}}
        resposta = "Tudo limpo! Como posso ajudar nas suas vagas agora?"
        opcoes = ["Publicar nova vaga", "Listar minhas vagas", "Criar vaga rápida"]

    # 2. Listar vagas da empresa
    elif re.search(r'\b(listar|minhas vagas|ver vagas|quais vagas|consultar)\b', t_lower) and estado['etapa'] == 'livre':
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT id, titulo, modelo, salario, status FROM vagas WHERE empresa_id = %s ORDER BY id DESC", (empresa_id,))
        vagas = cursor.fetchall()
        cursor.close()
        conn.close()

        if not vagas:
            resposta = "Você ainda não tem vagas cadastradas. Quer criar a primeira agora?"
            opcoes = ["Publicar nova vaga", "Criar vaga de Analista de Dados Remoto salário 4500"]
        else:
            linhas = ["Aqui estão suas vagas cadastradas:"]
            for v in vagas:
                sal = f"R$ {v['salario']:,.2f}".replace(',', 'X').replace('.', ',').replace('X', '.') if v['salario'] else "A combinar"
                linhas.append(f"• **#{v['id']} {v['titulo']}** ({v['modelo']}) — {sal} [{v['status']}]")
            resposta = "\n".join(linhas)
            primeira_aberta = next((v for v in vagas if v['status'] == 'Aberta'), None)
            opcoes = ["Publicar nova vaga"]
            if primeira_aberta:
                opcoes.append(f"Encerrar vaga #{primeira_aberta['id']}")

    # 3. Encerrar vaga pelo ID (ex: "Encerrar vaga #3")
    elif re.search(r'\b(encerrar|fechar|pausar)\b', t_lower):
        match_id = re.search(r'#?(\d+)', t_lower)
        if not match_id:
            resposta = "Informe o número (ID) da vaga que deseja encerrar. Exemplo: **Encerrar vaga #1**."
            opcoes = ["Listar minhas vagas"]
        else:
            vaga_id = int(match_id.group(1))
            conn = get_db_connection()
            cursor = conn.cursor()
            cursor.execute("UPDATE vagas SET status = 'Encerrada' WHERE id = %s AND empresa_id = %s", (vaga_id, empresa_id))
            afetadas = cursor.rowcount
            conn.commit()
            cursor.close()
            conn.close()

            if afetadas > 0:
                resposta = f"Vaga **#{vaga_id}** marcada como **Encerrada** com sucesso!"
                recarregar_tabela = True
                opcoes = ["Listar minhas vagas", "Publicar nova vaga"]
            else:
                resposta = f"Não encontrei nenhuma vaga ativa com ID **#{vaga_id}** na sua empresa."
                opcoes = ["Listar minhas vagas"]

    # 4. Fluxo interativo de criação de vaga (Comando único OU passo a passo)
    else:
        entidades = extrair_entidades_vaga(mensagem)
        rascunho.update(entidades)

        # Se o usuário estava respondendo a uma etapa específica
        if estado['etapa'] == 'aguardando_titulo' and 'titulo' not in entidades:
            rascunho['titulo'] = mensagem.strip().title()
        elif estado['etapa'] == 'aguardando_modelo' and 'modelo' not in entidades:
            if '1' in t_lower or 'presencial' in t_lower:
                rascunho['modelo'] = 'Presencial'
            elif '2' in t_lower or 'hibrido' in t_lower or 'híbrido' in t_lower:
                rascunho['modelo'] = 'Híbrido'
            elif '3' in t_lower or 'remoto' in t_lower:
                rascunho['modelo'] = 'Remoto'
        elif estado['etapa'] == 'aguardando_salario' and 'salario' not in entidades:
            if 'pular' in t_lower or 'combinar' in t_lower:
                rascunho['salario'] = None
                rascunho['salario_definido'] = True
            else:
                num = re.sub(r'[^\d,\.]', '', mensagem).replace('.', '').replace(',', '.')
                if num:
                    rascunho['salario'] = float(num)
                    rascunho['salario_definido'] = True

        # Verifica confirmação final
        if estado['etapa'] == 'confirmar_vaga' and re.search(r'\b(sim|publicar|confirmar|salvar|ok)\b', t_lower):
            conn = get_db_connection()
            cursor = conn.cursor()
            cursor.execute(
                "INSERT INTO vagas (empresa_id, titulo, modelo, salario, descricao, status) VALUES (%s, %s, %s, %s, %s, 'Aberta')",
                (empresa_id, rascunho['titulo'], rascunho['modelo'], rascunho.get('salario'), rascunho['descricao'])
            )
            conn.commit()
            cursor.close()
            conn.close()

            resposta = f"Vaga **{rascunho['titulo']}** publicada com sucesso no portal!"
            sessoes_vagas[sessao_id] = {'etapa': 'livre', 'rascunho': {}}
            recarregar_tabela = True
            opcoes = ["Listar minhas vagas", "Publicar nova vaga"]

        # Pergunta o que ainda falta no rascunho
        elif not rascunho.get('titulo'):
            estado['etapa'] = 'aguardando_titulo'
            resposta = "Vamos lá! Qual é o **título do cargo** da vaga? (Ex: Desenvolvedor Back-End, Analista de Suporte)"
            opcoes = ["Desenvolvedor Front-End", "Analista de Dados", "Suporte Técnico"]

        elif not rascunho.get('modelo'):
            estado['etapa'] = 'aguardando_modelo'
            resposta = f"Qual será o **modelo de trabalho** para **{rascunho['titulo']}**?"
            opcoes = ["Presencial", "Híbrido", "Remoto"]

        elif 'salario' not in rascunho and not rascunho.get('salario_definido'):
            estado['etapa'] = 'aguardando_salario'
            resposta = "Qual é o **salário** oferecido (ex: 3500)? Se preferir não divulgar, clique em **A combinar**."
            opcoes = ["2500", "4500", "A combinar"]

        else:
            # Gera descrição inteligente automática e pede confirmação
            if 'descricao' not in rascunho:
                rascunho['descricao'] = gerar_descricao_ia(rascunho['titulo'], rascunho['modelo'])

            estado['etapa'] = 'confirmar_vaga'
            sal_txt = f"R$ {rascunho['salario']:,.2f}".replace(',', 'X').replace('.', ',').replace('X', '.') if rascunho.get('salario') else "A combinar"
            resposta = (
                "Montei o rascunho da sua vaga com descrição sugerida:\n\n"
                f"• **Cargo:** {rascunho['titulo']}\n"
                f"• **Modelo:** {rascunho['modelo']}\n"
                f"• **Salário:** {sal_txt}\n"
                f"• **Descrição:** _{rascunho['descricao']}_\n\n"
                "Deseja **publicar** agora ou preencher o formulário?"
            )
            preencher_vaga = rascunho
            opcoes = ["Confirmar e Publicar", "Cancelar"]

    registrar_mensagem(sessao_id, 'bot', resposta, estado['etapa'])
    return jsonify({
        'resposta': resposta,
        'opcoes': opcoes,
        'recarregarTabela': recarregar_tabela,
        'preencherVaga': preencher_vaga
    })
