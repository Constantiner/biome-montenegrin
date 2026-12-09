import type { BiomeId } from '../content/types';

/**
 * How a checked answer turned out:
 *  - exact: exactly the species' biomes were chosen;
 *  - almost: no wrong biome, not all biomes, but the primary biome (or, with no primary
 *    biome, at least one biome) was chosen; only possible for multi-biome species;
 *  - wrong: anything else.
 */
export type Outcome = 'exact' | 'almost' | 'wrong';

/** What a judgement needs to know about a species. */
export interface Answerable {
  biomes: readonly BiomeId[];
  primaryBiome: BiomeId | null;
}

export function judge(species: Answerable, chosen: readonly BiomeId[]): Outcome {
  const right = new Set(species.biomes);
  const picked = new Set(chosen);
  if (picked.size === 0) return 'wrong';
  for (const b of picked) if (!right.has(b)) return 'wrong';
  if (picked.size === right.size) return 'exact';
  if (species.primaryBiome !== null) return picked.has(species.primaryBiome) ? 'almost' : 'wrong';
  return 'almost';
}

/**
 * Whether a first answer makes the species learned: the primary biome was chosen and no
 * wrong biome was. A species with no primary biome needs the exact answer.
 */
export function isLearned(species: Answerable, outcome: Outcome): boolean {
  return outcome === 'exact' || (outcome === 'almost' && species.primaryBiome !== null);
}
