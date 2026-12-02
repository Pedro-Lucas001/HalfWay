import { useEffect, useState } from 'react';
import { useApp } from '../store';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { Modal } from '../components/Modal';
import type { Empresa } from '../types';
import {
  Building2,
  Check,
  Edit,
  Trash2,
  RefreshCw,
  AlertTriangle,
  Mail,
  Phone,
  FileText,
} from 'lucide-react';

export function SuaEmpresa() {
  const {
    user,
    empresas,
    empresasLoading,
    empresasAvailable,
    empresasError,
    refreshEmpresas,
    updateEmpresa,
    deleteEmpresa,
    pushToast,
  } = useApp();

  const [editing, setEditing] = useState<Empresa | null>(null);
  const [form, setForm] = useState<Empresa>({
    id: 0,
    razao_social: '',
    cnpj: '',
    email: '',
    telefone: '',
  });
  const [deleting, setDeleting] = useState<Empresa | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    void refreshEmpresas();
  }, [refreshEmpresas]);

  function openEdit(emp: Empresa) {
    setEditing(emp);
    setForm({ ...emp });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    if (!form.razao_social.trim() || !form.cnpj.trim() || !form.email.trim()) {
      pushToast('Preencha Razão Social, CNPJ e E-mail.');
      return;
    }
    setSubmitting(true);
    const res = await updateEmpresa({
      ...form,
      razao_social: form.razao_social.trim(),
      cnpj: form.cnpj.trim(),
      email: form.email.trim(),
      telefone: form.telefone.trim(),
    });
    setSubmitting(false);
    if (res.ok) {
      setEditing(null);
    } else if (res.error) {
      pushToast(res.error);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    setSubmitting(true);
    const res = await deleteEmpresa(deleting.id);
    setSubmitting(false);
    if (res.ok) {
      setDeleting(null);
    } else if (res.error) {
      pushToast(res.error);
    }
  }

  const razaoAtual = user?.razao_social || 'Empresa';

  return (
    <div className="anim-view max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-start justify-between flex-wrap gap-4 mb-6">
        <div>
          <h1 className="font-heading text-2xl font-bold text-navy mb-1">Empresas</h1>
          <p className="text-sm text-tmuted">
            Dados da sessão ativa e gerenciamento de empresas cadastradas no backend.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => void refreshEmpresas()}
          disabled={empresasLoading}
        >
          <RefreshCw size={16} className={empresasLoading ? 'animate-spin' : ''} />
          Atualizar
        </Button>
      </div>

      {/* Active company card */}
      <div className="bg-navy text-ivory rounded-card p-5 mb-6 flex items-center gap-4 flex-wrap">
        <div className="w-14 h-14 rounded-card bg-ivory/10 text-ivory flex items-center justify-center font-heading text-lg font-bold flex-shrink-0">
          {razaoAtual.slice(0, 2).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="font-heading text-lg font-bold">{razaoAtual}</h2>
            <Badge variant="green">
              <Check size={10} /> Sessão Ativa
            </Badge>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ivory/75 mt-1.5">
            {user?.email && (
              <span className="inline-flex items-center gap-1">
                <Mail size={12} /> {user.email}
              </span>
            )}
            {user?.cnpj && (
              <span className="inline-flex items-center gap-1">
                <FileText size={12} /> {user.cnpj}
              </span>
            )}
            {user?.telefone && (
              <span className="inline-flex items-center gap-1">
                <Phone size={12} /> {user.telefone}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Warning if backend/empresas.php returned PHP error */}
      {!empresasAvailable && (
        <div className="bg-stamber-bg border border-stamber-border rounded-card p-5 mb-6 text-stamber-text">
          <div className="flex items-start gap-3">
            <AlertTriangle size={20} className="flex-shrink-0 mt-0.5" />
            <div className="space-y-1.5 text-sm">
              <p className="font-semibold">
                O endpoint <code>backend/empresas.php</code> retornou um erro no PHP
              </p>
              <p className="text-xs leading-relaxed">
                O arquivo <code>backend/empresas.php</code> (mantido sem alterações) possui{' '}
                <code>require __DIR__ . &apos;config/conexao.php&apos;;</code> na linha 2 sem a barra inicial{' '}
                <code>/</code>. Por isso a listagem/edição completa de empresas depende dessa rota estar disponível no servidor.
              </p>
              {empresasError && (
                <p className="text-xs font-mono bg-ivory/70 border border-stamber-border/60 rounded-btn px-3 py-2 break-all">
                  {empresasError}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Companies table when backend/empresas.php responds normally */}
      {empresasAvailable && (
        <div className="bg-ivory border border-taupe rounded-card overflow-hidden">
          <div className="px-6 py-4 border-b border-taupe flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Building2 size={18} className="text-navy" />
              <h3 className="font-heading text-base font-bold text-navy">
                Empresas Cadastradas ({empresas.length})
              </h3>
            </div>
          </div>

          {empresas.length === 0 ? (
            <div className="p-10 text-center text-sm text-tmuted">
              {empresasLoading ? 'Carregando empresas...' : 'Nenhuma empresa retornada pelo backend.'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-taupe bg-sand/40 text-xs uppercase tracking-wide text-tmuted">
                    <th className="px-5 py-3">ID</th>
                    <th className="px-5 py-3">Razão Social</th>
                    <th className="px-5 py-3">CNPJ</th>
                    <th className="px-5 py-3">E-mail</th>
                    <th className="px-5 py-3">Telefone</th>
                    <th className="px-5 py-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-taupe/70 text-sm">
                  {empresas.map((emp) => (
                    <tr key={emp.id} className="hover:bg-hover/40 transition-colors">
                      <td className="px-5 py-3.5 text-tmuted tabular-nums">#{emp.id}</td>
                      <td className="px-5 py-3.5 font-semibold text-navy">{emp.razao_social}</td>
                      <td className="px-5 py-3.5 text-tsecondary">{emp.cnpj}</td>
                      <td className="px-5 py-3.5 text-tsecondary">{emp.email}</td>
                      <td className="px-5 py-3.5 text-tsecondary">{emp.telefone || '—'}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="outline" size="sm" onClick={() => openEdit(emp)}>
                            <Edit size={14} /> Editar
                          </Button>
                          <Button variant="danger" size="sm" onClick={() => setDeleting(emp)}>
                            <Trash2 size={14} /> Excluir
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Edit Modal */}
      <Modal
        open={!!editing}
        onClose={() => !submitting && setEditing(null)}
        title={editing ? `Editando Empresa #${editing.id}` : 'Editar Empresa'}
      >
        <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
          <Field label="Razão Social *">
            <input
              type="text"
              value={form.razao_social}
              onChange={(e) => setForm({ ...form, razao_social: e.target.value })}
              required
              maxLength={150}
              className={inputCls}
            />
          </Field>
          <Field label="CNPJ *">
            <input
              type="text"
              value={form.cnpj}
              onChange={(e) => setForm({ ...form, cnpj: e.target.value })}
              required
              maxLength={18}
              className={inputCls}
            />
          </Field>
          <Field label="E-mail *">
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
              maxLength={120}
              className={inputCls}
            />
          </Field>
          <Field label="Telefone">
            <input
              type="text"
              value={form.telefone}
              onChange={(e) => setForm({ ...form, telefone: e.target.value })}
              maxLength={20}
              className={inputCls}
            />
          </Field>
          <div className="flex justify-end gap-2 pt-2 border-t border-taupe">
            <Button type="button" variant="ghost" disabled={submitting} onClick={() => setEditing(null)}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? 'Salvando...' : 'Salvar Alterações'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Modal */}
      <Modal
        open={!!deleting}
        onClose={() => !submitting && setDeleting(null)}
        title="Excluir Empresa"
        maxWidth="max-w-md"
      >
        {deleting && (
          <div className="space-y-4">
            <p className="text-sm text-tsecondary">
              Deseja realmente excluir a empresa{' '}
              <strong className="text-navy">{deleting.razao_social}</strong>? Todas as vagas
              associadas também serão removidas.
            </p>
            <div className="flex justify-end gap-2 pt-2 border-t border-taupe">
              <Button type="button" variant="ghost" disabled={submitting} onClick={() => setDeleting(null)}>
                Cancelar
              </Button>
              <Button
                type="button"
                variant="danger"
                disabled={submitting}
                onClick={() => void handleDelete()}
              >
                {submitting ? 'Excluindo...' : 'Confirmar Exclusão'}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

const inputCls =
  'w-full px-3 py-2.5 text-sm text-navy bg-canvas rounded-btn border border-taupe focus:border-slate focus:ring-2 focus:ring-slate/20 transition-all';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-navy mb-1.5">{label}</label>
      {children}
    </div>
  );
}
