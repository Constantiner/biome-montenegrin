import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { flattenSpecies } from '../src/content/species';
import type {
  Biome,
  CreditsFile,
  ExceptionsFile,
  MultiBiomeFile,
  Species,
  SpeciesFile,
} from '../src/content/types';
import type { ValidationInput } from '../src/content/validate';
import { jpegSize } from './images/jpeg-size';

export const ROOT = process.cwd();
export const CONTENT_DIR = join(ROOT, 'content');
export const SPECIES_DIR = join(CONTENT_DIR, 'species');
export const IMAGES_DIR = join(ROOT, 'public', 'images', 'species');
export const CREDITS_PATH = join(CONTENT_DIR, 'credits.json');
export const MULTI_BIOME_FILE = 'multi-biome-species.json';
export const MULTI_BIOME_PATH = join(CONTENT_DIR, MULTI_BIOME_FILE);

/** The multi-biome species file has at least this many species, every biome covered. */
export const MIN_MULTI_BIOME_SPECIES = 30;
/** Each biome needs this many core species, so level "Osnovno" can cover it. */
export const MIN_CORE_SPECIES = 5;

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, 'utf8')) as T;
}

export function loadSpeciesFiles(): { file: string; data: SpeciesFile }[] {
  return readdirSync(SPECIES_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => ({ file: `species/${f}`, data: readJson<SpeciesFile>(join(SPECIES_DIR, f)) }));
}

export function loadMultiBiomeFile(): { file: string; data: MultiBiomeFile } {
  return {
    file: MULTI_BIOME_FILE,
    data: existsSync(MULTI_BIOME_PATH)
      ? readJson<MultiBiomeFile>(MULTI_BIOME_PATH)
      : { species: [] },
  };
}

/** Every species from the per-biome files and the multi-biome file, as the app sees them. */
export function loadAllSpecies(): Species[] {
  return flattenSpecies(
    loadSpeciesFiles().map((f) => f.data),
    loadMultiBiomeFile().data.species,
  );
}

export function loadCredits(): CreditsFile {
  return existsSync(CREDITS_PATH) ? readJson<CreditsFile>(CREDITS_PATH) : {};
}

/** Reads everything under content/ plus the interface texts, ready for validateContent. */
export function loadValidationInput(): ValidationInput {
  return {
    biomes: readJson<Biome[]>(join(CONTENT_DIR, 'biomes.json')),
    speciesFiles: loadSpeciesFiles(),
    multiBiome: loadMultiBiomeFile(),
    minMultiBiomeSpecies: MIN_MULTI_BIOME_SPECIES,
    minCoreSpecies: MIN_CORE_SPECIES,
    credits: loadCredits(),
    exceptions: readJson<ExceptionsFile>(join(CONTENT_DIR, 'exceptions.json')),
    photoExists: (id) => existsSync(join(IMAGES_DIR, `${id}.jpg`)),
    photoSize: (id) => {
      const file = join(IMAGES_DIR, `${id}.jpg`);
      return existsSync(file) ? jpegSize(readFileSync(file)) : undefined;
    },
    extraTexts: existsSync(join(ROOT, 'src', 'texts.ts'))
      ? [{ source: 'src/texts.ts', text: readFileSync(join(ROOT, 'src', 'texts.ts'), 'utf8') }]
      : [],
  };
}
