import { useState } from 'react';
import { Menu, X, ChevronDown, LogOut } from 'lucide-react';
import { useApp } from '../store';
import { Logo } from './Logo';

type Page =
  | 'visualizar-vagas'
  | 'criar-vaga'
  | 'sua-empresa'
  | 'quem-somos'
  | 'configuracoes';

interface NavProps {
  page: Page;
  setPage: (p: Page) => void;
}

const subNavs: { id: Page; label: string }[] = [
  { id: 'visualizar-vagas', label: 'Visualizar Vagas' },
  { id: 'criar-vaga', label: 'Criar Nova Vaga' },
  { id: 'sua-empresa', label: 'Empresas' },
];

const topLinks: { id: Page; label: string }[] = [
  { id: 'visualizar-vagas', label: 'Lista de Vagas' },
  { id: 'quem-somos', label: 'Quem nós somos?' },
  { id: 'configuracoes', label: 'Configurações' },
];

export function Navbar({ page, setPage }: NavProps) {
  const { user, logout } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);

  const displayName = user?.razao_social || 'Empresa';
  const initials = displayName.slice(0, 2).toUpperCase();

  function navTo(p: Page) {
    setPage(p);
    setMobileOpen(false);
  }

  async function handleLogout() {
    setAvatarOpen(false);
    setMobileOpen(false);
    await logout();
  }

  return (
    <header className="sticky top-0 z-40 bg-ivory/95 backdrop-blur border-b border-taupe">
      {/* Tier 1 */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <Logo onClick={() => navTo('visualizar-vagas')} />

          {/* Center nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {topLinks.map((l) => (
              <button
                key={l.id}
                onClick={() => navTo(l.id)}
                className={`px-3 py-2 text-sm font-medium rounded-btn transition-colors ${page === l.id ? 'text-navy bg-hover' : 'text-tsecondary hover:text-navy hover:bg-hover/60'}`}
              >
                {l.label}
              </button>
            ))}
          </nav>

          {/* Right controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Avatar */}
            <div className="relative hidden sm:block">
              <button
                onClick={() => setAvatarOpen(!avatarOpen)}
                className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-btn hover:bg-hover transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-slate text-ivory flex items-center justify-center text-xs font-bold">
                  {initials}
                </div>
                <span className="text-xs font-medium text-navy max-w-[160px] truncate hidden md:block">
                  {displayName}
                </span>
                <ChevronDown size={14} className="text-tmuted" />
              </button>
              {avatarOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setAvatarOpen(false)} />
                  <div className="absolute right-0 mt-2 w-60 bg-ivory border border-taupe rounded-card shadow-soft py-2 z-20 anim-slide-up">
                    <div className="px-4 py-2 border-b border-taupe">
                      <p className="text-sm font-semibold text-navy truncate">{displayName}</p>
                      {user?.email && (
                        <p className="text-xs text-tmuted truncate">{user.email}</p>
                      )}
                    </div>
                    <button
                      onClick={() => {
                        navTo('sua-empresa');
                        setAvatarOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-tsecondary hover:bg-hover transition-colors"
                    >
                      Empresas
                    </button>
                    <button
                      onClick={() => {
                        navTo('configuracoes');
                        setAvatarOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-tsecondary hover:bg-hover transition-colors"
                    >
                      Configurações
                    </button>
                    <button
                      onClick={() => {
                        navTo('quem-somos');
                        setAvatarOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-tsecondary hover:bg-hover transition-colors"
                    >
                      Quem nós somos?
                    </button>
                    <button
                      onClick={() => void handleLogout()}
                      className="w-full text-left px-4 py-2 text-sm text-stred-text hover:bg-stred-bg/40 transition-colors flex items-center gap-2"
                    >
                      <LogOut size={14} /> Sair da conta
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 text-navy hover:bg-hover rounded-btn transition-colors"
              aria-label="Menu"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Tier 2 - contextual sub-nav */}
      <div className="border-t border-taupe/60 bg-sand/40 hidden md:block">
        <div className="max-w-7xl mx-auto px-6 flex items-center gap-1 h-12">
          {subNavs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => navTo(tab.id)}
              className={`flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-btn transition-all ${page === tab.id ? 'bg-navy text-ivory shadow-sm' : 'text-tsecondary hover:text-navy hover:bg-hover/60'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile bottom quick-bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-ivory border-t border-taupe shadow-soft">
        <div className="flex">
          {subNavs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => navTo(tab.id)}
              className={`flex-1 flex flex-col items-center gap-0.5 py-2 text-xs font-medium transition-colors ${page === tab.id ? 'text-navy' : 'text-tmuted'}`}
            >
              {tab.label.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-navy/30 backdrop-blur-sm anim-fade" onClick={() => setMobileOpen(false)} />
          <div className="absolute right-0 top-0 bottom-0 w-72 bg-ivory shadow-soft border-l border-taupe anim-slide-right overflow-y-auto pb-20">
            <div className="flex items-center justify-between px-5 py-4 border-b border-taupe">
              <Logo onClick={() => navTo('visualizar-vagas')} />
              <button onClick={() => setMobileOpen(false)} className="text-tmuted">
                <X size={20} />
              </button>
            </div>
            <div className="px-5 py-4 space-y-1">
              <p className="text-xs font-bold text-tmuted uppercase tracking-wide mb-2">Navegação</p>
              {topLinks.map((l) => (
                <button
                  key={l.id}
                  onClick={() => navTo(l.id)}
                  className={`block w-full text-left px-3 py-2 text-sm font-medium rounded-btn transition-colors ${page === l.id ? 'bg-hover text-navy' : 'text-tsecondary hover:bg-hover/60'}`}
                >
                  {l.label}
                </button>
              ))}
            </div>
            <div className="px-5 py-4 border-t border-taupe">
              <p className="text-xs font-bold text-tmuted uppercase tracking-wide mb-2">Conta</p>
              <p className="text-sm font-semibold text-navy">{displayName}</p>
              {user?.email && <p className="text-xs text-tmuted truncate">{user.email}</p>}
              <button
                onClick={() => void handleLogout()}
                className="mt-3 w-full text-left px-3 py-2 text-sm font-medium text-stred-text hover:bg-stred-bg/40 rounded-btn transition-colors flex items-center gap-2"
              >
                <LogOut size={14} /> Sair da conta
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export type { Page };
