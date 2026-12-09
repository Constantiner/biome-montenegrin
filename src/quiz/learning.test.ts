import { describe, expect, it } from 'vitest';
import type { BiomeId, Species } from '../content/types';
import { biomeCoreDone, biomeCount, learnedAfter, levelCount, speciesAtLevel } from './learning';
import { quizReducer, startRound } from './reducer';

function sp(id: string, rank: number, biomes: BiomeId[]): Species {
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

const SPECIES = [
  sp('wolf', 10, ['tundra', 'tajga']),
  sp('lemming', 8, ['tundra']),
  sp('moth', 1, ['tundra']),
  sp('sable', 6, ['tajga']),
  sp('tit', 2, ['tajga']),
];

describe('learning counts', () => {
  it('a level is core species (rank 6 or higher) or all species', () => {
    expect(speciesAtLevel(SPECIES, 'core').map((s) => s.id)).toEqual(['wolf', 'lemming', 'sable']);
    expect(speciesAtLevel(SPECIES, 'all')).toHaveLength(5);
  });

  it('a multi-biome species counts once in the total and in each of its biomes', () => {
    const learned = new Set(['wolf', 'moth']);
    expect(levelCount(SPECIES, 'core', learned)).toEqual({ learned: 1, total: 3 });
    expect(levelCount(SPECIES, 'all', learned)).toEqual({ learned: 2, total: 5 });
    expect(biomeCount(SPECIES, 'tundra', 'core', learned)).toEqual({ learned: 1, total: 2 });
    expect(biomeCount(SPECIES, 'tajga', 'core', learned)).toEqual({ learned: 1, total: 2 });
    expect(biomeCount(SPECIES, 'tundra', 'all', learned)).toEqual({ learned: 2, total: 3 });
  });

  it('a biome is done when all its core species are learned, whatever else is not', () => {
    expect(biomeCoreDone(SPECIES, 'tundra', new Set(['wolf']))).toBe(false);
    expect(biomeCoreDone(SPECIES, 'tundra', new Set(['wolf', 'lemming']))).toBe(true);
    expect(biomeCoreDone(SPECIES, 'stepe', new Set(['wolf']))).toBe(false);
  });
});

describe('learnedAfter, reverse question', () => {
  const q = {
    kind: 'species' as const,
    speciesId: 'wolf',
    biome: 'tajga' as const,
    options: ['wolf', 'lion', 'camel', 'toucan'],
  };
  it('a right pick makes the species learned, a wrong one does not', () => {
    const before = startRound([q]);
    const right = quizReducer(before, { type: 'pick', speciesId: 'wolf' });
    const wrong = quizReducer(before, { type: 'pick', speciesId: 'lion' });
    expect(learnedAfter(before, right, new Set())).toEqual(new Set(['wolf']));
    expect(learnedAfter(before, wrong, new Set()).size).toBe(0);
  });
});
