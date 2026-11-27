import { useState } from 'react';
import { useApp } from '../store';
import { Button } from '../components/Button';
import { Logo } from '../components/Logo';
import { Mail, Lock, User, Building2, MapPin, FileText, ArrowRight, Eye, EyeOff, Check } from 'lucide-react';

type Mode = 'login' | 'register';

export function Login() {
  const { login, register, pushToast } = useApp();
  const [mode, setMode] = useState<Mode>('login');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPwd, setLoginPwd] = useState('');

  // register fields
  const [reg, setReg] = useState({
    name: '', email: '', password: '', companyName: '', cnpj: '', sector: '', city: '', state: 'SP',
  });

  const states = ['SP', 'RJ', 'MG', 'PR', 'RS', 'PE', 'BA', 'CE', 'DF', 'SC'];

  function switchMode(m: Mode) {
    setMode(m);
    setError(null);
  }

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!loginEmail.trim() || !loginPwd.trim()) {
      setError('Preencha e-mail e senha.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      const res = login(loginEmail.trim(), loginPwd);
      setLoading(false);
      if (!res.ok) setError(res.error ?? 'Não foi possível entrar.');
    }, 350);
  }

  function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!reg.name.trim() || !reg.email.trim() || !reg.password.trim()) {
      setError('Preencha nome, e-mail e senha.');
      return;
    }
    if (reg.password.length < 6) {
      setError('A senha deve ter ao menos 6 caracteres.');
      return;
    }
    if (!reg.companyName.trim() || !reg.cnpj.trim()) {
      setError('Informe os dados da empresa (razão social e CNPJ).');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      const res = register({
        name: reg.name.trim(),
        email: reg.email.trim(),
        password: reg.password,
        companyName: reg.companyName.trim(),
        cnpj: reg.cnpj.trim(),
        sector: reg.sector.trim() || 'Geral',
        city: reg.city.trim() || 'São Paulo',
        state: reg.state,
      });
      setLoading(false);
      if (!res.ok) setError(res.error ?? 'Não foi possível criar a conta.');
    }, 450);
  }

  function fillDemo() {
    setLoginEmail('demo@techbrasil.com');
    setLoginPwd('demo1234');
    setError(null);
    pushToast('Credenciais de demonstração preenchidas.');
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-canvas">
      {/* Left brand panel */}
      <div className="relative lg:w-5/12 bg-navy text-ivory overflow-hidden flex flex-col">
        <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'radial-gradient(circle at 20% 20%, #fff 0, transparent 40%), radial-gradient(circle at 80% 70%, #fff 0, transparent 35%)' }} />
        <div className="relative flex flex-col justify-between p-8 sm:p-12 lg:p-14 flex-1">
          <div className="[&_button]:pointer-events-none">
            <Logo size={40} />
          </div>

          <div className="my-12 lg:my-0">
            <h1 className="font-heading text-3xl sm:text-4xl lg:text-[2.75rem] font-bold leading-[1.1] max-w-md" style={{ letterSpacing: '-0.03em' }}>
              O ponto exato entre talento e oportunidade.
            </h1>
            <p className="text-ivory/70 text-base mt-5 max-w-sm leading-relaxed">
              Publique vagas, acompanhe candidatos e encontre o profissional certo — com transparência salarial e sem atrito.
            </p>

            <div className="mt-8 space-y-3 max-w-sm">
              {[
                'Publique vagas com faixa salarial transparente',
                'Acompanhe candidatos em tempo real',
                'Gerencie o perfil da sua empresa em um só lugar',
              ].map((t) => (
                <div key={t} className="flex items-center gap-3 text-sm text-ivory/85">
                  <span className="w-5 h-5 rounded-full bg-stgreen-bg/15 border border-stgreen-border/40 flex items-center justify-center flex-shrink-0">
                    <Check size={12} className="text-stgreen-border" />
                  </span>
                  {t}
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs text-ivory/40 relative">© 2026 Halfway. O recrutamento sem buraco negro.</p>
        </div>
      </div>

      {/* Right form panel */}
      <div className="lg:w-7/12 flex items-center justify-center p-6 sm:p-10 lg:p-14">
        <div className="w-full max-w-md">
          {/* Mode tabs */}
          <div className="flex items-center bg-sand rounded-btn p-1 border border-taupe mb-8">
            <button
              onClick={() => switchMode('login')}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-btn transition-all ${mode === 'login' ? 'bg-navy text-ivory shadow-sm' : 'text-tsecondary hover:text-navy'}`}
            >
              Entrar
            </button>
            <button
              onClick={() => switchMode('register')}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-btn transition-all ${mode === 'register' ? 'bg-navy text-ivory shadow-sm' : 'text-tsecondary hover:text-navy'}`}
            >
              Criar Conta
            </button>
          </div>

          <div className="mb-6">
            <h2 className="font-heading text-2xl font-bold text-navy">
              {mode === 'login' ? 'Bem-vindo de volta' : 'Cadastre sua empresa'}
            </h2>
            <p className="text-sm text-tmuted mt-1">
              {mode === 'login'
                ? 'Acesse o painel da sua empresa para gerenciar vagas.'
                : 'Crie uma conta de contratante e publique sua primeira vaga.'}
            </p>
          </div>

          {error && (
            <div className="mb-5 px-4 py-3 rounded-btn bg-stred-bg text-stred-text border border-stred-border text-sm font-medium anim-slide-up">
              {error}
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-5">
              <Field label="E-mail" icon={<Mail size={16} />}>
                <input type="email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} placeholder="voce@empresa.com" className={inputCls} autoComplete="email" />
              </Field>
              <Field label="Senha" icon={<Lock size={16} />}>
                <input type={showPwd ? 'text' : 'password'} value={loginPwd} onChange={(e) => setLoginPwd(e.target.value)} placeholder="••••••••" className={`${inputCls} pr-10`} autoComplete="current-password" />
                <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-tmuted hover:text-navy transition-colors">
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </Field>

              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 cursor-pointer text-tsecondary">
                  <input type="checkbox" className="w-4 h-4 rounded border-strongborder text-navy focus:ring-slate" />
                  Lembrar de mim
                </label>
                <button type="button" onClick={() => pushToast('Recuperação de senha indisponível nesta demo.')} className="text-slate font-medium hover:text-navy transition-colors">
                  Esqueci a senha
                </button>
              </div>

              <Button type="submit" variant="primary" size="lg" className="w-full" disabled={loading}>
                {loading ? 'Entrando...' : <>Entrar <ArrowRight size={18} /></>}
              </Button>

              <button type="button" onClick={fillDemo} className="w-full text-center text-xs text-tmuted hover:text-navy transition-colors pt-1">
                Usar conta de demonstração (demo@techbrasil.com / demo1234)
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-5">
              <div className="p-4 rounded-card bg-sand/50 border border-taupe/60">
                <p className="text-xs font-bold text-tmuted uppercase tracking-wide mb-3 flex items-center gap-1.5">
                  <User size={12} /> Dados do Responsável
                </p>
                <div className="space-y-4">
                  <Field label="Nome Completo" icon={<User size={16} />}>
                    <input type="text" value={reg.name} onChange={(e) => setReg({ ...reg, name: e.target.value })} placeholder="Seu nome" className={inputCls} />
                  </Field>
                  <Field label="E-mail" icon={<Mail size={16} />}>
                    <input type="email" value={reg.email} onChange={(e) => setReg({ ...reg, email: e.target.value })} placeholder="voce@empresa.com" className={inputCls} />
                  </Field>
                  <Field label="Senha" icon={<Lock size={16} />}>
                    <input type={showPwd ? 'text' : 'password'} value={reg.password} onChange={(e) => setReg({ ...reg, password: e.target.value })} placeholder="Mínimo 6 caracteres" className={`${inputCls} pr-10`} />
                    <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-tmuted hover:text-navy transition-colors">
                      {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </Field>
                </div>
              </div>

              <div className="p-4 rounded-card bg-sand/50 border border-taupe/60">
                <p className="text-xs font-bold text-tmuted uppercase tracking-wide mb-3 flex items-center gap-1.5">
                  <Building2 size={12} /> Dados da Empresa
                </p>
                <div className="space-y-4">
                  <Field label="Razão Social" icon={<Building2 size={16} />}>
                    <input type="text" value={reg.companyName} onChange={(e) => setReg({ ...reg, companyName: e.target.value })} placeholder="Sua Empresa Ltda" className={inputCls} />
                  </Field>
                  <div className="grid grid-cols-2 gap-4">
                    <Field label="CNPJ" icon={<FileText size={16} />}>
                      <input type="text" value={reg.cnpj} onChange={(e) => setReg({ ...reg, cnpj: e.target.value })} placeholder="00.000.000/0001-00" className={inputCls} />
                    </Field>
                    <Field label="Setor">
                      <input type="text" value={reg.sector} onChange={(e) => setReg({ ...reg, sector: e.target.value })} placeholder="Tecnologia" className={inputCls} />
                    </Field>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <Field label="Cidade" icon={<MapPin size={16} />}>
                      <input type="text" value={reg.city} onChange={(e) => setReg({ ...reg, city: e.target.value })} placeholder="São Paulo" className={inputCls} />
                    </Field>
                    <Field label="Estado">
                      <select value={reg.state} onChange={(e) => setReg({ ...reg, state: e.target.value })} className={inputCls}>
                        {states.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </Field>
                  </div>
                </div>
              </div>

              <Button type="submit" variant="primary" size="lg" className="w-full" disabled={loading}>
                {loading ? 'Criando conta...' : <>Criar Conta e Começar <ArrowRight size={18} /></>}
              </Button>
              <p className="text-xs text-tmuted text-center">
                Ao criar uma conta você concorda com os termos de uso e a política de privacidade da Halfway.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

const inputCls = "w-full pl-10 pr-3 py-2.5 text-sm text-navy bg-ivory rounded-btn border border-taupe focus:border-slate focus:ring-2 focus:ring-slate/20 transition-all";

function Field({ label, icon, children }: { label: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-navy mb-1.5">{label}</label>
      <div className="relative">
        {icon && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-tmuted">{icon}</span>}
        {children}
      </div>
    </div>
  );
}
