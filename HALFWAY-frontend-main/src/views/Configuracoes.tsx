import { useState } from 'react';
import { useApp } from '../store';
import { Button } from '../components/Button';
import { User, Bell, Lock, Check } from 'lucide-react';

type SettingsTab = 'conta' | 'notificacoes' | 'privacidade';

export function Configuracoes() {
  const { pushToast, user, companies } = useApp();
  const company = companies.find((c) => c.id === user?.companyId);
  const [tab, setTab] = useState<SettingsTab>('conta');
  const [alerts, setAlerts] = useState({ newJobs: true, appUpdates: true, weeklySummary: false });
  const [visibility, setVisibility] = useState(true);
  const [account, setAccount] = useState({
    name: user?.name ?? '', email: user?.email ?? '', phone: '', city: company?.city ?? '', state: company?.state ?? '',
  });

  function saveAccount() { pushToast('Dados da conta salvos com sucesso!'); }
  function savePrefs() { pushToast('Preferências salvas com sucesso!'); }

  const tabs: { id: SettingsTab; label: string; icon: React.ReactNode }[] = [
    { id: 'conta', label: 'Dados da Conta', icon: <User size={16} /> },
    { id: 'notificacoes', label: 'Notificações & Alertas', icon: <Bell size={16} /> },
    { id: 'privacidade', label: 'Privacidade', icon: <Lock size={16} /> },
  ];

  return (
    <div className="anim-view max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="font-heading text-2xl font-bold text-navy mb-1">Configurações</h1>
      <p className="text-sm text-tmuted mb-6">Gerencie sua conta, notificações e privacidade.</p>

      <div className="flex flex-col sm:flex-row gap-6">
        {/* Sidebar tabs */}
        <div className="sm:w-56 flex-shrink-0">
          <div className="flex sm:flex-col gap-1 overflow-x-auto sm:overflow-visible hide-scrollbar">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-btn transition-all whitespace-nowrap ${tab === t.id ? 'bg-navy text-ivory shadow-sm' : 'text-tsecondary hover:bg-hover'}`}
              >
                {t.icon} {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="bg-ivory border border-taupe rounded-card p-6">
            {tab === 'conta' && (
              <div className="space-y-4 anim-view">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Nome Completo"><input type="text" value={account.name} onChange={(e) => setAccount({ ...account, name: e.target.value })} className={inputCls} /></Field>
                  <Field label="E-mail"><input type="email" value={account.email} onChange={(e) => setAccount({ ...account, email: e.target.value })} className={inputCls} /></Field>
                  <Field label="Telefone"><input type="text" value={account.phone} onChange={(e) => setAccount({ ...account, phone: e.target.value })} className={inputCls} /></Field>
                  <div className="grid grid-cols-2 gap-4">
                    <Field label="Cidade"><input type="text" value={account.city} onChange={(e) => setAccount({ ...account, city: e.target.value })} className={inputCls} /></Field>
                    <Field label="Estado"><input type="text" value={account.state} onChange={(e) => setAccount({ ...account, state: e.target.value })} className={inputCls} /></Field>
                  </div>
                </div>
                <div className="pt-4 border-t border-taupe">
                  <h4 className="font-heading text-sm font-bold text-navy mb-3">Alterar Senha</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Nova Senha"><input type="password" placeholder="••••••••" className={inputCls} /></Field>
                    <Field label="Confirmar Senha"><input type="password" placeholder="••••••••" className={inputCls} /></Field>
                  </div>
                </div>
                <div className="flex justify-end pt-2"><Button variant="primary" onClick={saveAccount}><Check size={16} /> Salvar Alterações</Button></div>
              </div>
            )}

            {tab === 'notificacoes' && (
              <div className="space-y-1 anim-view">
                <ToggleRow
                  label="Alertas de novas vagas compatíveis"
                  desc="Receba notificações quando novas vagas compatíveis com seu perfil forem publicadas."
                  checked={alerts.newJobs}
                  onChange={(v) => setAlerts({ ...alerts, newJobs: v })}
                />
                <ToggleRow
                  label="Atualizações de status nas aplicações"
                  desc="Seja avisado quando suas candidaturas mudarem de status."
                  checked={alerts.appUpdates}
                  onChange={(v) => setAlerts({ ...alerts, appUpdates: v })}
                />
                <ToggleRow
                  label="Resumo semanal por e-mail"
                  desc="Receba um resumo semanal com vagas recomendadas e status das suas aplicações."
                  checked={alerts.weeklySummary}
                  onChange={(v) => setAlerts({ ...alerts, weeklySummary: v })}
                />
                <div className="flex justify-end pt-4 mt-2 border-t border-taupe"><Button variant="primary" onClick={savePrefs}><Check size={16} /> Salvar Preferências</Button></div>
              </div>
            )}

            {tab === 'privacidade' && (
              <div className="space-y-4 anim-view">
                <ToggleRow
                  label="Perfil visível para empresas"
                  desc="Quando ativo, empresas podem encontrar seu perfil e te convidar para vagas."
                  checked={visibility}
                  onChange={setVisibility}
                />
                <div className="p-4 rounded-btn bg-sand/50 border border-taupe/60">
                  <p className="text-sm text-tsecondary leading-relaxed">
                    Seu perfil contém apenas informações que você optou por compartilhar. A Halfway nunca vende dados pessoais para terceiros.
                  </p>
                </div>
                <div className="flex justify-end pt-2"><Button variant="primary" onClick={savePrefs}><Check size={16} /> Salvar Preferências</Button></div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const inputCls = "w-full px-3 py-2.5 text-sm text-navy bg-canvas rounded-btn border border-taupe focus:border-slate focus:ring-2 focus:ring-slate/20 transition-all";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-navy mb-1.5">{label}</label>
      {children}
    </div>
  );
}

function ToggleRow({ label, desc, checked, onChange }: { label: string; desc: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3.5 border-b border-taupe/60 last:border-0">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-navy">{label}</p>
        <p className="text-xs text-tmuted mt-0.5">{desc}</p>
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`relative inline-flex items-center h-6 w-11 rounded-full transition-colors flex-shrink-0 mt-0.5 ${checked ? 'bg-navy' : 'bg-taupe'}`}
      >
        <span className={`inline-block w-4 h-4 rounded-full bg-ivory shadow transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
      </button>
    </div>
  );
}
