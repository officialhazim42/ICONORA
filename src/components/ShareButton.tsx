import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Share2, X } from 'lucide-react';
import { SITE_SEO } from '../seo/seoConfig';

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
  const containerRef = useRef<HTMLDivElement>(null);

  const shareUrl = path
    ? `${SITE_SEO.siteUrl}${path}`
    : typeof window !== 'undefined'
      ? `${SITE_SEO.siteUrl}${window.location.pathname}${window.location.search}`
      : SITE_SEO.siteUrl;

  const shareTitle =
    title || (typeof document !== 'undefined' ? document.title : SITE_SEO.defaultTitle);
  const shareDescription = description || SITE_SEO.defaultDescription;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [open]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const input = document.createElement('input');
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareDescription,
          url: shareUrl,
        });
        setOpen(false);
      } catch {
        // User cancelled or native share failed; keep menu open
      }
    }
  };

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(`${shareTitle} — ${shareDescription}`);

  const targets = [
    {
      name: 'WhatsApp',
      href: `https://wa.me/?text=${encodeURIComponent(`${shareTitle}\n${shareUrl}`)}`,
      badge: 'WA',
      color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10',
    },
    {
      name: 'X (Twitter)',
      href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodeURIComponent(shareTitle)}`,
      badge: 'X',
      color: 'text-slate-900 dark:text-white bg-slate-500/10',
    },
    {
      name: 'LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      badge: 'in',
      color: 'text-blue-700 dark:text-blue-400 bg-blue-500/10',
    },
    {
      name: 'Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedText}`,
      badge: 'f',
      color: 'text-blue-600 dark:text-blue-400 bg-blue-500/10',
    },
  ];

  const supportsNativeShare = typeof navigator !== 'undefined' && Boolean(navigator.share);

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="Share this page"
        className={
          compact
            ? 'inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors cursor-pointer shrink-0'
            : 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500/50 transition-colors cursor-pointer whitespace-nowrap'
        }
      >
        <Share2 className="w-4 h-4" />
        {!compact && <span>Share</span>}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Share options"
          className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-2rem)] z-50 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] shadow-2xl p-4 space-y-3 text-slate-900 dark:text-slate-100"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-900 dark:text-white">
              Share Iconora
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close share menu"
              className="p-1 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopyLink}
            className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 hover:border-blue-500/50 text-xs font-medium transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2 truncate">
              {copied ? (
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
              ) : (
                <Copy className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
              )}
              <span className="truncate">
                {copied ? 'Link copied to clipboard!' : 'Copy link'}
              </span>
            </span>
            <span className="text-[11px] font-mono text-slate-400 shrink-0">
              {copied ? 'Copied' : 'URL'}
            </span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            {targets.map((t) => (
              <a
                key={t.name}
                href={t.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-500/50 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-xs font-medium transition-colors"
              >
                <span
                  aria-hidden="true"
                  className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold shrink-0 ${t.color}`}
                >
                  {t.badge}
                </span>
                <span className="truncate">{t.name}</span>
              </a>
            ))}
          </div>

          {supportsNativeShare && (
            <button
              type="button"
              onClick={handleNativeShare}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share via Device...</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
