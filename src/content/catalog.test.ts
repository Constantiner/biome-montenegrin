import { describe, expect, it } from 'vitest';
import { atlasSpecies, catalog, flattenSpecies, speciesOfBiome } from './catalog';
import { meetList } from '../quiz/meet';
import type { MultiBiomeEntry, SpeciesEntry } from './types';

const base: SpeciesEntry = {
  id: 'x',
  name: 'X',
  names: { ru: 'икс', en: 'ex' },
  scientificName: 'Genus species',
  animalClass: 'sisar',
  rank: 5,
  explanation: 'A. B. C.',
  inMontenegro: false,
  habitatSource: { title: 'T', url: 'https://example.org/' },
};

const wolf: MultiBiomeEntry = {
  ...base,
  id: 'vuk',
  biomes: ['stepe', 'tundra', 'tajga'],
  primaryBiome: 'tajga',
};
const salmon: MultiBiomeEntry = { ...base, id: 'losos', biomes: ['kopnene-vode', 'mora-i-okeani'] };

describe('flattenSpecies', () => {
  const all = flattenSpecies(
    [{ biome: 'tundra', species: [{ ...base, id: 'irvas' }] }],
    [wolf, salmon],
  );

  it("gives a single-biome species its file's biome as its only and primary biome", () => {
    expect(all[0]).toMatchObject({ id: 'irvas', biomes: ['tundra'], primaryBiome: 'tundra' });
  });

  it('keeps every biome of a multi-biome species, the primary first, then the fixed order', () => {
    expect(all[1]).toMatchObject({
      id: 'vuk',
      biomes: ['tajga', 'tundra', 'stepe'],
      primaryBiome: 'tajga',
    });
  });

  it('gives a multi-biome species with no primary biome null and the fixed biome order', () => {
    expect(all[2]?.primaryBiome).toBeNull();
    expect(all[2]?.biomes).toEqual(['mora-i-okeani', 'kopnene-vode']);
  });
});

describe('speciesOfBiome', () => {
  const all = flattenSpecies(
    [
      { biome: 'tundra', species: [{ ...base, id: 'irvas' }] },
      { biome: 'tajga', species: [{ ...base, id: 'los' }] },
    ],
    [wolf],
  );

  it('lists single-biome species first, then multi-biome species that live there', () => {
    expect(speciesOfBiome('tundra', all).map((s) => s.id)).toEqual(['irvas', 'vuk']);
    expect(speciesOfBiome('stepe', all).map((s) => s.id)).toEqual(['vuk']);
    expect(speciesOfBiome('savane', all)).toEqual([]);
  });
});

describe('biomes of the real catalog', () => {
  it('lists the primary biome first: brown bear, red fox', async () => {
    const { findSpecies } = await import('./catalog');
    expect(findSpecies('mrki-medvjed')?.biomes).toEqual([
      'tajga',
      'tundra',
      'listopadne-sume',
      'visokoplaninski',
    ]);
    expect(findSpecies('lisica')?.biomes).toEqual([
      'listopadne-sume',
      'tajga',
      'stepe',
      'mediteranski',
    ]);
  });
});

describe('atlasSpecies', () => {
  const all = flattenSpecies(
    [
      {
        biome: 'tundra',
        species: [
          { ...base, id: 'a', rank: 2 },
          { ...base, id: 'b', rank: 8 },
          { ...base, id: 'c', rank: 5 },
          { ...base, id: 'd', rank: 8 },
        ],
      },
    ],
    [{ ...wolf, rank: 10 }],
  );

  it('lists the highest rank first, with multi-biome species mixed in by rank', () => {
    expect(atlasSpecies('tundra', all).map((s) => s.id)).toEqual(['vuk', 'b', 'd', 'c', 'a']);
  });

  it('keeps the catalog order for species of the same rank', () => {
    const ids = atlasSpecies('tundra', all).map((s) => s.id);
    expect(ids.indexOf('b')).toBeLessThan(ids.indexOf('d'));
  });

  it('puts the red deer (rank 10, multi-biome) before every single-biome species of its biome', () => {
    const list = atlasSpecies('listopadne-sume');
    const deer = list.findIndex((s) => s.id === 'jelen');
    const firstSingle = list.findIndex((s) => s.biomes.length === 1);
    expect(deer).toBeGreaterThanOrEqual(0);
    expect(deer).toBeLessThan(firstSingle);
  });

  it('has the order of "Upoznaj životinje" for the same biome at the level "Sve"', () => {
    const order = catalog.biomes.map((b) => b.id);
    for (const biome of order) {
      expect(atlasSpecies(biome).map((s) => s.id)).toEqual(
        meetList(catalog.species, order, [biome], 'all').map((s) => s.id),
      );
    }
  });
});
