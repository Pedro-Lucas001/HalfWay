import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

export function Modal({ open, onClose, title, children, maxWidth = 'max-w-lg' }: { open: boolean; onClose: () => void; title: string; children: ReactNode; maxWidth?: string }) {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
      const onEsc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
      window.addEventListener('keydown', onEsc);
      return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', onEsc); };
    }
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-navy/30 backdrop-blur-sm anim-fade" onClick={onClose} />
      <div className={`relative bg-ivory rounded-card shadow-soft border border-taupe w-full ${maxWidth} max-h-[90vh] overflow-y-auto anim-slide-up`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-taupe sticky top-0 bg-ivory z-10 rounded-t-card">
          <h3 className="font-heading text-lg font-bold text-navy">{title}</h3>
          <button onClick={onClose} className="text-tmuted hover:text-navy transition-colors p-1" aria-label="Fechar">
            <X size={20} />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}
