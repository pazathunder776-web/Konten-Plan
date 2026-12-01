import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useKontenPlan } from '../context/KontenPlanContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useKontenPlan();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-20 md:bottom-6 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)]"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'success'
            ? CheckCircle2
            : toast.type === 'error' || toast.type === 'warning'
            ? AlertCircle
            : Info;
        const style =
          toast.type === 'success'
            ? 'bg-[#E3F3EA] border-[#9FD1B5] text-[#185838]'
            : toast.type === 'error'
            ? 'bg-[#FCE2E4] border-[#E7A6AE] text-[#8E2431]'
            : toast.type === 'warning'
            ? 'bg-[#FFF3CC] border-[#E4C977] text-[#6E5007]'
            : 'bg-[#FFFDFB] border-[#DEC4BC] text-[#543031]';

        return (
          <div
            key={toast.id}
            className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 shadow-lg ${style}`}
          >
            <Icon className="w-4 h-4 mt-0.5 shrink-0" />
            <p className="text-xs sm:text-sm font-medium flex-1 leading-snug">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="p-0.5 rounded hover:bg-black/5 shrink-0"
              aria-label="Tutup notifikasi"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
