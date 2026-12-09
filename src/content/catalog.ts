import biomesJson from '../../content/biomes.json';
import creditsJson from '../../content/credits.json';
import type { Biome, BiomeId, Catalog, CreditsFile, Species, SpeciesFile } from './types';
import { BIOME_IDS } from './types';

const speciesFiles = import.meta.glob<SpeciesFile>('../../content/species/*.json', {
  eager: true,
  import: 'default',
});

/** Flattens species files into one list, tagging each species with its biome. */
export function flattenSpecies(files: SpeciesFile[]): Species[] {
  return files.flatMap((f) => f.species.map((s) => ({ ...s, biome: f.biome })));
}

function orderBiomes(biomes: Biome[]): Biome[] {
  return [...biomes].sort((a, b) => BIOME_IDS.indexOf(a.id) - BIOME_IDS.indexOf(b.id));
}

export const catalog: Catalog = {
  biomes: orderBiomes(biomesJson as Biome[]),
  species: flattenSpecies(Object.values(speciesFiles)),
  credits: creditsJson as CreditsFile,
};

const biomeById = new Map(catalog.biomes.map((b) => [b.id, b]));
const speciesById = new Map(catalog.species.map((s) => [s.id, s]));

export function getBiome(id: BiomeId): Biome {
  const biome = biomeById.get(id);
  if (!biome) throw new Error(`Nepoznat biom: ${id}`);
  return biome;
}

export function findSpecies(id: string): Species | undefined {
  return speciesById.get(id);
}

export function speciesOfBiome(id: BiomeId): Species[] {
  return catalog.species.filter((s) => s.biome === id);
}

/** Path of a species photo, relative so it works from a file and from a sub-path. */
export function photoPath(speciesId: string): string {
  return `./images/species/${speciesId}.jpg`;
}
