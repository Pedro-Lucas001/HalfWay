import contextlib
import json
import sys


def processar(payload):
    import app as chatbot

    modo = payload.get('modo', 'cadastro')
    mensagem = payload.get('mensagem', '')
    if not isinstance(mensagem, str):
        raise ValueError('A mensagem deve ser texto.')

    estado = payload.get('estado')
    if modo == 'cadastro':
        sessao_id = str(payload.get('sessao_id') or 'sessao_padrao').strip()
        if isinstance(estado, dict):
            chatbot.sessoes_cadastro[sessao_id] = estado
        else:
            chatbot.sessoes_cadastro.pop(sessao_id, None)

        with chatbot.app.test_request_context(
            '/chat',
            method='POST',
            json={'mensagem': mensagem, 'sessao_id': sessao_id}
        ):
            with contextlib.redirect_stdout(sys.stderr):
                resultado = chatbot.chat_cadastro().get_json()

        resultado['estado'] = chatbot.sessoes_cadastro.get(sessao_id)
        return resultado

    if modo == 'vagas':
        empresa_id = payload.get('empresa_id')
        if not empresa_id:
            return {'resposta': 'Sessão expirada. Faça login novamente.', 'estado': None}

        sessao_id = f"vagas_{empresa_id}"
        if isinstance(estado, dict):
            chatbot.sessoes_vagas[sessao_id] = estado
        else:
            chatbot.sessoes_vagas.pop(sessao_id, None)

        with chatbot.app.test_request_context(
            '/chat-vagas',
            method='POST',
            json={'mensagem': mensagem, 'empresa_id': empresa_id}
        ):
            with contextlib.redirect_stdout(sys.stderr):
                resultado = chatbot.chat_vagas().get_json()

        resultado['estado'] = chatbot.sessoes_vagas.get(sessao_id)
        return resultado

    raise ValueError('Modo de conversa inválido.')


def main():
    try:
        payload = json.loads(sys.stdin.buffer.read().decode('utf-8'))
        resultado = processar(payload)
        json.dump(resultado, sys.stdout, ensure_ascii=True)
        sys.stdout.write('\n')
    except Exception as erro:
        print(f'Falha ao executar o chatbot: {erro}', file=sys.stderr)
        json.dump({'erro': 'Falha interna no chatbot.'}, sys.stdout, ensure_ascii=True)
        sys.stdout.write('\n')
        return 1
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
