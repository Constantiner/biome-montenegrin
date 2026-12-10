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

/**
 * The species' common name in Russian (Cyrillic) and English (Latin script). Shown only when
 * the pupil asks for a translation; nothing else is translated, into no other language.
 */
export interface SpeciesNames {
  ru: string;
  en: string;
}

/** A species as the app uses it, whichever content file it comes from. */
export interface Species {
  id: string;
  name: string;
  /** Russian and English names, revealed on request. */
  names: SpeciesNames;
  scientificName: string;
  animalClass: AnimalClass;
  /**
   * Every biome the species regularly breeds or feeds in: the primary biome first, then the
   * others in the fixed biome order (all in the fixed order when there is no primary biome).
   */
  biomes: BiomeId[];
  /**
   * The biome that holds most of its range or shaped its most visible adaptations.
   * Always the only biome of a single-biome species; null when no biome stands out.
   */
  primaryBiome: BiomeId | null;
  /** 1 to 10: how likely the species is to be asked about in class (10 = most likely). */
  rank: number;
  explanation: string;
  inMontenegro: boolean;
  /** Source that supports the biome assignment (Animal Diversity Web, IUCN Red List search or Wikipedia). */
  habitatSource: Source;
  /** Optional Wikimedia Commons file name that overrides the Wikidata image. */
  commonsFile?: string;
  /**
   * How the photo is framed in a layout: absent for a crop around the centre, a whole percent
   * (0 to 100) for a crop at that position along the axis the crop removes, or 'whole' for the
   * entire photo over a blurred copy of itself.
   */
  photoFrame?: PhotoFrame;
}

export type PhotoFrame = number | 'whole';

/** Width to height of the frame every photo is shown in. */
export const FRAME_RATIO = 3 / 2;

/** Shortest allowed length of the longer side of a photo, in pixels. */
export const MIN_PHOTO_SIDE = 600;

/** True when a photo of this size already fills the frame, so a position has no effect. */
export function fitsFrame(width: number, height: number): boolean {
  return Math.abs(width / height / FRAME_RATIO - 1) <= 0.02;
}

/** An entry of a per-biome file: the biome comes from the file. */
export type SpeciesEntry = Omit<Species, 'biomes' | 'primaryBiome'>;

/** One per-biome file: content/species/<biome-id>.json, single-biome species only. */
export interface SpeciesFile {
  biome: BiomeId;
  species: SpeciesEntry[];
}

/** An entry of content/multi-biome-species.json. */
export interface MultiBiomeEntry extends SpeciesEntry {
  biomes: BiomeId[];
  /** Left out when no biome stands out. */
  primaryBiome?: BiomeId;
}

/** content/multi-biome-species.json */
export interface MultiBiomeFile {
  species: MultiBiomeEntry[];
}

/** Species of this rank or higher form the core set: the animals to learn first. */
export const CORE_RANK = 6;

/** True for a core species (level "Osnovno"). */
export function isCore(s: Pick<Species, 'rank'>): boolean {
  return s.rank >= CORE_RANK;
}

/** True for a species that lives in more than one biome. */
export function isMultiBiome(s: Pick<Species, 'biomes'>): boolean {
  return s.biomes.length > 1;
}

/** True when the species lives in the biome with this id (an id from the address, say). */
export function livesIn(s: Pick<Species, 'biomes'>, biomeId: string): biomeId is BiomeId {
  return (s.biomes as readonly string[]).includes(biomeId);
}

/** The biome a link to the species should open: its primary biome, or its first one. */
export function homeBiome(s: Pick<Species, 'biomes' | 'primaryBiome'>): BiomeId {
  return s.primaryBiome ?? (s.biomes[0] as BiomeId);
}

export interface PhotoCredit {
  file: string;
  author: string;
  license: string;
  licenseUrl?: string;
  sourceUrl: string;
  /** Size of the photo file in pixels, written by `npm run content:images`. */
  width?: number;
  height?: number;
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
