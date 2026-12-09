import { describe, expect, it } from 'vitest';
import { catalog } from './catalog';
import { BIOME_IDS, isMultiBiome } from './types';

// The rank rubric in docs/content.md: ranks must still separate the important from the rest.
describe('ranks in the catalog', () => {
  for (const id of BIOME_IDS) {
    const single = catalog.species.filter((s) => !isMultiBiome(s) && s.biomes[0] === id);
    const top = single.filter((s) => s.rank >= 9);

    it(`${id}: at least one single-biome species at 9 or 10, at most a quarter`, () => {
      expect(top.length).toBeGreaterThanOrEqual(1);
      expect(top.length).toBeLessThanOrEqual(Math.floor(single.length / 4));
    });
  }
});
