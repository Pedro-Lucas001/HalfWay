import { useState } from 'react';
import { useApp } from '../store';
import { Button } from '../components/Button';
import type { ModeloTrabalho, VagaStatus } from '../types';

const MODELOS: ModeloTrabalho[] = ['Presencial', 'Híbrido', 'Remoto'];
const STATUS_LIST: VagaStatus[] = ['Aberta', 'Encerrada'];

export function CriarNovaVaga({ goToVisualizar }: { goToVisualizar: () => void }) {
  const { saveVaga, pushToast } = useApp();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    titulo: '',
    modelo: 'Presencial' as ModeloTrabalho,
    salario: '',
    status: 'Aberta' as VagaStatus,
    descricao: '',
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!form.titulo.trim()) {
      setError('Preencha o título da vaga.');
      return;
    }

    const salarioParsed =
      form.salario.trim() !== ''
        ? Number.parseFloat(form.salario.replace(',', '.'))
        : null;

    if (salarioParsed !== null && !Number.isFinite(salarioParsed)) {
      setError('Informe um salário válido ou deixe o campo em branco.');
      return;
    }

    setSubmitting(true);
    const res = await saveVaga({
      titulo: form.titulo.trim(),
      modelo: form.modelo,
      salario: salarioParsed,
      status: form.status,
      descricao: form.descricao.trim(),
    });
    setSubmitting(false);

    if (!res.ok) {
      const msg = res.error ?? 'Erro ao publicar a vaga.';
      setError(msg);
      pushToast(msg);
      return;
    }

    goToVisualizar();
  }

  return (
    <div className="anim-view max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="font-heading text-2xl font-bold text-navy mb-1">Criar Nova Vaga</h1>
      <p className="text-sm text-tmuted mb-6">
        Preencha os campos da tabela de vagas para publicar uma nova oportunidade no backend.
      </p>

      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="bg-ivory border border-taupe rounded-card p-6 sm:p-8 space-y-6"
      >
        {error && (
          <div className="px-4 py-3 rounded-btn bg-stred-bg text-stred-text border border-stred-border text-sm font-medium">
            {error}
          </div>
        )}

        <Field label="Título da Vaga" required>
          <input
            type="text"
            value={form.titulo}
            onChange={(e) => setForm({ ...form, titulo: e.target.value })}
            placeholder="Ex: Desenvolvedor Web Júnior"
            maxLength={120}
            required
            className={inputCls}
          />
        </Field>

        <Field label="Modelo de Trabalho" required>
          <div className="flex gap-2 flex-wrap">
            {MODELOS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setForm({ ...form, modelo: m })}
                className={`px-4 py-2 text-sm font-medium rounded-btn border transition-all ${
                  form.modelo === m
                    ? 'bg-navy text-ivory border-navy'
                    : 'bg-canvas text-tsecondary border-taupe hover:border-strongborder'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </Field>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Salário (R$)">
            <input
              type="number"
              step="0.01"
              min="0"
              value={form.salario}
              onChange={(e) => setForm({ ...form, salario: e.target.value })}
              placeholder="Opcional (ex: 3500.00)"
              className={inputCls}
            />
            <p className="text-xs text-tmuted mt-1">Deixe vazio para exibir "A combinar".</p>
          </Field>

          <Field label="Status" required>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as VagaStatus })}
              className={inputCls}
            >
              {STATUS_LIST.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <Field label="Requisitos / Descrição da Vaga">
          <textarea
            value={form.descricao}
            onChange={(e) => setForm({ ...form, descricao: e.target.value })}
            rows={4}
            placeholder="Ex: Conhecimentos em HTML, CSS, PHP e MySQL."
            className={`${inputCls} resize-none`}
          />
        </Field>

        <div className="flex justify-end gap-3 pt-4 border-t border-taupe">
          <Button type="button" variant="ghost" disabled={submitting} onClick={goToVisualizar}>
            Cancelar
          </Button>
          <Button type="submit" variant="primary" size="lg" disabled={submitting}>
            {submitting ? 'Publicando...' : 'Publicar Vaga'}
          </Button>
        </div>
      </form>
    </div>
  );
}

const inputCls =
  'w-full px-3 py-2.5 text-sm text-navy bg-canvas rounded-btn border border-taupe focus:border-slate focus:ring-2 focus:ring-slate/20 transition-all';

function Field({
  label,
  children,
  required,
}: {
  label: string;
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <div>
      <label className="block text-sm font-semibold text-navy mb-1.5">
        {label}
        {required && <span className="text-stred-text ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}
