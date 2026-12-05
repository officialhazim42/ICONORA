import {
  CollectionInfo,
  IconRecord,
  IconRenderMode,
  IconStyle,
  IconSvgData,
  RegistryData,
} from '../types/icon';
import { idbCacheGet, idbCacheSet } from './indexedDbService';

const CACHE_VERSION = 'v4-kmr';

const CODE_TO_RENDER_MODE: IconRenderMode[] = ['stroke', 'fill', 'duotone', 'colored'];

interface RawSearchIndex {
  collections: string[];
  categories: string[];
  styles: IconStyle[];
  items: Array<[number, string, number, number, number, string]>;
}

let registryPromise: Promise<RegistryData> | null = null;
let registryMemory: RegistryData | null = null;

let searchIndexPromise: Promise<IconRecord[]> | null = null;
let recordsMemory: IconRecord[] | null = null;
let recordByIdMap: Map<string, IconRecord> | null = null;

const svgChunkCache = new Map<string, Record<string, [string, number?, number?]>>();
const svgChunkInFlight = new Map<
  string,
  Promise<Record<string, [string, number?, number?]>>
>();

export async function loadRegistry(): Promise<RegistryData> {
  if (registryMemory) return registryMemory;
  if (registryPromise) return registryPromise;

  registryPromise = (async () => {
    const cached = await idbCacheGet<RegistryData>(`registry-${CACHE_VERSION}`);
    if (cached && cached.collections?.length) {
      registryMemory = cached;
      return cached;
    }

    const res = await fetch('/collections/registry.json');
    if (!res.ok) throw new Error('Failed to load icon collection registry');
    const data = (await res.json()) as RegistryData;
    registryMemory = data;
    await idbCacheSet(`registry-${CACHE_VERSION}`, data);
    return data;
  })();

  return registryPromise;
}

export async function loadAllIconRecords(): Promise<IconRecord[]> {
  if (recordsMemory) return recordsMemory;
  if (searchIndexPromise) return searchIndexPromise;

  searchIndexPromise = (async () => {
    let raw = await idbCacheGet<RawSearchIndex>(`search-index-${CACHE_VERSION}`);
    if (!raw || !raw.items) {
      const res = await fetch('/collections/search-index.json');
      if (!res.ok) throw new Error('Failed to load search index');
      raw = (await res.json()) as RawSearchIndex;
      await idbCacheSet(`search-index-${CACHE_VERSION}`, raw);
    }

    const records: IconRecord[] = new Array(raw.items.length);
    const byId = new Map<string, IconRecord>();

    for (let i = 0; i < raw.items.length; i++) {
      const [colIdx, name, catIdx, styleIdx, modeCode, keywords] = raw.items[i];
      const collectionId = raw.collections[colIdx] || 'lucide';
      const id = `${collectionId}:${name}`;
      const record: IconRecord = {
        id,
        collectionId,
        name,
        category: raw.categories[catIdx] || 'General',
        style: raw.styles[styleIdx] || 'Outline',
        renderMode: CODE_TO_RENDER_MODE[modeCode] || 'fill',
        keywords: keywords || '',
      };
      records[i] = record;
      byId.set(id, record);
    }

    recordsMemory = records;
    recordByIdMap = byId;
    return records;
  })();

  return searchIndexPromise;
}

export async function getIconRecordById(id: string): Promise<IconRecord | undefined> {
  if (!recordByIdMap) {
    await loadAllIconRecords();
  }
  return recordByIdMap?.get(id);
}

export async function loadCollectionSvgChunk(
  collectionId: string
): Promise<Record<string, [string, number?, number?]>> {
  const mem = svgChunkCache.get(collectionId);
  if (mem) return mem;

  const inflight = svgChunkInFlight.get(collectionId);
  if (inflight) return inflight;

  const promise = (async () => {
    const cacheKey = `svg-${CACHE_VERSION}-${collectionId}`;
    const cached = await idbCacheGet<Record<string, [string, number?, number?]>>(cacheKey);
    if (cached) {
      svgChunkCache.set(collectionId, cached);
      svgChunkInFlight.delete(collectionId);
      return cached;
    }

    const res = await fetch(`/collections/svg/${encodeURIComponent(collectionId)}.json`);
    if (!res.ok) {
      svgChunkInFlight.delete(collectionId);
      return {};
    }
    const data = (await res.json()) as Record<string, [string, number?, number?]>;
    svgChunkCache.set(collectionId, data);
    svgChunkInFlight.delete(collectionId);
    await idbCacheSet(cacheKey, data);
    return data;
  })();

  svgChunkInFlight.set(collectionId, promise);
  return promise;
}

export function getLoadedIconSvg(collectionId: string, name: string): IconSvgData | null {
  const chunk = svgChunkCache.get(collectionId);
  if (!chunk) return null;
  const entry = chunk[name];
  if (!entry) return null;
  return {
    body: entry[0],
    width: entry[1] || 24,
    height: entry[2] || 24,
  };
}

export async function ensureIconSvg(collectionId: string, name: string): Promise<IconSvgData | null> {
  const loaded = getLoadedIconSvg(collectionId, name);
  if (loaded) return loaded;
  await loadCollectionSvgChunk(collectionId);
  return getLoadedIconSvg(collectionId, name);
}

export interface SearchQueryOptions {
  query?: string;
  collection?: string;
  category?: string;
  style?: string;
  sort?: 'relevance' | 'az' | 'za' | 'popular' | 'recent';
  popularCollectionsOrder?: string[];
}

