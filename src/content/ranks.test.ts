import { describe, expect, it } from 'vitest';
import { catalog, speciesOfBiome } from './catalog';
import { BIOME_IDS } from './types';

// The rank rubric in docs/content.md: one scale for all species, with few of them at the top.
describe('ranks in the catalog', () => {
  const ranks = catalog.species.map((s) => s.rank).sort((a, b) => a - b);

  it('at most a tenth of all species are at 9 or 10', () => {
    const top = ranks.filter((r) => r >= 9).length;
    expect(top).toBeGreaterThan(0);
    expect(top).toBeLessThanOrEqual(Math.floor(ranks.length / 10));
  });

  it('at least half of all species are at 4 or lower', () => {
    expect(ranks[Math.floor(ranks.length / 2)]).toBeLessThanOrEqual(4);
  });

  for (const id of BIOME_IDS) {
    it(`${id}: at least one of its species is at 8 or higher, so the biome appears in the quiz`, () => {
      expect(speciesOfBiome(id).some((s) => s.rank >= 8)).toBe(true);
    });
  }
});
