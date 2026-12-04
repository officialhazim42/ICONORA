import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  ExternalLink,
  FlipHorizontal2,
  Search,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  DEFAULT_CUSTOMIZATION,
  IconCustomization,
  IconRecord,
  IconSvgData,
  StrokeLinecap,
  StrokeLinejoin,
} from '../types/icon';
import {
  ensureIconSvg,
  loadCollectionSvgChunk,
  searchIconRecords,
} from '../services/iconEngine';
import {
  buildCustomizedSvgMarkup,
  downloadPngFile,
  downloadSvgFile,
} from '../utils/svgSanitizer';
import { usePageMeta, SITE_SEO } from '../seo/seoConfig';
import { useDebounce } from '../hooks/useDebounce';
import { useLibrary } from '../context/LibraryContext';
import { IconRenderer } from '../components/IconRenderer';
import { IconDetailDrawer } from '../components/IconDetailDrawer';

const SHOWCASE_PICKS: Array<{ col: string; name: string; mode: 'stroke' | 'fill' | 'colored' }> = [
  { col: 'lucide', name: 'sparkles', mode: 'stroke' },
  { col: 'tabler', name: 'brand-tabler', mode: 'stroke' },
  { col: 'heroicons', name: 'academic-cap', mode: 'stroke' },
  { col: 'ph', name: 'atom-duotone', mode: 'fill' },
  { col: 'material-symbols', name: 'bolt-rounded', mode: 'fill' },
  { col: 'bi', name: 'rocket-takeoff', mode: 'fill' },
  { col: 'ri', name: 'terminal-box-line', mode: 'fill' },
  { col: 'iconoir', name: 'compass', mode: 'stroke' },
  { col: 'hugeicons', name: 'layers-01', mode: 'stroke' },
  { col: 'fontawesome', name: 'solid/shield-halved', mode: 'fill' },
  { col: 'simple-icons', name: 'github', mode: 'fill' },
  { col: 'devicon', name: 'react-original', mode: 'colored' },
  { col: 'devicon', name: 'typescript-plain', mode: 'colored' },
  { col: 'circle-flags', name: 'us', mode: 'colored' },
  { col: 'circle-flags', name: 'gb', mode: 'colored' },
  { col: 'cryptocurrency-color', name: 'btc', mode: 'colored' },
  { col: 'cryptocurrency-color', name: 'eth', mode: 'colored' },
  { col: 'fluent-emoji-flat', name: 'rocket', mode: 'colored' },
  { col: 'logos', name: 'vitejs', mode: 'colored' },
  { col: 'wi', name: 'day-sunny', mode: 'fill' },
  { col: 'game-icons', name: 'crystal-wand', mode: 'fill' },
  { col: 'radix-icons', name: 'mix', mode: 'fill' },
  { col: 'feather', name: 'feather', mode: 'stroke' },
  { col: 'mdi', name: 'hexagon-multiple', mode: 'fill' },
];

const DEMO_ICONS: IconRecord[] = [
  { id: 'lucide:sparkles', collectionId: 'lucide', name: 'sparkles', category: 'Media', style: 'Outline', renderMode: 'stroke', keywords: '' },
  { id: 'lucide:compass', collectionId: 'lucide', name: 'compass', category: 'Navigation', style: 'Outline', renderMode: 'stroke', keywords: '' },
  { id: 'tabler:shield-check', collectionId: 'tabler', name: 'shield-check', category: 'Security', style: 'Outline', renderMode: 'stroke', keywords: '' },
  { id: 'heroicons:bolt', collectionId: 'heroicons', name: 'bolt', category: 'Technology', style: 'Outline', renderMode: 'stroke', keywords: '' },
  { id: 'devicon:react-original', collectionId: 'devicon', name: 'react-original', category: 'Development', style: 'Colored', renderMode: 'colored', keywords: '' },
  { id: 'cryptocurrency-color:btc', collectionId: 'cryptocurrency-color', name: 'btc', category: 'Crypto', style: 'Colored', renderMode: 'colored', keywords: '' },
];

