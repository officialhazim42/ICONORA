export type IconStyle =
  | 'Outline'
  | 'Filled'
  | 'Duotone'
  | 'Solid'
  | 'Rounded'
  | 'Sharp'
  | 'Brand'
  | 'Colored';

export type IconRenderMode = 'stroke' | 'fill' | 'duotone' | 'colored';

export type StrokeLinecap = 'round' | 'butt' | 'square';
export type StrokeLinejoin = 'round' | 'miter' | 'bevel';

export interface SampleIconPreview {
  name: string;
  width: number;
  height: number;
  body: string;
  renderMode: IconRenderMode;
  style: IconStyle;
}

export interface CollectionInfo {
  id: string;
  name: string;
  description: string;
  author: string;
  licenseSpdx: string;
  licenseTitle: string;
  licenseUrl: string;
  sourceUrl: string;
  defaultRenderMode: IconRenderMode;
  count: number;
  styles: IconStyle[];
  categories: string[];
  samples: SampleIconPreview[];
}

export interface RegistryData {
  totalIcons: number;
  categories: string[];
  styles: IconStyle[];
  collections: CollectionInfo[];
}

export interface IconRecord {
  /** Global unique ID: "<collectionId>:<name>" */
  id: string;
  collectionId: string;
  name: string;
  category: string;
  style: IconStyle;
  renderMode: IconRenderMode;
  keywords: string;
}

export interface IconSvgData {
  body: string;
  width: number;
  height: number;
}

export interface IconCustomization {
  size: number;
  color: string;
  strokeWidth: number;
  strokeLinecap: StrokeLinecap;
  strokeLinejoin: StrokeLinejoin;
  bgColor: string;
  transparentBg: boolean;
  opacity: number;
  rotation: number;
  flipH: boolean;
  flipV: boolean;
  padding: number;
  previewMode: 'light' | 'dark';
  showGrid: boolean;
}

export const DEFAULT_CUSTOMIZATION: IconCustomization = {
  size: 48,
  color: '#2563EB',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  bgColor: '#FFFFFF',
  transparentBg: true,
  opacity: 100,
  rotation: 0,
  flipH: false,
  flipV: false,
  padding: 0,
  previewMode: 'light',
  showGrid: false,
};

export interface PersonalCollection {
  id: string;
  name: string;
  description: string;
  iconIds: string[];
  createdAt: number;
  updatedAt: number;
}

export const ALL_STYLES: IconStyle[] = [
  'Outline',
  'Filled',
  'Duotone',
  'Solid',
  'Rounded',
  'Sharp',
  'Brand',
  'Colored',
];
