import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Biome, CreditsFile, ExceptionsFile, SpeciesFile } from '../src/content/types';
import type { ValidationInput } from '../src/content/validate';

export const ROOT = process.cwd();
export const CONTENT_DIR = join(ROOT, 'content');
export const SPECIES_DIR = join(CONTENT_DIR, 'species');
export const IMAGES_DIR = join(ROOT, 'public', 'images', 'species');
export const CREDITS_PATH = join(CONTENT_DIR, 'credits.json');

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, 'utf8')) as T;
}

export function loadSpeciesFiles(): { file: string; data: SpeciesFile }[] {
  return readdirSync(SPECIES_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => ({ file: `species/${f}`, data: readJson<SpeciesFile>(join(SPECIES_DIR, f)) }));
}

export function loadCredits(): CreditsFile {
  return existsSync(CREDITS_PATH) ? readJson<CreditsFile>(CREDITS_PATH) : {};
}

/** Reads everything under content/ plus the interface texts, ready for validateContent. */
export function loadValidationInput(): ValidationInput {
  return {
    biomes: readJson<Biome[]>(join(CONTENT_DIR, 'biomes.json')),
    speciesFiles: loadSpeciesFiles(),
    credits: loadCredits(),
    exceptions: readJson<ExceptionsFile>(join(CONTENT_DIR, 'exceptions.json')),
    photoExists: (id) => existsSync(join(IMAGES_DIR, `${id}.jpg`)),
    extraTexts: existsSync(join(ROOT, 'src', 'texts.ts'))
      ? [{ source: 'src/texts.ts', text: readFileSync(join(ROOT, 'src', 'texts.ts'), 'utf8') }]
      : [],
  };
}
