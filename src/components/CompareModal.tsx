import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, X } from 'lucide-react';
import { IconRecord } from '../types/icon';
import { getIconRecordById } from '../services/iconEngine';
import { useLibrary } from '../context/LibraryContext';
import { IconRenderer } from './IconRenderer';

export function CompareModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { compareIds, toggleCompareIcon, clearCompare, collectionsById } = useLibrary();
  const [items, setItems] = useState<IconRecord[]>([]);
  const [previewSize, setPreviewSize] = useState(48);
  const [strokeWidth, setStrokeWidth] = useState(2);

  useEffect(() => {
    if (!open) return;
    Promise.all(compareIds.map((id) => getIconRecordById(id))).then((resolved) => {
      setItems(resolved.filter((x): x is IconRecord => Boolean(x)));
    });
  }, [open, compareIds]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Compare icon styles"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] shadow-2xl p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Side-by-Side Icon Comparison
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Compare proportions, stroke weight, and visual weight across collections.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <button
                type="button"
                onClick={clearCompare}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close comparison dialog"
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 text-xs">
          <div className="flex items-center gap-2">
            <label htmlFor="cmp-size" className="font-medium">
              Size ({previewSize}px)
            </label>
            <input
              id="cmp-size"
              type="range"
              min={20}
              max={96}
              step={4}
              value={previewSize}
              onChange={(e) => setPreviewSize(Number(e.target.value))}
              className="accent-blue-600 cursor-pointer"
            />
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="cmp-stroke" className="font-medium">
              Stroke ({strokeWidth}px)
            </label>
            <input
              id="cmp-stroke"
              type="range"
              min={1}
              max={3}
              step={0.25}
              value={strokeWidth}
              onChange={(e) => setStrokeWidth(Number(e.target.value))}
              className="accent-blue-600 cursor-pointer"
            />
          </div>
        </div>

        {items.length === 0 ? (
          <p className="py-12 text-center text-sm text-slate-500">
            Select icons with the Compare button in the Icon Explorer to inspect them side by side.
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {items.map((item) => {
              const col = collectionsById[item.collectionId];
              return (
                <div
                  key={item.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#FAFAFB] dark:bg-[#0B0E15] flex flex-col justify-between gap-4"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-blue-600 dark:text-blue-400 truncate">
                      {col?.name || item.collectionId}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleCompareIcon(item.id)}
                      aria-label={`Remove ${item.name} from compare`}
                      className="text-slate-400 hover:text-rose-500 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="h-32 rounded-lg bg-white dark:bg-[#11151E] border border-slate-200/80 dark:border-slate-800 flex items-center justify-center">
                    <IconRenderer
                      collectionId={item.collectionId}
                      name={item.name}
                      renderMode={item.renderMode}
                      size={previewSize}
                      strokeWidth={strokeWidth}
                      className="text-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="space-y-1 text-xs">
                    <Link
                      to={`/icons/${encodeURIComponent(item.collectionId)}/${encodeURIComponent(item.name)}`}
                      onClick={onClose}
                      className="font-mono font-semibold text-slate-900 dark:text-white hover:underline block truncate"
                    >
                      {item.name}
                    </Link>
                    <div className="text-[11px] text-slate-500">
                      {item.style} · {item.renderMode} · {col?.licenseSpdx}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
