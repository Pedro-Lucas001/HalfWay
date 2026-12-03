import { useEffect, useState } from 'react';
import { useApp } from '../store';
import { verificarSaudeChatbot } from '../services/api';
import type { ChatbotHealth } from '../types';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { Building2, Server, RefreshCw, LogOut, CheckCircle2, AlertTriangle } from 'lucide-react';

type SettingsTab = 'sessao' | 'conexao';

export function Configuracoes() {
  const {
    user,
    vagas,
    vagasLoading,
    backendError,
    empresasAvailable,
    refreshVagas,
    refreshEmpresas,
    logout,
    pushToast,
  } = useApp();
  const [tab, setTab] = useState<SettingsTab>('sessao');
  const [chatbotHealth, setChatbotHealth] = useState<ChatbotHealth | null>(null);

  useEffect(() => {
    void verificarSaudeChatbot().then(setChatbotHealth);
  }, []);

  async function handleTestConnection() {
    const [, , health] = await Promise.all([
      refreshVagas(),
      refreshEmpresas(),
      verificarSaudeChatbot(),
    ]);
    setChatbotHealth(health);
    pushToast('Verificação de conexão concluída.');
  }

  const tabs: { id: SettingsTab; label: string; icon: React.ReactNode }[] = [
    { id: 'sessao', label: 'Dados da Sessão', icon: <Building2 size={16} /> },
    { id: 'conexao', label: 'Conexão Backend', icon: <Server size={16} /> },
  ];

  const endpoints = [
    { path: '/api/index.php', desc: 'Autenticação de empresa (POST email, senha)', ok: !backendError },
    { path: '/api/cadastro.php', desc: 'Cadastro de empresa (POST razao_social, cnpj, email, telefone, senha)', ok: !backendError },
    { path: '/api/vagas.php', desc: 'CRUD de vagas da empresa logada (GET / POST / ?excluir=ID)', ok: !backendError },
    { path: '/api/empresas.php', desc: 'CRUD de empresas cadastradas (GET / POST / ?excluir=ID)', ok: empresasAvailable },
    { path: '/api/logout.php', desc: 'Encerramento da sessão PHP', ok: !backendError },
    {
      path: '/chatbot/chat',
      desc: 'Assistente virtual em Python (Flask + MySQL pi_vagas)',
      ok: Boolean(chatbotHealth?.ok),
    },
    {
      path: '/chatbot/health (MySQL)',
      desc: chatbotHealth?.database
        ? `${chatbotHealth.database.host}:${chatbotHealth.database.port}/${chatbotHealth.database.name}`
        : 'Conexão MySQL / phpMyAdmin do chatbot Python',
      ok: Boolean(chatbotHealth?.database?.connected),
    },
  ];

  return (
    <div className="anim-view max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="font-heading text-2xl font-bold text-navy mb-1">Configurações</h1>
      <p className="text-sm text-tmuted mb-6">
        Informações da sessão autenticada e status da integração com o backend PHP e chatbot Python.
      </p>

      <div className="flex flex-col sm:flex-row gap-6">
        {/* Sidebar tabs */}
        <div className="sm:w-56 flex-shrink-0">
          <div className="flex sm:flex-col gap-1 overflow-x-auto sm:overflow-visible hide-scrollbar">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-btn transition-all whitespace-nowrap ${
                  tab === t.id ? 'bg-navy text-ivory shadow-sm' : 'text-tsecondary hover:bg-hover'
                }`}
              >
                {t.icon} {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="bg-ivory border border-taupe rounded-card p-6">
            {tab === 'sessao' && (
              <div className="space-y-5 anim-view">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <ReadOnlyField label="Razão Social" value={user?.razao_social || '—'} />
                  <ReadOnlyField label="E-mail Corporativo" value={user?.email || '—'} />
                  <ReadOnlyField label="CNPJ" value={user?.cnpj || 'Não carregado na sessão'} />
                  <ReadOnlyField label="Telefone" value={user?.telefone || 'Não informado'} />
                </div>

                <div className="p-4 rounded-btn bg-sand/50 border border-taupe/60 text-xs text-tsecondary leading-relaxed">
                  Sessão mantida via cookie <code>PHPSESSID</code> do backend PHP. Total de vagas
                  carregadas nesta conta: <strong className="text-navy">{vagas.length}</strong>.
                </div>

                <div className="flex items-center justify-between flex-wrap gap-3 pt-4 border-t border-taupe">
                  <Button
                    variant="outline"
                    disabled={vagasLoading}
                    onClick={() => void handleTestConnection()}
                  >
                    <RefreshCw size={15} className={vagasLoading ? 'animate-spin' : ''} />
                    Sincronizar Sessão
                  </Button>
                  <Button variant="danger" onClick={() => void logout()}>
                    <LogOut size={15} /> Sair da Conta
                  </Button>
                </div>
              </div>
            )}

            {tab === 'conexao' && (
              <div className="space-y-5 anim-view">
                <div className="flex items-center justify-between flex-wrap gap-3 pb-4 border-b border-taupe">
                  <div>
                    <h3 className="font-heading text-base font-bold text-navy">
                      Proxy Vite → Backend PHP &amp; Chatbot Python
                    </h3>
                    <p className="text-xs text-tmuted mt-0.5">
                      <code>/api/*</code> encaminha para <code>backend/</code> (PHP) e{' '}
                      <code>/chatbot/*</code> encaminha para <code>chatbot/</code> (Python).
                    </p>
                  </div>
                  <Badge variant={backendError ? 'red' : 'green'}>
                    {backendError ? (
                      <>
                        <AlertTriangle size={12} /> Erro de conexão
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={12} /> Conectado
                      </>
                    )}
                  </Badge>
                </div>

                <div className="divide-y divide-taupe/60">
                  {endpoints.map((ep) => (
                    <div key={ep.path} className="py-3 flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-mono font-semibold text-navy">{ep.path}</p>
                        <p className="text-xs text-tmuted mt-0.5">{ep.desc}</p>
                      </div>
                      <Badge variant={ep.ok ? 'green' : 'amber'}>
                        {ep.ok ? 'Ativo' : 'Indisponível'}
                      </Badge>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end pt-3 border-t border-taupe">
                  <Button
                    variant="primary"
                    disabled={vagasLoading}
                    onClick={() => void handleTestConnection()}
                  >
                    <RefreshCw size={15} className={vagasLoading ? 'animate-spin' : ''} />
                    Testar Conexão
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-semibold text-tmuted uppercase tracking-wide mb-1">{label}</p>
      <div className="px-3 py-2.5 text-sm text-navy bg-canvas rounded-btn border border-taupe">
        {value}
      </div>
    </div>
  );
}
