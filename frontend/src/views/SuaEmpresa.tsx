import { useState } from 'react';
import { useApp } from '../store';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { Building2, Check, Eye } from 'lucide-react';

export function SuaEmpresa() {
  const { companies, updateCompany, pushToast, user } = useApp();
  const company = companies.find((c) => c.id === user?.companyId) || companies[0];
  const [form, setForm] = useState({
    name: company.name, fantasy: company.name, cnpj: company.cnpj, sector: company.sector,
    size: company.size, city: company.city, state: company.state, website: company.website, about: company.about,
  });

  function handleSave() {
    updateCompany(company.id, form);
    pushToast('Alterações salvas com sucesso!');
  }

  return (
    <div className="anim-view max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="font-heading text-2xl font-bold text-navy mb-1">Sua Empresa</h1>
      <p className="text-sm text-tmuted mb-6">Mantenha seu perfil atualizado — é assim que os candidatos veem sua empresa.</p>

      {/* Live preview badge */}
      <div className="bg-navy text-ivory rounded-card p-5 mb-6 flex items-center gap-4">
        <div className="w-14 h-14 rounded-card bg-ivory/10 text-ivory flex items-center justify-center font-heading text-lg font-bold flex-shrink-0">
          {form.name.slice(0, 2).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-heading text-lg font-bold">{form.name}</h3>
            <Badge variant="green"><Check size={10} /> Verificado</Badge>
          </div>
          <p className="text-sm text-ivory/70 mt-0.5">{form.sector} · {form.city}, {form.state} · {form.size} funcionários</p>
        </div>
        <span className="hidden sm:flex items-center gap-1 text-xs text-ivory/50"><Eye size={14} /> Pré-visualização</span>
      </div>

      {/* Editable form */}
      <div className="bg-ivory border border-taupe rounded-card p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Razão Social">
            <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} />
          </Field>
          <Field label="Nome Fantasia">
            <input type="text" value={form.fantasy} onChange={(e) => setForm({ ...form, fantasy: e.target.value })} className={inputCls} />
          </Field>
          <Field label="CNPJ">
            <input type="text" value={form.cnpj} onChange={(e) => setForm({ ...form, cnpj: e.target.value })} className={inputCls} />
          </Field>
          <Field label="Setor de Atuação">
            <input type="text" value={form.sector} onChange={(e) => setForm({ ...form, sector: e.target.value })} className={inputCls} />
          </Field>
          <Field label="Tamanho da Empresa">
            <select value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })} className={inputCls}>
              <option>1-10</option><option>11-50</option><option>51-200</option><option>201-500</option><option>500+</option>
            </select>
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Cidade">
              <input type="text" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className={inputCls} />
            </Field>
            <Field label="Estado">
              <input type="text" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className={inputCls} />
            </Field>
          </div>
          <Field label="Website">
            <input type="text" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className={inputCls} />
          </Field>
        </div>
        <Field label="Sobre a Empresa">
          <textarea value={form.about} onChange={(e) => setForm({ ...form, about: e.target.value })} rows={4} className={`${inputCls} resize-none`} />
        </Field>
        <div className="flex justify-end pt-2 border-t border-taupe">
          <Button variant="primary" size="lg" onClick={handleSave}>
            <Building2 size={18} /> Salvar Alterações
          </Button>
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
