import { describe, expect, it } from 'vitest';
import { catalog } from '../content/catalog';
import type { Species } from '../content/types';
import { seeded } from '../test/random';
import { drawRound } from './draw';

const ALL = catalog.biomes.map((b) => b.id);

describe('drawRound', () => {
  it('draws 20 different species from all biomes by default', () => {
    const round = drawRound(catalog.species, ALL, new Set(), seeded(1));
    expect(round).toHaveLength(20);
    expect(new Set(round.map((s) => s.id)).size).toBe(20);
  });

  it('spreads over several biomes and differs between seeds', () => {
    const a = drawRound(catalog.species, ALL, new Set(), seeded(1));
    const b = drawRound(catalog.species, ALL, new Set(), seeded(2));
    expect(new Set(a.map((s) => s.biome)).size).toBeGreaterThan(3);
    expect(a.map((s) => s.id)).not.toEqual(b.map((s) => s.id));
  });

  it('a narrowed round holds only species of the chosen biomes', () => {
    const round = drawRound(catalog.species, ['tundra', 'tajga'], new Set(), seeded(3));
    expect(round).toHaveLength(20);
    expect(round.every((s) => s.biome === 'tundra' || s.biome === 'tajga')).toBe(true);
  });

  it('prefers species not yet learned', () => {
    const tundra = catalog.species.filter((s) => s.biome === 'tundra');
    const tajga = catalog.species.filter((s) => s.biome === 'tajga');
    // All of tundra and 15 of taiga learned: the 5 unlearned taiga species must all be drawn.
    const learned = new Set([...tundra, ...tajga.slice(0, 15)].map((s) => s.id));
    const round = drawRound(catalog.species, ['tundra', 'tajga'], learned, seeded(4));
    const ids = new Set(round.map((s) => s.id));
    for (const s of tajga.slice(15)) expect(ids.has(s.id)).toBe(true);
    expect(round.filter((s) => !learned.has(s.id))).toHaveLength(5);
  });

  it('a pool smaller than 20 gives a shorter round', () => {
    const few: Species[] = catalog.species.filter((s) => s.biome === 'stepe').slice(0, 7);
    const round = drawRound(few, ['stepe'], new Set(), seeded(5));
    expect(round).toHaveLength(7);
  });

  it('no biome chosen gives an empty round', () => {
    expect(drawRound(catalog.species, [], new Set(), seeded(6))).toEqual([]);
  });
});
