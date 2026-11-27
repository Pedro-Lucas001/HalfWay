import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Banknote, Search, Handshake, ArrowRight } from 'lucide-react';

export function QuemSomos() {
  return (
    <div className="anim-view">
      {/* Hero */}
      <div className="bg-navy text-ivory">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 sm:py-20 text-center">
          <Badge variant="blue" className="mb-4">Nossa Missão</Badge>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold leading-tight mb-4" style={{ letterSpacing: '-0.02em' }}>
            O recrutamento não precisa ser um buraco negro.
          </h1>
          <p className="text-ivory/70 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Halfway existe para eliminar formulários intermináveis e processos opacos. Conectamos empresas e talentos no ponto exato — com transparência salarial, busca sem atrito e conexão direta.
          </p>
        </div>
      </div>

      {/* Pillars */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <PillarCard
            icon={<Banknote size={24} />}
            title="Transparência Salarial"
            desc="Todas as vagas mostram a faixa salarial desde o primeiro momento. Sem surpresas, sem perda de tempo."
          />
          <PillarCard
            icon={<Search size={24} />}
            title="Busca Sem Atrito"
            desc="Filtros diretos, candidatura em um clique e interface limpa. Encontre a vaga certa em segundos."
          />
          <PillarCard
            icon={<Handshake size={24} />}
            title="Conexão Direta"
            desc="Sem intermediários nem caixa de entrada lotada. Empresa e candidato se encontram no meio do caminho."
          />
        </div>

        {/* Story */}
        <div className="mt-16 max-w-3xl mx-auto text-center">
          <h2 className="font-heading text-2xl font-bold text-navy mb-4">O ponto de encontro</h2>
          <p className="text-tsecondary leading-relaxed">
            O nome <strong className="text-navy">Halfway</strong> vem de uma ideia simples: ninguém deve percorrer o caminho inteiro sozinho.
            Empresas não precisam viajar até o outro lado do mundo para encontrar talento, e candidatos não precisam preencher vinte formulários para serem ouvidos.
            Nosso emblema — dois chevrons que se encontram em um nó central — representa exatamente isso: o ponto exato onde talento e oportunidade se encontram.
          </p>
        </div>

        {/* CTA */}
        <div className="mt-12 text-center">
          <Button variant="primary" size="lg">
            Fale Conosco <ArrowRight size={18} />
          </Button>
        </div>
      </div>
    </div>
  );
}

function PillarCard({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="bg-ivory border border-taupe rounded-card p-6 card-hover text-center">
      <div className="inline-flex items-center justify-center w-14 h-14 rounded-card bg-navy text-ivory mb-4">
        {icon}
      </div>
      <h3 className="font-heading text-lg font-bold text-navy mb-2">{title}</h3>
      <p className="text-sm text-tsecondary leading-relaxed">{desc}</p>
    </div>
  );
}
