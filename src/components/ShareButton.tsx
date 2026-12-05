import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, Mail, Share2, Smartphone, X } from 'lucide-react';
import { SITE_SEO } from '../seo/seoConfig';
import { IconoraLogo } from './IconoraLogo';

interface ShareButtonProps {
  title?: string;
  description?: string;
  path?: string;
  compact?: boolean;
  className?: string;
}

export function ShareButton({
  title,
  description,
  path,
  compact = false,
  className = '',
}: ShareButtonProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [nativeFeedback, setNativeFeedback] = useState<string | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const shareUrl = path
    ? `${SITE_SEO.siteUrl}${path}`
    : typeof window !== 'undefined'
      ? `${SITE_SEO.siteUrl}${window.location.pathname}${window.location.search}`
      : SITE_SEO.siteUrl;

  const shareTitle = title || 'Iconora – Beautiful Icons.';
  const shareDescription =
    description || 'Discover and customize beautiful SVG icons with Iconora.';

  useEffect(() => {
    if (!open) return;
    setNativeFeedback(null);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.setTimeout(() => closeBtnRef.current?.focus(), 20);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const handleClose = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      try {
        const input = document.createElement('input');
        input.value = shareUrl;
        input.setAttribute('readonly', '');
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2400);
      } catch {
        setNativeFeedback('Unable to copy automatically. Please copy the URL from the preview.');
      }
    }
  };

  const handleNativeShare = async () => {
    const shareData = {
      title: 'Iconora – Beautiful Icons.',
      text: 'Discover and customize beautiful SVG icons with Iconora.',
      url: shareUrl,
    };

    if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
      setNativeFeedback('Native device sharing is not supported in this browser. Use Copy Link or a platform below.');
      return;
    }

    if (typeof navigator.canShare === 'function' && !navigator.canShare(shareData)) {
      setNativeFeedback('This content cannot be shared natively on this device.');
      return;
    }

    try {
      await navigator.share(shareData);
      setOpen(false);
    } catch (err) {
      if (err instanceof Error && err.name !== 'AbortError') {
        setNativeFeedback('Native sharing failed. Please use Copy Link or a platform below.');
      }
    }
  };

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(shareTitle);
  const encodedBody = encodeURIComponent(`${shareTitle} — ${shareDescription}`);

  const socialTargets = [
    {
      name: 'WhatsApp',
      href: `https://wa.me/?text=${encodeURIComponent(`${shareTitle}\n${shareDescription}\n${shareUrl}`)}`,
      bg: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
      icon: (
        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
          <path d="M12.03 2a10 10 0 0 0-8.57 15.16L2 22l4.98-1.39A10 10 0 1 0 12.03 2Zm5.82 14.12c-.25.7-1.44 1.34-2 1.42-.52.08-1.18.11-1.9-.12-.44-.14-1-.33-1.72-.64-3.02-1.3-5-4.34-5.15-4.54-.15-.2-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.05-2.52.28-.3.6-.38.8-.38h.58c.19 0 .44-.07.69.53.25.6.86 2.1.94 2.25.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.53-.15.15-.3.31-.13.61.18.3.78 1.29 1.68 2.09 1.15 1.03 2.13 1.35 2.43 1.5.3.15.48.13.65-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.68-.15.28.1 1.76.83 2.06.98.3.15.5.23.58.35.07.13.07.73-.18 1.43Z" />
        </svg>
      ),
    },
    {
      name: 'Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      bg: 'bg-blue-600/12 text-blue-600 dark:text-blue-400 border-blue-600/20',
      icon: (
        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
          <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.87.24-1.46 1.5-1.46H16.7V4.95c-.3-.04-1.32-.13-2.5-.13-2.48 0-4.18 1.51-4.18 4.29V11H7.3v3h2.72v8h3.48Z" />
        </svg>
      ),
    },
    {
      name: 'X',
      href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
      bg: 'bg-slate-500/12 text-slate-900 dark:text-white border-slate-500/25',
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
        </svg>
      ),
    },
    {
      name: 'LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      bg: 'bg-sky-600/12 text-sky-700 dark:text-sky-400 border-sky-600/20',
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5a1.97 1.97 0 1 0 0 3.94 1.97 1.97 0 0 0 0-3.94ZM20.44 13.02c0-3.03-1.62-4.77-4.25-4.77-1.96 0-2.84 1.08-3.33 1.84V8.5H9.5c.04.95 0 11 0 11h3.36v-6.14c0-.33.02-.66.12-.9.26-.66.86-1.34 1.86-1.34 1.31 0 1.84 1 1.84 2.47v5.91h3.36v-6.48h.4Z" />
        </svg>
      ),
    },
    {
      name: 'Telegram',
      href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedBody}`,
      bg: 'bg-cyan-500/12 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',
      icon: (
        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
          <path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42Z" />
        </svg>
      ),
    },
    {
      name: 'Email',
      href: `mailto:?subject=${encodedTitle}&body=${encodeURIComponent(`${shareDescription}\n\n${shareUrl}`)}`,
      bg: 'bg-amber-500/12 text-amber-600 dark:text-amber-400 border-amber-500/20',
      icon: <Mail className="w-5 h-5" aria-hidden="true" />,
    },
  ];

  const modal =
    open && typeof document !== 'undefined'
      ? createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="share-iconora-title"
            aria-describedby="share-iconora-desc"
            onClick={(e) => {
              if (e.target === e.currentTarget) handleClose();
            }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-slate-950/65 backdrop-blur-sm animate-[fadeIn_160ms_ease-out]"
          >
            <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] text-slate-900 dark:text-slate-100 shadow-2xl overflow-hidden max-h-[92dvh] flex flex-col">
              {/* Mobile drag indicator */}
              <div className="sm:hidden flex justify-center pt-2.5 pb-1" aria-hidden="true">
                <span className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
              </div>

              {/* Header */}
              <div className="flex items-start justify-between gap-3 px-5 pt-4 sm:pt-5 pb-3 border-b border-slate-200/80 dark:border-slate-800/80">
                <div className="min-w-0">
                  <h2 id="share-iconora-title" className="text-lg font-bold tracking-tight">
                    Share Iconora
                  </h2>
                  <p id="share-iconora-desc" className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                    Share your favorite icon discovery platform with friends, developers and
                    creators.
                  </p>
                </div>
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={handleClose}
                  aria-label="Close share dialog"
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Body */}
              <div className="p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-5 space-y-5 overflow-y-auto">
                {/* Share Preview Card */}
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0B0E15] overflow-hidden">
                  <div className="aspect-[1200/630] w-full bg-slate-950 overflow-hidden">
                    <img
                      src="/og-image.png"
                      alt="Iconora social preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-3.5 flex items-center gap-3">
                    <IconoraLogo size={32} className="shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {SITE_SEO.siteName}
                        </span>
                        <span className="text-[11px] font-mono text-blue-600 dark:text-blue-400 truncate">
                          iconora.surge.sh
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
                        {SITE_SEO.tagline}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Copy Link */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 p-1.5 pl-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E15]">
                    <span className="text-xs font-mono text-slate-600 dark:text-slate-300 truncate flex-1">
                      {shareUrl}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className={`min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer shrink-0 ${
                        copied
                          ? 'bg-emerald-600 text-white scale-[1.02]'
                          : 'bg-blue-600 hover:bg-blue-700 text-white'
                      }`}
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Link copied successfully!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Link</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Social Sharing Grid */}
                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Share via Platform
                  </p>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                    {socialTargets.map((t) => (
                      <a
                        key={t.name}
                        href={t.href}
                        target={t.name === 'Email' ? undefined : '_blank'}
                        rel={t.name === 'Email' ? undefined : 'noopener noreferrer'}
                        onClick={() => setOpen(false)}
                        className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E121B] hover:border-blue-500/50 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors min-h-[72px]"
                      >
                        <span
                          className={`w-9 h-9 rounded-xl border flex items-center justify-center ${t.bg}`}
                        >
                          {t.icon}
                        </span>
                        <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                          {t.name}
                        </span>
                      </a>
                    ))}

                    <button
                      type="button"
                      onClick={handleNativeShare}
                      className="col-span-3 sm:col-span-2 flex items-center justify-center gap-2 p-3 rounded-xl border border-blue-500/30 bg-blue-50/70 dark:bg-blue-950/30 hover:bg-blue-100/80 dark:hover:bg-blue-950/50 text-blue-700 dark:text-blue-300 transition-colors min-h-[56px] sm:min-h-[72px] cursor-pointer"
                    >
                      <Smartphone className="w-4 h-4 shrink-0" />
                      <span className="text-xs font-semibold">Native Device Share</span>
                    </button>
                  </div>

                  {nativeFeedback && (
                    <p
                      role="status"
                      className="text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 px-3 py-2 rounded-xl"
                    >
                      {nativeFeedback}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Share Iconora"
        className={
          compact
            ? `inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors cursor-pointer shrink-0 ${className}`
            : `inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500/50 transition-colors cursor-pointer whitespace-nowrap ${className}`
        }
      >
        <Share2 className="w-4 h-4" />
        {!compact && <span>Share</span>}
      </button>
      {modal}
    </>
  );
}
