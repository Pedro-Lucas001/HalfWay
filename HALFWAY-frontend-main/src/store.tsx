import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import type { Job, SupportTicket, Company, AuditEntry, User } from './types';
import { seedJobs, seedCompanies, seedTickets } from './seedData';

interface ToastMsg {
  id: number;
  text: string;
}

interface AppState {
  user: User | null;
  login: (email: string, password: string) => { ok: boolean; error?: string };
  register: (data: RegisterData) => { ok: boolean; error?: string };
  logout: () => void;

  jobs: Job[];
  addJob: (j: Omit<Job, 'id' | 'postedDaysAgo' | 'postedDate' | 'applicantCount' | 'status'>) => void;
  updateJob: (id: string, patch: Partial<Job>) => void;

  tickets: SupportTicket[];
  addTicket: (t: Omit<SupportTicket, 'id' | 'ticketCode' | 'createdDate' | 'lastUpdate' | 'status'>) => void;

  companies: Company[];
  updateCompany: (id: string, patch: Partial<Company>) => void;

  audit: AuditEntry[];
  addAudit: (type: AuditEntry['type'], text: string) => void;

  toasts: ToastMsg[];
  pushToast: (text: string) => void;
  dismissToast: (id: number) => void;
}

interface RegisterData {
  name: string;
  email: string;
  password: string;
  companyName: string;
  cnpj: string;
  sector: string;
  city: string;
  state: string;
}

interface StoredAccount {
  id: string;
  name: string;
  email: string;
  password: string;
  companyId: string;
}

const Ctx = createContext<AppState | null>(null);

let toastId = 0;
let ticketId = 100;
let jobIdCounter = 100;
let userIdCounter = 10;
let companyIdCounter = 100;

// Seed a demo account so login works out of the box
const seedAccounts: StoredAccount[] = [
  { id: 'u-seed', name: 'TechBrasil Admin', email: 'demo@techbrasil.com', password: 'demo1234', companyId: 'comp-6' },
];

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accounts, setAccounts] = useState<StoredAccount[]>(seedAccounts);
  const [jobs, setJobs] = useState<Job[]>(seedJobs);
  const [tickets, setTickets] = useState<SupportTicket[]>(seedTickets);
  const [companies, setCompanies] = useState<Company[]>(seedCompanies);
  const [audit, setAudit] = useState<AuditEntry[]>([
    { id: 'a1', type: 'vaga', text: 'Norte Digital publicou "Desenvolvedor(a) Frontend React & TypeScript"', time: 'há 2 dias' },
    { id: 'a3', type: 'cadastro', text: 'Estúdio Maré solicitou aprovação de cadastro', time: 'há 4 dias' },
  ]);
  const [toasts, setToasts] = useState<ToastMsg[]>([]);

  const pushToast = useCallback((text: string) => {
    const id = ++toastId;
    setToasts((prev) => [...prev, { id, text }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addAudit = useCallback((type: AuditEntry['type'], text: string) => {
    setAudit((prev) => [{ id: `a${Date.now()}`, type, text, time: 'agora mesmo' }, ...prev].slice(0, 12));
  }, []);

  const login = useCallback((email: string, password: string): { ok: boolean; error?: string } => {
    const found = accounts.find((a) => a.email.toLowerCase() === email.toLowerCase() && a.password === password);
    if (!found) return { ok: false, error: 'E-mail ou senha incorretos.' };
    setUser({ id: found.id, name: found.name, email: found.email, companyId: found.companyId });
    pushToast(`Bem-vindo de volta, ${found.name}!`);
    return { ok: true };
  }, [accounts, pushToast]);

  const register = useCallback((data: RegisterData): { ok: boolean; error?: string } => {
    if (accounts.some((a) => a.email.toLowerCase() === data.email.toLowerCase())) {
      return { ok: false, error: 'Já existe uma conta com este e-mail.' };
    }
    const newCompanyId = `comp-${++companyIdCounter}`;
    const newUserId = `u-${++userIdCounter}`;
    const newCompany: Company = {
      id: newCompanyId,
      name: data.companyName,
      cnpj: data.cnpj,
      sector: data.sector,
      size: '1-10',
      city: data.city,
      state: data.state,
      website: '',
      about: '',
      status: 'Pendente',
      jobCount: 0,
    };
    setCompanies((prev) => [...prev, newCompany]);
    setAccounts((prev) => [...prev, {
      id: newUserId,
      name: data.name,
      email: data.email,
      password: data.password,
      companyId: newCompanyId,
    }]);
    setUser({ id: newUserId, name: data.name, email: data.email, companyId: newCompanyId });
    addAudit('cadastro', `${data.companyName} solicitou aprovação de cadastro`);
    pushToast(`Conta criada! Bem-vindo, ${data.name}.`);
    return { ok: true };
  }, [accounts, addAudit, pushToast]);

  const logout = useCallback(() => {
    setUser(null);
    pushToast('Você saiu da sua conta.');
  }, [pushToast]);

  const addJob = useCallback((j: Omit<Job, 'id' | 'postedDaysAgo' | 'postedDate' | 'status' | 'applicantCount'>) => {
    const id = `job-${++jobIdCounter}`;
    const today = new Date().toISOString().slice(0, 10);
    const newJob: Job = { ...j, id, postedDaysAgo: 0, postedDate: today, status: 'Ativa', applicantCount: 0 };
    setJobs((prev) => [newJob, ...prev]);
    addAudit('vaga', `${j.company} publicou "${j.title}"`);
    pushToast('Vaga publicada com sucesso! Já visível na busca.');
  }, [addAudit, pushToast]);

  const updateJob = useCallback((id: string, patch: Partial<Job>) => {
    setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, ...patch } : j)));
  }, []);

  const addTicket = useCallback((t: Omit<SupportTicket, 'id' | 'ticketCode' | 'createdDate' | 'lastUpdate' | 'status'>) => {
    const id = `tk-${Date.now()}`;
    const code = `HW-${++ticketId}`;
    const today = new Date().toISOString().slice(0, 10);
    const newTicket: SupportTicket = { ...t, id, ticketCode: code, createdDate: today, lastUpdate: today, status: 'Aberto' };
    setTickets((prev) => [newTicket, ...prev]);
    addAudit('chamado', `Chamado #${code} aberto — "${t.subject}"`);
    pushToast(`Chamado #${code} criado com sucesso!`);
  }, [addAudit, pushToast]);

  const updateCompany = useCallback((id: string, patch: Partial<Company>) => {
    setCompanies((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }, []);

  return (
    <Ctx.Provider value={{
      user, login, register, logout,
      jobs, addJob, updateJob,
      tickets, addTicket,
      companies, updateCompany,
      audit, addAudit,
      toasts, pushToast, dismissToast,
    }}>
      {children}
    </Ctx.Provider>
  );
}

export function useApp() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