const SEARCH_SUGGESTIONS = ['arrow', 'shield', 'bitcoin', 'visa', 'react', 'home', 'weather', 'flag'];

const FEATURES = [
  {
    num: '01',
    title: 'Multi-Collection Engine',
    desc: 'Unified discovery across Lucide, Tabler, Heroicons, Phosphor, Material Symbols, MDI, Bootstrap, Remix, Font Awesome, Simple Icons, Devicon, Flags, Crypto, and Emoji.',
    span: 'md:col-span-2',
  },
  {
    num: '02',
    title: 'Lazy & IndexedDB Cached',
    desc: 'Only visible collection SVG chunks load into memory, with persistent IndexedDB caching for instant repeat visits.',
    span: 'md:col-span-1',
  },
  {
    num: '03',
    title: 'Format-Aware Studio',
    desc: 'Stroke, fill, duotone, and multi-color vectors expose only valid controls—never fake sliders.',
    span: 'md:col-span-1',
  },
  {
    num: '04',
    title: 'SVG, PNG & ZIP Exports',
    desc: 'Download sanitized SVGs, 1x–4x PNGs, React TSX, HTML, CSS masks, or attributed ZIP bundles.',
    span: 'md:col-span-1',
  },
  {
    num: '05',
    title: 'Personal Collections',
    desc: 'Organize project icon kits locally in IndexedDB with JSON import/export and zero required sign-up.',
    span: 'md:col-span-1',
  },
  {
    num: '06',
    title: 'Verified Open Licensing',
    desc: 'Every asset retains its exact upstream license (MIT, ISC, Apache-2.0, CC0, CC-BY, OFL) and author credit.',
    span: 'md:col-span-2',
  },
];

