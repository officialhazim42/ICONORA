import { useEffect } from 'react';
import { X } from 'lucide-react';
import { IconRecord } from '../types/icon';
import { IconDetailContent } from './IconDetailContent';

interface IconDetailDrawerProps {
  icon: IconRecord | null;
  onClose: () => void;
  onSelectIcon: (icon: IconRecord) => void;
}

export function IconDetailDrawer({ icon, onClose, onSelectIcon }: IconDetailDrawerProps) {
  useEffect(() => {
    if (!icon) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [icon, onClose]);

  if (!icon) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Icon details for ${icon.name}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-4xl h-[94vh] sm:h-auto sm:max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] shadow-2xl p-5 sm:p-7 relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close icon details"
          className="absolute top-4 right-4 p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <IconDetailContent icon={icon} onSelectIcon={onSelectIcon} />
      </div>
    </div>
  );
}
