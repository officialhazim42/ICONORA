import { useEffect, useState } from 'react';
import { Check, FolderPlus, Plus, X } from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';

export function CollectionPickerModal() {
  const {
    pickerIconId,
    setPickerIconId,
    personalCollections,
    createPersonalCollection,
    toggleIconInCollection,
  } = useLibrary();

  const [newName, setNewName] = useState('');

  useEffect(() => {
    if (!pickerIconId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPickerIconId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pickerIconId, setPickerIconId]);

  if (!pickerIconId) return null;

  const iconName = pickerIconId.split(':')[1] || pickerIconId;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    createPersonalCollection(newName, '', pickerIconId);
    setNewName('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Add icon to personal collection"
      onClick={(e) => {
        if (e.target === e.currentTarget) setPickerIconId(null);
      }}
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] shadow-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Save to Collection
            </h2>
            <p className="text-xs font-mono text-slate-500 dark:text-slate-400">{iconName}</p>
          </div>
          <button
            type="button"
            onClick={() => setPickerIconId(null)}
            aria-label="Close collection picker"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleCreate} className="flex gap-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New collection name..."
            aria-label="New collection name"
            className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#FAFAFB] dark:bg-[#0B0E15] text-xs focus:border-blue-500 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create</span>
          </button>
        </form>

        <div className="space-y-1.5 max-h-60 overflow-y-auto">
          {personalCollections.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
              Create your first personal collection above to organize icons by project.
            </p>
          ) : (
            personalCollections.map((col) => {
              const has = col.iconIds.includes(pickerIconId);
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => toggleIconInCollection(col.id, pickerIconId)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    has
                      ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FolderPlus className="w-4 h-4 text-slate-400 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                        {col.name}
                      </div>
                      <div className="text-[11px] font-mono tabular-nums text-slate-500">
                        {col.iconIds.length} icons
                      </div>
                    </div>
                  </div>
                  <span
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                      has
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {has && <Check className="w-3.5 h-3.5" />}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
