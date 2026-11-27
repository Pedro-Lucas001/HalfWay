import { useState } from 'react';
import { useApp } from '../store';
import { Button } from '../components/Button';
import type { Modality, Seniority, ContractType, Area } from '../types';
import { X, Plus } from 'lucide-react';

const modalities: Modality[] = ['Remoto', 'Híbrido', 'Presencial'];
const seniorities: Seniority[] = ['Estágio', 'Júnior', 'Pleno', 'Sênior'];
const contractTypes: ContractType[] = ['CLT', 'PJ', 'Estágio'];
const areas: Area[] = ['Tecnologia', 'Design', 'Administrativo', 'Comercial', 'Financeiro', 'Operações'];
const states = ['SP', 'RJ', 'MG', 'PR', 'RS', 'PE', 'BA', 'CE', 'DF', 'SC'];

export function CriarNovaVaga({ goToVisualizar }: { goToVisualizar: () => void }) {
  const { addJob, pushToast, user, companies } = useApp();
  const company = companies.find((c) => c.id === user?.companyId);
  const [form, setForm] = useState({
    title: '', area: 'Tecnologia' as Area, seniority: 'Pleno' as Seniority,
    modality: 'Remoto' as Modality, city: '', state: 'SP', contractType: 'CLT' as ContractType,
    salaryMin: '', salaryMax: '', description: '', requirementsInput: '', benefits: '',
  });
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');

  function addSkill() {
    const s = skillInput.trim();
    if (s && !skills.includes(s)) setSkills([...skills, s]);
    setSkillInput('');
  }
  function removeSkill(s: string) {
    setSkills(skills.filter((x) => x !== s));
  }

  function handleSubmit() {
    if (!form.title.trim() || !form.description.trim()) {
      pushToast('Preencha pelo menos título e descrição da vaga.');
      return;
    }
    const sMin = parseInt(form.salaryMin) || 0;
    const sMax = parseInt(form.salaryMax) || sMin;
    addJob({
      title: form.title,
      company: company?.name ?? 'Sua Empresa',
      companyArea: form.area,
      city: form.city || company?.city || 'São Paulo',
      state: form.state,
      modality: form.modality,
      seniority: form.seniority,
      contractType: form.contractType,
      area: form.area,
      salaryMin: sMin,
      salaryMax: Math.max(sMax, sMin),
      skills: skills.length ? skills : ['Geral'],
      description: form.description,
      responsibilities: ['A definir conforme necessidade do projeto'],
      requirements: form.requirementsInput ? form.requirementsInput.split(',').map((r) => r.trim()).filter(Boolean) : ['A definir'],
      benefits: form.benefits ? form.benefits.split(',').map((b) => b.trim()).filter(Boolean) : ['A combinar'],
      employerId: user?.companyId ?? 'comp-6',
    });
    goToVisualizar();
  }

  return (
    <div className="anim-view max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="font-heading text-2xl font-bold text-navy mb-1">Criar Nova Vaga</h1>
      <p className="text-sm text-tmuted mb-6">Preencha as informações para publicar uma nova oportunidade.</p>

      <div className="bg-ivory border border-taupe rounded-card p-6 sm:p-8 space-y-8">
        {/* Section 1 */}
        <section>
          <h2 className="font-heading text-sm font-bold text-navy uppercase tracking-wide mb-4 pb-2 border-b border-taupe">Informações Básicas</h2>
          <div className="space-y-4">
            <Field label="Título da Vaga" required>
              <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="ex: Desenvolvedor(a) Frontend React" className={inputCls} />
            </Field>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Área de Atuação">
                <select value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value as Area })} className={inputCls}>
                  {areas.map((a) => <option key={a} value={a}>{a}</option>)}
                </select>
              </Field>
              <Field label="Nível de Senioridade">
                <select value={form.seniority} onChange={(e) => setForm({ ...form, seniority: e.target.value as Seniority })} className={inputCls}>
                  {seniorities.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </Field>
            </div>
          </div>
        </section>

        {/* Section 2 */}
        <section>
          <h2 className="font-heading text-sm font-bold text-navy uppercase tracking-wide mb-4 pb-2 border-b border-taupe">Formato e Remuneração</h2>
          <div className="space-y-4">
            <Field label="Modalidade">
              <div className="flex gap-2 flex-wrap">
                {modalities.map((m) => (
                  <button key={m} onClick={() => setForm({ ...form, modality: m })} className={`px-4 py-2 text-sm font-medium rounded-btn border transition-all ${form.modality === m ? 'bg-navy text-ivory border-navy' : 'bg-canvas text-tsecondary border-taupe hover:border-strongborder'}`}>
                    {m}
                  </button>
                ))}
              </div>
            </Field>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Cidade">
                <input type="text" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="ex: Belo Horizonte" className={inputCls} />
              </Field>
              <Field label="Estado (UF)">
                <select value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className={inputCls}>
                  {states.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </Field>
            </div>
            <Field label="Tipo de Contrato">
              <div className="flex gap-2 flex-wrap">
                {contractTypes.map((c) => (
                  <button key={c} onClick={() => setForm({ ...form, contractType: c })} className={`px-4 py-2 text-sm font-medium rounded-btn border transition-all ${form.contractType === c ? 'bg-navy text-ivory border-navy' : 'bg-canvas text-tsecondary border-taupe hover:border-strongborder'}`}>
                    {c}
                  </button>
                ))}
              </div>
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Salário Mínimo (R$)">
                <input type="number" value={form.salaryMin} onChange={(e) => setForm({ ...form, salaryMin: e.target.value })} placeholder="ex: 3000" className={inputCls} />
              </Field>
              <Field label="Salário Máximo (R$)">
                <input type="number" value={form.salaryMax} onChange={(e) => setForm({ ...form, salaryMax: e.target.value })} placeholder="ex: 5000" className={inputCls} />
              </Field>
            </div>
          </div>
        </section>

        {/* Section 3 */}
        <section>
          <h2 className="font-heading text-sm font-bold text-navy uppercase tracking-wide mb-4 pb-2 border-b border-taupe">Descrição e Requisitos</h2>
          <div className="space-y-4">
            <Field label="Descrição da Vaga" required>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} placeholder="Descreva a vaga, responsabilidades e o perfil buscado..." className={`${inputCls} resize-none`} />
            </Field>
            <Field label="Requisitos Principais (tags)">
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                  placeholder="Digite uma habilidade e pressione Enter"
                  className={inputCls}
                />
                <Button variant="outline" size="md" onClick={addSkill}><Plus size={16} /></Button>
              </div>
              {skills.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {skills.map((s) => (
                    <span key={s} className="inline-flex items-center gap-1 px-3 py-1 text-xs font-medium bg-stblue-bg text-stblue-text border border-stblue-border rounded-full">
                      {s}
                      <button onClick={() => removeSkill(s)} className="hover:text-navy"><X size={12} /></button>
                    </span>
                  ))}
                </div>
              )}
            </Field>
            <Field label="Benefícios (separados por vírgula)">
              <input type="text" value={form.benefits} onChange={(e) => setForm({ ...form, benefits: e.target.value })} placeholder="ex: Vale-refeição, Plano de saúde, Day off" className={inputCls} />
            </Field>
          </div>
        </section>

        {/* Footer actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-taupe">
          <Button variant="ghost" onClick={goToVisualizar}>Cancelar</Button>
          <Button variant="primary" size="lg" onClick={handleSubmit}>Publicar Vaga Agora</Button>
        </div>
      </div>
    </div>
  );
}

const inputCls = "w-full px-3 py-2.5 text-sm text-navy bg-canvas rounded-btn border border-taupe focus:border-slate focus:ring-2 focus:ring-slate/20 transition-all";

function Field({ label, children, required }: { label: string; children: React.ReactNode; required?: boolean }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-navy mb-1.5">{label}{required && <span className="text-stred-text ml-0.5">*</span>}</label>
      {children}
    </div>
  );
}
