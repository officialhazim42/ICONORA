import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FlipHorizontal2,
  FlipVertical2,
  FolderPlus,
  Grid,
  Heart,
  Image as ImageIcon,
  RotateCcw,
  Sliders,
} from 'lucide-react';
import {
  DEFAULT_CUSTOMIZATION,
  IconCustomization,
  IconRecord,
  IconSvgData,
  StrokeLinecap,
  StrokeLinejoin,
} from '../types/icon';
import { ensureIconSvg, getRelatedRecords } from '../services/iconEngine';
import {
  buildCssMaskCode,
  buildCustomizedSvgMarkup,
  buildHtmlUsageCode,
  buildReactComponentCode,
  downloadPngFile,
  downloadSvgFile,
  getFormatCapabilities,
  toPascalCase,
} from '../utils/svgSanitizer';
import { useLibrary } from '../context/LibraryContext';
import { IconRenderer } from './IconRenderer';
import { CodeBlock } from './CodeBlock';
import { ShareButton } from './ShareButton';

interface IconDetailContentProps {
  icon: IconRecord;
  onSelectIcon?: (icon: IconRecord) => void;
  showDedicatedLink?: boolean;
}

const COLOR_SWATCHES = ['#0F172A', '#2563EB', '#059669', '#D97706', '#DC2626', '#7C3AED', '#F8FAFC'];

