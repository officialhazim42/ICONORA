export type FlagType =
  | 'sovereign'
  | 'observer'
  | 'regional'
  | 'state'
  | 'territory'
  | 'dependent'
  | 'historical'
  | 'organization';

export interface FlagEntry {
  id: string;
  customId?: string;
  collectionId: string;
  iconName: string;
  name: string;
  type: FlagType;
  category: string;
  isoAlpha2?: string;
  isoAlpha3?: string;
  numericCode?: string;
  countryAssociation?: string;
  continent: string;
  keywords: string[];
  format: 'svg';
  attribution: string;
  licenseSpdx: string;
}

export interface FlagsMetadata {
  totalFlags: number;
  sovereignCount: number;
  specialCount: number;
  continentCounts: Record<string, number>;
  flags: FlagEntry[];
}
