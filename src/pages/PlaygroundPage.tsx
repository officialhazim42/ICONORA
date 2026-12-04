import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Code2,
  Copy,
  Download,
  FlipHorizontal2,
  FlipVertical2,
  FolderPlus,
  Grid,
  Heart,
  Image as ImageIcon,
  Moon,
  RotateCcw,
  Search,
  Sliders,
  Sparkles,
  Sun,
} from 'lucide-react';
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
  getIconRecordById,
  loadCollectionSvgChunk,
  searchIconRecords,
} from '../services/iconEngine';
import {
  buildCssMaskCode,
  buildCustomizedSvgMarkup,
  buildHtmlUsageCode,
  buildReactComponentCode,
  downloadPngFile,
  downloadSvgFile,
  getFormatCapabilities,
} from '../utils/svgSanitizer';
import { usePageMeta } from '../seo/seoConfig';
import { useDebounce } from '../hooks/useDebounce';
import { useLibrary } from '../context/LibraryContext';
import { IconRenderer } from '../components/IconRenderer';
import { CodeBlock } from '../components/CodeBlock';

const COLOR_PRESETS = ['#0F172A', '#2563EB', '#059669', '#D97706', '#DC2626', '#7C3AED', '#F8FAFC'];
const BG_PRESETS = ['#FFFFFF', '#F8FAFC', '#EFF6FF', '#0F172A', '#1E293B', '#FEF3C7'];

const FALLBACK_ICON: IconRecord = {
  id: 'lucide:sparkles',
  collectionId: 'lucide',
  name: 'sparkles',
  category: 'Media',
  style: 'Outline',
  renderMode: 'stroke',
  keywords: '',
};

