import { useApp } from '../store';
import { CheckCircle2, X } from 'lucide-react';

export function ToastHost() {
  const { toasts, dismissToast } = useApp();
  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2 items-end max-w-sm">
      {toasts.map((t) => (
        <div key={t.id} className="relative bg-navy text-ivory rounded-btn shadow-lg overflow-hidden anim-slide-up w-full min-w-[260px]">
          <div className="flex items-start gap-3 px-4 py-3.5">
            <CheckCircle2 size={20} className="text-stgreen-bg flex-shrink-0 mt-0.5" />
            <p className="text-sm font-medium flex-1 leading-snug">{t.text}</p>
            <button onClick={() => dismissToast(t.id)} className="text-ivory/60 hover:text-ivory transition-colors flex-shrink-0">
              <X size={16} />
            </button>
          </div>
          <div className="h-0.5 bg-ivory/20">
            <div className="h-full bg-stgreen-bg/60 animate-toast-progress" />
          </div>
        </div>
      ))}
    </div>
  );
}
