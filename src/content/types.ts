/** The twelve biome ids, in the fixed order of the biome-catalog spec. */
export const BIOME_IDS = [
  'tundra',
  'tajga',
  'listopadne-sume',
  'stepe',
  'mediteranski',
  'pustinje',
  'savane',
  'tropske-kisne-sume',
  'visokoplaninski',
  'polarne-oblasti',
  'mora-i-okeani',
  'kopnene-vode',
] as const;

export type BiomeId = (typeof BIOME_IDS)[number];

export const BIOME_GROUPS = ['zonalni', 'ostali-kopneni', 'vodeni'] as const;
export type BiomeGroup = (typeof BIOME_GROUPS)[number];

export const ANIMAL_CLASSES = [
  'sisar',
  'ptica',
  'gmizavac',
  'vodozemac',
  'riba',
  'beskicmenjak',
] as const;
export type AnimalClass = (typeof ANIMAL_CLASSES)[number];

/** A regional or alternative name of a biome, e.g. "prerija" (Sjeverna Amerika). */
export interface RegionalName {
  name: string;
  region: string;
}

export interface Biome {
  id: BiomeId;
  name: string;
  group: BiomeGroup;
  description: string;
  regionalNames: RegionalName[];
}

export interface Source {
  title: string;
  url: string;
}

export interface Species {
  id: string;
  name: string;
  scientificName: string;
  animalClass: AnimalClass;
  biome: BiomeId;
  explanation: string;
  inMontenegro: boolean;
  /** Source that supports the biome assignment (Animal Diversity Web, IUCN Red List search or Wikipedia). */
  habitatSource: Source;
  /** Optional Wikimedia Commons file name that overrides the Wikidata image. */
  commonsFile?: string;
}

/** One species file: content/species/<biome-id>.json */
export interface SpeciesFile {
  biome: BiomeId;
  species: Omit<Species, 'biome'>[];
}

export interface PhotoCredit {
  file: string;
  author: string;
  license: string;
  licenseUrl?: string;
  sourceUrl: string;
}

/** content/credits.json: species id -> photo credit. */
export type CreditsFile = Record<string, PhotoCredit>;

/** content/exceptions.json: biome id -> documented reason for fewer than 20 species. */
export type ExceptionsFile = Partial<Record<BiomeId, string>>;

export interface Catalog {
  biomes: Biome[];
  species: Species[];
  credits: CreditsFile;
}
