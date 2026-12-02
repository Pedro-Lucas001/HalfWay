import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type {
  CadastroEmpresaPayload,
  Empresa,
  SessionUser,
  Vaga,
  VagaPayload,
} from './types';
import {
  atualizarEmpresa,
  cadastrarEmpresa,
  excluirEmpresa,
  excluirVaga,
  fetchEmpresas,
  fetchSessionAndVagas,
  loginEmpresa,
  logoutEmpresa,
  salvarVaga,
} from './services/api';

const SESSION_META_KEY = 'halfway_session_meta';

interface SessionMeta {
  email?: string;
  cnpj?: string;
  telefone?: string;
}

function readSessionMeta(): SessionMeta {
  try {
    const raw = sessionStorage.getItem(SESSION_META_KEY);
    return raw ? (JSON.parse(raw) as SessionMeta) : {};
  } catch {
    return {};
  }
}

function saveSessionMeta(meta: SessionMeta) {
  try {
    sessionStorage.setItem(SESSION_META_KEY, JSON.stringify(meta));
  } catch {
    // ignore storage errors
  }
}

function clearSessionMeta() {
  try {
    sessionStorage.removeItem(SESSION_META_KEY);
  } catch {
    // ignore storage errors
  }
}

interface ToastMsg {
  id: number;
  text: string;
}

interface AppState {
  initializing: boolean;
  backendError: string | null;
  user: SessionUser | null;

  login: (email: string, senha: string) => Promise<{ ok: boolean; error?: string }>;
  register: (payload: CadastroEmpresaPayload) => Promise<{ ok: boolean; error?: string; message?: string }>;
  logout: () => Promise<void>;

  vagas: Vaga[];
  vagasLoading: boolean;
  refreshVagas: () => Promise<void>;
  saveVaga: (payload: VagaPayload) => Promise<{ ok: boolean; error?: string }>;
  deleteVaga: (id: number) => Promise<{ ok: boolean; error?: string }>;

  empresas: Empresa[];
  empresasLoading: boolean;
  empresasAvailable: boolean;
  empresasError: string | null;
  refreshEmpresas: () => Promise<void>;
  updateEmpresa: (empresa: Empresa) => Promise<{ ok: boolean; error?: string }>;
  deleteEmpresa: (id: number) => Promise<{ ok: boolean; error?: string }>;

  toasts: ToastMsg[];
  pushToast: (text: string) => void;
  dismissToast: (id: number) => void;
}

const Ctx = createContext<AppState | null>(null);
let toastId = 0;

