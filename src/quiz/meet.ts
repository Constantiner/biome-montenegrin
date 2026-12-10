import { byRankDesc } from '../content/species';
import type { BiomeId, Species } from '../content/types';
import { speciesAtLevel } from './learning';
import type { Level } from './settings';

/**
 * The species of "Upoznaj životinje", in the order shown: biome by biome in the fixed biome
 * order, within a biome the best-known first (highest rank; ties keep the catalog order).
 * A multi-biome species appears once, under the first chosen biome that lists it.
 */
export function meetList<S extends Pick<Species, 'id' | 'rank' | 'biomes'>>(
  species: readonly S[],
  biomeOrder: readonly BiomeId[],
  chosen: readonly BiomeId[],
  level: Level,
): S[] {
  const pool = speciesAtLevel(species, level);
  const seen = new Set<string>();
  const list: S[] = [];
  for (const biome of biomeOrder) {
    if (!chosen.includes(biome)) continue;
    const here = pool.filter((s) => s.biomes.includes(biome) && !seen.has(s.id)).sort(byRankDesc);
    for (const s of here) {
      seen.add(s.id);
      list.push(s);
    }
  }
  return list;
}
