export type Modality = 'Remoto' | 'Híbrido' | 'Presencial';
export type Seniority = 'Estágio' | 'Júnior' | 'Pleno' | 'Sênior';
export type ContractType = 'CLT' | 'PJ' | 'Estágio' | 'Temporário';
export type Area = 'Tecnologia' | 'Design' | 'Administrativo' | 'Comercial' | 'Financeiro' | 'Operações';

export type JobStatus = 'Ativa' | 'Pausada' | 'Encerrada';
export type TicketStatus = 'Aberto' | 'Resolvido';
export type TicketCategory = 'Dúvida sobre Vaga' | 'Problema Técnico' | 'Cadastro/Perfil';
export type TicketPriority = 'Normal' | 'Alta';
export type EntityStatus = 'Ativo' | 'Pendente' | 'Suspenso';

export interface Job {
  id: string;
  title: string;
  company: string;
  companyArea: string;
  city: string;
  state: string;
  modality: Modality;
  seniority: Seniority;
  contractType: ContractType;
  area: Area;
  salaryMin: number;
  salaryMax: number;
  skills: string[];
  description: string;
  responsibilities: string[];
  requirements: string[];
  benefits: string[];
  postedDaysAgo: number;
  postedDate: string;
  status: JobStatus;
  applicantCount: number;
  employerId: string;
}

export interface SupportTicket {
  id: string;
  ticketCode: string;
  subject: string;
  category: TicketCategory;
  priority: TicketPriority;
  message: string;
  createdDate: string;
  lastUpdate: string;
  status: TicketStatus;
}

export interface Company {
  id: string;
  name: string;
  cnpj: string;
  sector: string;
  size: string;
  city: string;
  state: string;
  website: string;
  about: string;
  status: EntityStatus;
  jobCount: number;
}

export interface AuditEntry {
  id: string;
  type: 'vaga' | 'cadastro' | 'chamado';
  text: string;
  time: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  companyId: string;
}
