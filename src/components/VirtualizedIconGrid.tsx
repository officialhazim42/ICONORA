import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, FolderPlus, Heart, Scale } from 'lucide-react';
import { CollectionInfo, IconRecord } from '../types/icon';
import { loadCollectionSvgChunk } from '../services/iconEngine';
import { useLibrary } from '../context/LibraryContext';
import { IconRenderer } from './IconRenderer';

interface VirtualizedIconGridProps {
  items: IconRecord[];
  collectionsById: Record<string, CollectionInfo>;
  density: 'compact' | 'comfortable' | 'spacious';
  strokeWidth: number;
  selectMode: boolean;
  selectedIds: Set<string>;
  onSelectIcon: (icon: IconRecord) => void;
}

export function VirtualizedIconGrid({
  items,
  collectionsById,
  density,
  strokeWidth,
  selectMode,
  selectedIds,
  onSelectIcon,
}: VirtualizedIconGridProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(1024);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(800);
  const [containerTop, setContainerTop] = useState(0);

  const {
    isFavorite,
    toggleFavorite,
    compareIds,
    toggleCompareIcon,
    setPickerIconId,
  } = useLibrary();

  useEffect(() => {
    const updateLayout = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.clientWidth || 1024);
        const rect = containerRef.current.getBoundingClientRect();
        setContainerTop(rect.top + window.scrollY);
      }
      setViewportHeight(window.innerHeight || 800);
    };
    updateLayout();

    const ro = new ResizeObserver(updateLayout);
    if (containerRef.current) ro.observe(containerRef.current);
    window.addEventListener('resize', updateLayout);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateLayout);
    };
  }, []);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        setScrollTop(window.scrollY);
        if (containerRef.current) {
          const rect = containerRef.current.getBoundingClientRect();
          setContainerTop(rect.top + window.scrollY);
        }
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const gap = density === 'compact' ? 8 : density === 'spacious' ? 16 : 12;
  const minCellWidth = density === 'compact' ? 74 : density === 'spacious' ? 148 : 112;
  const cols = Math.max(2, Math.floor((containerWidth + gap) / (minCellWidth + gap)));
  const rowHeight = density === 'compact' ? 76 : density === 'spacious' ? 140 : 108;
  const totalRows = Math.ceil(items.length / cols);

  const relativeScroll = Math.max(0, scrollTop - containerTop);
  const overscanRows = 4;
  const startRow = Math.max(0, Math.floor(relativeScroll / (rowHeight + gap)) - overscanRows);
  const visibleRowCount = Math.ceil(viewportHeight / (rowHeight + gap)) + overscanRows * 2;
  const endRow = Math.min(totalRows, startRow + visibleRowCount);

  const visibleSlice = useMemo(() => {
    const startIdx = startRow * cols;
    const endIdx = Math.min(items.length, endRow * cols);
    return items.slice(startIdx, endIdx);
  }, [items, startRow, endRow, cols]);

  // Pre-fetch SVG chunks only for collections present in the current visible slice
  useEffect(() => {
    const neededCols = new Set<string>();
    for (const item of visibleSlice) {
      neededCols.add(item.collectionId);
    }
    for (const colId of neededCols) {
      loadCollectionSvgChunk(colId);
    }
  }, [visibleSlice]);

  const totalHeight = totalRows > 0 ? totalRows * (rowHeight + gap) - gap : 0;
  const offsetY = startRow * (rowHeight + gap);

  const iconSize = density === 'compact' ? 22 : density === 'spacious' ? 32 : 24;

  return (
    <div
      ref={containerRef}
      style={{ height: totalHeight, position: 'relative' }}
      className="w-full"
    >
      <div
        style={{
          transform: `translateY(${offsetY}px)`,
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          gap: `${gap}px`,
        }}
        className="grid absolute top-0 left-0 right-0"
      >
        {visibleSlice.map((icon) => {
          const fav = isFavorite(icon.id);
          const selected = selectedIds.has(icon.id);
          const compared = compareIds.includes(icon.id);
          const colInfo = collectionsById[icon.collectionId];

          return (
            <div
              key={icon.id}
              style={{ height: rowHeight }}
              className={`group relative rounded-xl border transition-colors ${
                selected
                  ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151E] hover:border-blue-500/60'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectIcon(icon)}
                title={`${icon.name} · ${colInfo?.name || icon.collectionId} (${icon.style})`}
                aria-label={`${selectMode ? 'Select' : 'Inspect'} ${icon.name} from ${colInfo?.name || icon.collectionId}`}
                className="w-full h-full flex flex-col items-center justify-center gap-2 px-2 cursor-pointer"
              >
                <IconRenderer
                  collectionId={icon.collectionId}
                  name={icon.name}
                  renderMode={icon.renderMode}
                  size={iconSize}
                  strokeWidth={strokeWidth}
                  className="text-slate-800 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors shrink-0"
                />
                {density !== 'compact' && (
                  <div className="w-full text-center space-y-0.5 min-w-0">
                    <div className="text-[11px] font-mono text-slate-700 dark:text-slate-300 truncate">
                      {icon.name}
                    </div>
                    {density === 'spacious' && (
                      <div className="text-[10px] text-slate-400 truncate">
                        {colInfo?.name || icon.collectionId} · {icon.style}
                      </div>
                    )}
                  </div>
                )}
              </button>

              {selectMode ? (
                <span
                  aria-hidden="true"
                  className={`absolute top-2 right-2 w-4 h-4 rounded border flex items-center justify-center ${
                    selected
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
                  }`}
                >
                  {selected && <Check className="w-3 h-3" />}
                </span>
              ) : (
                <div
                  className={`absolute top-1.5 right-1.5 flex items-center gap-0.5 transition-opacity ${
                    fav || compared
                      ? 'opacity-100'
                      : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'
                  }`}
                >
                  {density !== 'compact' && (
                    <>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleCompareIcon(icon.id);
                        }}
                        aria-label={`Compare ${icon.name}`}
                        title="Compare style"
                        className={`p-1 rounded-md cursor-pointer ${
                          compared
                            ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60'
                            : 'text-slate-400 hover:text-blue-600'
                        }`}
                      >
                        <Scale className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPickerIconId(icon.id);
                        }}
                        aria-label={`Add ${icon.name} to personal collection`}
                        title="Add to collection"
                        className="p-1 rounded-md text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                      >
                        <FolderPlus className="w-3 h-3" />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(icon.id);
                    }}
                    aria-label={fav ? `Remove ${icon.name} from favorites` : `Save ${icon.name} to favorites`}
                    className={`p-1 rounded-md cursor-pointer ${
                      fav ? 'text-rose-500' : 'text-slate-400 hover:text-rose-500'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${fav ? 'fill-current' : ''}`} />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