export function PlaygroundPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    records,
    ensureIndexLoaded,
    collectionsById,
    isFavorite,
    toggleFavorite,
    setPickerIconId,
    notify,
  } = useLibrary();

  const [selectedIcon, setSelectedIcon] = useState<IconRecord>(FALLBACK_ICON);
  const [svgData, setSvgData] = useState<IconSvgData | null>(null);
  const [pickerQuery, setPickerQuery] = useState('');
  const [pickerCol, setPickerCol] = useState('All');
  const debouncedPickerQuery = useDebounce(pickerQuery, 120);

  const [config, setConfig] = useState<IconCustomization>({
    ...DEFAULT_CUSTOMIZATION,
    size: 96,
    color: '#2563EB',
  });
  const [pngScale, setPngScale] = useState<1 | 2 | 3 | 4>(2);
  const [codeTab, setCodeTab] = useState<'svg' | 'jsx' | 'html' | 'css'>('svg');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState<'controls' | 'picker' | 'export'>('controls');

  usePageMeta({
    title: `Customization Studio (${selectedIcon.name}) — Iconora`,
    description:
      'Advanced format-aware SVG customization studio with size, color, stroke, opacity, rotation, flip, padding, PNG 1x–4x, and code exports.',
    canonicalPath: '/playground',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Customization Studio', path: '/playground' },
    ],
  });

  useEffect(() => {
    ensureIndexLoaded().catch(() => {});
  }, [ensureIndexLoaded]);

  useEffect(() => {
    const paramId = searchParams.get('icon');
    if (!paramId) return;
    const normalized = paramId.includes(':') ? paramId : `lucide:${paramId}`;
    getIconRecordById(normalized).then((rec) => {
      if (rec) setSelectedIcon(rec);
    });
  }, [searchParams, records]);

  useEffect(() => {
    let cancelled = false;
    setSvgData(null);
    ensureIconSvg(selectedIcon.collectionId, selectedIcon.name).then((data) => {
      if (!cancelled) setSvgData(data);
    });
    return () => {
      cancelled = true;
    };
  }, [selectedIcon]);

  const pickerResults = useMemo(() => {
    if (!records) return [];
    return searchIconRecords(records, {
      query: debouncedPickerQuery,
      collection: pickerCol,
      sort: 'relevance',
    }).slice(0, 48);
  }, [records, debouncedPickerQuery, pickerCol]);

  useEffect(() => {
    const cols = new Set(pickerResults.map((r) => r.collectionId));
    for (const c of cols) loadCollectionSvgChunk(c);
  }, [pickerResults]);

  const capabilities = getFormatCapabilities(selectedIcon.renderMode);
  const svgMarkup = useMemo(
    () => (svgData ? buildCustomizedSvgMarkup(svgData, selectedIcon.renderMode, config) : ''),
    [svgData, selectedIcon.renderMode, config]
  );
  const jsxCode = useMemo(
    () => (svgData ? buildReactComponentCode(selectedIcon, svgData, config) : ''),
    [selectedIcon, svgData, config]
  );
  const htmlCode = useMemo(
    () => (svgData ? buildHtmlUsageCode(selectedIcon, svgData, config) : ''),
    [selectedIcon, svgData, config]
  );
  const cssCode = useMemo(
    () => (svgData ? buildCssMaskCode(selectedIcon, svgData, config) : ''),
    [selectedIcon, svgData, config]
  );

  const activeCode =
    codeTab === 'svg' ? svgMarkup : codeTab === 'jsx' ? jsxCode : codeTab === 'html' ? htmlCode : cssCode;

  const handleCopy = async (content: string, label: string) => {
    if (!content) return;
    try {
      await navigator.clipboard.writeText(content);
      setCopiedKey(label);
      notify(`${label} copied to clipboard`);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      notify('Unable to copy automatically');
    }
  };

  const handleSelectIcon = (rec: IconRecord) => {
    setSelectedIcon(rec);
    setSearchParams({ icon: rec.id }, { replace: true });
  };

  const fav = isFavorite(selectedIcon.id);

  const pickerPanel = (
    <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] space-y-3 min-w-0">
      <h2 className="text-xs font-semibold text-slate-900 dark:text-white">Pick Any Icon</h2>
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={pickerQuery}
          onChange={(e) => setPickerQuery(e.target.value)}
          placeholder="Search 75,000+ icons..."
          aria-label="Search icons in studio"
          className="w-full pl-9 pr-3 py-2.5 md:py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#FAFAFB] dark:bg-[#0B0E15] text-sm md:text-xs focus:border-blue-500 focus:outline-none"
        />
      </div>

      <select
        value={pickerCol}
        onChange={(e) => setPickerCol(e.target.value)}
        aria-label="Filter studio picker by collection"
        className="w-full px-3 py-2.5 md:py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#FAFAFB] dark:bg-[#0B0E15] text-sm md:text-xs"
      >
        <option value="All">All Collections</option>
        {Object.values(collectionsById).map((c) => (
          <option key={c.id} value={c.id}>
            {c.name} ({c.count})
          </option>
        ))}
      </select>

      <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-4 gap-2 md:gap-1.5 max-h-72 md:max-h-[460px] overflow-y-auto pr-1">
        {pickerResults.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              handleSelectIcon(item);
              setMobileTab('controls');
            }}
            title={`${item.name} (${item.collectionId})`}
            className={`aspect-square min-h-[44px] md:min-h-0 rounded-xl md:rounded-lg border flex items-center justify-center cursor-pointer ${
              item.id === selectedIcon.id
                ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-600'
                : 'border-slate-200/80 dark:border-slate-800 bg-[#FAFAFB] dark:bg-[#0B0E15] text-slate-700 dark:text-slate-300 hover:border-blue-500/50'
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
  );

  const controlsPanel = (
    <div className="p-4 sm:p-5 md:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] space-y-5 min-w-0">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Vector Controls</h2>
        <span className="text-xs font-mono text-blue-600 dark:text-blue-400">
          {selectedIcon.renderMode}
        </span>
      </div>

      {!capabilities.supportsColor && (
        <p className="text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 px-3 py-2 rounded-xl">
          Multi-color asset: color &amp; stroke width are locked to preserve authentic artwork.
        </p>
      )}

      <div>
        <div className="flex justify-between text-xs mb-1">
          <label htmlFor="st-size" className="font-medium">
            Size
          </label>
          <span className="font-mono tabular-nums text-slate-500">{config.size}px</span>
        </div>
        <input
          id="st-size"
          type="range"
          min={12}
          max={256}
          step={2}
          value={config.size}
          onChange={(e) => setConfig((p) => ({ ...p, size: Number(e.target.value) }))}
          className="w-full accent-blue-600 cursor-pointer"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <div className="flex justify-between text-xs mb-1">
            <label htmlFor="st-opacity" className="font-medium">
              Opacity
            </label>
            <span className="font-mono tabular-nums text-slate-500">{config.opacity}%</span>
          </div>
          <input
            id="st-opacity"
            type="range"
            min={10}
            max={100}
            step={5}
            value={config.opacity}
            onChange={(e) => setConfig((p) => ({ ...p, opacity: Number(e.target.value) }))}
            className="w-full accent-blue-600 cursor-pointer"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1">
            <label htmlFor="st-padding" className="font-medium">
              Padding
            </label>
            <span className="font-mono tabular-nums text-slate-500">{config.padding}px</span>
          </div>
          <input
            id="st-padding"
            type="range"
            min={0}
            max={32}
            step={2}
            value={config.padding}
            onChange={(e) => setConfig((p) => ({ ...p, padding: Number(e.target.value) }))}
            className="w-full accent-blue-600 cursor-pointer"
          />
        </div>
      </div>

      <div>
        <div className="flex justify-between text-xs mb-1">
          <label htmlFor="st-rot" className="font-medium">
            Rotation
          </label>
          <span className="font-mono tabular-nums text-slate-500">{config.rotation}°</span>
        </div>
        <input
          id="st-rot"
          type="range"
          min={0}
          max={360}
          step={15}
          value={config.rotation}
          onChange={(e) => setConfig((p) => ({ ...p, rotation: Number(e.target.value) }))}
          className="w-full accent-blue-600 cursor-pointer"
        />
        <div className="grid grid-cols-4 gap-1.5 mt-2">
          {[0, 90, 180, 270].map((deg) => (
            <button
              key={deg}
              type="button"
              onClick={() => setConfig((p) => ({ ...p, rotation: deg }))}
              className={`py-2 md:py-1 rounded-lg text-[11px] font-mono border cursor-pointer ${
                config.rotation === deg
                  ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-600'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              {deg}°
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setConfig((p) => ({ ...p, flipH: !p.flipH }))}
          className={`inline-flex items-center justify-center gap-1.5 py-2.5 md:py-2 px-2 rounded-xl border text-xs font-medium cursor-pointer ${
            config.flipH
              ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-600'
              : 'border-slate-200 dark:border-slate-800'
          }`}
        >
          <FlipHorizontal2 className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Flip H</span>
        </button>
        <button
          type="button"
          onClick={() => setConfig((p) => ({ ...p, flipV: !p.flipV }))}
          className={`inline-flex items-center justify-center gap-1.5 py-2.5 md:py-2 px-2 rounded-xl border text-xs font-medium cursor-pointer ${
            config.flipV
              ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-600'
              : 'border-slate-200 dark:border-slate-800'
          }`}
        >
          <FlipVertical2 className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Flip V</span>
        </button>
      </div>

      {capabilities.supportsColor && (
        <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
          <label htmlFor="st-color" className="block text-xs font-medium">
            Icon Color
          </label>
          <div className="flex items-center gap-2 flex-wrap">
            {COLOR_PRESETS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setConfig((p) => ({ ...p, color: c }))}
                aria-label={`Color ${c}`}
                className={`w-9 h-9 md:w-7 md:h-7 rounded-lg border cursor-pointer ${
                  config.color.toLowerCase() === c.toLowerCase()
                    ? 'ring-2 ring-blue-600 border-white'
                    : 'border-slate-300 dark:border-slate-700'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
            <input
              id="st-color"
              type="color"
              value={config.color}
              onChange={(e) => setConfig((p) => ({ ...p, color: e.target.value }))}
              className="w-9 h-9 md:w-8 md:h-8 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer bg-transparent"
            />
          </div>
        </div>
      )}

      {capabilities.supportsStrokeWidth && (
        <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <label htmlFor="st-stroke" className="font-medium">
                Stroke Width
              </label>
              <span className="font-mono tabular-nums text-slate-500">{config.strokeWidth}px</span>
            </div>
            <input
              id="st-stroke"
              type="range"
              min={0.5}
              max={4}
              step={0.25}
              value={config.strokeWidth}
              onChange={(e) => setConfig((p) => ({ ...p, strokeWidth: Number(e.target.value) }))}
              className="w-full accent-blue-600 cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="st-cap" className="block text-xs font-medium mb-1">
                Line Cap
              </label>
              <select
                id="st-cap"
                value={config.strokeLinecap}
                onChange={(e) =>
                  setConfig((p) => ({ ...p, strokeLinecap: e.target.value as StrokeLinecap }))
                }
                className="w-full px-3 py-2.5 md:py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#FAFAFB] dark:bg-[#0B0E15] text-sm md:text-xs"
              >
                <option value="round">Round</option>
                <option value="butt">Butt</option>
                <option value="square">Square</option>
              </select>
            </div>
            <div>
              <label htmlFor="st-join" className="block text-xs font-medium mb-1">
                Line Join
              </label>
              <select
                id="st-join"
                value={config.strokeLinejoin}
                onChange={(e) =>
                  setConfig((p) => ({
                    ...p,
                    strokeLinejoin: e.target.value as StrokeLinejoin,
                  }))
                }
                className="w-full px-3 py-2.5 md:py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#FAFAFB] dark:bg-[#0B0E15] text-sm md:text-xs"
              >
                <option value="round">Round</option>
                <option value="miter">Miter</option>
                <option value="bevel">Bevel</option>
              </select>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium">Background</span>
          <button
            type="button"
            onClick={() => setConfig((p) => ({ ...p, transparentBg: !p.transparentBg }))}
            className={`px-3 py-1.5 md:px-2.5 md:py-1 rounded-lg text-[11px] font-medium border cursor-pointer ${
              config.transparentBg
                ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-600'
                : 'border-slate-200 dark:border-slate-700'
            }`}
          >
            {config.transparentBg ? 'Transparent (On)' : 'Transparent (Off)'}
          </button>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {BG_PRESETS.map((bg) => (
            <button
              key={bg}
              type="button"
              onClick={() => setConfig((p) => ({ ...p, bgColor: bg, transparentBg: false }))}
              aria-label={`Background ${bg}`}
              className={`w-9 h-9 md:w-7 md:h-7 rounded-lg border cursor-pointer ${
                !config.transparentBg && config.bgColor.toLowerCase() === bg.toLowerCase()
                  ? 'ring-2 ring-blue-600 border-white'
                  : 'border-slate-300 dark:border-slate-700'
              }`}
              style={{ backgroundColor: bg }}
            />
          ))}
          <input
            type="color"
            value={config.bgColor}
            onChange={(e) =>
              setConfig((p) => ({ ...p, bgColor: e.target.value, transparentBg: false }))
            }
            aria-label="Custom background picker"
            className="w-9 h-9 md:w-8 md:h-8 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer bg-transparent"
          />
        </div>
      </div>
    </div>
  );

  const exportButtons = (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
      <button
        type="button"
        disabled={!svgData}
        onClick={() => handleCopy(svgMarkup, 'SVG')}
        className="min-h-[42px] md:min-h-0 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold cursor-pointer whitespace-nowrap"
      >
        {copiedKey === 'SVG' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
        <span>Copy SVG</span>
      </button>
      <button
        type="button"
        disabled={!svgData}
        onClick={() => handleCopy(jsxCode, 'JSX')}
        className="min-h-[42px] md:min-h-0 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] text-xs font-semibold cursor-pointer whitespace-nowrap"
      >
        {copiedKey === 'JSX' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
        <span>Copy JSX</span>
      </button>
      <button
        type="button"
        disabled={!svgData}
        onClick={() => {
          if (!svgData) return;
          downloadSvgFile(selectedIcon, svgData, config);
          notify(`Downloaded ${selectedIcon.name}.svg`);
        }}
        className="min-h-[42px] md:min-h-0 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
      >
        <Download className="w-3.5 h-3.5" />
        <span>SVG</span>
      </button>
      <div className="min-h-[42px] md:min-h-0 flex rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] overflow-hidden">
        <button
          type="button"
          disabled={!svgData}
          onClick={() => {
            if (!svgData) return;
            downloadPngFile(selectedIcon, svgData, config, pngScale)
              .then(() => notify(`Downloaded ${selectedIcon.name}-${pngScale}x.png`))
              .catch(() => notify('PNG export failed'));
          }}
          className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-2.5 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
        >
          <ImageIcon className="w-3.5 h-3.5" />
          <span>PNG</span>
        </button>
        <select
          value={pngScale}
          onChange={(e) => setPngScale(Number(e.target.value) as 1 | 2 | 3 | 4)}
          aria-label="PNG export scale"
          className="px-2 md:px-1.5 border-l border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-[11px] font-mono"
        >
          <option value={1}>1x</option>
          <option value={2}>2x</option>
          <option value={3}>3x</option>
          <option value={4}>4x</option>
        </select>
      </div>
    </div>
  );

  const codePanel = (
    <div className="space-y-2 min-w-0">
      <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full sm:w-fit overflow-x-auto">
        {(['svg', 'jsx', 'html', 'css'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setCodeTab(tab)}
            className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg text-xs font-medium uppercase cursor-pointer whitespace-nowrap ${
              codeTab === tab
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {tab === 'jsx' ? 'React JSX' : tab}
          </button>
        ))}
      </div>
      <CodeBlock
        code={activeCode || 'Loading SVG source...'}
        title={`${selectedIcon.name}.${codeTab === 'jsx' ? 'tsx' : codeTab}`}
        maxHeightClass="max-h-56"
      />
    </div>
  );

  return (
    <>
      {/* MOBILE & TABLET STUDIO INTERFACE (< 1024px) */}
      <div className="lg:hidden w-full max-w-full overflow-x-hidden px-3 sm:px-5 pt-3 pb-20 space-y-3">
        {/* Compact Mobile Top Bar */}
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/icons'))}
              aria-label="Close Studio"
              className="w-10 h-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] flex items-center justify-center text-slate-700 dark:text-slate-200 shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base font-bold tracking-tight text-slate-900 dark:text-white truncate">
                {selectedIcon.name}
              </h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {collectionsById[selectedIcon.collectionId]?.name || selectedIcon.collectionId} ·{' '}
                {selectedIcon.renderMode}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => toggleFavorite(selectedIcon.id)}
              aria-label={fav ? 'Remove from favorites' : 'Save to favorites'}
              className={`w-10 h-10 rounded-xl border flex items-center justify-center cursor-pointer ${
                fav
                  ? 'border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] text-slate-700 dark:text-slate-200'
              }`}
            >
              <Heart className={`w-4 h-4 ${fav ? 'fill-current' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => setPickerIconId(selectedIcon.id)}
              aria-label="Add icon to collection"
              className="w-10 h-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <FolderPlus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setConfig({ ...DEFAULT_CUSTOMIZATION, size: 96, color: '#2563EB' });
                notify('Studio controls reset');
              }}
              aria-label="Reset studio controls"
              className="w-10 h-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Pinned Mobile Preview Canvas */}
        <div
          className={`relative h-44 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-center overflow-hidden ${
            config.transparentBg
              ? config.previewMode === 'dark'
                ? 'checkerboard-dark'
                : 'checkerboard-light'
              : ''
          }`}
          style={!config.transparentBg ? { backgroundColor: config.bgColor } : undefined}
        >
          {config.showGrid && (
            <div className="absolute inset-0 pixel-grid-overlay pointer-events-none" />
          )}

          <IconRenderer
            svgData={svgData}
            renderMode={selectedIcon.renderMode}
            size={Math.min(config.size, 128)}
            color={config.color}
            strokeWidth={config.strokeWidth}
            strokeLinecap={config.strokeLinecap}
            strokeLinejoin={config.strokeLinejoin}
            opacity={config.opacity}
            rotation={config.rotation}
            flipH={config.flipH}
            flipV={config.flipV}
            padding={config.padding}
            className="relative z-10 transition-all duration-150"
          />

          <div className="absolute top-2.5 left-2.5 px-2 py-1 rounded-lg bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 text-[11px] font-mono">
            {config.size}×{config.size}px · {config.opacity}%
          </div>

          <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setConfig((p) => ({ ...p, showGrid: !p.showGrid }))}
              aria-label="Toggle pixel alignment grid"
              className={`w-9 h-9 rounded-lg border flex items-center justify-center cursor-pointer ${
                config.showGrid
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white/90 dark:bg-slate-900/90 border-slate-200 dark:border-slate-700'
              }`}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                setConfig((p) => ({
                  ...p,
                  previewMode: p.previewMode === 'light' ? 'dark' : 'light',
                }))
              }
              aria-label="Toggle light or dark canvas"
              className="w-9 h-9 rounded-lg bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 flex items-center justify-center cursor-pointer"
            >
              {config.previewMode === 'light' ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4 text-amber-400" />
              )}
            </button>
          </div>
        </div>

        {/* Quick Mobile Primary Actions */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={!svgData}
            onClick={() => handleCopy(svgMarkup, 'SVG')}
            className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold cursor-pointer"
          >
            {copiedKey === 'SVG' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>Copy SVG</span>
          </button>
          <button
            type="button"
            disabled={!svgData}
            onClick={() => {
              if (!svgData) return;
              downloadSvgFile(selectedIcon, svgData, config);
              notify(`Downloaded ${selectedIcon.name}.svg`);
            }}
            className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download SVG</span>
          </button>
        </div>

        {/* Mobile Segmented Tabs */}
        <div
          role="tablist"
          aria-label="Mobile Studio sections"
          className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'controls'}
            onClick={() => setMobileTab('controls')}
            className={`min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              mobileTab === 'controls'
                ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Sliders className="w-3.5 h-3.5 shrink-0" />
            <span>Controls</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'picker'}
            onClick={() => setMobileTab('picker')}
            className={`min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              mobileTab === 'picker'
                ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>Pick Icon</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'export'}
            onClick={() => setMobileTab('export')}
            className={`min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              mobileTab === 'export'
                ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Code2 className="w-3.5 h-3.5 shrink-0" />
            <span>Export</span>
          </button>
        </div>

        {/* Active Mobile Tab Panel */}
        <div className="min-w-0">
          {mobileTab === 'controls' && controlsPanel}
          {mobileTab === 'picker' && pickerPanel}
          {mobileTab === 'export' && (
            <div className="space-y-4 min-w-0">
              {exportButtons}
              {codePanel}
            </div>
          )}
        </div>
      </div>

      {/* DESKTOP STUDIO INTERFACE (>= 1024px) — PRESERVED */}
      <div className="hidden lg:block max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div className="space-y-1">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
              Customization Studio
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Customizing{' '}
              <span className="font-mono font-semibold text-slate-900 dark:text-white">
                {selectedIcon.name}
              </span>{' '}
              from {collectionsById[selectedIcon.collectionId]?.name || selectedIcon.collectionId} (
              {selectedIcon.style} · {selectedIcon.renderMode})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => toggleFavorite(selectedIcon.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                fav
                  ? 'border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E]'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${fav ? 'fill-current' : ''}`} />
              <span>{fav ? 'Saved' : 'Favorite'}</span>
            </button>

            <button
              type="button"
              onClick={() => setPickerIconId(selectedIcon.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] text-xs font-semibold cursor-pointer"
            >
              <FolderPlus className="w-3.5 h-3.5" />
              <span>Add to Collection</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setConfig({ ...DEFAULT_CUSTOMIZATION, size: 96, color: '#2563EB' });
                notify('Studio controls reset');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: Icon Picker */}
          <div className="lg:col-span-3 min-w-0">{pickerPanel}</div>

          {/* CENTER: Preview + Exports + Code */}
          <div className="lg:col-span-5 space-y-5 min-w-0">
            <div
              className={`relative h-80 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-center overflow-hidden ${
                config.transparentBg
                  ? config.previewMode === 'dark'
                    ? 'checkerboard-dark'
                    : 'checkerboard-light'
                  : ''
              }`}
              style={!config.transparentBg ? { backgroundColor: config.bgColor } : undefined}
            >
              {config.showGrid && (
                <div className="absolute inset-0 pixel-grid-overlay pointer-events-none" />
              )}

              <IconRenderer
                svgData={svgData}
                renderMode={selectedIcon.renderMode}
                size={config.size}
                color={config.color}
                strokeWidth={config.strokeWidth}
                strokeLinecap={config.strokeLinecap}
                strokeLinejoin={config.strokeLinejoin}
                opacity={config.opacity}
                rotation={config.rotation}
                flipH={config.flipH}
                flipV={config.flipV}
                padding={config.padding}
                className="relative z-10 transition-all duration-150"
              />

              <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 text-[11px] font-mono">
                {config.size}×{config.size}px · {config.opacity}%
              </div>

              <div className="absolute top-3 right-3 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setConfig((p) => ({ ...p, showGrid: !p.showGrid }))}
                  aria-label="Toggle pixel alignment grid"
                  className={`p-2 rounded-lg border cursor-pointer ${
                    config.showGrid
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white/90 dark:bg-slate-900/90 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <Grid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setConfig((p) => ({
                      ...p,
                      previewMode: p.previewMode === 'light' ? 'dark' : 'light',
                    }))
                  }
                  aria-label="Toggle light or dark canvas"
                  className="p-2 rounded-lg bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 cursor-pointer"
                >
                  {config.previewMode === 'light' ? (
                    <Moon className="w-4 h-4" />
                  ) : (
                    <Sun className="w-4 h-4 text-amber-400" />
                  )}
                </button>
              </div>
            </div>

            {exportButtons}
            {codePanel}
          </div>

          {/* RIGHT: Format-Aware Controls */}
          <div className="lg:col-span-4 min-w-0">{controlsPanel}</div>
        </div>
      </div>
    </>
  );
}