export function IconDetailContent({
  icon,
  onSelectIcon,
  showDedicatedLink = true,
}: IconDetailContentProps) {
  const {
    collectionsById,
    records,
    ensureIndexLoaded,
    isFavorite,
    toggleFavorite,
    setPickerIconId,
    notify,
  } = useLibrary();

  const [svgData, setSvgData] = useState<IconSvgData | null>(null);
  const [config, setConfig] = useState<IconCustomization>({
    ...DEFAULT_CUSTOMIZATION,
    size: 72,
    color: '#2563EB',
  });
  const [pngScale, setPngScale] = useState<1 | 2 | 3 | 4>(2);
  const [codeTab, setCodeTab] = useState<'svg' | 'jsx' | 'html' | 'css'>('svg');
  const [copiedType, setCopiedType] = useState<string | null>(null);

  const collectionInfo = collectionsById[icon.collectionId];
  const capabilities = getFormatCapabilities(icon.renderMode);
  const fav = isFavorite(icon.id);

  useEffect(() => {
    let cancelled = false;
    setSvgData(null);
    ensureIconSvg(icon.collectionId, icon.name).then((data) => {
      if (!cancelled) setSvgData(data);
    });
    if (!records) {
      ensureIndexLoaded().catch(() => {});
    }
    return () => {
      cancelled = true;
    };
  }, [icon.collectionId, icon.name, records, ensureIndexLoaded]);

  const related = useMemo(() => {
    if (!records) return [];
    return getRelatedRecords(icon, records, 8);
  }, [icon, records]);

  const svgCode = useMemo(
    () => (svgData ? buildCustomizedSvgMarkup(svgData, icon.renderMode, config) : ''),
    [svgData, icon.renderMode, config]
  );
  const jsxCode = useMemo(
    () => (svgData ? buildReactComponentCode(icon, svgData, config) : ''),
    [icon, svgData, config]
  );
  const htmlCode = useMemo(
    () => (svgData ? buildHtmlUsageCode(icon, svgData, config) : ''),
    [icon, svgData, config]
  );
  const cssCode = useMemo(
    () => (svgData ? buildCssMaskCode(icon, svgData, config) : ''),
    [icon, svgData, config]
  );

  const activeCode =
    codeTab === 'svg' ? svgCode : codeTab === 'jsx' ? jsxCode : codeTab === 'html' ? htmlCode : cssCode;

  const handleCopy = async (content: string, label: string) => {
    if (!content) return;
    try {
      await navigator.clipboard.writeText(content);
      setCopiedType(label);
      notify(`${label} copied to clipboard`);
      window.setTimeout(() => setCopiedType(null), 1800);
    } catch {
      notify('Unable to copy automatically');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 pr-8">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Link
              to={`/icons?collection=${encodeURIComponent(icon.collectionId)}`}
              className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              {collectionInfo?.name || icon.collectionId}
            </Link>
            <span aria-hidden="true">·</span>
            <Link
              to={`/icons?category=${encodeURIComponent(icon.category)}`}
              className="hover:underline"
            >
              {icon.category}
            </Link>
            <span aria-hidden="true">·</span>
            <span>{icon.style}</span>
            {collectionInfo && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{collectionInfo.licenseSpdx}</span>
              </>
            )}
          </div>

          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white font-mono break-all">
            {icon.name}
          </h2>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Component: <span className="font-mono">{toPascalCase(icon.name)}Icon</span>
            {icon.keywords ? ` · ${icon.keywords}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => toggleFavorite(icon.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
              fav
                ? 'border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${fav ? 'fill-current' : ''}`} />
            <span>{fav ? 'Saved' : 'Favorite'}</span>
          </button>

          <button
            type="button"
            onClick={() => setPickerIconId(icon.id)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700 cursor-pointer whitespace-nowrap"
          >
            <FolderPlus className="w-3.5 h-3.5" />
            <span>Add to Collection</span>
          </button>

          {showDedicatedLink && (
            <Link
              to={`/icons/${encodeURIComponent(icon.collectionId)}/${encodeURIComponent(icon.name)}`}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700 whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Dedicated Page</span>
            </Link>
          )}

          <Link
            to={`/playground?icon=${encodeURIComponent(icon.id)}`}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white whitespace-nowrap"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Studio</span>
          </Link>

          <ShareButton
            title={`${icon.name} (${collectionInfo?.name || icon.collectionId}) — Iconora`}
            description={`Customize, copy SVG/React/HTML/CSS, or export PNG for "${icon.name}" on Iconora.`}
            path={`/icons/${encodeURIComponent(icon.collectionId)}/${encodeURIComponent(icon.name)}`}
          />
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div
            className={`relative h-64 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-center overflow-hidden ${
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
              collectionId={icon.collectionId}
              name={icon.name}
              renderMode={icon.renderMode}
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
            <div className="absolute top-3 right-3 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setConfig((p) => ({ ...p, showGrid: !p.showGrid }))}
                aria-label="Toggle pixel grid"
                className={`p-2 rounded-lg text-xs border cursor-pointer ${
                  config.showGrid
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white/90 dark:bg-slate-900/90 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                }`}
              >
                <Grid className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setConfig((p) => ({
                    ...p,
                    previewMode: p.previewMode === 'light' ? 'dark' : 'light',
                  }))
                }
                className="px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-white/90 dark:bg-slate-900/90 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 cursor-pointer"
              >
                {config.previewMode === 'light' ? 'Dark bg' : 'Light bg'}
              </button>
            </div>
            {svgData && (
              <div className="absolute bottom-2.5 left-3 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                viewBox 0 0 {svgData.width} {svgData.height}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={!svgData}
              onClick={() => handleCopy(svgCode, 'SVG')}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 text-xs font-semibold cursor-pointer whitespace-nowrap disabled:opacity-50"
            >
              {copiedType === 'SVG' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>Copy SVG</span>
            </button>
            <button
              type="button"
              disabled={!svgData}
              onClick={() => handleCopy(jsxCode, 'JSX')}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold cursor-pointer whitespace-nowrap disabled:opacity-50"
            >
              {copiedType === 'JSX' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>Copy JSX</span>
            </button>
            <button
              type="button"
              disabled={!svgData}
              onClick={() => {
                if (!svgData) return;
                downloadSvgFile(icon, svgData, config);
                notify(`Downloaded ${icon.name}.svg`);
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer whitespace-nowrap disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download SVG</span>
            </button>

            <div className="flex rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <button
                type="button"
                disabled={!svgData}
                onClick={() => {
                  if (!svgData) return;
                  downloadPngFile(icon, svgData, config, pngScale)
                    .then(() => notify(`Downloaded ${icon.name}-${pngScale}x.png`))
                    .catch(() => notify('PNG export failed'));
                }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap disabled:opacity-50"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>PNG</span>
              </button>
              <select
                value={pngScale}
                onChange={(e) => setPngScale(Number(e.target.value) as 1 | 2 | 3 | 4)}
                aria-label="PNG scale multiplier"
                className="px-2 border-l border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-[11px] font-mono"
              >
                <option value={1}>1x</option>
                <option value={2}>2x</option>
                <option value={3}>3x</option>
                <option value={4}>4x</option>
              </select>
            </div>
          </div>

          {collectionInfo && (
            <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 text-xs space-y-1">
              <div className="font-semibold text-slate-900 dark:text-white">
                Collection Attribution
              </div>
              <p className="text-slate-600 dark:text-slate-400">
                {collectionInfo.name} by {collectionInfo.author} · Licensed under{' '}
                {collectionInfo.licenseTitle} ({collectionInfo.licenseSpdx}).
              </p>
              {(collectionInfo.licenseUrl || collectionInfo.sourceUrl) && (
                <a
                  href={collectionInfo.licenseUrl || collectionInfo.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline font-medium"
                >
                  <span>View source &amp; license</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 space-y-5">
          <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
                Format-Aware Customization ({icon.renderMode.toUpperCase()})
              </h3>
              <button
                type="button"
                onClick={() => setConfig({ ...DEFAULT_CUSTOMIZATION, size: 72, color: '#2563EB' })}
                className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            </div>

            {!capabilities.supportsColor && (
              <p className="text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 px-3 py-2 rounded-lg">
                This is a multi-color vector asset. Size, opacity, padding, rotation, flips, and
                canvas background are active; single-hue color and stroke controls are disabled.
              </p>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <label htmlFor="dt-size" className="font-medium">
                    Size
                  </label>
                  <span className="font-mono tabular-nums text-slate-500">{config.size}px</span>
                </div>
                <input
                  id="dt-size"
                  type="range"
                  min={16}
                  max={192}
                  step={2}
                  value={config.size}
                  onChange={(e) => setConfig((p) => ({ ...p, size: Number(e.target.value) }))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <label htmlFor="dt-opacity" className="font-medium">
                    Opacity
                  </label>
                  <span className="font-mono tabular-nums text-slate-500">{config.opacity}%</span>
                </div>
                <input
                  id="dt-opacity"
                  type="range"
                  min={10}
                  max={100}
                  step={5}
                  value={config.opacity}
                  onChange={(e) => setConfig((p) => ({ ...p, opacity: Number(e.target.value) }))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <label htmlFor="dt-rotation" className="font-medium">
                    Rotation
                  </label>
                  <span className="font-mono tabular-nums text-slate-500">{config.rotation}°</span>
                </div>
                <input
                  id="dt-rotation"
                  type="range"
                  min={0}
                  max={360}
                  step={15}
                  value={config.rotation}
                  onChange={(e) => setConfig((p) => ({ ...p, rotation: Number(e.target.value) }))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <label htmlFor="dt-padding" className="font-medium">
                    Padding
                  </label>
                  <span className="font-mono tabular-nums text-slate-500">{config.padding}px</span>
                </div>
                <input
                  id="dt-padding"
                  type="range"
                  min={0}
                  max={24}
                  step={2}
                  value={config.padding}
                  onChange={(e) => setConfig((p) => ({ ...p, padding: Number(e.target.value) }))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>
            </div>

            {capabilities.supportsStrokeWidth && (
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <label htmlFor="dt-stroke" className="font-medium">
                      Stroke Width
                    </label>
                    <span className="font-mono tabular-nums text-slate-500">
                      {config.strokeWidth}px
                    </span>
                  </div>
                  <input
                    id="dt-stroke"
                    type="range"
                    min={0.5}
                    max={3.5}
                    step={0.25}
                    value={config.strokeWidth}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, strokeWidth: Number(e.target.value) }))
                    }
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                </div>

                <div>
                  <label htmlFor="dt-cap" className="block text-xs font-medium mb-1.5">
                    Line Cap
                  </label>
                  <select
                    id="dt-cap"
                    value={config.strokeLinecap}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, strokeLinecap: e.target.value as StrokeLinecap }))
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                  >
                    <option value="round">Round</option>
                    <option value="butt">Butt</option>
                    <option value="square">Square</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="dt-join" className="block text-xs font-medium mb-1.5">
                    Line Join
                  </label>
                  <select
                    id="dt-join"
                    value={config.strokeLinejoin}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        strokeLinejoin: e.target.value as StrokeLinejoin,
                      }))
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                  >
                    <option value="round">Round</option>
                    <option value="miter">Miter</option>
                    <option value="bevel">Bevel</option>
                  </select>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-200 dark:border-slate-800">
              {capabilities.supportsColor && (
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-medium mr-1">Color:</span>
                  {COLOR_SWATCHES.map((swatch) => (
                    <button
                      key={swatch}
                      type="button"
                      onClick={() => setConfig((p) => ({ ...p, color: swatch }))}
                      aria-label={`Color ${swatch}`}
                      className={`w-6 h-6 rounded-md border cursor-pointer ${
                        config.color.toLowerCase() === swatch.toLowerCase()
                          ? 'ring-2 ring-blue-600 border-white'
                          : 'border-slate-300 dark:border-slate-700'
                      }`}
                      style={{ backgroundColor: swatch }}
                    />
                  ))}
                  <input
                    type="color"
                    value={config.color}
                    onChange={(e) => setConfig((p) => ({ ...p, color: e.target.value }))}
                    aria-label="Custom color picker"
                    className="w-6 h-6 rounded cursor-pointer bg-transparent border-0"
                  />
                </div>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfig((p) => ({ ...p, flipH: !p.flipH }))}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                    config.flipH
                      ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-600'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <FlipHorizontal2 className="w-3.5 h-3.5" />
                  <span>Flip H</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfig((p) => ({ ...p, flipV: !p.flipV }))}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                    config.flipV
                      ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-600'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <FlipVertical2 className="w-3.5 h-3.5" />
                  <span>Flip V</span>
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-fit">
              {(['svg', 'jsx', 'html', 'css'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setCodeTab(tab)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium uppercase cursor-pointer ${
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
              language={codeTab}
              title={`${icon.name}.${codeTab === 'jsx' ? 'tsx' : codeTab}`}
              maxHeightClass="max-h-56"
            />
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
            Similar &amp; Cross-Collection Matches
          </h3>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
            {related.map((rel) =>
              onSelectIcon ? (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => onSelectIcon(rel)}
                  title={`${rel.name} (${rel.collectionId})`}
                  className="group flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 hover:border-blue-500/60 cursor-pointer"
                >
                  <IconRenderer
                    collectionId={rel.collectionId}
                    name={rel.name}
                    renderMode={rel.renderMode}
                    size={20}
                    className="text-slate-700 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400"
                  />
                  <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 truncate w-full text-center">
                    {rel.collectionId}
                  </span>
                </button>
              ) : (
                <Link
                  key={rel.id}
                  to={`/icons/${encodeURIComponent(rel.collectionId)}/${encodeURIComponent(rel.name)}`}
                  title={`${rel.name} (${rel.collectionId})`}
                  className="group flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 hover:border-blue-500/60"
                >
                  <IconRenderer
                    collectionId={rel.collectionId}
                    name={rel.name}
                    renderMode={rel.renderMode}
                    size={20}
                    className="text-slate-700 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400"
                  />
                  <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 truncate w-full text-center">
                    {rel.collectionId}
                  </span>
                </Link>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}
