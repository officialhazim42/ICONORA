import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';

interface CodeBlockProps {
  code: string;
  language?: string;
  title?: string;
  maxHeightClass?: string;
}

export function CodeBlock({
  code,
  language = 'tsx',
  title,
  maxHeightClass = 'max-h-96',
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const { notify } = useLibrary();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      notify('Code copied to clipboard');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      notify('Unable to copy automatically');
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 overflow-hidden min-w-0 w-full max-w-full">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800 bg-slate-900/80">
        <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
          <span>{title || language}</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          aria-label="Copy code snippet"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className={`p-4 overflow-auto max-w-full text-xs sm:text-[13px] leading-relaxed font-mono text-slate-200 ${maxHeightClass}`}>
        <code>{code}</code>
      </pre>
    </div>
  );
}
