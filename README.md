# HalfWay

Projeto unificado com **Frontend (React + TypeScript + Vite)**, **Backend (PHP + MySQL/phpMyAdmin)** mantido sem alterações e **Chatbot em Python (Flask + PyMySQL)** integrado ao mesmo banco `pi_vagas`.

## Estrutura

- `frontend/` — Interface React/Vite modelada ao backend PHP e integrada ao chatbot Python.
- `backend/` — Sistema PHP/MySQL original (`index.php`, `cadastro.php`, `vagas.php`, `empresas.php`, `logout.php`, `config/conexao.php`, `database/pi_vagas.sql`).
- `chatbot/` — Serviço de Assistente Virtual em Python (`app.py`, `engine.py`, `db.py`, `requirements.txt`, `test_chatbot.py`) conectado ao mesmo banco MySQL `pi_vagas`.

## Como executar localmente (XAMPP / WAMP / Laragon + phpMyAdmin)

### 1. Banco de dados no phpMyAdmin
1. Abra o **XAMPP / WAMP / Laragon** e inicie **Apache** e **MySQL**.
2. Acesse `http://localhost/phpmyadmin`.
3. Clique em **Importar**, selecione `backend/database/pi_vagas.sql` e clique em **Executar**.
   - Isso cria o banco `pi_vagas` e as tabelas `empresas`, `vagas` e `chat_historico`.
   - Conexão padrão (igual em `backend/config/conexao.php` e `chatbot/db.py`): `host=localhost`, `porta=3306`, `banco=pi_vagas`, `usuario=root`, `senha=""`.

### 2. Backend PHP
Escolha uma das opções:
- **Via XAMPP/Apache:** coloque o repositório em `htdocs/HalfWay`, copie `frontend/.env.example` para `frontend/.env` e defina:
  ```env
  VITE_BACKEND_URL=http://localhost/HalfWay/backend
  VITE_CHATBOT_URL=http://localhost:5000
  ```
- **Via PHP embutido (sem mover pastas):**
  ```bash
  php -S localhost:8000 -t backend
  ```

### 3. Chatbot em Python
Em um terminal:
```bash
cd chatbot
python -m venv .venv
# Windows: .venv\Scripts\activate
# Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
python app.py
```
*(Se seu MySQL usar porta, usuário ou senha diferentes do padrão, copie `chatbot/.env.example` para `chatbot/.env` e ajuste `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASS`.)*

### 4. Frontend (React + Vite)
Em outro terminal:
```bash
cd frontend
npm install
npm run dev
```
O Vite encaminha `/api/*` para o backend PHP e `/chatbot/*` para o chatbot Python preservando cookies de sessão.

## Funcionalidades do Chatbot Python
- **Tela de Login / Cadastro:** guia o cadastro de empresa passo a passo (`Razão Social`, `CNPJ`, `E-mail`, `Telefone`, `Senha`), preenche automaticamente o formulário React, grava em `empresas` com hash `bcrypt` compatível com o `password_verify()` do PHP e consulta vagas abertas.
- **Painel Autenticado:** permite listar/filtrar vagas (`Minhas vagas`, `Vagas remotas`, `Vagas abertas`), publicar uma nova vaga passo a passo (`Criar vaga`), encerrar/reabrir vagas (`Encerrar vaga #ID`, `Reabrir vaga #ID`) e exibir estatísticas reais (`Resumo`).
- **Histórico:** registra todas as interações na tabela `chat_historico` do banco `pi_vagas`.
