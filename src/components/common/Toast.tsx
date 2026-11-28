import React from 'react';
import { X, CheckCircle, AlertTriangle, Info, AlertOctagon } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
}

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        let borderClass = 'border-[#272D37]';
        let icon = <Info className="text-blue-400 shrink-0" size={16} />;
        
        if (toast.type === 'success') {
          borderClass = 'border-[#16A34A]/60 bg-[#0F2317]';
          icon = <CheckCircle className="text-[#16A34A] shrink-0" size={16} />;
        } else if (toast.type === 'error') {
          borderClass = 'border-[#DC2626]/60 bg-[#281114]';
          icon = <AlertOctagon className="text-[#DC2626] shrink-0" size={16} />;
        } else if (toast.type === 'warning') {
          borderClass = 'border-amber-500/60 bg-[#261E10]';
          icon = <AlertTriangle className="text-amber-400 shrink-0" size={16} />;
        } else {
          borderClass = 'border-[#272D37] bg-[#151922]';
        }

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start justify-between gap-3 p-3.5 rounded-lg border ${borderClass} shadow-2xl transition-all animate-in fade-in slide-in-from-bottom-2 text-xs`}
          >
            <div className="flex items-start gap-2.5">
              <div className="mt-0.5">{icon}</div>
              <div>
                <div className="font-semibold text-white">{toast.title}</div>
                {toast.message && <div className="text-[#9CA3AF] mt-0.5 leading-relaxed">{toast.message}</div>}
              </div>
            </div>
            <button
              onClick={() => onDismiss(toast.id)}
              className="text-[#9CA3AF] hover:text-white transition-colors p-0.5"
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
};
