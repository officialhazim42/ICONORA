import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FolderPlus,
  Globe,
  Heart,
  Image as ImageIcon,
  MapPin,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { FlagEntry, FlagsMetadata } from '../types/flag';
import { DEFAULT_CUSTOMIZATION, IconRecord, IconSvgData } from '../types/icon';
import { loadCollectionSvgChunk } from '../services/iconEngine';
import {
  buildCustomizedSvgMarkup,
  downloadPngFile,
  downloadSvgFile,
} from '../utils/svgSanitizer';
import { useLibrary } from '../context/LibraryContext';
import { usePageMeta } from '../seo/seoConfig';
import { useDebounce } from '../hooks/useDebounce';
import { IconRenderer } from '../components/IconRenderer';
import { CodeBlock } from '../components/CodeBlock';

const CONTINENTS = [
  'All',
  'Asia',
  'Africa',
  'North America',
  'South America',
  'Antarctica',
  'Europe',
  'Australia / Oceania',
  'Global',
];

const SPECIAL_CATEGORIES = [
  'All',
  'Regional / State Flags',
  'State Flags',
  'Territory Flags',
  'Dependent Territory Flags',
  'Historical Flags',
  'International Organization Flags',
];

const ALPHABET = ['All', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')];

function toIconRecord(flag: FlagEntry): IconRecord {
  return {
    id: `circle-flags:${flag.iconName}`,
    collectionId: 'circle-flags',
    name: flag.iconName,
    category: 'Flags',
    style: 'Colored',
    renderMode: 'colored',
    keywords: flag.keywords.join(' '),
  };
}

function fuzzyMatch(text: string, term: string): boolean {
  if (text.includes(term)) return true;
  if (term.length < 3) return false;
  let ti = 0;
  for (let i = 0; i < text.length && ti < term.length; i++) {
    if (text[i] === term[ti]) ti++;
  }
  return ti === term.length;
}

export function FlagsPage() {
  const { isFavorite, toggleFavorite, setPickerIconId, notify } = useLibrary();

  const [meta, setMeta] = useState<FlagsMetadata | null>(null);
  const [svgChunk, setSvgChunk] = useState<Record<string, [string, number?, number?]>>({});
  const [loading, setLoading] = useState(true);

  const [scope, setScope] = useState<'all' | 'countries' | 'regional'>('all');
  const [continent, setContinent] = useState('All');
  const [specialCat, setSpecialCat] = useState('All');
  const [letter, setLetter] = useState('All');
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 100);

  const [selectedFlag, setSelectedFlag] = useState<FlagEntry | null>(null);
  const [pngScale, setPngScale] = useState<1 | 2 | 3 | 4>(2);
  const [copiedSvg, setCopiedSvg] = useState(false);

  usePageMeta({
    title: 'Global World & Regional Flags Collection — Iconora',
    description:
      'Browse 238+ structured world country flags across all 7 continents plus regional, state, territory, historical, and organization SVG flags including Kashmir Flag (KMR).',
    canonicalPath: '/flags',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Flags Collection', path: '/flags' },
    ],
  });

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch('/collections/flags-metadata.json').then((r) => r.json() as Promise<FlagsMetadata>),
      loadCollectionSvgChunk('circle-flags'),
    ])
      .then(([flagsData, chunk]) => {
        if (cancelled) return;
        setMeta(flagsData);
        setSvgChunk(chunk);
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!selectedFlag) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedFlag(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedFlag]);

  const filtered = useMemo(() => {
    if (!meta) return [];
    const q = debouncedQuery.trim().toLowerCase();
    const terms = q ? q.split(/\s+/).filter(Boolean) : [];

    const scored: Array<{ flag: FlagEntry; score: number }> = [];

    for (const f of meta.flags) {
      const isCountry = f.type === 'sovereign' || f.type === 'observer';
      if (scope === 'countries' && !isCountry) continue;
      if (scope === 'regional' && isCountry) continue;
      if (scope === 'regional' && specialCat !== 'All' && f.category !== specialCat) continue;
      if (continent !== 'All' && f.continent !== continent) continue;
      if (letter !== 'All' && !f.name.toUpperCase().startsWith(letter)) continue;

      if (terms.length === 0) {
        scored.push({ flag: f, score: 0 });
        continue;
      }

      const nameLower = f.name.toLowerCase();
      const kwLower = f.keywords.map((k) => k.toLowerCase());
      const idMatch =
        f.customId?.toLowerCase() === q ||
        f.isoAlpha2?.toLowerCase() === q ||
        f.isoAlpha3?.toLowerCase() === q ||
        f.iconName.toLowerCase() === q;

      const haystack = [
        f.name,
        f.customId || '',
        f.isoAlpha2 || '',
        f.isoAlpha3 || '',
        f.numericCode || '',
        f.continent,
        f.countryAssociation || '',
        f.category,
        ...f.keywords,
      ]
        .join(' ')
        .toLowerCase();

      if (!terms.every((t) => fuzzyMatch(haystack, t))) continue;

      let score = 0;
      if (idMatch) {
        score = 10000; // Priority 1: Exact identifier match (e.g. KMR, IN, USA)
      } else if (nameLower === q) {
        score = 5000; // Priority 2: Exact flag name match
      } else if (kwLower.some((k) => k === q)) {
        score = 2000; // Priority 3: Exact keyword match (e.g. AJK, Kashmir, Azad Kashmir)
      } else if (terms.every((t) => haystack.includes(t))) {
        score = 500; // Priority 4: Alias and partial keyword match
      } else {
        score = 100; // Priority 5: Fuzzy search
      }

      scored.push({ flag: f, score });
    }

    if (terms.length > 0) {
      scored.sort((a, b) => b.score - a.score || a.flag.name.localeCompare(b.flag.name));
    }

    return scored.map((s) => s.flag);
  }, [meta, scope, specialCat, continent, letter, debouncedQuery]);

  const getSvgData = (flag: FlagEntry): IconSvgData | null => {
    const entry = svgChunk[flag.iconName];
    if (!entry) return null;
    return {
      body: entry[0],
      width: entry[1] ?? 24,
      height: entry[2] ?? 24,
    };
  };

  const selectedSvgData = selectedFlag ? getSvgData(selectedFlag) : null;
  const selectedSvgMarkup =
    selectedFlag && selectedSvgData
      ? buildCustomizedSvgMarkup(selectedSvgData, 'colored', {
          ...DEFAULT_CUSTOMIZATION,
          size: 128,
        })
      : '';

  const relatedFlags = useMemo(() => {
    if (!meta || !selectedFlag) return [];
    return meta.flags
      .filter(
        (f) =>
          f.id !== selectedFlag.id &&
          (f.continent === selectedFlag.continent ||
            (selectedFlag.countryAssociation &&
              f.countryAssociation === selectedFlag.countryAssociation))
      )
      .slice(0, 8);
  }, [meta, selectedFlag]);

  const handleCopySvg = async () => {
    if (!selectedSvgMarkup) return;
    try {
      await navigator.clipboard.writeText(selectedSvgMarkup);
      setCopiedSvg(true);
      notify('Flag SVG copied to clipboard');
      window.setTimeout(() => setCopiedSvg(false), 1800);
    } catch {
      notify('Unable to copy automatically');
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900/60 text-xs font-semibold text-blue-700 dark:text-blue-300">
            <Globe className="w-3.5 h-3.5" />
            <span>Global Flags Collection</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            World &amp; Regional Flags
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
            {meta
              ? `${meta.sovereignCount} sovereign & observer country flags across 7 continents plus ${meta.specialCount} regional, state, territory, historical, and organization flags.`
              : 'Loading structured world and regional SVG flags...'}
          </p>
        </div>

        {/* Scope Switcher */}
        <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-fit">
          {[
            { id: 'all', label: `All Flags (${meta?.totalFlags ?? 238})` },
            { id: 'countries', label: `Countries (${meta?.sovereignCount ?? 195})` },
            { id: 'regional', label: `Regional & Special (${meta?.specialCount ?? 43})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setScope(tab.id as 'all' | 'countries' | 'regional');
                setSpecialCat('All');
              }}
              className={`px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                scope === tab.id
                  ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Search & Continent Filters */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search country, ISO code (IN, USA, UK), Kashmir, KMR, AJK, or continent..."
              aria-label="Search world and regional flags"
              className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] text-sm focus:border-blue-500 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear flag search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <select
            value={continent}
            onChange={(e) => setContinent(e.target.value)}
            aria-label="Filter by continent"
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] text-sm"
          >
            {CONTINENTS.map((c) => (
              <option key={c} value={c}>
                {c === 'All'
                  ? 'All Continents'
                  : `${c}${meta?.continentCounts[c] ? ` (${meta.continentCounts[c]})` : ''}`}
              </option>
            ))}
          </select>

          {scope === 'regional' && (
            <select
              value={specialCat}
              onChange={(e) => setSpecialCat(e.target.value)}
              aria-label="Filter by regional category"
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] text-sm"
            >
              {SPECIAL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Special Categories' : cat}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Continent Quick Pills */}
        <div className="flex flex-wrap gap-1.5">
          {CONTINENTS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setContinent(c)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                continent === c
                  ? 'bg-blue-600 text-white'
                  : 'bg-white dark:bg-[#11151E] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-500/50'
              }`}
            >
              {c === 'All' ? 'All Continents' : c}
            </button>
          ))}
        </div>

        {/* A-Z Navigation */}
        <div className="flex flex-wrap gap-1 pt-1" role="group" aria-label="Alphabetical filter">
          {ALPHABET.map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => setLetter(ch)}
              className={`min-w-[30px] h-7 px-1.5 rounded-md text-[11px] font-mono font-semibold cursor-pointer transition-colors ${
                letter === ch
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                  : 'bg-white dark:bg-[#11151E] border border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-blue-500/50'
              }`}
            >
              {ch}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>
          Showing <strong className="text-slate-900 dark:text-white">{filtered.length}</strong>{' '}
          {filtered.length === 1 ? 'flag' : 'flags'}
        </span>
        {(query || continent !== 'All' || letter !== 'All' || scope !== 'all') && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setContinent('All');
              setLetter('All');
              setScope('all');
              setSpecialCat('All');
            }}
            className="text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
          >
            Reset all filters
          </button>
        )}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 animate-pulse">
          {Array.from({ length: 18 }).map((_, i) => (
            <div key={i} className="h-32 rounded-2xl bg-slate-200/70 dark:bg-slate-800/60" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-12 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] text-center space-y-2">
          <p className="text-base font-semibold text-slate-900 dark:text-white">No matching flags</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Try searching by country name, ISO code (e.g. USA, IN, UK), or regional name (e.g. Kashmir, KMR).
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
          {filtered.map((flag) => {
            const svgData = getSvgData(flag);
            const iconId = `circle-flags:${flag.iconName}`;
            const fav = isFavorite(iconId);
            const isRegional = flag.type !== 'sovereign' && flag.type !== 'observer';

            return (
              <div
                key={flag.id}
                className="group relative rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] hover:border-blue-500/60 transition-colors flex flex-col overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setSelectedFlag(flag)}
                  className="p-4 flex-1 flex flex-col items-center text-center gap-3 cursor-pointer"
                >
                  <div className="w-16 h-12 flex items-center justify-center">
                    <IconRenderer
                      svgData={svgData}
                      collectionId="circle-flags"
                      name={flag.iconName}
                      renderMode="colored"
                      size={48}
                    />
                  </div>
                  <div className="space-y-1 w-full min-w-0">
                    <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                      {flag.name}
                    </div>
                    <div className="flex items-center justify-center gap-1.5 text-[10px] font-mono text-slate-500 dark:text-slate-400">
                      {flag.isoAlpha2 ? (
                        <span>
                          {flag.isoAlpha2} · {flag.isoAlpha3}
                        </span>
                      ) : flag.customId ? (
                        <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 font-semibold">
                          {flag.customId} · Regional
                        </span>
                      ) : (
                        <span className="px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
                          {isRegional ? 'Regional' : flag.type}
                        </span>
                      )}
                      <span>·</span>
                      <span className="truncate">{flag.continent}</span>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => toggleFavorite(iconId)}
                  aria-label={fav ? `Remove ${flag.name} from favorites` : `Save ${flag.name} to favorites`}
                  className={`absolute top-2 right-2 w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer transition-opacity ${
                    fav
                      ? 'opacity-100 text-rose-500 bg-rose-50 dark:bg-rose-950/50'
                      : 'opacity-0 group-hover:opacity-100 focus:opacity-100 text-slate-400 hover:text-rose-500 bg-slate-100/80 dark:bg-slate-800/80'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${fav ? 'fill-current' : ''}`} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Flag Detail Modal */}
      {selectedFlag && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="flag-detail-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedFlag(null);
          }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-slate-950/65 backdrop-blur-sm"
        >
          <div className="w-full sm:max-w-3xl rounded-t-3xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] text-slate-900 dark:text-slate-100 shadow-2xl max-h-[92dvh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs text-blue-600 dark:text-blue-400 font-medium">
                  <span>{selectedFlag.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedFlag.continent}</span>
                  {selectedFlag.countryAssociation && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{selectedFlag.countryAssociation}</span>
                    </>
                  )}
                </div>
                <h2 id="flag-detail-title" className="text-lg sm:text-xl font-bold truncate">
                  {selectedFlag.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFlag(null)}
                aria-label="Close flag details"
                className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-5 space-y-6 overflow-y-auto">
              <div className="grid md:grid-cols-12 gap-5 items-start">
                {/* Preview */}
                <div className="md:col-span-5 space-y-3">
                  <div className="h-48 rounded-2xl border border-slate-200 dark:border-slate-800 checkerboard-light dark:checkerboard-dark flex items-center justify-center p-4">
                    <IconRenderer
                      svgData={selectedSvgData}
                      collectionId="circle-flags"
                      name={selectedFlag.iconName}
                      renderMode="colored"
                      size={128}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleCopySvg}
                      className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold cursor-pointer"
                    >
                      {copiedSvg ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedSvg ? 'Copied!' : 'Copy SVG'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!selectedSvgData) return;
                        downloadSvgFile(toIconRecord(selectedFlag), selectedSvgData, {
                          ...DEFAULT_CUSTOMIZATION,
                          size: 256,
                        });
                        notify(`Downloaded ${selectedFlag.iconName}.svg`);
                      }}
                      className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download SVG</span>
                    </button>
                  </div>

                  <div className="flex gap-2">
                    <div className="flex-1 flex rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B0E15] overflow-hidden">
                      <button
                        type="button"
                        onClick={() => {
                          if (!selectedSvgData) return;
                          downloadPngFile(
                            toIconRecord(selectedFlag),
                            selectedSvgData,
                            { ...DEFAULT_CUSTOMIZATION, size: 128 },
                            pngScale
                          )
                            .then(() => notify(`Downloaded ${selectedFlag.iconName}-${pngScale}x.png`))
                            .catch(() => notify('PNG export failed'));
                        }}
                        className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <ImageIcon className="w-3.5 h-3.5" />
                        <span>Export PNG</span>
                      </button>
                      <select
                        value={pngScale}
                        onChange={(e) => setPngScale(Number(e.target.value) as 1 | 2 | 3 | 4)}
                        aria-label="Flag PNG scale"
                        className="px-2 border-l border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
                      >
                        <option value={1}>1x</option>
                        <option value={2}>2x</option>
                        <option value={3}>3x</option>
                        <option value={4}>4x</option>
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleFavorite(`circle-flags:${selectedFlag.iconName}`)}
                      aria-label="Favorite flag"
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center cursor-pointer ${
                        isFavorite(`circle-flags:${selectedFlag.iconName}`)
                          ? 'border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-600'
                          : 'border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isFavorite(`circle-flags:${selectedFlag.iconName}`) ? 'fill-current' : ''
                        }`}
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => setPickerIconId(`circle-flags:${selectedFlag.iconName}`)}
                      aria-label="Add flag to collection"
                      className="w-10 h-10 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-center cursor-pointer"
                    >
                      <FolderPlus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Metadata & SVG Source */}
                <div className="md:col-span-7 space-y-4 min-w-0">
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E15]">
                      <span className="text-slate-500 block">Classification</span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {selectedFlag.category}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E15]">
                      <span className="text-slate-500 block">Region / Continent</span>
                      <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                        {selectedFlag.continent}
                      </span>
                    </div>
                    {selectedFlag.isoAlpha2 ? (
                      <div className="col-span-2 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E15] flex flex-wrap items-center gap-4">
                        <div>
                          <span className="text-slate-500 block">ISO Alpha-2</span>
                          <span className="font-mono font-semibold">{selectedFlag.isoAlpha2}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block">ISO Alpha-3</span>
                          <span className="font-mono font-semibold">{selectedFlag.isoAlpha3}</span>
                        </div>
                        {selectedFlag.numericCode && (
                          <div>
                            <span className="text-slate-500 block">Numeric</span>
                            <span className="font-mono font-semibold">
                              {selectedFlag.numericCode}
                            </span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="col-span-2 p-3 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 text-xs text-blue-800 dark:text-blue-200 space-y-1">
                        <div>
                          Regional / Special Flag — intentionally not assigned a sovereign ISO
                          3166-1 country code.
                        </div>
                        <div className="flex flex-wrap gap-3 font-mono text-[11px]">
                          {selectedFlag.customId && (
                            <span>
                              Custom Identifier: <strong>{selectedFlag.customId}</strong>
                            </span>
                          )}
                          {selectedFlag.countryAssociation && (
                            <span>
                              Association: <strong>{selectedFlag.countryAssociation}</strong>
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Search Keywords
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedFlag.keywords.slice(0, 12).map((kw) => (
                        <span
                          key={kw}
                          className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] font-mono text-slate-700 dark:text-slate-300"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>
                      {selectedFlag.attribution} · License: <strong>{selectedFlag.licenseSpdx}</strong>
                    </span>
                  </div>

                  <CodeBlock
                    code={selectedSvgMarkup || 'Loading SVG...'}
                    title={`${selectedFlag.iconName}.svg`}
                    maxHeightClass="max-h-40"
                  />
                </div>
              </div>

              {relatedFlags.length > 0 && (
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Related Flags ({selectedFlag.continent})
                  </h3>
                  <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                    {relatedFlags.map((rel) => (
                      <button
                        key={rel.id}
                        type="button"
                        onClick={() => setSelectedFlag(rel)}
                        title={rel.name}
                        className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-500/50 flex flex-col items-center gap-1 cursor-pointer"
                      >
                        <IconRenderer
                          svgData={getSvgData(rel)}
                          collectionId="circle-flags"
                          name={rel.iconName}
                          renderMode="colored"
                          size={28}
                        />
                        <span className="text-[10px] truncate w-full text-center">{rel.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