function formatNetworkError(err: unknown): string {
  if (err instanceof Error && err.message) {
    if (/Failed to fetch|NetworkError|ECONNREFUSED|Load failed/i.test(err.message)) {
      return 'Não foi possível conectar ao servidor PHP do backend. Verifique se o PHP e o MySQL estão em execução.';
    }
    return err.message;
  }
  return 'Erro de comunicação com o servidor PHP.';
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [initializing, setInitializing] = useState(true);
  const [backendError, setBackendError] = useState<string | null>(null);
  const [user, setUser] = useState<SessionUser | null>(null);

  const [vagas, setVagas] = useState<Vaga[]>([]);
  const [vagasLoading, setVagasLoading] = useState(false);

  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [empresasLoading, setEmpresasLoading] = useState(false);
  const [empresasAvailable, setEmpresasAvailable] = useState(true);
  const [empresasError, setEmpresasError] = useState<string | null>(null);

  const [toasts, setToasts] = useState<ToastMsg[]>([]);

  const pushToast = useCallback((text: string) => {
    const id = ++toastId;
    setToasts((prev) => [...prev, { id, text }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const syncUserWithEmpresas = useCallback((razaoSocial: string, list: Empresa[], fallbackMeta?: SessionMeta) => {
    const meta = fallbackMeta ?? readSessionMeta();
    const matched =
      list.find((e) => meta.email && e.email.toLowerCase() === meta.email.toLowerCase()) ||
      list.find((e) => e.razao_social.toLowerCase() === razaoSocial.toLowerCase());

    setUser({
      id: matched?.id,
      razao_social: matched?.razao_social || razaoSocial,
      email: matched?.email || meta.email || '',
      cnpj: matched?.cnpj || meta.cnpj,
      telefone: matched?.telefone || meta.telefone,
    });
  }, []);

  const refreshEmpresas = useCallback(async () => {
    setEmpresasLoading(true);
    try {
      const res = await fetchEmpresas();
      setEmpresasAvailable(res.available);
      setEmpresasError(res.error ?? null);
      if (res.available && res.authenticated) {
        setEmpresas(res.empresas);
        setUser((prev) => {
          if (!prev) return prev;
          const matched =
            res.empresas.find((e) => prev.email && e.email.toLowerCase() === prev.email.toLowerCase()) ||
            res.empresas.find((e) => e.razao_social.toLowerCase() === prev.razao_social.toLowerCase());
          if (!matched) return prev;
          return {
            id: matched.id,
            razao_social: matched.razao_social,
            email: matched.email,
            cnpj: matched.cnpj,
            telefone: matched.telefone,
          };
        });
      }
    } catch (err) {
      setEmpresasAvailable(false);
      setEmpresasError(formatNetworkError(err));
    } finally {
      setEmpresasLoading(false);
    }
  }, []);

  const refreshVagas = useCallback(async () => {
    setVagasLoading(true);
    try {
      const res = await fetchSessionAndVagas();
      if (res.error) {
        setBackendError(res.error);
        return;
      }
      setBackendError(null);
      if (!res.authenticated) {
        setUser(null);
        setVagas([]);
        return;
      }
      setVagas(res.vagas);
      const razao = res.razaoSocial || 'Empresa';
      setUser((prev) => {
        const meta = readSessionMeta();
        return {
          id: prev?.id,
          razao_social: razao,
          email: prev?.email || meta.email || '',
          cnpj: prev?.cnpj || meta.cnpj,
          telefone: prev?.telefone || meta.telefone,
        };
      });
    } catch (err) {
      setBackendError(formatNetworkError(err));
    } finally {
      setVagasLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function bootstrap() {
      try {
        const res = await fetchSessionAndVagas();
        if (!active) return;
        if (res.error) {
          setBackendError(res.error);
        } else if (res.authenticated) {
          setBackendError(null);
          setVagas(res.vagas);
          const meta = readSessionMeta();
          const razao = res.razaoSocial || 'Empresa';
          setUser({
            razao_social: razao,
            email: meta.email || '',
            cnpj: meta.cnpj,
            telefone: meta.telefone,
          });
          // Tenta enriquecer dados da empresa via empresas.php sem travar o carregamento
          const empRes = await fetchEmpresas().catch(() => null);
          if (active && empRes) {
            setEmpresasAvailable(empRes.available);
            setEmpresasError(empRes.error ?? null);
            if (empRes.available && empRes.authenticated) {
              setEmpresas(empRes.empresas);
              syncUserWithEmpresas(razao, empRes.empresas, meta);
            }
          }
        }
      } catch (err) {
        if (active) setBackendError(formatNetworkError(err));
      } finally {
        if (active) setInitializing(false);
      }
    }
    void bootstrap();
    return () => {
      active = false;
    };
  }, [syncUserWithEmpresas]);

  const login = useCallback(
    async (email: string, senha: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await loginEmpresa(email, senha);
        if (!res.ok) {
          return { ok: false, error: res.error || 'E-mail ou senha inválidos.' };
        }
        setBackendError(null);
        const razao = res.razaoSocial || 'Empresa';
        const prevMeta = readSessionMeta();
        const nextMeta: SessionMeta = {
          email,
          cnpj: prevMeta.email === email ? prevMeta.cnpj : undefined,
          telefone: prevMeta.email === email ? prevMeta.telefone : undefined,
        };
        saveSessionMeta(nextMeta);
        setVagas(res.vagas ?? []);
        setUser({
          razao_social: razao,
          email,
          cnpj: nextMeta.cnpj,
          telefone: nextMeta.telefone,
        });
        pushToast(`Bem-vindo, ${razao}!`);
        void refreshEmpresas();
        return { ok: true };
      } catch (err) {
        const message = formatNetworkError(err);
        setBackendError(message);
        return { ok: false, error: message };
      }
    },
    [pushToast, refreshEmpresas],
  );

  const register = useCallback(
    async (
      payload: CadastroEmpresaPayload,
    ): Promise<{ ok: boolean; error?: string; message?: string }> => {
      try {
        const res = await cadastrarEmpresa(payload);
        if (!res.ok) {
          return { ok: false, error: res.message };
        }
        setBackendError(null);
        saveSessionMeta({
          email: payload.email,
          cnpj: payload.cnpj,
          telefone: payload.telefone,
        });
        pushToast(res.message);

        // Após cadastrar via cadastro.php, autentica automaticamente via index.php
        const autoLogin = await loginEmpresa(payload.email, payload.senha);
        if (autoLogin.ok) {
          const razao = autoLogin.razaoSocial || payload.razao_social;
          setVagas(autoLogin.vagas ?? []);
          setUser({
            razao_social: razao,
            email: payload.email,
            cnpj: payload.cnpj,
            telefone: payload.telefone,
          });
          void refreshEmpresas();
        }
        return { ok: true, message: res.message };
      } catch (err) {
        const message = formatNetworkError(err);
        setBackendError(message);
        return { ok: false, error: message };
      }
    },
    [pushToast, refreshEmpresas],
  );

  const logout = useCallback(async () => {
    try {
      await logoutEmpresa();
    } catch {
      // limpa sessão local mesmo se backend estiver fora
    }
    clearSessionMeta();
    setUser(null);
    setVagas([]);
    setEmpresas([]);
    pushToast('Você saiu da sua conta.');
  }, [pushToast]);

  const saveVaga = useCallback(
    async (payload: VagaPayload): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await salvarVaga(payload);
        if (!res.ok) {
          return { ok: false, error: res.error };
        }
        setVagas(res.vagas);
        if (res.razaoSocial) {
          setUser((prev) => (prev ? { ...prev, razao_social: res.razaoSocial! } : prev));
        }
        pushToast(payload.id ? 'Vaga atualizada com sucesso!' : 'Vaga publicada com sucesso!');
        return { ok: true };
      } catch (err) {
        const error = formatNetworkError(err);
        return { ok: false, error };
      }
    },
    [pushToast],
  );

  const deleteVaga = useCallback(
    async (id: number): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await excluirVaga(id);
        if (!res.ok) {
          return { ok: false, error: res.error };
        }
        setVagas(res.vagas);
        pushToast('Vaga excluída com sucesso.');
        return { ok: true };
      } catch (err) {
        const error = formatNetworkError(err);
        return { ok: false, error };
      }
    },
    [pushToast],
  );

  const updateEmpresa = useCallback(
    async (empresa: Empresa): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await atualizarEmpresa(empresa);
        if (!res.ok) {
          return { ok: false, error: res.error };
        }
        if (res.empresas) {
          setEmpresas(res.empresas);
          setUser((prev) => {
            if (!prev) return prev;
            if (prev.id === empresa.id || prev.email.toLowerCase() === empresa.email.toLowerCase()) {
              saveSessionMeta({
                email: empresa.email,
                cnpj: empresa.cnpj,
                telefone: empresa.telefone,
              });
              return {
                id: empresa.id,
                razao_social: empresa.razao_social,
                email: empresa.email,
                cnpj: empresa.cnpj,
                telefone: empresa.telefone,
              };
            }
            return prev;
          });
        }
        pushToast('Dados da empresa atualizados com sucesso!');
        return { ok: true };
      } catch (err) {
        return { ok: false, error: formatNetworkError(err) };
      }
    },
    [pushToast],
  );

  const deleteEmpresa = useCallback(
    async (id: number): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await excluirEmpresa(id);
        if (!res.ok) {
          return { ok: false, error: res.error };
        }
        if (res.loggedOut) {
          clearSessionMeta();
          setUser(null);
          setVagas([]);
          setEmpresas([]);
          pushToast('Sua empresa foi excluída e a sessão foi encerrada.');
          return { ok: true };
        }
        if (res.empresas) {
          setEmpresas(res.empresas);
        }
        pushToast('Empresa excluída com sucesso.');
        return { ok: true };
      } catch (err) {
        return { ok: false, error: formatNetworkError(err) };
      }
    },
    [pushToast],
  );

  return (
    <Ctx.Provider
      value={{
        initializing,
        backendError,
        user,
        login,
        register,
        logout,
        vagas,
        vagasLoading,
        refreshVagas,
        saveVaga,
        deleteVaga,
        empresas,
        empresasLoading,
        empresasAvailable,
        empresasError,
        refreshEmpresas,
        updateEmpresa,
        deleteEmpresa,
        toasts,
        pushToast,
        dismissToast,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useApp() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
