from __future__ import annotations

import os
import secrets
from pathlib import Path
from typing import Any

from dotenv import load_dotenv
from flask import Flask, jsonify, make_response, request

from db import DatabaseError, DbConfig, MySQLRepository
from engine import ChatbotEngine

load_dotenv(Path(__file__).resolve().parent / ".env")

SESSION_COOKIE = "halfway_chat_session"


def create_app(repo: MySQLRepository | None = None) -> Flask:
    app = Flask(__name__)
    app.secret_key = os.getenv("FLASK_SECRET_KEY", "halfway-chatbot-dev-secret")

    repository = repo or MySQLRepository(DbConfig.from_env())
    engine = ChatbotEngine(repository)
    # Estado conversacional em memória indexado por sessao_id (cookie)
    session_states: dict[str, dict[str, Any]] = {}

    def get_session_id() -> tuple[str, bool]:
        sid = request.cookies.get(SESSION_COOKIE)
        if sid:
            return sid, False
        return secrets.token_hex(16), True

    @app.after_request
    def add_cors_headers(response):
        origin = request.headers.get("Origin")
        if origin:
            response.headers["Access-Control-Allow-Origin"] = origin
            response.headers["Access-Control-Allow-Credentials"] = "true"
            response.headers["Access-Control-Allow-Headers"] = "Content-Type"
            response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
        return response

    @app.route("/health", methods=["GET"])
    def health():
        db_status = repository.check_health()
        return jsonify(
            {
                "ok": True,
                "service": "halfway-chatbot-python",
                "database": db_status,
            }
        )

    @app.route("/chat", methods=["POST", "OPTIONS"])
    def chat():
        if request.method == "OPTIONS":
            return ("", 204)

        payload = request.get_json(silent=True) or {}
        mensagem = str(payload.get("mensagem") or "")
        contexto = payload.get("contexto") if isinstance(payload.get("contexto"), dict) else {}

        sid, is_new = get_session_id()
        estado = session_states.setdefault(sid, {})
        result = engine.processar(sid, mensagem, estado, contexto)

        resp = make_response(jsonify(result))
        if is_new:
            resp.set_cookie(SESSION_COOKIE, sid, httponly=True, samesite="Lax", path="/")
        return resp

    @app.route("/history", methods=["GET"])
    def history():
        sid, _ = get_session_id()
        try:
            items = repository.listar_historico(sid)
            return jsonify({"ok": True, "sessao_id": sid, "mensagens": items})
        except DatabaseError as exc:
            return jsonify({"ok": False, "mensagens": [], "error": str(exc)}), 503

    @app.route("/reset", methods=["POST"])
    def reset():
        sid, _ = get_session_id()
        session_states.pop(sid, None)
        return jsonify({"ok": True})

    return app


app = create_app()

if __name__ == "__main__":
    host = os.getenv("CHATBOT_HOST", "127.0.0.1")
    port = int(os.getenv("CHATBOT_PORT", "5000"))
    app.run(host=host, port=port, debug=False)
