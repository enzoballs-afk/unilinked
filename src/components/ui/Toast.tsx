import React from 'react';
import { CheckCircle2, X } from 'lucide-react';

interface ToastProps {
  message: string | null;
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, onDismiss }) => {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-3 rounded-xl border border-white/14 bg-[#0B101D]/95 px-4 py-3 text-sm text-white shadow-[0_20px_50px_-15px_rgba(0,0,0,0.85)] backdrop-blur-md animate-fade-up"
    >
      <CheckCircle2 className="h-4 w-4 shrink-0 text-white" />
      <p className="leading-snug text-slate-200">{message}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="ml-1 rounded-full p-1 text-slate-400 transition hover:bg-white/10 hover:text-white cursor-pointer"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};
