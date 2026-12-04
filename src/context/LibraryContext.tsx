import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  CollectionInfo,
  IconRecord,
  PersonalCollection,
  RegistryData,
} from '../types/icon';
import {
  buildCollectionsMap,
  loadAllIconRecords,
  loadRegistry,
} from '../services/iconEngine';
import { idbUserGet, idbUserSet } from '../services/indexedDbService';

interface ToastMessage {
  id: number;
  text: string;
}

interface LibraryContextValue {
  registry: RegistryData | null;
  collectionsById: Record<string, CollectionInfo>;
  records: IconRecord[] | null;
  indexLoading: boolean;
  ensureIndexLoaded: () => Promise<IconRecord[]>;
  favorites: string[];
  isFavorite: (iconId: string) => boolean;
  toggleFavorite: (iconId: string) => void;
  clearFavorites: () => void;
  personalCollections: PersonalCollection[];
  createPersonalCollection: (name: string, description?: string, initialIconId?: string) => PersonalCollection;
  renamePersonalCollection: (id: string, name: string, description?: string) => void;
  deletePersonalCollection: (id: string) => void;
  toggleIconInCollection: (collectionId: string, iconId: string) => void;
  importPersonalCollections: (rawJson: string) => { importedCount: number; error?: string };
  recentIcons: string[];
  addRecentIcon: (iconId: string) => void;
  searchHistory: string[];
  addSearchHistory: (term: string) => void;
  clearSearchHistory: () => void;
  compareIds: string[];
  toggleCompareIcon: (iconId: string) => void;
  clearCompare: () => void;
  pickerIconId: string | null;
  setPickerIconId: (iconId: string | null) => void;
  notify: (text: string) => void;
  searchModalOpen: boolean;
  setSearchModalOpen: (open: boolean) => void;
}

const LibraryContext = createContext<LibraryContextValue | null>(null);

function normalizeLegacyIds(ids: string[]): string[] {
  return ids.map((id) => (id.includes(':') ? id : `lucide:${id}`));
}

