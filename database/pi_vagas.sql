CREATE DATABASE IF NOT EXISTS pi_vagas CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE pi_vagas;

CREATE TABLE IF NOT EXISTS empresas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    razao_social VARCHAR(150) NOT NULL,
    cnpj VARCHAR(18) NOT NULL UNIQUE,
    email VARCHAR(120) NOT NULL UNIQUE,
    telefone VARCHAR(20),
    senha VARCHAR(255) NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS vagas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    empresa_id INT NOT NULL,
    titulo VARCHAR(120) NOT NULL,
    modelo ENUM("Presencial", "Híbrido", "Remoto") NOT NULL,
    salario DECIMAL(10, 2) NULL,
    descricao TEXT,
    status ENUM("Aberta", "Encerrada") DEFAULT "Aberta",
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (empresa_id) REFERENCES empresas(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS chat_historico (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sessao_id VARCHAR(100) NOT NULL,
    remetente ENUM("usuario", "bot") NOT NULL,
    mensagem TEXT NOT NULL,
    intencao_detectada VARCHAR(60) NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