export function HomePage() {
  const navigate = useNavigate();
  const {
    registry,
    collectionsById,
    records,
    ensureIndexLoaded,
    indexLoading,
    addRecentIcon,
    notify,
  } = useLibrary();

  usePageMeta({
    title: SITE_SEO.defaultTitle,
    description: SITE_SEO.defaultDescription,
    canonicalPath: '/',
  });

  const [homeQuery, setHomeQuery] = useState('');
  const debouncedQuery = useDebounce(homeQuery, 120);
  const [drawerIcon, setDrawerIcon] = useState<IconRecord | null>(null);

  const [demoIcon, setDemoIcon] = useState<IconRecord>(DEMO_ICONS[0]);
  const [demoSvg, setDemoSvg] = useState<IconSvgData | null>(null);
  const [demoConfig, setDemoConfig] = useState<IconCustomization>({
    ...DEFAULT_CUSTOMIZATION,
    size: 76,
    color: '#2563EB',
  });
  const [copiedDemo, setCopiedDemo] = useState(false);

  // Preload the tiny chunks used by the hero showcase and demo
  useEffect(() => {
    const heroCols = new Set(SHOWCASE_PICKS.map((p) => p.col));
    for (const c of heroCols) {
      loadCollectionSvgChunk(c);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    ensureIconSvg(demoIcon.collectionId, demoIcon.name).then((data) => {
      if (!cancelled) setDemoSvg(data);
    });
    return () => {
      cancelled = true;
    };
  }, [demoIcon]);

  useEffect(() => {
    if (debouncedQuery.trim() && !records) {
      ensureIndexLoaded().catch(() => {});
    }
  }, [debouncedQuery, records, ensureIndexLoaded]);

  const searchResults = useMemo(() => {
    if (!debouncedQuery.trim() || !records) return [];
    return searchIconRecords(records, {
      query: debouncedQuery,
      sort: 'relevance',
    }).slice(0, 18);
  }, [debouncedQuery, records]);

  useEffect(() => {
    const needed = new Set(searchResults.map((r) => r.collectionId));
    for (const c of needed) {
      loadCollectionSvgChunk(c);
    }
  }, [searchResults]);

  const demoSvgMarkup = useMemo(
    () => (demoSvg ? buildCustomizedSvgMarkup(demoSvg, demoIcon.renderMode, demoConfig) : ''),
    [demoSvg, demoIcon.renderMode, demoConfig]
  );

  const inspectPick = (col: string, name: string, mode: 'stroke' | 'fill' | 'colored') => {
    const rec: IconRecord = {
      id: `${col}:${name}`,
      collectionId: col,
      name,
      category: 'General',
      style: mode === 'colored' ? 'Colored' : mode === 'stroke' ? 'Outline' : 'Filled',
      renderMode: mode,
      keywords: '',
    };
    addRecentIcon(rec.id);
    setDrawerIcon(rec);
  };

  const handleCopyDemo = async () => {
    if (!demoSvgMarkup) return;
    try {
      await navigator.clipboard.writeText(demoSvgMarkup);
      setCopiedDemo(true);
      notify('Customized SVG copied to clipboard');
      window.setTimeout(() => setCopiedDemo(false), 1800);
    } catch {
      notify('Unable to copy automatically');
    }
  };

  return (
    <div>
      {/* HERO */}
      <section className="border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-20 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs sm:text-sm font-medium text-blue-600 dark:text-blue-400">
              {registry?.totalIcons.toLocaleString() || '75,038'} Open-Source Icons ·{' '}
              {registry?.collections.length || 21} Collections · Free &amp; Attributable
            </p>

            <h1
              className="font-display font-bold tracking-tight text-slate-900 dark:text-white leading-[1.08]"
              style={{ fontSize: 'clamp(2.1rem, 4.2vw, 3.6rem)', textWrap: 'balance' }}
            >
              One Global Discovery Engine for Open-Source Icons.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
              Search, compare, customize, and export crisp SVG and PNG icons across Lucide, Tabler,
              Heroicons, Phosphor, Material Symbols, Font Awesome, Simple Icons, Flags, Crypto, and
              more.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/icons"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition-colors whitespace-nowrap"
              >
                <span>Explore Global Library</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/collections"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#11151E] hover:bg-slate-50 dark:hover:bg-slate-800/70 text-slate-900 dark:text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <span>Browse {registry?.collections.length || 21} Collections</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="p-4 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E]">
              <div className="flex items-center justify-between mb-4 text-xs text-slate-500 dark:text-slate-400">
                <span>Multi-Collection Live Showcase</span>
                <span className="font-mono">Stroke · Fill · Brand · Colored</span>
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5">
                {SHOWCASE_PICKS.map((pick, index) => (
                  <motion.button
                    key={`${pick.col}:${pick.name}`}
                    type="button"
                    onClick={() => inspectPick(pick.col, pick.name, pick.mode)}
                    title={`${pick.name} (${pick.col})`}
                    aria-label={`Inspect ${pick.name} from ${pick.col}`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: Math.min(index * 0.015, 0.25) }}
                    className="group aspect-square rounded-xl border border-slate-200/90 dark:border-slate-800 bg-[#FAFAFB] dark:bg-[#0B0E15] hover:border-blue-500/60 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <IconRenderer
                      collectionId={pick.col}
                      name={pick.name}
                      renderMode={pick.mode}
                      size={22}
                      className="text-slate-800 dark:text-slate-100 group-hover:scale-110 transition-transform"
                    />
                  </motion.button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* INSTANT MULTI-COLLECTION SEARCH */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 py-12 sm:py-16 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-3xl mx-auto text-center space-y-2.5 mb-7">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Instant Cross-Collection Search
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Search across {registry?.totalIcons.toLocaleString() || '75,038'} icons in milliseconds,
            or press <kbd className="px-1.5 py-0.5 text-xs font-mono rounded border border-slate-300 dark:border-slate-700">Ctrl+K</kbd> anywhere.
          </p>
        </div>

        <div className="max-w-3xl mx-auto space-y-4">
          <div className="relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={homeQuery}
              onFocus={() => {
                if (!records) ensureIndexLoaded().catch(() => {});
              }}
              onChange={(e) => setHomeQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setHomeQuery('');
                if (e.key === 'Enter' && homeQuery.trim()) {
                  navigate(`/icons?q=${encodeURIComponent(homeQuery.trim())}`);
                }
              }}
              placeholder="Search 75,000+ icons across 21 collections..."
              aria-label="Global icon search"
              className="w-full pl-12 pr-12 py-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] text-base text-slate-900 dark:text-white placeholder:text-slate-400 shadow-sm focus:border-blue-500 focus:outline-none"
            />
            {homeQuery && (
              <button
                type="button"
                onClick={() => setHomeQuery('')}
                aria-label="Clear search"
                className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="text-slate-500 dark:text-slate-400">Try:</span>
            {SEARCH_SUGGESTIONS.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setHomeQuery(term)}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                  homeQuery.toLowerCase() === term
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {term}
              </button>
            ))}
          </div>
        </div>

        {debouncedQuery.trim() && (
          <div className="mt-8">
            {indexLoading && !records ? (
              <div className="text-center py-8 text-sm text-slate-500">
                Loading global search index...
              </div>
            ) : searchResults.length === 0 ? (
              <div className="max-w-lg mx-auto py-10 px-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] text-center space-y-2">
                <p className="text-sm font-semibold">No icons matched &ldquo;{debouncedQuery}&rdquo;</p>
                <p className="text-xs text-slate-500">Try a shorter keyword or browse all collections.</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-9 gap-2.5">
                  {searchResults.map((icon) => (
                    <button
                      key={icon.id}
                      type="button"
                      onClick={() => {
                        addRecentIcon(icon.id);
                        setDrawerIcon(icon);
                      }}
                      className="group flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] hover:border-blue-500/60 cursor-pointer"
                    >
                      <IconRenderer
                        collectionId={icon.collectionId}
                        name={icon.name}
                        renderMode={icon.renderMode}
                        size={22}
                        className="text-slate-800 dark:text-slate-100"
                      />
                      <span className="text-[10px] font-mono text-slate-500 truncate w-full text-center">
                        {icon.name}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="mt-5 text-center">
                  <button
                    type="button"
                    onClick={() => navigate(`/icons?q=${encodeURIComponent(debouncedQuery.trim())}`)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    <span>Explore all matches in Explorer</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </section>

      {/* INTERACTIVE CUSTOMIZATION STUDIO DEMO */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 py-12 sm:py-16 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="space-y-1.5">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Format-Aware Customization Studio
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl">
              Test stroke icons alongside multi-color brand &amp; crypto vectors. Controls adapt
              honestly to each icon format.
            </p>
          </div>
          <Link
            to={`/playground?icon=${encodeURIComponent(demoIcon.id)}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
          >
            <span>Open Full Studio</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 flex flex-col gap-4 min-w-0">
            <div
              className={`flex-1 min-h-[260px] rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-center relative overflow-hidden ${
                demoConfig.transparentBg
                  ? demoConfig.previewMode === 'dark'
                    ? 'checkerboard-dark'
                    : 'checkerboard-light'
                  : ''
              }`}
              style={!demoConfig.transparentBg ? { backgroundColor: demoConfig.bgColor } : undefined}
            >
              <IconRenderer
                svgData={demoSvg}
                renderMode={demoIcon.renderMode}
                size={demoConfig.size}
                color={demoConfig.color}
                strokeWidth={demoConfig.strokeWidth}
                strokeLinecap={demoConfig.strokeLinecap}
                strokeLinejoin={demoConfig.strokeLinejoin}
                rotation={demoConfig.rotation}
                flipH={demoConfig.flipH}
                opacity={demoConfig.opacity}
              />
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] font-mono text-slate-500">
                <span className="px-2 py-1 rounded bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800">
                  {demoIcon.collectionId}:{demoIcon.name} · {demoIcon.renderMode}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setDemoConfig((p) => ({
                      ...p,
                      previewMode: p.previewMode === 'light' ? 'dark' : 'light',
                    }))
                  }
                  className="px-2.5 py-1 rounded bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  {demoConfig.previewMode === 'light' ? 'Dark preview' : 'Light preview'}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {DEMO_ICONS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setDemoIcon(item)}
                  title={`${item.name} (${item.collectionId})`}
                  className={`p-3 rounded-xl border shrink-0 transition-colors cursor-pointer ${
                    demoIcon.id === item.id
                      ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E]'
                  }`}
                >
                  <IconRenderer
                    collectionId={item.collectionId}
                    name={item.name}
                    renderMode={item.renderMode}
                    size={20}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 min-w-0 p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] space-y-5">
            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <label htmlFor="hm-size" className="font-medium">
                    Size
                  </label>
                  <span className="font-mono tabular-nums text-slate-500">{demoConfig.size}px</span>
                </div>
                <input
                  id="hm-size"
                  type="range"
                  min={20}
                  max={140}
                  step={2}
                  value={demoConfig.size}
                  onChange={(e) => setDemoConfig((p) => ({ ...p, size: Number(e.target.value) }))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <label htmlFor="hm-rot" className="font-medium">
                    Rotation
                  </label>
                  <span className="font-mono tabular-nums text-slate-500">{demoConfig.rotation}°</span>
                </div>
                <input
                  id="hm-rot"
                  type="range"
                  min={0}
                  max={360}
                  step={15}
                  value={demoConfig.rotation}
                  onChange={(e) =>
                    setDemoConfig((p) => ({ ...p, rotation: Number(e.target.value) }))
                  }
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>
            </div>

            {demoIcon.renderMode === 'stroke' ? (
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <label htmlFor="hm-stroke" className="font-medium">
                      Stroke Width
                    </label>
                    <span className="font-mono tabular-nums text-slate-500">
                      {demoConfig.strokeWidth}px
                    </span>
                  </div>
                  <input
                    id="hm-stroke"
                    type="range"
                    min={0.5}
                    max={3.5}
                    step={0.25}
                    value={demoConfig.strokeWidth}
                    onChange={(e) =>
                      setDemoConfig((p) => ({ ...p, strokeWidth: Number(e.target.value) }))
                    }
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                </div>
                <div>
                  <label htmlFor="hm-cap" className="block text-xs font-medium mb-1.5">
                    Line Cap
                  </label>
                  <select
                    id="hm-cap"
                    value={demoConfig.strokeLinecap}
                    onChange={(e) =>
                      setDemoConfig((p) => ({
                        ...p,
                        strokeLinecap: e.target.value as StrokeLinecap,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"
                  >
                    <option value="round">Round</option>
                    <option value="butt">Butt</option>
                    <option value="square">Square</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="hm-join" className="block text-xs font-medium mb-1.5">
                    Line Join
                  </label>
                  <select
                    id="hm-join"
                    value={demoConfig.strokeLinejoin}
                    onChange={(e) =>
                      setDemoConfig((p) => ({
                        ...p,
                        strokeLinejoin: e.target.value as StrokeLinejoin,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"
                  >
                    <option value="round">Round</option>
                    <option value="miter">Miter</option>
                    <option value="bevel">Bevel</option>
                  </select>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 rounded-xl">
                {demoIcon.renderMode === 'colored'
                  ? 'Multi-color vector selected: palette stays authentic; size, rotation, flip, opacity, and background controls remain active.'
                  : 'Filled vector selected: color, size, rotation, flip, opacity, and background controls are active.'}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-3">
                {demoIcon.renderMode !== 'colored' && (
                  <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                    <input
                      type="color"
                      value={demoConfig.color}
                      onChange={(e) => setDemoConfig((p) => ({ ...p, color: e.target.value }))}
                      className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer bg-transparent"
                    />
                    <span>Color</span>
                  </label>
                )}
                <button
                  type="button"
                  onClick={() => setDemoConfig((p) => ({ ...p, flipH: !p.flipH }))}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                    demoConfig.flipH
                      ? 'border-blue-600 text-blue-600 bg-blue-50/60 dark:bg-blue-950/40'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <FlipHorizontal2 className="w-3.5 h-3.5" />
                  <span>Flip H</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={!demoSvg}
                  onClick={handleCopyDemo}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold cursor-pointer"
                >
                  {copiedDemo ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedDemo ? 'Copied' : 'Copy SVG'}</span>
                </button>
                <button
                  type="button"
                  disabled={!demoSvg}
                  onClick={() => {
                    if (!demoSvg) return;
                    downloadSvgFile(demoIcon, demoSvg, demoConfig);
                    notify(`Downloaded ${demoIcon.name}.svg`);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>SVG</span>
                </button>
                <button
                  type="button"
                  disabled={!demoSvg}
                  onClick={() => {
                    if (!demoSvg) return;
                    downloadPngFile(demoIcon, demoSvg, demoConfig, 2).then(() =>
                      notify(`Downloaded ${demoIcon.name}-2x.png`)
                    );
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>PNG 2x</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* INTEGRATED COLLECTIONS DIRECTORY PREVIEW */}
      {registry && (
        <section className="max-w-[1440px] mx-auto px-4 sm:px-6 py-12 sm:py-16 border-b border-slate-200/80 dark:border-slate-800/80">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div className="space-y-1.5">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                {registry.collections.length} Integrated Open-Source Collections
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
                Every collection keeps its original attribution, style classification, and verified
                license.
              </p>
            </div>
            <Link
              to="/collections"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
            >
              <span>View All {registry.collections.length} Collections</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {registry.collections.slice(0, 8).map((col) => (
              <Link
                key={col.id}
                to={`/icons?collection=${encodeURIComponent(col.id)}`}
                className="group p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] hover:border-blue-500/60 transition-colors flex flex-col justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 truncate">
                      {col.name}
                    </h3>
                    <span className="text-xs font-mono tabular-nums text-slate-500 shrink-0">
                      {col.count.toLocaleString()}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {col.licenseSpdx} · {col.styles.join(', ')}
                  </p>
                </div>

                <div className="grid grid-cols-6 gap-1.5">
                  {col.samples.slice(0, 6).map((s) => (
                    <div
                      key={s.name}
                      className="aspect-square rounded-lg bg-[#FAFAFB] dark:bg-[#0B0E15] border border-slate-200/70 dark:border-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200"
                    >
                      <IconRenderer
                        svgData={{ body: s.body, width: s.width, height: s.height }}
                        renderMode={s.renderMode}
                        size={16}
                      />
                    </div>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* PLATFORM ARCHITECTURE FEATURES */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Built for Speed, Accuracy &amp; Open Licensing
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Engineered as an extensible icon platform without bloated bundles or fabricated data.
            </p>
          </div>
          <Link
            to="/legal"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
          >
            <span>Third-Party Licenses</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid md:grid-cols-4 gap-4">
          {FEATURES.map((feat) => (
            <div
              key={feat.num}
              className={`${feat.span} p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] flex flex-col justify-between gap-4`}
            >
              <span className="text-xs font-mono tabular-nums text-blue-600 dark:text-blue-400">
                {feat.num}.
              </span>
              <div className="space-y-1.5">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                  {feat.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {feat.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <IconDetailDrawer
        icon={drawerIcon}
        onClose={() => setDrawerIcon(null)}
        onSelectIcon={(next) => {
          addRecentIcon(next.id);
          setDrawerIcon(next);
        }}
      />
    </div>
  );
}