export function LibraryProvider({ children }: { children: React.ReactNode }) {
  const [registry, setRegistry] = useState<RegistryData | null>(null);
  const [records, setRecords] = useState<IconRecord[] | null>(null);
  const [indexLoading, setIndexLoading] = useState(false);

  const [favorites, setFavorites] = useState<string[]>([]);
  const [personalCollections, setPersonalCollections] = useState<PersonalCollection[]>([]);
  const [recentIcons, setRecentIcons] = useState<string[]>([]);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [pickerIconId, setPickerIconId] = useState<string | null>(null);

  useEffect(() => {
    loadRegistry()
      .then((reg) => setRegistry(reg))
      .catch(() => {
        // handled cleanly in UI
      });

    Promise.all([
      idbUserGet<string[]>('favorites'),
      idbUserGet<PersonalCollection[]>('collections'),
      idbUserGet<string[]>('recent'),
      idbUserGet<string[]>('search-history'),
    ]).then(([favs, cols, recents, history]) => {
      if (Array.isArray(favs)) {
        setFavorites(normalizeLegacyIds(favs.filter((x) => typeof x === 'string')));
      } else {
        try {
          const legacyFavs = JSON.parse(localStorage.getItem('iconora-favorites-v1') || '[]');
          if (Array.isArray(legacyFavs)) {
            setFavorites(normalizeLegacyIds(legacyFavs.filter((x) => typeof x === 'string')));
          }
        } catch {
          // ignore
        }
      }

      if (Array.isArray(cols)) {
        setPersonalCollections(cols);
      }
      if (Array.isArray(recents)) {
        setRecentIcons(normalizeLegacyIds(recents.filter((x) => typeof x === 'string')));
      }
      if (Array.isArray(history)) {
        setSearchHistory(history.filter((x) => typeof x === 'string'));
      }
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    idbUserSet('favorites', favorites);
  }, [favorites, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    idbUserSet('collections', personalCollections);
  }, [personalCollections, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    idbUserSet('recent', recentIcons);
  }, [recentIcons, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    idbUserSet('search-history', searchHistory);
  }, [searchHistory, hydrated]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const ensureIndexLoaded = useCallback(async () => {
    if (records) return records;
    setIndexLoading(true);
    try {
      const loaded = await loadAllIconRecords();
      setRecords(loaded);
      return loaded;
    } finally {
      setIndexLoading(false);
    }
  }, [records]);

  const notify = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { id, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2500);
  }, []);

  const isFavorite = useCallback((iconId: string) => favorites.includes(iconId), [favorites]);

  const toggleFavorite = useCallback(
    (iconId: string) => {
      setFavorites((prev) => {
        const exists = prev.includes(iconId);
        const label = iconId.split(':')[1] || iconId;
        notify(exists ? `Removed "${label}" from favorites` : `Saved "${label}" to favorites`);
        return exists ? prev.filter((id) => id !== iconId) : [iconId, ...prev];
      });
    },
    [notify]
  );

  const clearFavorites = useCallback(() => {
    setFavorites([]);
    notify('Cleared all favorite icons');
  }, [notify]);

  const createPersonalCollection = useCallback(
    (name: string, description = '', initialIconId?: string) => {
      const cleanName = name.trim().slice(0, 60) || 'Untitled Collection';
      const col: PersonalCollection = {
        id: `col_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        name: cleanName,
        description: description.trim().slice(0, 200),
        iconIds: initialIconId ? [initialIconId] : [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      setPersonalCollections((prev) => [col, ...prev]);
      notify(`Created collection "${cleanName}"`);
      return col;
    },
    [notify]
  );

  const renamePersonalCollection = useCallback(
    (id: string, name: string, description?: string) => {
      const cleanName = name.trim().slice(0, 60);
      if (!cleanName) return;
      setPersonalCollections((prev) =>
        prev.map((c) =>
          c.id === id
            ? {
                ...c,
                name: cleanName,
                description: description !== undefined ? description.trim().slice(0, 200) : c.description,
                updatedAt: Date.now(),
              }
            : c
        )
      );
      notify(`Updated collection "${cleanName}"`);
    },
    [notify]
  );

  const deletePersonalCollection = useCallback(
    (id: string) => {
      setPersonalCollections((prev) => prev.filter((c) => c.id !== id));
      notify('Deleted collection');
    },
    [notify]
  );

  const toggleIconInCollection = useCallback(
    (collectionId: string, iconId: string) => {
      setPersonalCollections((prev) =>
        prev.map((c) => {
          if (c.id !== collectionId) return c;
          const exists = c.iconIds.includes(iconId);
          notify(
            exists ? `Removed from "${c.name}"` : `Added to "${c.name}"`
          );
          return {
            ...c,
            iconIds: exists ? c.iconIds.filter((x) => x !== iconId) : [iconId, ...c.iconIds],
            updatedAt: Date.now(),
          };
        })
      );
    },
    [notify]
  );

  const importPersonalCollections = useCallback(
    (rawJson: string): { importedCount: number; error?: string } => {
      try {
        const parsed = JSON.parse(rawJson);
        const list = Array.isArray(parsed) ? parsed : [parsed];
        const valid: PersonalCollection[] = [];
        for (const item of list) {
          if (!item || typeof item !== 'object') continue;
          if (typeof item.name !== 'string' || !Array.isArray(item.iconIds)) continue;
          const safeIcons = item.iconIds
            .filter((id: unknown): id is string => typeof id === 'string' && /^[a-z0-9-]+:[\w\-/]+$/i.test(id))
            .slice(0, 1000);
          valid.push({
            id: `col_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
            name: item.name.trim().slice(0, 60) || 'Imported Collection',
            description: typeof item.description === 'string' ? item.description.trim().slice(0, 200) : '',
            iconIds: Array.from(new Set(safeIcons)),
            createdAt: Date.now(),
            updatedAt: Date.now(),
          });
        }
        if (valid.length === 0) {
          return { importedCount: 0, error: 'No valid collection objects found in JSON file.' };
        }
        setPersonalCollections((prev) => [...valid, ...prev]);
        notify(`Imported ${valid.length} ${valid.length === 1 ? 'collection' : 'collections'}`);
        return { importedCount: valid.length };
      } catch {
        return { importedCount: 0, error: 'Invalid JSON file format.' };
      }
    },
    [notify]
  );

  const addRecentIcon = useCallback((iconId: string) => {
    setRecentIcons((prev) => [iconId, ...prev.filter((id) => id !== iconId)].slice(0, 20));
  }, []);

  const addSearchHistory = useCallback((term: string) => {
    const clean = term.trim();
    if (clean.length < 2) return;
    setSearchHistory((prev) => [clean, ...prev.filter((t) => t !== clean)].slice(0, 10));
  }, []);

  const clearSearchHistory = useCallback(() => {
    setSearchHistory([]);
  }, []);

  const toggleCompareIcon = useCallback(
    (iconId: string) => {
      setCompareIds((prev) => {
        if (prev.includes(iconId)) return prev.filter((id) => id !== iconId);
        if (prev.length >= 4) {
          notify('Compare tray supports up to 4 icons');
          return prev;
        }
        return [...prev, iconId];
      });
    },
    [notify]
  );

  const clearCompare = useCallback(() => setCompareIds([]), []);

  const collectionsById = useMemo(() => buildCollectionsMap(registry), [registry]);

  return (
    <LibraryContext.Provider
      value={{
        registry,
        collectionsById,
        records,
        indexLoading,
        ensureIndexLoaded,
        favorites,
        isFavorite,
        toggleFavorite,
        clearFavorites,
        personalCollections,
        createPersonalCollection,
        renamePersonalCollection,
        deletePersonalCollection,
        toggleIconInCollection,
        importPersonalCollections,
        recentIcons,
        addRecentIcon,
        searchHistory,
        addSearchHistory,
        clearSearchHistory,
        compareIds,
        toggleCompareIcon,
        clearCompare,
        pickerIconId,
        setPickerIconId,
        notify,
        searchModalOpen,
        setSearchModalOpen,
      }}
    >
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-20 sm:bottom-5 right-4 sm:right-5 z-50 flex flex-col gap-2 pointer-events-none"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto px-4 py-2.5 rounded-lg bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 text-xs font-medium shadow-lg border border-slate-800 dark:border-slate-200"
          >
            {t.text}
          </div>
        ))}
      </div>
    </LibraryContext.Provider>
  );
}

export function useLibrary() {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error('useLibrary must be used within LibraryProvider');
  return ctx;
}
