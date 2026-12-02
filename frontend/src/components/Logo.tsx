export function Logo({ size = 36, onClick }: { size?: number; onClick?: () => void }) {
  return (
    <button onClick={onClick} className="flex items-center gap-2.5 group" aria-label="Halfway — Início">
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className="transition-transform duration-200 group-hover:scale-105">
        <path d="M6 14 L20 24 L6 34 Z" fill="#13293D" />
        <path d="M42 14 L28 24 L42 34 Z" fill="#13293D" />
        <circle cx="24" cy="24" r="7" fill="#13293D" />
        <circle cx="24" cy="24" r="3.5" fill="#F5F0E6" />
      </svg>
      <span className="font-heading text-xl font-bold tracking-tight text-navy" style={{ letterSpacing: '-0.02em' }}>
        Halfway
      </span>
    </button>
  );
}
