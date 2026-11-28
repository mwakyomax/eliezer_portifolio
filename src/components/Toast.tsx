import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

export const Toast: React.FC = () => {
  const { toastMessage } = usePortfolio();

  if (!toastMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-toast-in fixed bottom-6 right-6 z-50 bg-[#18181B] text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center space-x-2.5 border border-white/10 text-xs font-semibold"
    >
      <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" aria-hidden="true" />
      <span>{toastMessage}</span>
    </div>
  );
};
