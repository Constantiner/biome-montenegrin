import biomesJson from '../../content/biomes.json';
import creditsJson from '../../content/credits.json';
import multiBiomeJson from '../../content/multi-biome-species.json';
import { byRankDesc, flattenSpecies } from './species';
import type {
  Biome,
  BiomeId,
  Catalog,
  CreditsFile,
  MultiBiomeFile,
  Species,
  SpeciesFile,
} from './types';
import { BIOME_IDS, isMultiBiome } from './types';

export { flattenSpecies };

const speciesFiles = import.meta.glob<SpeciesFile>('../../content/species/*.json', {
  eager: true,
  import: 'default',
});

function orderBiomes(biomes: Biome[]): Biome[] {
  return [...biomes].sort((a, b) => BIOME_IDS.indexOf(a.id) - BIOME_IDS.indexOf(b.id));
}

export const catalog: Catalog = {
  biomes: orderBiomes(biomesJson as Biome[]),
  species: flattenSpecies(Object.values(speciesFiles), (multiBiomeJson as MultiBiomeFile).species),
  credits: creditsJson as CreditsFile,
};

const biomeById = new Map(catalog.biomes.map((b) => [b.id, b]));
const speciesById = new Map(catalog.species.map((s) => [s.id, s]));

export function getBiome(id: BiomeId): Biome {
  const biome = biomeById.get(id);
  if (!biome) throw new Error(`Unknown biome: ${id}`);
  return biome;
}

export function findSpecies(id: string): Species | undefined {
  return speciesById.get(id);
}

/** Species that live in the biome: its single-biome species first, then multi-biome ones. */
export function speciesOfBiome(
  id: BiomeId,
  species: readonly Species[] = catalog.species,
): Species[] {
  const here = species.filter((s) => s.biomes.includes(id));
  return [...here.filter((s) => !isMultiBiome(s)), ...here.filter(isMultiBiome)];
}

/**
 * The species list of a biome page in the atlas: best-known first (highest rank), multi-biome
 * species mixed in by their rank; species of the same rank keep the catalog order.
 */
export function atlasSpecies(
  id: BiomeId,
  species: readonly Species[] = catalog.species,
): Species[] {
  return species.filter((s) => s.biomes.includes(id)).sort(byRankDesc);
}

/** Path of a species photo, relative so it works from a file and from a sub-path. */
export function photoPath(speciesId: string): string {
  return `./images/species/${speciesId}.jpg`;
}
