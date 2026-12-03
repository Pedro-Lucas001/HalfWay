export type ModeloTrabalho = 'Presencial' | 'Híbrido' | 'Remoto';
export type VagaStatus = 'Aberta' | 'Encerrada';

/**
 * Modelo espelhado da tabela `vagas` em `backend/database/pi_vagas.sql`
 * e dos formulários/tabelas de `backend/vagas.php`.
 */
export interface Vaga {
  id: number;
  titulo: string;
  modelo: ModeloTrabalho;
  salario: number | null;
  descricao: string;
  status: VagaStatus;
}

export interface VagaPayload {
  id?: number;
  titulo: string;
  modelo: ModeloTrabalho;
  salario: number | null;
  descricao: string;
  status: VagaStatus;
}

/**
 * Modelo espelhado da tabela `empresas` em `backend/database/pi_vagas.sql`
 * e dos formulários/tabelas de `backend/cadastro.php` e `backend/empresas.php`.
 */
export interface Empresa {
  id: number;
  razao_social: string;
  cnpj: string;
  email: string;
  telefone: string;
}

export interface CadastroEmpresaPayload {
  razao_social: string;
  cnpj: string;
  email: string;
  telefone: string;
  senha: string;
}

export interface SessionUser {
  id?: number;
  razao_social: string;
  email: string;
  cnpj?: string;
  telefone?: string;
}

export interface ChatbotContext {
  autenticado: boolean;
  empresa_email?: string;
  empresa_razao_social?: string;
}

/**
 * Contrato JSON do servidor Python (`chatbot/app.py` -> POST /chat).
 */
export interface ChatbotResponse {
  resposta: string;
  intencao?: string;
  etapa?: string | null;
  preencherFormulario?: CadastroEmpresaPayload | null;
  cadastroConcluido?: boolean;
  vagasAtualizadas?: boolean;
  sugestoes?: string[];
}

export interface ChatbotHealth {
  ok: boolean;
  service?: string;
  database?: {
    connected: boolean;
    host: string;
    port: number;
    name: string;
    error?: string;
  };
  error?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'usuario' | 'bot';
  text: string;
}
