import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Download,
  Edit3,
  FileJson,
  FolderPlus,
  Heart,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { IconRecord, IconSvgData, PersonalCollection } from '../types/icon';
import { ensureIconSvg, getIconRecordById } from '../services/iconEngine';
import { downloadIconsZip, downloadSvgFile } from '../utils/svgSanitizer';
import { usePageMeta } from '../seo/seoConfig';
import { useLibrary } from '../context/LibraryContext';
import { IconRenderer } from '../components/IconRenderer';
import { IconDetailDrawer } from '../components/IconDetailDrawer';

export function MyCollectionsPage() {
  const {
    favorites,
    toggleFavorite,
    clearFavorites,
    personalCollections,
    createPersonalCollection,
    renamePersonalCollection,
    deletePersonalCollection,
    toggleIconInCollection,
    importPersonalCollections,
    collectionsById,
    ensureIndexLoaded,
    addRecentIcon,
    notify,
  } = useLibrary();

  const [tab, setTab] = useState<'favorites' | 'collections'>('collections');
  const [resolvedMap, setResolvedMap] = useState<Record<string, IconRecord>>({});
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [confirmClearFavs, setConfirmClearFavs] = useState(false);
  const [selectedIcon, setSelectedIcon] = useState<IconRecord | null>(null);
  const [exporting, setExporting] = useState(false);

  usePageMeta({
    title: 'Personal Collections & Saved Favorites — Iconora',
    description:
      'Organize favorite icons into personal collections, rename or export ZIP/JSON bundles, and import saved icon kits locally.',
    canonicalPath: '/my-collections',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Saved & Collections', path: '/my-collections' },
    ],
  });

  useEffect(() => {
    const allIds = new Set<string>(favorites);
    for (const col of personalCollections) {
      for (const id of col.iconIds) allIds.add(id);
    }
    if (allIds.size === 0) return;

    ensureIndexLoaded()
      .then(async () => {
        const next: Record<string, IconRecord> = {};
        for (const id of allIds) {
          const rec = await getIconRecordById(id);
          if (rec) next[id] = rec;
        }
        setResolvedMap(next);
      })
      .catch(() => {});
  }, [favorites, personalCollections, ensureIndexLoaded]);

  const handleZipList = async (ids: string[], filename: string) => {
    if (ids.length === 0) return;
    setExporting(true);
    try {
      const items: Array<{ icon: IconRecord; svgData: IconSvgData }> = [];
      for (const id of ids) {
        const rec = resolvedMap[id] || (await getIconRecordById(id));
        if (!rec) continue;
        const svgData = await ensureIconSvg(rec.collectionId, rec.name);
        if (svgData) items.push({ icon: rec, svgData });
      }
      if (items.length > 0) {
        await downloadIconsZip(items, collectionsById, {}, filename);
        notify(`Exported ${items.length} icons as ZIP`);
      }
    } finally {
      setExporting(false);
    }
  };

  const handleExportCollectionJson = (col: PersonalCollection) => {
    const blob = new Blob([JSON.stringify(col, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${col.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    notify(`Exported "${col.name}" as JSON`);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importPersonalCollections(String(reader.result || ''));
      if (res.error) notify(res.error);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    createPersonalCollection(newName, newDesc);
    setNewName('');
    setNewDesc('');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            Saved &amp; Personal Collections
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Stored privately in your browser (IndexedDB &amp; localStorage) — no account required.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] text-xs font-semibold cursor-pointer hover:border-slate-300">
            <Upload className="w-3.5 h-3.5" />
            <span>Import JSON</span>
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleImportFile}
              className="sr-only"
            />
          </label>
        </div>
      </div>

      <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-fit">
        <button
          type="button"
          onClick={() => setTab('collections')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
            tab === 'collections'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          Personal Collections ({personalCollections.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('favorites')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
            tab === 'favorites'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          Favorites ({favorites.length})
        </button>
      </div>

      {tab === 'collections' ? (
        <div className="space-y-6">
          <form
            onSubmit={handleCreate}
            className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] grid sm:grid-cols-12 gap-3 items-end"
          >
            <div className="sm:col-span-4 space-y-1">
              <label htmlFor="col-name" className="block text-xs font-medium">
                Collection Name
              </label>
              <input
                id="col-name"
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. SaaS Dashboard Kit"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#FAFAFB] dark:bg-[#0B0E15] text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-6 space-y-1">
              <label htmlFor="col-desc" className="block text-xs font-medium">
                Description (Optional)
              </label>
              <input
                id="col-desc"
                type="text"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Icons for navigation, billing, and user profiles"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#FAFAFB] dark:bg-[#0B0E15] text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Create</span>
              </button>
            </div>
          </form>

          {personalCollections.length === 0 ? (
            <div className="py-16 px-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] text-center space-y-3">
              <FolderPlus className="w-8 h-8 text-slate-400 mx-auto" />
              <h2 className="text-lg font-semibold">No personal collections yet</h2>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Create a collection above or click &ldquo;Add to Collection&rdquo; on any icon in the
                Explorer.
              </p>
              <Link
                to="/icons"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold"
              >
                <span>Explore Icons</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {personalCollections.map((col) => (
                <div
                  key={col.id}
                  className="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    {editingId === col.id ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="px-3 py-1.5 rounded-lg border border-blue-500 bg-white dark:bg-slate-900 text-sm"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            renamePersonalCollection(col.id, editName);
                            setEditingId(null);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <div>
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                          {col.name}
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {col.iconIds.length} icons
                          {col.description ? ` · ${col.description}` : ''}
                        </p>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(col.id);
                          setEditName(col.name);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-medium cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Rename</span>
                      </button>
                      <button
                        type="button"
                        disabled={col.iconIds.length === 0 || exporting}
                        onClick={() =>
                          handleZipList(col.iconIds, `${col.name.toLowerCase().replace(/\s+/g, '-')}.zip`)
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-40"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>ZIP</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExportCollectionJson(col)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-medium cursor-pointer"
                      >
                        <FileJson className="w-3.5 h-3.5" />
                        <span>JSON</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deletePersonalCollection(col.id)}
                        aria-label={`Delete ${col.name}`}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {col.iconIds.length === 0 ? (
                    <p className="text-xs text-slate-500 py-3">
                      This collection is empty. Add icons from the Explorer.
                    </p>
                  ) : (
                    <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2">
                      {col.iconIds.map((id) => {
                        const rec = resolvedMap[id];
                        const [cId, iName] = id.split(':');
                        return (
                          <div
                            key={id}
                            className="group relative p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#FAFAFB] dark:bg-[#0B0E15] flex flex-col items-center gap-1.5"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                if (rec) {
                                  addRecentIcon(rec.id);
                                  setSelectedIcon(rec);
                                }
                              }}
                              className="cursor-pointer"
                            >
                              <IconRenderer
                                collectionId={cId}
                                name={iName}
                                renderMode={rec?.renderMode || 'stroke'}
                                size={22}
                              />
                            </button>
                            <span className="text-[10px] font-mono text-slate-500 truncate w-full text-center">
                              {iName}
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleIconInCollection(col.id, id)}
                              aria-label={`Remove ${iName} from ${col.name}`}
                              className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 p-0.5 rounded text-slate-400 hover:text-rose-500 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {favorites.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={exporting}
                  onClick={() => handleZipList(favorites, 'iconora-favorites.zip')}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{exporting ? 'Creating ZIP...' : 'Download All as ZIP'}</span>
                </button>
              </div>

              {confirmClearFavs ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      clearFavorites();
                      setConfirmClearFavs(false);
                    }}
                    className="px-3 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    Confirm Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearFavs(false)}
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClearFavs(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-rose-600 text-xs font-semibold cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear Favorites</span>
                </button>
              )}
            </div>
          )}

          {favorites.length === 0 ? (
            <div className="py-16 px-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] text-center space-y-3">
              <Heart className="w-8 h-8 text-slate-400 mx-auto" />
              <h2 className="text-lg font-semibold">No favorites saved yet</h2>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Tap the heart icon on any icon across the 21 collections to bookmark it here.
              </p>
              <Link
                to="/icons"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold"
              >
                <span>Browse Icon Explorer</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
              {favorites.map((id) => {
                const rec = resolvedMap[id];
                const [cId, iName] = id.split(':');
                return (
                  <div
                    key={id}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] flex flex-col items-center gap-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (rec) {
                          addRecentIcon(rec.id);
                          setSelectedIcon(rec);
                        }
                      }}
                      className="cursor-pointer flex flex-col items-center gap-2 w-full"
                    >
                      <IconRenderer
                        collectionId={cId}
                        name={iName}
                        renderMode={rec?.renderMode || 'stroke'}
                        size={26}
                      />
                      <span className="text-[11px] font-mono text-slate-600 dark:text-slate-300 truncate w-full text-center">
                        {iName}
                      </span>
                    </button>
                    <div className="flex items-center gap-2 pt-1 border-t border-slate-100 dark:border-slate-800 w-full justify-center">
                      <button
                        type="button"
                        onClick={async () => {
                          if (!rec) return;
                          const svg = await ensureIconSvg(rec.collectionId, rec.name);
                          if (svg) {
                            downloadSvgFile(rec, svg);
                            notify(`Downloaded ${rec.name}.svg`);
                          }
                        }}
                        aria-label={`Download ${iName}`}
                        className="p-1 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(id)}
                        aria-label={`Remove ${iName} from favorites`}
                        className="p-1 text-rose-500 cursor-pointer"
                      >
                        <Heart className="w-3.5 h-3.5 fill-current" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      <IconDetailDrawer
        icon={selectedIcon}
        onClose={() => setSelectedIcon(null)}
        onSelectIcon={(next) => {
          addRecentIcon(next.id);
          setSelectedIcon(next);
        }}
      />
    </div>
  );
}
