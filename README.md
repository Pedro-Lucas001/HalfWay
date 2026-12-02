# HalfWay

Projeto unificado com o **Frontend (React + TypeScript + Vite)** modelado e conectado diretamente ao **Backend (PHP + MySQL)** sem alterar os arquivos do backend.

## Estrutura

- `frontend/` — Interface React/Vite adaptada ao schema e endpoints do backend PHP.
- `backend/` — Sistema PHP/MySQL (`index.php`, `cadastro.php`, `vagas.php`, `empresas.php`, `chatbot_api.php`, `logout.php`, `config/conexao.php`, `database/pi_vagas.sql`).

## Como executar localmente

### 1. Banco de dados (MySQL / MariaDB)
Importe o script SQL:
```bash
mysql -u root < backend/database/pi_vagas.sql
```
(A configuração de conexão em `backend/config/conexao.php` usa `host=localhost`, `db=pi_vagas`, `user=root`, `pass=""`.)

### 2. Servidor PHP (Backend)
Na raiz do repositório, inicie o servidor PHP embutido na porta `8000`:
```bash
php -S localhost:8000 -t backend
```
*(Se preferir usar XAMPP/WAMP/Apache em outro endereço, copie `frontend/.env.example` para `frontend/.env` e ajuste `VITE_BACKEND_URL`, por exemplo `VITE_BACKEND_URL=http://localhost/HalfWay/backend`.)*

### 3. Servidor Vite (Frontend)
Em outro terminal:
```bash
cd frontend
npm install
npm run dev
```
O Vite encaminha todas as requisições `/api/*` para o servidor PHP preservando o cookie de sessão `PHPSESSID` e os redirecionamentos.
