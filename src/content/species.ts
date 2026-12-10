import type { BiomeId, MultiBiomeEntry, Species, SpeciesFile } from './types';
import { BIOME_IDS } from './types';

// Kept apart from catalog.ts, which loads files through Vite, so Node scripts can use it.

/** The primary biome first, then the others in the fixed biome order. */
function inBiomeOrder(ids: readonly BiomeId[], primary: BiomeId | null = null): BiomeId[] {
  const rest = [...new Set(ids)]
    .filter((id) => id !== primary)
    .sort((a, b) => BIOME_IDS.indexOf(a) - BIOME_IDS.indexOf(b));
  return primary !== null && ids.includes(primary) ? [primary, ...rest] : rest;
}

/**
 * Best-known first: higher rank before lower. Use it with a stable sort over the catalog order,
 * so species of the same rank keep that order (the atlas and "Upoznaj životinje" then agree).
 */
export function byRankDesc(a: Pick<Species, 'rank'>, b: Pick<Species, 'rank'>): number {
  return b.rank - a.rank;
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
    biomes: inBiomeOrder(s.biomes, primaryBiome ?? null),
    primaryBiome: primaryBiome ?? null,
  }));
  return [...single, ...multi];
}
