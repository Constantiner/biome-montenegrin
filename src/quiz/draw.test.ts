import { describe, expect, it } from 'vitest';
import { catalog } from '../content/catalog';
import { isMultiBiome, type BiomeId, type Species } from '../content/types';
import { seeded } from '../test/random';
import { drawRound, multiMax, reviewMax } from './draw';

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
    expect(new Set(a.map((s) => s.biomes[0])).size).toBeGreaterThan(3);
    expect(a.map((s) => s.id)).not.toEqual(b.map((s) => s.id));
  });

  it('a narrowed round holds only species of the chosen biomes', () => {
    const round = drawRound(catalog.species, ['tundra', 'tajga'], new Set(), seeded(3));
    expect(round).toHaveLength(20);
    expect(round.every((s) => s.biomes.includes('tundra') || s.biomes.includes('tajga'))).toBe(
      true,
    );
  });

  it('a pool smaller than 20 gives a shorter round', () => {
    const few: Species[] = catalog.species.filter((s) => s.biomes.includes('stepe')).slice(0, 7);
    const round = drawRound(few, ['stepe'], new Set(), seeded(5));
    expect(round).toHaveLength(7);
  });

  it('no biome chosen gives an empty round', () => {
    expect(drawRound(catalog.species, [], new Set(), seeded(6))).toEqual([]);
  });

  it('never repeats a species, over many seeds', () => {
    for (let seed = 0; seed < 50; seed++) {
      const round = drawRound(catalog.species, ALL, new Set(), seeded(seed));
      expect(new Set(round.map((s) => s.id)).size).toBe(round.length);
    }
  });
});

function fake(id: string, rank: number, biomes: BiomeId[] = ['stepe']): Species {
  return {
    id,
    name: id,
    names: { ru: 'вид', en: id },
    scientificName: `Genus ${id}`,
    animalClass: 'sisar',
    biomes,
    primaryBiome: biomes[0] ?? null,
    rank,
    explanation: '',
    inMontenegro: false,
    habitatSource: { title: '', url: '' },
  };
}

describe('drawRound: biomes and ranks', () => {
  it('a multi-biome species is eligible when one of its biomes is chosen', () => {
    const wolf = catalog.species.find((s) => s.id === 'vuk');
    expect(wolf?.biomes).toContain('tundra');
    const seen = new Set<string>();
    for (let seed = 0; seed < 30; seed++) {
      for (const s of drawRound(catalog.species, ['tundra'], new Set(), seeded(seed)))
        seen.add(s.id);
    }
    expect(seen.has('vuk')).toBe(true);
  });

  it('rank 10 beats rank 5 for one slot about four times in five', () => {
    const pool = [fake('high', 10), fake('low', 5)];
    const random = seeded(42);
    let high = 0;
    const runs = 4000;
    for (let i = 0; i < runs; i++) {
      if (drawRound(pool, ['stepe'], new Set(), random, 1)[0]?.id === 'high') high++;
    }
    expect(high / runs).toBeGreaterThan(0.77);
    expect(high / runs).toBeLessThan(0.83);
  });
});

describe('drawRound: review share', () => {
  const pool = Array.from({ length: 60 }, (_, i) => fake(`s${i}`, 5));

  it('with many unlearned species left, at least 15 of 20 are unlearned', () => {
    const learned = new Set(pool.slice(0, 30).map((s) => s.id));
    for (let seed = 0; seed < 20; seed++) {
      const round = drawRound(pool, ['stepe'], learned, seeded(seed));
      const review = round.filter((s) => learned.has(s.id)).length;
      expect(round).toHaveLength(20);
      expect(review).toBe(reviewMax(20));
    }
  });

  it('a few learned species give fewer review slots', () => {
    const learned = new Set(pool.slice(0, 9).map((s) => s.id));
    const round = drawRound(pool, ['stepe'], learned, seeded(1));
    expect(round.filter((s) => learned.has(s.id))).toHaveLength(2);
  });

  it('nothing learned: no review', () => {
    const round = drawRound(pool, ['stepe'], new Set(), seeded(1));
    expect(round).toHaveLength(20);
  });

  it('only 3 unlearned left: all 3 are drawn, learned species fill the round', () => {
    const learned = new Set(pool.slice(3).map((s) => s.id));
    const round = drawRound(pool, ['stepe'], learned, seeded(2));
    expect(round).toHaveLength(20);
    const ids = new Set(round.map((s) => s.id));
    for (const s of pool.slice(0, 3)) expect(ids.has(s.id)).toBe(true);
  });

  it('the real catalog: learned species never take more than the review share', () => {
    const learned = new Set(catalog.species.slice(0, 100).map((s) => s.id));
    const round = drawRound(catalog.species, ALL, learned, seeded(7));
    expect(round.filter((s) => learned.has(s.id)).length).toBeLessThanOrEqual(reviewMax(20));
  });
});

describe('drawRound: rounds of 10', () => {
  const pool = Array.from({ length: 60 }, (_, i) => fake(`s${i}`, 5));

  it('the review share is 2 of 10', () => {
    expect(reviewMax(10)).toBe(2);
    expect(reviewMax(20)).toBe(5);
    const learned = new Set(pool.slice(0, 40).map((s) => s.id));
    for (let seed = 0; seed < 20; seed++) {
      const round = drawRound(pool, ['stepe'], learned, seeded(seed), 10);
      expect(round).toHaveLength(10);
      expect(round.filter((s) => learned.has(s.id))).toHaveLength(2);
    }
  });

  it('at most 4 multi-biome questions in a round of 10 from all biomes', () => {
    expect(multiMax(10)).toBe(4);
    expect(multiMax(20)).toBe(8);
    for (let seed = 0; seed < 40; seed++) {
      const round = drawRound(catalog.species, ALL, new Set(), seeded(seed), 10);
      expect(round).toHaveLength(10);
      expect(round.filter(isMultiBiome).length).toBeLessThanOrEqual(4);
    }
  });
});

describe('drawRound: mix of question kinds', () => {
  it('at most 8 multi-biome questions in a round from all biomes', () => {
    for (let seed = 0; seed < 40; seed++) {
      const round = drawRound(catalog.species, ALL, new Set(), seeded(seed));
      expect(round.filter(isMultiBiome).length).toBeLessThanOrEqual(multiMax(20));
    }
  });

  it('both kinds appear in rounds from all biomes', () => {
    let rounds = 0;
    for (let seed = 0; seed < 20; seed++) {
      const multi = drawRound(catalog.species, ALL, new Set(), seeded(seed)).filter(isMultiBiome);
      if (multi.length > 0 && multi.length < 20) rounds++;
    }
    expect(rounds).toBe(20);
  });

  it('the cap gives way when single-biome species run out', () => {
    const singles = Array.from({ length: 5 }, (_, i) => fake(`one${i}`, 5));
    const multis = Array.from({ length: 30 }, (_, i) => fake(`multi${i}`, 5, ['stepe', 'savane']));
    const round = drawRound([...singles, ...multis], ['stepe'], new Set(), seeded(3));
    expect(round).toHaveLength(20);
    expect(round.filter(isMultiBiome)).toHaveLength(15);
  });
});
