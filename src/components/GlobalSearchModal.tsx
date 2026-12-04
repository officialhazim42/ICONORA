import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Clock, Search, X } from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';
import { useDebounce } from '../hooks/useDebounce';
import { loadCollectionSvgChunk, searchIconRecords } from '../services/iconEngine';
import { IconRenderer } from './IconRenderer';

const SUGGESTIONS = ['arrow', 'shield', 'bitcoin', 'visa', 'react', 'home', 'rocket', 'flag'];

export function GlobalSearchModal() {
  const {
    searchModalOpen,
    setSearchModalOpen,
    records,
    ensureIndexLoaded,
    indexLoading,
    collectionsById,
    searchHistory,
    addSearchHistory,
    clearSearchHistory,
    registry,
  } = useLibrary();

  const [query, setQuery] = useState('');
  const [collectionFilter, setCollectionFilter] = useState('All');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const debouncedQuery = useDebounce(query, 100);

  useEffect(() => {
    if (searchModalOpen) {
      ensureIndexLoaded().catch(() => {});
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      setQuery('');
      setCollectionFilter('All');
    }
  }, [searchModalOpen, ensureIndexLoaded]);

  const results = useMemo(() => {
    if (!records) return [];
    return searchIconRecords(records, {
      query: debouncedQuery,
      collection: collectionFilter,
      sort: 'relevance',
    }).slice(0, 24);
  }, [records, debouncedQuery, collectionFilter]);

  useEffect(() => {
    const needed = new Set(results.map((r) => r.collectionId));
    for (const c of needed) {
      loadCollectionSvgChunk(c);
    }
  }, [results]);

  useEffect(() => {
    if (!searchModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchModalOpen(false);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => Math.min(results.length - 1, prev + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => Math.max(0, prev - 1));
      } else if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        if (query.trim()) addSearchHistory(query.trim());
        const item = results[activeIndex];
        setSearchModalOpen(false);
        navigate(`/icons/${encodeURIComponent(item.collectionId)}/${encodeURIComponent(item.name)}`);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchModalOpen, results, activeIndex, navigate, setSearchModalOpen, query, addSearchHistory]);

  if (!searchModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-12 sm:pt-20 px-3 sm:px-4 bg-slate-950/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Global multi-collection icon search"
      onClick={(e) => {
        if (e.target === e.currentTarget) setSearchModalOpen(false);
      }}
    >
      <div className="w-full max-w-3xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder={`Search ${registry?.totalIcons.toLocaleString() || '75,000+'} icons across ${registry?.collections.length || 21} collections...`}
            aria-label="Search icons across all collections"
            className="w-full bg-transparent text-sm sm:text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search query"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setSearchModalOpen(false)}
            className="px-2 py-1 text-[11px] font-mono rounded border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 cursor-pointer"
          >
            ESC
          </button>
        </div>

        {registry && (
          <div className="px-4 py-2 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center gap-1.5 overflow-x-auto bg-slate-50/70 dark:bg-slate-900/40">
            <button
              type="button"
              onClick={() => setCollectionFilter('All')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer ${
                collectionFilter === 'All'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
              }`}
            >
              All Collections
            </button>
            {registry.collections.slice(0, 12).map((col) => (
              <button
                key={col.id}
                type="button"
                onClick={() => setCollectionFilter(col.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer ${
                  collectionFilter === col.id
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                }`}
              >
                {col.name}
              </button>
            ))}
          </div>
        )}

        <div className="p-4 max-h-[58vh] overflow-y-auto space-y-4">
          {!query && searchHistory.length > 0 && (
            <div>
              <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Recent searches</span>
                </span>
                <button
                  type="button"
                  onClick={clearSearchHistory}
                  className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  Clear
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {searchHistory.map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setQuery(h)}
                    className="px-2.5 py-1 rounded-lg text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-blue-600 cursor-pointer"
                  >
                    {h}
                  </button>
                ))}
              </div>
            </div>
          )}

          {!query && (
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                Quick suggestions
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTIONS.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="px-3 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-950/60 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}

          {indexLoading && !records ? (
            <div className="py-10 text-center text-xs text-slate-500">
              Indexing 75,000+ icons across 21 collections...
            </div>
          ) : results.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                No icons matched &ldquo;{query}&rdquo;
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Try broader terms or switch collection filter back to All.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
              {results.map((icon, idx) => (
                <button
                  key={icon.id}
                  type="button"
                  onClick={() => {
                    if (query.trim()) addSearchHistory(query.trim());
                    setSearchModalOpen(false);
                    navigate(
                      `/icons/${encodeURIComponent(icon.collectionId)}/${encodeURIComponent(icon.name)}`
                    );
                  }}
                  className={`flex items-center gap-3 p-2.5 rounded-xl text-left border transition-colors cursor-pointer ${
                    idx === activeIndex
                      ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/40'
                      : 'border-transparent hover:bg-slate-100 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-center shrink-0 text-slate-800 dark:text-slate-100">
                    <IconRenderer
                      collectionId={icon.collectionId}
                      name={icon.name}
                      renderMode={icon.renderMode}
                      size={18}
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-medium font-mono text-slate-900 dark:text-slate-100 truncate">
                      {icon.name}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {collectionsById[icon.collectionId]?.name || icon.collectionId} · {icon.style}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="px-4 py-2.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>↑ ↓ and Enter to inspect</span>
          <button
            type="button"
            onClick={() => {
              if (query.trim()) addSearchHistory(query.trim());
              const params = new URLSearchParams();
              if (query.trim()) params.set('q', query.trim());
              if (collectionFilter !== 'All') params.set('collection', collectionFilter);
              setSearchModalOpen(false);
              navigate(`/icons${params.toString() ? `?${params.toString()}` : ''}`);
            }}
            className="inline-flex items-center gap-1 font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
          >
            <span>Open in Explorer</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
