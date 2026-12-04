import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Download,
  Filter,
  Layers,
  Scale,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { ALL_STYLES, IconRecord, IconSvgData } from '../types/icon';
import {
  ensureIconSvg,
  getIconRecordById,
  searchIconRecords,
} from '../services/iconEngine';
import { downloadIconsZip } from '../utils/svgSanitizer';
import { usePageMeta } from '../seo/seoConfig';
import { useDebounce } from '../hooks/useDebounce';
import { useLibrary } from '../context/LibraryContext';
import { IconRenderer } from '../components/IconRenderer';
import { VirtualizedIconGrid } from '../components/VirtualizedIconGrid';
import { IconDetailDrawer } from '../components/IconDetailDrawer';
import { CompareModal } from '../components/CompareModal';

type SortOption = 'relevance' | 'az' | 'za' | 'popular' | 'recent';
type DensityOption = 'compact' | 'comfortable' | 'spacious';

export function IconsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    registry,
    collectionsById,
    records,
    indexLoading,
    ensureIndexLoaded,
    recentIcons,
    addRecentIcon,
    compareIds,
    notify,
  } = useLibrary();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [collection, setCollection] = useState(searchParams.get('collection') || 'All');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [style, setStyle] = useState(searchParams.get('style') || 'All');
  const [sortBy, setSortBy] = useState<SortOption>('relevance');
  const [density, setDensity] = useState<DensityOption>('comfortable');
  const [strokeWidth, setStrokeWidth] = useState(1.75);

  const [selectedIcon, setSelectedIcon] = useState<IconRecord | null>(null);
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [exportingZip, setExportingZip] = useState(false);
  const [recentRecords, setRecentRecords] = useState<IconRecord[]>([]);

  const debouncedQuery = useDebounce(query, 120);

  usePageMeta({
    title:
      collection !== 'All' && collectionsById[collection]
        ? `${collectionsById[collection].name} Icons — Iconora Explorer`
        : category !== 'All'
          ? `${category} SVG Icons — Iconora Explorer`
          : `Global Icon Explorer (${registry?.totalIcons.toLocaleString() || '75,000+'}) — Iconora`,
    description:
      'Search, filter by collection, category, and style, compare vectors, and export SVG or ZIP bundles across 21 open-source icon sets.',
    canonicalPath: '/icons',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Icon Explorer', path: '/icons' },
    ],
  });

  useEffect(() => {
    ensureIndexLoaded().catch(() => {});
  }, [ensureIndexLoaded]);

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
    setCollection(searchParams.get('collection') || 'All');
    setCategory(searchParams.get('category') || 'All');
    setStyle(searchParams.get('style') || 'All');
  }, [searchParams]);

  useEffect(() => {
    if (!records || recentIcons.length === 0) return;
    Promise.all(recentIcons.slice(0, 8).map((id) => getIconRecordById(id))).then((list) => {
      setRecentRecords(list.filter((x): x is IconRecord => Boolean(x)));
    });
  }, [recentIcons, records]);

  const results = useMemo(() => {
    if (!records) return [];
    return searchIconRecords(records, {
      query: debouncedQuery,
      collection,
      category,
      style,
      sort: sortBy,
    });
  }, [records, debouncedQuery, collection, category, style, sortBy]);

  const syncUrl = (next: { q?: string; col?: string; cat?: string; st?: string }) => {
    const params = new URLSearchParams();
    const nq = next.q !== undefined ? next.q : query;
    const nc = next.col !== undefined ? next.col : collection;
    const ncat = next.cat !== undefined ? next.cat : category;
    const ns = next.st !== undefined ? next.st : style;

    if (nq.trim()) params.set('q', nq.trim());
    if (nc !== 'All') params.set('collection', nc);
    if (ncat !== 'All') params.set('category', ncat);
    if (ns !== 'All') params.set('style', ns);
    setSearchParams(params, { replace: true });
  };

  const handleOpenIcon = (icon: IconRecord) => {
    if (selectMode) {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        if (next.has(icon.id)) next.delete(icon.id);
        else next.add(icon.id);
        return next;
      });
      return;
    }
    addRecentIcon(icon.id);
    setSelectedIcon(icon);
  };

  const handleBatchZip = async () => {
    if (selectedIds.size === 0) return;
    setExportingZip(true);
    try {
      const items: Array<{ icon: IconRecord; svgData: IconSvgData }> = [];
      for (const id of selectedIds) {
        const rec = await getIconRecordById(id);
        if (!rec) continue;
        const svgData = await ensureIconSvg(rec.collectionId, rec.name);
        if (svgData) items.push({ icon: rec, svgData });
      }
      if (items.length > 0) {
        await downloadIconsZip(
          items,
          collectionsById,
          { strokeWidth },
          `iconora-selection-${items.length}.zip`
        );
        notify(`Exported ${items.length} icons with license attributions`);
      }
    } finally {
      setExportingZip(false);
    }
  };

  const clearAllFilters = () => {
    setQuery('');
    setCollection('All');
    setCategory('All');
    setStyle('All');
    setSearchParams({}, { replace: true });
  };

  const categoriesList = registry?.categories || [];

  const filterSidebarContent = (
    <div className="space-y-5">
      <div>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xs font-semibold text-slate-900 dark:text-white">Style</h2>
          {style !== 'All' && (
            <button
              type="button"
              onClick={() => {
                setStyle('All');
                syncUrl({ st: 'All' });
              }}
              className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {['All', ...ALL_STYLES].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setStyle(s);
                syncUrl({ st: s });
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                style === s
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-slate-200 dark:border-slate-800 pt-4">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xs font-semibold text-slate-900 dark:text-white">Collections</h2>
          {collection !== 'All' && (
            <button
              type="button"
              onClick={() => {
                setCollection('All');
                syncUrl({ col: 'All' });
              }}
              className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
        <div className="space-y-0.5 max-h-64 overflow-y-auto pr-1">
          <button
            type="button"
            onClick={() => {
              setCollection('All');
              syncUrl({ col: 'All' });
            }}
            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
              collection === 'All'
                ? 'bg-blue-600 text-white'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
            }`}
          >
            <span>All Collections</span>
            <span className="font-mono tabular-nums opacity-80">
              {registry?.totalIcons.toLocaleString() || '75k'}
            </span>
          </button>
          {registry?.collections.map((col) => (
            <button
              key={col.id}
              type="button"
              onClick={() => {
                setCollection(col.id);
                syncUrl({ col: col.id });
              }}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                collection === col.id
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              <span className="truncate pr-2">{col.name}</span>
              <span className="font-mono tabular-nums opacity-80 shrink-0">
                {col.count.toLocaleString()}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-slate-200 dark:border-slate-800 pt-4">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xs font-semibold text-slate-900 dark:text-white">Categories</h2>
          {category !== 'All' && (
            <button
              type="button"
              onClick={() => {
                setCategory('All');
                syncUrl({ cat: 'All' });
              }}
              className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
        <div className="space-y-0.5 max-h-60 overflow-y-auto pr-1">
          <button
            type="button"
            onClick={() => {
              setCategory('All');
              syncUrl({ cat: 'All' });
            }}
            className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
              category === 'All'
                ? 'bg-blue-600 text-white'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
            }`}
          >
            All Categories
          </button>
          {categoriesList.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                syncUrl({ cat });
              }}
              className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                category === cat
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            Global Icon Explorer
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {records ? (
              <>
                Showing{' '}
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                  {results.length.toLocaleString()}
                </span>{' '}
                of{' '}
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                  {records.length.toLocaleString()}
                </span>{' '}
                icons
              </>
            ) : (
              'Indexing 75,000+ icons across 21 open-source collections...'
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {compareIds.length > 0 && (
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-blue-600 text-blue-600 dark:text-blue-400 bg-blue-50/70 dark:bg-blue-950/40 text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <Scale className="w-3.5 h-3.5" />
              <span>Compare ({compareIds.length})</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setSelectMode((prev) => !prev);
              if (selectMode) setSelectedIds(new Set());
            }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer whitespace-nowrap ${
              selectMode
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white dark:bg-[#11151E] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{selectMode ? `Selecting (${selectedIds.size})` : 'Batch Select'}</span>
          </button>

          {selectMode && selectedIds.size > 0 && (
            <button
              type="button"
              onClick={handleBatchZip}
              disabled={exportingZip}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-900 dark:bg-white text-white dark:text-slate-900 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{exportingZip ? 'Zipping...' : `Export ZIP (${selectedIds.size})`}</span>
            </button>
          )}
        </div>
      </div>

      {recentRecords.length > 0 && (
        <div className="py-3.5 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center gap-3 overflow-x-auto">
          <span className="text-xs font-medium text-slate-500 whitespace-nowrap shrink-0">
            Recently viewed
          </span>
          <div className="flex items-center gap-1.5">
            {recentRecords.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => handleOpenIcon(entry)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] hover:border-blue-500/50 text-xs whitespace-nowrap shrink-0 cursor-pointer"
              >
                <IconRenderer
                  collectionId={entry.collectionId}
                  name={entry.name}
                  renderMode={entry.renderMode}
                  size={14}
                />
                <span className="font-mono text-[11px]">{entry.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 grid lg:grid-cols-12 gap-6 items-start">
        <aside className="hidden lg:block lg:col-span-3 sticky top-20 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E]">
          {filterSidebarContent}
        </aside>

        <div className="lg:col-span-9 space-y-5 min-w-0">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  syncUrl({ q: e.target.value });
                }}
                placeholder="Search across all 21 collections..."
                aria-label="Filter icons by name, keyword, or collection"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] text-sm focus:border-blue-500 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    syncUrl({ q: '' });
                  }}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] text-xs font-medium cursor-pointer"
              >
                <Filter className="w-4 h-4" />
                <span>Filters</span>
              </button>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort icons"
                className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] text-xs font-medium"
              >
                <option value="relevance">Sort: Relevance</option>
                <option value="popular">Popular Collections</option>
                <option value="az">Name (A–Z)</option>
                <option value="za">Name (Z–A)</option>
              </select>

              <div
                role="group"
                aria-label="Grid density"
                className="flex items-center p-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E]"
              >
                {(['compact', 'comfortable', 'spacious'] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDensity(d)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize cursor-pointer ${
                      density === d
                        ? 'bg-slate-900 dark:bg-blue-600 text-white'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-white/70 dark:bg-[#11151E]/60 text-xs">
            <div className="flex items-center gap-3">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
              <label htmlFor="exp-stroke" className="text-slate-600 dark:text-slate-400 font-medium">
                Stroke Preview:
              </label>
              <input
                id="exp-stroke"
                type="range"
                min={1}
                max={3}
                step={0.25}
                value={strokeWidth}
                onChange={(e) => setStrokeWidth(Number(e.target.value))}
                className="w-24 sm:w-32 accent-blue-600 cursor-pointer"
              />
              <span className="font-mono tabular-nums">{strokeWidth}px</span>
            </div>

            {(collection !== 'All' || category !== 'All' || style !== 'All' || query) && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-blue-600 dark:text-blue-400 font-medium hover:underline cursor-pointer"
              >
                Clear Active Filters
              </button>
            )}
          </div>

          {indexLoading && !records ? (
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
              {Array.from({ length: 24 }).map((_, i) => (
                <div
                  key={i}
                  className="h-24 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 animate-pulse"
                />
              ))}
            </div>
          ) : results.length === 0 ? (
            <div className="py-16 px-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] text-center space-y-3">
              <p className="text-base font-semibold text-slate-900 dark:text-white">
                No icons matched your active filters
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                Try broadening your search query or resetting collection, category, and style
                filters.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <VirtualizedIconGrid
              items={results}
              collectionsById={collectionsById}
              density={density}
              strokeWidth={strokeWidth}
              selectMode={selectMode}
              selectedIds={selectedIds}
              onSelectIcon={handleOpenIcon}
            />
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Filter icons"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileFilterOpen(false);
          }}
        >
          <div className="w-80 max-w-[90vw] h-full overflow-y-auto bg-white dark:bg-[#11151E] p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <span className="text-sm font-bold">Filter Icons</span>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Close filters"
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {filterSidebarContent}
          </div>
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

      <CompareModal open={compareOpen} onClose={() => setCompareOpen(false)} />
    </div>
  );
}
