import { describe, expect, it } from 'vitest';
import { flattenSpecies, speciesOfBiome } from './catalog';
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

  it('keeps every biome of a multi-biome species, in the fixed biome order', () => {
    expect(all[1]).toMatchObject({
      id: 'vuk',
      biomes: ['tundra', 'tajga', 'stepe'],
      primaryBiome: 'tajga',
    });
  });

  it('gives a multi-biome species with no primary biome null', () => {
    expect(all[2]?.primaryBiome).toBeNull();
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
