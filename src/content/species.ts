import type { BiomeId, MultiBiomeEntry, Species, SpeciesFile } from './types';
import { BIOME_IDS } from './types';

// Kept apart from catalog.ts, which loads files through Vite, so Node scripts can use it.

function inBiomeOrder(ids: readonly BiomeId[]): BiomeId[] {
  return [...new Set(ids)].sort((a, b) => BIOME_IDS.indexOf(a) - BIOME_IDS.indexOf(b));
}

/**
 * Builds one species list from the per-biome files (each species takes the file's biome,
 * which is also its primary biome) and the multi-biome entries.
 */
export function flattenSpecies(
  files: readonly SpeciesFile[],
  multiBiome: readonly MultiBiomeEntry[] = [],
): Species[] {
  const single = files.flatMap((f) =>
    f.species.map((s) => ({ ...s, biomes: [f.biome], primaryBiome: f.biome })),
  );
  const multi = multiBiome.map(({ primaryBiome, ...s }) => ({
    ...s,
    biomes: inBiomeOrder(s.biomes),
    primaryBiome: primaryBiome ?? null,
  }));
  return [...single, ...multi];
}
