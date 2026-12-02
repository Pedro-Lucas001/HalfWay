import { useState } from 'react';
import { useApp } from '../store';
import { Button } from '../components/Button';
import { Logo } from '../components/Logo';
import { ChatbotWidget } from '../components/ChatbotWidget';
import type { CadastroEmpresaPayload } from '../types';
import {
  Mail,
  Lock,
  Building2,
  Phone,
  FileText,
  ArrowRight,
  Eye,
  EyeOff,
  Check,
  AlertTriangle,
} from 'lucide-react';

type Mode = 'login' | 'register';

export function Login() {
  const { login, register, backendError, pushToast } = useApp();
  const [mode, setMode] = useState<Mode>('login');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Campos de login (backend/index.php: email, senha)
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPwd, setLoginPwd] = useState('');

  // Campos de cadastro (backend/cadastro.php: razao_social, cnpj, email, telefone, senha)
  const [reg, setReg] = useState<CadastroEmpresaPayload>({
    razao_social: '',
    cnpj: '',
    email: '',
    telefone: '',
    senha: '',
  });

  function switchMode(m: Mode) {
    setMode(m);
    setError(null);
    setSuccess(null);
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!loginEmail.trim() || !loginPwd.trim()) {
      setError('Preencha e-mail corporativo e senha.');
      return;
    }
    setLoading(true);
    const res = await login(loginEmail.trim(), loginPwd);
    setLoading(false);
    if (!res.ok) setError(res.error ?? 'Não foi possível entrar.');
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!reg.razao_social.trim() || !reg.cnpj.trim() || !reg.email.trim() || !reg.senha.trim()) {
      setError('Preencha todos os campos obrigatórios (Razão Social, CNPJ, E-mail e Senha).');
      return;
    }
    if (reg.senha.length < 6) {
      setError('A senha deve ter ao menos 6 caracteres.');
      return;
    }

    setLoading(true);
    const res = await register({
      razao_social: reg.razao_social.trim(),
      cnpj: reg.cnpj.trim(),
      email: reg.email.trim(),
      telefone: reg.telefone.trim(),
      senha: reg.senha,
    });
    setLoading(false);

    if (!res.ok) {
      setError(res.error ?? 'Não foi possível cadastrar a empresa.');
    } else if (res.message) {
      setSuccess(res.message);
    }
  }

  function handleChatbotFillForm(dados: CadastroEmpresaPayload) {
    setMode('register');
    setError(null);
    setReg({
      razao_social: dados.razao_social || '',
      cnpj: dados.cnpj || '',
      email: dados.email || '',
      telefone: dados.telefone || '',
      senha: dados.senha || '',
    });
    pushToast('Formulário preenchido automaticamente pelo Assistente Virtual.');
  }

  function handleChatbotRegistered(email?: string) {
    setMode('login');
    setError(null);
    if (email) setLoginEmail(email);
    setSuccess('Empresa cadastrada pelo Assistente Virtual! Faça login abaixo.');
    pushToast('Cadastro concluído! Você já pode fazer login.');
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-canvas">
      {/* Left brand panel */}
      <div className="relative lg:w-5/12 bg-navy text-ivory overflow-hidden flex flex-col">
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, #fff 0, transparent 40%), radial-gradient(circle at 80% 70%, #fff 0, transparent 35%)',
          }}
        />
        <div className="relative flex flex-col justify-between p-8 sm:p-12 lg:p-14 flex-1">
          <div className="[&_button]:pointer-events-none">
            <Logo size={40} />
          </div>

          <div className="my-12 lg:my-0">
            <h1
              className="font-heading text-3xl sm:text-4xl lg:text-[2.75rem] font-bold leading-[1.1] max-w-md"
              style={{ letterSpacing: '-0.03em' }}
            >
              O ponto exato entre talento e oportunidade.
            </h1>
            <p className="text-ivory/70 text-base mt-5 max-w-sm leading-relaxed">
              Publique vagas, gerencie oportunidades da sua empresa e conte com o Assistente Virtual para agilizar seu cadastro.
            </p>

            <div className="mt-8 space-y-3 max-w-sm">
              {[
                'Publique e edite vagas com transparência salarial',
                'Cadastro empresarial guiado pelo Assistente Virtual',
                'Integração direta com o banco de dados PI Vagas',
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

          <p className="text-xs text-ivory/40 relative">© 2026 Halfway · Portal de Vagas Empresarial.</p>
        </div>
      </div>

      {/* Right form panel */}
      <div className="lg:w-7/12 flex items-center justify-center p-6 sm:p-10 lg:p-14">
        <div className="w-full max-w-md">
          {/* Mode tabs */}
          <div className="flex items-center bg-sand rounded-btn p-1 border border-taupe mb-8">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-btn transition-all ${mode === 'login' ? 'bg-navy text-ivory shadow-sm' : 'text-tsecondary hover:text-navy'}`}
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-btn transition-all ${mode === 'register' ? 'bg-navy text-ivory shadow-sm' : 'text-tsecondary hover:text-navy'}`}
            >
              Cadastrar Empresa
            </button>
          </div>

          <div className="mb-6">
            <h2 className="font-heading text-2xl font-bold text-navy">
              {mode === 'login' ? 'Acesso Empresarial' : 'Cadastro de Empresa'}
            </h2>
            <p className="text-sm text-tmuted mt-1">
              {mode === 'login'
                ? 'Entre com as credenciais da sua empresa para gerenciar vagas.'
                : 'Preencha os dados abaixo ou use o Assistente Virtual no canto inferior direito.'}
            </p>
          </div>

          {backendError && (
            <div className="mb-5 px-4 py-3 rounded-btn bg-stamber-bg text-stamber-text border border-stamber-border text-xs leading-relaxed flex items-start gap-2.5">
              <AlertTriangle size={16} className="flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Backend PHP indisponível</p>
                <p className="mt-0.5">{backendError}</p>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-5 px-4 py-3 rounded-btn bg-stred-bg text-stred-text border border-stred-border text-sm font-medium anim-slide-up">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-5 px-4 py-3 rounded-btn bg-stgreen-bg text-stgreen-text border border-stgreen-border text-sm font-medium anim-slide-up">
              {success}
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={(e) => void handleLogin(e)} className="space-y-5">
              <Field label="E-mail Corporativo" icon={<Mail size={16} />}>
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="contato@empresa.com.br"
                  className={inputCls}
                  autoComplete="email"
                  required
                />
              </Field>
              <Field label="Senha" icon={<Lock size={16} />}>
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={loginPwd}
                  onChange={(e) => setLoginPwd(e.target.value)}
                  placeholder="••••••••"
                  className={`${inputCls} pr-10`}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-tmuted hover:text-navy transition-colors"
                >
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </Field>

              <Button type="submit" variant="primary" size="lg" className="w-full" disabled={loading}>
                {loading ? (
                  'Entrando...'
                ) : (
                  <>
                    Entrar no Sistema <ArrowRight size={18} />
                  </>
                )}
              </Button>

              <p className="text-center text-xs text-tmuted pt-1">
                Ainda não tem cadastro?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className="font-semibold text-navy hover:underline"
                >
                  Cadastrar Empresa
                </button>
              </p>
            </form>
          ) : (
            <form onSubmit={(e) => void handleRegister(e)} className="space-y-4">
              <Field label="Razão Social *" icon={<Building2 size={16} />}>
                <input
                  type="text"
                  value={reg.razao_social}
                  onChange={(e) => setReg({ ...reg, razao_social: e.target.value })}
                  placeholder="Ex: Tech Solutions Ltda"
                  className={inputCls}
                  maxLength={150}
                  required
                />
              </Field>

              <Field label="CNPJ *" icon={<FileText size={16} />}>
                <input
                  type="text"
                  value={reg.cnpj}
                  onChange={(e) => setReg({ ...reg, cnpj: e.target.value })}
                  placeholder="00.000.000/0001-00"
                  className={inputCls}
                  maxLength={18}
                  required
                />
              </Field>

              <Field label="E-mail Corporativo *" icon={<Mail size={16} />}>
                <input
                  type="email"
                  value={reg.email}
                  onChange={(e) => setReg({ ...reg, email: e.target.value })}
                  placeholder="contato@empresa.com.br"
                  className={inputCls}
                  maxLength={120}
                  required
                />
              </Field>

              <Field label="Telefone" icon={<Phone size={16} />}>
                <input
                  type="text"
                  value={reg.telefone}
                  onChange={(e) => setReg({ ...reg, telefone: e.target.value })}
                  placeholder="(81) 99999-9999"
                  className={inputCls}
                  maxLength={20}
                />
              </Field>

              <Field label="Senha de Acesso *" icon={<Lock size={16} />}>
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={reg.senha}
                  onChange={(e) => setReg({ ...reg, senha: e.target.value })}
                  placeholder="Mínimo 6 caracteres"
                  className={`${inputCls} pr-10`}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-tmuted hover:text-navy transition-colors"
                >
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </Field>

              <Button type="submit" variant="primary" size="lg" className="w-full" disabled={loading}>
                {loading ? (
                  'Cadastrando...'
                ) : (
                  <>
                    Cadastrar Empresa <ArrowRight size={18} />
                  </>
                )}
              </Button>

              <p className="text-center text-xs text-tmuted">
                Já possui cadastro?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="font-semibold text-navy hover:underline"
                >
                  Fazer Login
                </button>
              </p>
            </form>
          )}
        </div>
      </div>

      {/* Chatbot integrado a backend/chatbot_api.php */}
      <ChatbotWidget
        onFillForm={handleChatbotFillForm}
        onRegistrationComplete={handleChatbotRegistered}
      />
    </div>
  );
}

const inputCls =
  'w-full pl-10 pr-3 py-2.5 text-sm text-navy bg-ivory rounded-btn border border-taupe focus:border-slate focus:ring-2 focus:ring-slate/20 transition-all';

function Field({
  label,
  icon,
  children,
}: {
  label: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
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
