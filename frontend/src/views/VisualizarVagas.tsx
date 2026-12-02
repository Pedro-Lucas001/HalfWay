import { useMemo, useState } from 'react';
import { useApp } from '../store';
import { Badge, statusVariant, modalityVariant } from '../components/Badge';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import type { ModeloTrabalho, Vaga, VagaStatus } from '../types';
import {
  Plus,
  Briefcase,
  CheckCircle2,
  Archive,
  Edit,
  Trash2,
  RefreshCw,
  Search,
} from 'lucide-react';

const MODELOS: ModeloTrabalho[] = ['Presencial', 'Híbrido', 'Remoto'];
const STATUS_LIST: VagaStatus[] = ['Aberta', 'Encerrada'];

function formatSalario(salario: number | null): string {
  if (salario === null) return 'A combinar';
  return salario.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function VisualizarVagas({ goToCriarVaga }: { goToCriarVaga: () => void }) {
  const { vagas, vagasLoading, refreshVagas, saveVaga, deleteVaga, pushToast } = useApp();

  const [busca, setBusca] = useState('');
  const [filtroModelo, setFiltroModelo] = useState<'Todos' | ModeloTrabalho>('Todos');
  const [filtroStatus, setFiltroStatus] = useState<'Todos' | VagaStatus>('Todos');

  const [editing, setEditing] = useState<Vaga | null>(null);
  const [editForm, setEditForm] = useState({
    titulo: '',
    modelo: 'Presencial' as ModeloTrabalho,
    salario: '',
    status: 'Aberta' as VagaStatus,
    descricao: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const [deleting, setDeleting] = useState<Vaga | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const abertasCount = useMemo(() => vagas.filter((v) => v.status === 'Aberta').length, [vagas]);
  const encerradasCount = useMemo(() => vagas.filter((v) => v.status === 'Encerrada').length, [vagas]);

  const filteredVagas = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return vagas.filter((v) => {
      if (filtroModelo !== 'Todos' && v.modelo !== filtroModelo) return false;
      if (filtroStatus !== 'Todos' && v.status !== filtroStatus) return false;
      if (!q) return true;
      return (
        v.titulo.toLowerCase().includes(q) ||
        v.descricao.toLowerCase().includes(q) ||
        v.modelo.toLowerCase().includes(q)
      );
    });
  }, [vagas, busca, filtroModelo, filtroStatus]);

  function openEditModal(vaga: Vaga) {
    setEditing(vaga);
    setEditForm({
      titulo: vaga.titulo,
      modelo: vaga.modelo,
      salario: vaga.salario !== null ? String(vaga.salario) : '',
      status: vaga.status,
      descricao: vaga.descricao,
    });
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    if (!editForm.titulo.trim()) {
      pushToast('Informe o título da vaga.');
      return;
    }

    const salarioParsed =
      editForm.salario.trim() !== ''
        ? Number.parseFloat(editForm.salario.replace(',', '.'))
        : null;

    if (salarioParsed !== null && !Number.isFinite(salarioParsed)) {
      pushToast('Informe um valor numérico válido para o salário.');
      return;
    }

    setSubmitting(true);
    const res = await saveVaga({
      id: editing.id,
      titulo: editForm.titulo.trim(),
      modelo: editForm.modelo,
      salario: salarioParsed,
      status: editForm.status,
      descricao: editForm.descricao.trim(),
    });
    setSubmitting(false);

    if (res.ok) {
      setEditing(null);
    } else if (res.error) {
      pushToast(res.error);
    }
  }

  async function handleToggleStatus(vaga: Vaga) {
    setTogglingId(vaga.id);
    const nextStatus: VagaStatus = vaga.status === 'Aberta' ? 'Encerrada' : 'Aberta';
    const res = await saveVaga({
      id: vaga.id,
      titulo: vaga.titulo,
      modelo: vaga.modelo,
      salario: vaga.salario,
      status: nextStatus,
      descricao: vaga.descricao,
    });
    setTogglingId(null);
    if (!res.ok && res.error) {
      pushToast(res.error);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setSubmitting(true);
    const res = await deleteVaga(deleting.id);
    setSubmitting(false);
    if (res.ok) {
      setDeleting(null);
    } else if (res.error) {
      pushToast(res.error);
    }
  }

  return (
    <div className="anim-view max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-start justify-between flex-wrap gap-4 mb-6">
        <div>
          <h1 className="font-heading text-2xl font-bold text-navy mb-1">Vagas de Emprego</h1>
          <p className="text-sm text-tmuted">
            Publique, edite, encerre ou exclua as oportunidades da sua empresa.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => void refreshVagas()}
            disabled={vagasLoading}
          >
            <RefreshCw size={16} className={vagasLoading ? 'animate-spin' : ''} />
            Atualizar
          </Button>
          <Button variant="primary" onClick={goToCriarVaga}>
            <Plus size={18} /> Criar Nova Vaga
          </Button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <MetricCard icon={<CheckCircle2 size={18} />} label="Vagas Abertas" value={abertasCount} />
        <MetricCard icon={<Archive size={18} />} label="Vagas Encerradas" value={encerradasCount} />
        <MetricCard icon={<Briefcase size={18} />} label="Total de Vagas" value={vagas.length} />
      </div>

      {/* Filters */}
      <div className="bg-ivory border border-taupe rounded-card p-4 mb-6 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-tmuted" />
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por título ou descrição..."
            className="w-full pl-9 pr-3 py-2 text-sm text-navy bg-canvas rounded-btn border border-taupe focus:border-slate focus:ring-2 focus:ring-slate/20"
          />
        </div>
        <select
          value={filtroModelo}
          onChange={(e) => setFiltroModelo(e.target.value as 'Todos' | ModeloTrabalho)}
          className="px-3 py-2 text-sm text-navy bg-canvas rounded-btn border border-taupe focus:border-slate"
        >
          <option value="Todos">Todos os modelos</option>
          {MODELOS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
        <select
          value={filtroStatus}
          onChange={(e) => setFiltroStatus(e.target.value as 'Todos' | VagaStatus)}
          className="px-3 py-2 text-sm text-navy bg-canvas rounded-btn border border-taupe focus:border-slate"
        >
          <option value="Todos">Todos os status</option>
          {STATUS_LIST.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {/* Jobs list */}
      <div className="space-y-3">
        {filteredVagas.length === 0 ? (
          <div className="bg-ivory border border-taupe rounded-card p-12 text-center">
            <Briefcase size={40} className="text-tmuted mx-auto mb-3" />
            <h3 className="font-heading text-lg font-bold text-navy mb-1">
              {vagas.length === 0
                ? 'Nenhuma vaga cadastrada até o momento'
                : 'Nenhuma vaga encontrada com esses filtros'}
            </h3>
            <p className="text-sm text-tmuted mb-4">
              {vagas.length === 0
                ? 'Crie sua primeira vaga para publicar no banco de dados.'
                : 'Tente limpar a busca ou alterar os filtros selecionados.'}
            </p>
            {vagas.length === 0 && (
              <Button variant="primary" onClick={goToCriarVaga}>
                <Plus size={16} /> Criar Nova Vaga
              </Button>
            )}
          </div>
        ) : (
          filteredVagas.map((vaga) => (
            <div key={vaga.id} className="bg-ivory border border-taupe rounded-card p-5 card-hover">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    <h3 className="font-heading text-base font-bold text-navy">{vaga.titulo}</h3>
                    <Badge variant={statusVariant(vaga.status)}>{vaga.status}</Badge>
                    <span className="text-xs text-tmuted">#{vaga.id}</span>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-3">
                    <Badge variant={modalityVariant(vaga.modelo)}>{vaga.modelo}</Badge>
                    <Badge variant="neutral">{formatSalario(vaga.salario)}</Badge>
                  </div>

                  {vaga.descricao && (
                    <p className="text-sm text-tsecondary leading-relaxed whitespace-pre-line">
                      {vaga.descricao}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {/* Status toggle (Aberta <-> Encerrada) */}
                  <button
                    type="button"
                    disabled={togglingId === vaga.id}
                    onClick={() => void handleToggleStatus(vaga)}
                    title={vaga.status === 'Aberta' ? 'Encerrar vaga' : 'Reabrir vaga'}
                    className={`relative inline-flex items-center h-6 w-11 rounded-full transition-colors disabled:opacity-50 ${vaga.status === 'Aberta' ? 'bg-stgreen-border' : 'bg-taupe'}`}
                  >
                    <span
                      className={`inline-block w-4 h-4 rounded-full bg-ivory shadow transition-transform ${vaga.status === 'Aberta' ? 'translate-x-6' : 'translate-x-1'}`}
                    />
                  </button>

                  <Button variant="outline" size="sm" onClick={() => openEditModal(vaga)}>
                    <Edit size={14} /> Editar
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => setDeleting(vaga)}>
                    <Trash2 size={14} /> Excluir
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal de edição (POST backend/vagas.php com id_vaga) */}
      <Modal
        open={!!editing}
        onClose={() => !submitting && setEditing(null)}
        title={editing ? `Editar Vaga #${editing.id}` : 'Editar Vaga'}
        maxWidth="max-w-xl"
      >
        <form onSubmit={(e) => void handleSaveEdit(e)} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-navy mb-1.5">
              Título da Vaga <span className="text-stred-text">*</span>
            </label>
            <input
              type="text"
              value={editForm.titulo}
              onChange={(e) => setEditForm({ ...editForm, titulo: e.target.value })}
              maxLength={120}
              required
              className={inputCls}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-navy mb-1.5">
                Modelo de Trabalho <span className="text-stred-text">*</span>
              </label>
              <select
                value={editForm.modelo}
                onChange={(e) => setEditForm({ ...editForm, modelo: e.target.value as ModeloTrabalho })}
                className={inputCls}
              >
                {MODELOS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-navy mb-1.5">
                Status <span className="text-stred-text">*</span>
              </label>
              <select
                value={editForm.status}
                onChange={(e) => setEditForm({ ...editForm, status: e.target.value as VagaStatus })}
                className={inputCls}
              >
                {STATUS_LIST.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-navy mb-1.5">
              Salário (R$) <span className="text-xs font-normal text-tmuted">(opcional)</span>
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={editForm.salario}
              onChange={(e) => setEditForm({ ...editForm, salario: e.target.value })}
              placeholder="Deixe vazio para A combinar (ex: 3500.00)"
              className={inputCls}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-navy mb-1.5">
              Requisitos / Descrição da Vaga
            </label>
            <textarea
              rows={4}
              value={editForm.descricao}
              onChange={(e) => setEditForm({ ...editForm, descricao: e.target.value })}
              className={`${inputCls} resize-none`}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-taupe">
            <Button
              type="button"
              variant="ghost"
              disabled={submitting}
              onClick={() => setEditing(null)}
            >
              Cancelar
            </Button>
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? 'Salvando...' : 'Atualizar Vaga'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal de confirmação de exclusão (GET backend/vagas.php?excluir=ID) */}
      <Modal
        open={!!deleting}
        onClose={() => !submitting && setDeleting(null)}
        title="Excluir Vaga"
        maxWidth="max-w-md"
      >
        {deleting && (
          <div className="space-y-4">
            <p className="text-sm text-tsecondary">
              Deseja realmente excluir a vaga <strong className="text-navy">{deleting.titulo}</strong>?
              Esta ação não pode ser desfeita.
            </p>
            <div className="flex justify-end gap-2 pt-2 border-t border-taupe">
              <Button
                type="button"
                variant="ghost"
                disabled={submitting}
                onClick={() => setDeleting(null)}
              >
                Cancelar
              </Button>
              <Button
                type="button"
                variant="danger"
                disabled={submitting}
                onClick={() => void confirmDelete()}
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

function MetricCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
}) {
  return (
    <div className="bg-ivory border border-taupe rounded-card p-5 card-hover">
      <div className="flex items-center gap-2 text-tmuted mb-2">
        {icon}
        <span className="text-xs font-medium uppercase tracking-wide">{label}</span>
      </div>
      <p className="font-heading text-2xl font-bold text-navy tabular-nums">{value}</p>
    </div>
  );
}