const POPULAR_COLLECTION_PRIORITY: Record<string, number> = {
  lucide: 1,
  tabler: 2,
  heroicons: 3,
  ph: 4,
  'material-symbols': 5,
  bi: 6,
  ri: 7,
  iconoir: 8,
  hugeicons: 9,
  fontawesome: 10,
  feather: 11,
  'radix-icons': 12,
  'simple-icons': 13,
  devicon: 14,
  mdi: 15,
  logos: 16,
  'cryptocurrency-color': 17,
  'circle-flags': 18,
  'fluent-emoji-flat': 19,
  wi: 20,
  'game-icons': 21,
};

function fuzzySubsequenceScore(text: string, term: string): number {
  if (text === term) return 120;
  if (text.startsWith(term)) return 80;
  const idx = text.indexOf(term);
  if (idx !== -1) return 50 - Math.min(idx, 20);

  // Fast subsequence match for typo tolerance when term >= 3 chars
  if (term.length < 3) return 0;
  let ti = 0;
  for (let i = 0; i < text.length && ti < term.length; i++) {
    if (text[i] === term[ti]) ti++;
  }
  return ti === term.length ? 15 : 0;
}

export function searchIconRecords(
  records: IconRecord[],
  options: SearchQueryOptions
): IconRecord[] {
  const {
    query = '',
    collection = 'All',
    category = 'All',
    style = 'All',
    sort = 'relevance',
  } = options;

  const q = query.trim().toLowerCase();
  const terms = q ? q.split(/\s+/).filter(Boolean) : [];

  const matches: Array<{ record: IconRecord; score: number }> = [];

  for (let i = 0; i < records.length; i++) {
    const r = records[i];
    if (collection !== 'All' && r.collectionId !== collection) continue;
    if (category !== 'All' && r.category !== category) continue;
    if (style !== 'All' && r.style !== style) continue;

    if (terms.length === 0) {
      matches.push({ record: r, score: 0 });
      continue;
    }

    let totalScore = 0;
    let ok = true;
    const nameLower = r.name.toLowerCase();
    const catLower = r.category.toLowerCase();
    const kwLower = r.keywords ? r.keywords.toLowerCase() : '';

    // Priority 1: Exact identifier match (e.g. KMR -> Kashmir Flag, or exact icon name)
    if (r.collectionId === 'circle-flags' && r.name === 'kashmir' && q === 'kmr') {
      totalScore += 20000;
    } else if (nameLower === q) {
      totalScore += 10000;
    } else if (kwLower && (kwLower.split(/\s+/).includes(q) || (terms.length > 1 && kwLower.includes(q)))) {
      // Priority 3: Exact keyword or exact multi-word phrase match
      totalScore += 5000;
    }

    for (let t = 0; t < terms.length; t++) {
      const term = terms[t];
      const nameScore = fuzzySubsequenceScore(nameLower, term);
      if (nameScore >= 40) {
        totalScore += nameScore + 400;
      } else if (kwLower && kwLower.includes(term)) {
        totalScore += 300;
      } else if (catLower.includes(term)) {
        totalScore += 200;
      } else if (r.collectionId.includes(term)) {
        totalScore += 180;
      } else if (nameScore > 0) {
        totalScore += nameScore;
      } else {
        ok = false;
        break;
      }
    }

    if (ok) {
      const colBoost = 25 - (POPULAR_COLLECTION_PRIORITY[r.collectionId] || 22);
      matches.push({ record: r, score: totalScore + colBoost });
    }
  }

  if (sort === 'az') {
    matches.sort((a, b) => a.record.name.localeCompare(b.record.name));
  } else if (sort === 'za') {
    matches.sort((a, b) => b.record.name.localeCompare(a.record.name));
  } else if (sort === 'popular') {
    matches.sort(
      (a, b) =>
        (POPULAR_COLLECTION_PRIORITY[a.record.collectionId] || 99) -
          (POPULAR_COLLECTION_PRIORITY[b.record.collectionId] || 99) ||
        a.record.name.localeCompare(b.record.name)
    );
  } else if (sort === 'recent') {
    matches.sort((a, b) => b.record.collectionId.localeCompare(a.record.collectionId));
  } else if (terms.length > 0) {
    matches.sort((a, b) => b.score - a.score || a.record.name.localeCompare(b.record.name));
  } else {
    matches.sort(
      (a, b) =>
        (POPULAR_COLLECTION_PRIORITY[a.record.collectionId] || 99) -
          (POPULAR_COLLECTION_PRIORITY[b.record.collectionId] || 99) ||
        a.record.name.localeCompare(b.record.name)
    );
  }

  return matches.map((m) => m.record);
}

export function getRelatedRecords(
  target: IconRecord,
  allRecords: IconRecord[],
  limit = 12
): IconRecord[] {
  const tokens = new Set(target.name.split(/[-_/]+/).filter((t) => t.length > 2));
  const scored: Array<{ record: IconRecord; score: number }> = [];

  for (let i = 0; i < allRecords.length; i++) {
    const c = allRecords[i];
    if (c.id === target.id) continue;
    let score = 0;
    if (c.name === target.name) score += 14; // Same icon across other collections!
    if (c.category === target.category) score += 3;
    if (c.collectionId === target.collectionId) score += 2;
    for (const tok of c.name.split(/[-_/]+/)) {
      if (tokens.has(tok)) score += 4;
    }
    if (score >= 5) {
      scored.push({ record: c, score });
    }
    if (scored.length > 300) break;
  }

  scored.sort((a, b) => b.score - a.score || a.record.name.localeCompare(b.record.name));
  return scored.slice(0, limit).map((s) => s.record);
}

export function buildCollectionsMap(registry: RegistryData | null): Record<string, CollectionInfo> {
  const map: Record<string, CollectionInfo> = {};
  if (!registry) return map;
  for (const col of registry.collections) {
    map[col.id] = col;
  }
  return map;
}
