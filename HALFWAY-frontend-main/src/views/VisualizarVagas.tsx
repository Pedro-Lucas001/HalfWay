import { useState } from 'react';
import { useApp } from '../store';
import { Badge, statusVariant, modalityVariant } from '../components/Badge';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import type { Job } from '../types';
import { Plus, Users, TrendingUp, Briefcase, Edit, XCircle, Eye, Award } from 'lucide-react';

const mockApplicants = [
  { id: 'ma-1', name: 'Mariana Costa', match: 92, role: 'Desenvolvedora Frontend', summary: '4 anos com React e TypeScript. Portfólio sólido em design systems.' },
  { id: 'ma-2', name: 'Pedro Alves', match: 87, role: 'Desenvolvedor Backend', summary: '3 anos com Node.js e React. Contribui em open source.' },
  { id: 'ma-3', name: 'Lucas Martins', match: 78, role: 'Estagiário de TI', summary: 'Cursando Sistemas de Informação. Projetos pessoais com React.' },
  { id: 'ma-4', name: 'Ana Beatriz Souza', match: 85, role: 'Desenvolvedora Frontend', summary: '3 anos com React. Experiência em fintech. Foco em acessibilidade.' },
];

export function VisualizarVagas({ goToCriarVaga }: { goToCriarVaga: () => void }) {
  const { jobs, updateJob, user } = useApp();
  const employerJobs = jobs.filter((j) => j.employerId === user?.companyId);
  const [applicantsModal, setApplicantsModal] = useState<Job | null>(null);

  const activeCount = employerJobs.filter((j) => j.status === 'Ativa').length;
  const totalApplicants = employerJobs.reduce((sum, j) => sum + j.applicantCount, 0);
  const responseRate = totalApplicants > 0 ? Math.round((totalApplicants * 0.35)) : 0;

  function toggleStatus(job: Job) {
    updateJob(job.id, { status: job.status === 'Ativa' ? 'Pausada' : 'Ativa' });
  }

  return (
    <div className="anim-view max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-start justify-between flex-wrap gap-4 mb-6">
        <div>
          <h1 className="font-heading text-2xl font-bold text-navy mb-1">Visualizar Vagas</h1>
          <p className="text-sm text-tmuted">Gerencie suas vagas publicadas e acompanhe os candidatos.</p>
        </div>
        <Button variant="primary" onClick={goToCriarVaga}>
          <Plus size={18} /> Criar Nova Vaga
        </Button>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <MetricCard icon={<Briefcase size={18} />} label="Vagas Ativas" value={activeCount} />
        <MetricCard icon={<Users size={18} />} label="Total de Candidatos" value={totalApplicants} />
        <MetricCard icon={<TrendingUp size={18} />} label="Taxa de Resposta" value={`${responseRate}%`} />
      </div>

      {/* Jobs list */}
      <div className="space-y-3">
        {employerJobs.length === 0 ? (
          <div className="bg-ivory border border-taupe rounded-card p-12 text-center">
            <Briefcase size={40} className="text-tmuted mx-auto mb-3" />
            <h3 className="font-heading text-lg font-bold text-navy mb-1">Nenhuma vaga publicada ainda</h3>
            <p className="text-sm text-tmuted mb-4">Crie sua primeira vaga para começar a receber candidatos.</p>
            <Button variant="primary" onClick={goToCriarVaga}><Plus size={16} /> Criar Nova Vaga</Button>
          </div>
        ) : employerJobs.map((job) => (
          <div key={job.id} className="bg-ivory border border-taupe rounded-card p-5 card-hover">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <h3 className="font-heading text-base font-bold text-navy">{job.title}</h3>
                  <Badge variant={statusVariant(job.status)}>{job.status}</Badge>
                </div>
                <p className="text-xs text-tmuted mb-2">Criada em {new Date(job.postedDate).toLocaleDateString('pt-BR')}</p>
                <div className="flex flex-wrap gap-2">
                  <Badge variant={modalityVariant(job.modality)}>{job.modality}</Badge>
                  <Badge variant="neutral">R$ {job.salaryMin.toLocaleString('pt-BR')} – R$ {job.salaryMax.toLocaleString('pt-BR')}</Badge>
                  <Badge variant="neutral">{job.contractType}</Badge>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => setApplicantsModal(job)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold bg-stblue-bg text-stblue-text border border-stblue-border rounded-full hover:opacity-80 transition-all"
                >
                  <Users size={14} /> {job.applicantCount} candidatos
                </button>

                {/* Status toggle */}
                <button
                  onClick={() => toggleStatus(job)}
                  className={`relative inline-flex items-center h-6 w-11 rounded-full transition-colors ${job.status === 'Ativa' ? 'bg-stgreen-border' : 'bg-taupe'}`}
                >
                  <span className={`inline-block w-4 h-4 rounded-full bg-ivory shadow transition-transform ${job.status === 'Ativa' ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>

                <Button variant="outline" size="sm"><Edit size={14} /> Editar</Button>
                <Button variant="danger" size="sm"><XCircle size={14} /> Encerrar</Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Applicants modal */}
      <Modal open={!!applicantsModal} onClose={() => setApplicantsModal(null)} title={`Candidatos Inscritos — ${applicantsModal?.title ?? ''}`} maxWidth="max-w-2xl">
        {applicantsModal && (
          <div className="space-y-3">
            {mockApplicants.map((a) => (
              <div key={a.id} className="flex items-start gap-3 p-4 rounded-btn bg-sand/50 border border-taupe/60">
                <div className="w-10 h-10 rounded-full bg-navy text-ivory flex items-center justify-center text-xs font-bold flex-shrink-0">
                  {a.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-sm text-navy">{a.name}</p>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-stgreen-text bg-stgreen-bg border border-stgreen-border rounded-full px-2 py-0.5">
                      <Award size={10} /> {a.match}% match
                    </span>
                  </div>
                  <p className="text-xs text-tmuted mt-0.5">{a.role}</p>
                  <p className="text-xs text-tsecondary mt-1.5">{a.summary}</p>
                </div>
                <Button variant="outline" size="sm" className="flex-shrink-0"><Eye size={14} /> Ver</Button>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}

function MetricCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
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
