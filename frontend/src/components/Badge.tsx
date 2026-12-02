import type { ReactNode } from 'react';

type Variant = 'green' | 'amber' | 'blue' | 'red' | 'neutral';

const styles: Record<Variant, string> = {
  green: 'bg-stgreen-bg text-stgreen-text border-stgreen-border',
  amber: 'bg-stamber-bg text-stamber-text border-stamber-border',
  blue: 'bg-stblue-bg text-stblue-text border-stblue-border',
  red: 'bg-stred-bg text-stred-text border-stred-border',
  neutral: 'bg-sand text-tsecondary border-taupe',
};

export function Badge({ variant = 'neutral', children, className = '' }: { variant?: Variant; children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${styles[variant]} ${className}`}>
      {children}
    </span>
  );
}

export function statusVariant(status: string): Variant {
  const s = status.toLowerCase();
  if (['aberta', 'ativa', 'aprovado', 'contratado', 'ativo', 'resolvido'].includes(s)) return 'green';
  if (['em análise', 'em analise', 'pendente', 'enviado', 'pausada'].includes(s)) return 'amber';
  if (['entrevista', 'destaque', 'proposta'].includes(s)) return 'blue';
  if (['encerrada', 'recusada', 'suspenso', 'aberto'].includes(s)) return 'red';
  return 'neutral';
}

export function modalityVariant(modality: string): Variant {
  if (modality === 'Remoto') return 'blue';
  if (modality === 'Híbrido') return 'amber';
  return 'neutral';
}
