import { describe, expect, it } from 'vitest';
import { catalog } from '../content/catalog';
import { CORE_RANK, type BiomeId } from '../content/types';
import { meetList } from './meet';

const ORDER = catalog.biomes.map((b) => b.id);
const fake = (id: string, rank: number, ...biomes: BiomeId[]) => ({ id, rank, biomes });

describe('meetList', () => {
  const species = [
    fake('a', 3, 'tajga'),
    fake('b', 9, 'tajga'),
    fake('wolf', 10, 'tajga', 'tundra'),
    fake('c', 7, 'tundra'),
    fake('d', 7, 'tundra'),
    fake('e', 8, 'stepe'),
  ];

  it('goes biome by biome in the fixed order, best-known first, ties in catalog order', () => {
    const ids = meetList(species, ORDER, ['tajga', 'tundra'], 'all').map((s) => s.id);
    const tundraFirst = ORDER.indexOf('tundra') < ORDER.indexOf('tajga');
    expect(ids).toEqual(tundraFirst ? ['wolf', 'c', 'd', 'b', 'a'] : ['wolf', 'b', 'a', 'c', 'd']);
  });

  it('shows a multi-biome species once, under the first chosen biome that lists it', () => {
    const ids = meetList(species, ORDER, ['tajga', 'tundra'], 'all').map((s) => s.id);
    expect(ids.filter((id) => id === 'wolf')).toHaveLength(1);
    expect(meetList(species, ORDER, ['tajga'], 'all').map((s) => s.id)).toEqual(['wolf', 'b', 'a']);
  });

  it('follows the level: "Osnovno" leaves out species below the core rank', () => {
    const ids = meetList(species, ORDER, ['tajga', 'tundra'], 'core').map((s) => s.id);
    expect(ids).not.toContain('a');
    expect(ids).toHaveLength(4);
  });

  it('leaves out biomes that are not chosen, and is empty with none chosen', () => {
    expect(meetList(species, ORDER, ['stepe'], 'all').map((s) => s.id)).toEqual(['e']);
    expect(meetList(species, ORDER, [], 'all')).toEqual([]);
  });

  it('over the real catalog: every species of the chosen biomes once, core only at "Osnovno"', () => {
    const all = meetList(catalog.species, ORDER, ORDER, 'all');
    expect(new Set(all.map((s) => s.id)).size).toBe(all.length);
    expect(all).toHaveLength(catalog.species.length);
    const core = meetList(catalog.species, ORDER, ORDER, 'core');
    expect(core.every((s) => s.rank >= CORE_RANK)).toBe(true);
  });
});
