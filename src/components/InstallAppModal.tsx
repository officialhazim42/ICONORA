import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, Download, Monitor, Share, Smartphone, X } from 'lucide-react';
import { IconoraLogo } from './IconoraLogo';
import { InstallPlatform } from '../pwa/usePwaInstall';

interface InstallAppModalProps {
  open: boolean;
  onClose: () => void;
  hasNativePrompt: boolean;
  platform: InstallPlatform;
  onInstall: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
}

export function InstallAppModal({
  open,
  onClose,
  hasNativePrompt,
  platform,
  onInstall,
}: InstallAppModalProps) {
  const [installing, setInstalling] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    setStatusMessage(null);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    window.setTimeout(() => closeBtnRef.current?.focus(), 20);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  const handleInstallClick = async () => {
    if (!hasNativePrompt) return;
    setInstalling(true);
    const result = await onInstall();
    setInstalling(false);
    if (result === 'accepted') {
      setStatusMessage('Iconora is being installed on your device!');
      window.setTimeout(onClose, 1200);
    } else if (result === 'dismissed') {
      setStatusMessage('Installation was cancelled. You can install anytime from the header.');
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="install-iconora-title"
      aria-describedby="install-iconora-desc"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-slate-950/65 backdrop-blur-sm animate-[fadeIn_160ms_ease-out]"
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] text-slate-900 dark:text-slate-100 shadow-2xl overflow-hidden max-h-[90dvh] flex flex-col">
        <div className="sm:hidden flex justify-center pt-2.5 pb-1" aria-hidden="true">
          <span className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        <div className="flex items-start justify-between gap-3 px-5 pt-4 sm:pt-5 pb-3 border-b border-slate-200/80 dark:border-slate-800/80">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-blue-700/10 border border-blue-500/25 flex items-center justify-center shrink-0 overflow-hidden">
              <IconoraLogo size={36} />
            </div>
            <div className="min-w-0">
              <h2 id="install-iconora-title" className="text-lg font-bold tracking-tight">
                Install Iconora
              </h2>
              <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                Progressive Web App
              </p>
            </div>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close install dialog"
            className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          <p id="install-iconora-desc" className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Get faster access to your favorite icon library. Install Iconora on your device and
            enjoy a dedicated app experience.
          </p>

          <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-medium text-slate-600 dark:text-slate-300">
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800">
              Standalone App
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800">
              Instant Launch
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800">
              Offline Fallback
            </div>
          </div>

          {!hasNativePrompt && platform === 'ios' && (
            <div className="p-3.5 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 space-y-2 text-xs text-slate-700 dark:text-slate-200">
              <div className="font-semibold flex items-center gap-1.5 text-blue-700 dark:text-blue-300">
                <Smartphone className="w-4 h-4" />
                <span>Install on iPhone or iPad (Safari)</span>
              </div>
              <ol className="list-decimal list-inside space-y-1 leading-relaxed">
                <li>
                  Tap the <Share className="w-3.5 h-3.5 inline mx-0.5 text-blue-600 dark:text-blue-400" />{' '}
                  <strong>Share</strong> button in Safari&rsquo;s toolbar.
                </li>
                <li>
                  Scroll down and tap <strong>&ldquo;Add to Home Screen&rdquo;</strong>.
                </li>
                <li>
                  Tap <strong>Add</strong> in the top-right corner.
                </li>
              </ol>
            </div>
          )}

          {!hasNativePrompt && platform !== 'ios' && (
            <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 space-y-2 text-xs text-slate-700 dark:text-slate-300">
              <div className="font-semibold flex items-center gap-1.5 text-slate-900 dark:text-white">
                <Monitor className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>
                  {platform === 'android'
                    ? 'Install on Android Browser'
                    : 'Install on Desktop (Chrome / Edge / Brave)'}
                </span>
              </div>
              <p className="leading-relaxed">
                {platform === 'android'
                  ? 'Open your browser menu (⋮) and tap "Install app" or "Add to Home screen".'
                  : 'Click the Install Iconora icon in the right side of your browser address bar, or open the browser menu (⋮) and choose "Install Iconora".'}
              </p>
            </div>
          )}

          {statusMessage && (
            <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 px-5 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:pb-4 border-t border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-[#0D1018]">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#11151E] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            Cancel
          </button>
          {hasNativePrompt && (
            <button
              type="button"
              disabled={installing}
              onClick={handleInstallClick}
              className="min-h-[42px] inline-flex items-center justify-center gap-2 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm cursor-pointer disabled:opacity-60"
            >
              <Download className="w-4 h-4" />
              <span>{installing ? 'Installing...' : 'Install'}</span>
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
