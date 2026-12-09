import { describe, expect, it } from 'vitest';
import { catalog, findSpecies } from '../content/catalog';
import { BIOME_IDS, isCore } from '../content/types';
import { seeded } from '../test/random';
import { drawRound } from './draw';
import { isSpeciesQuestion, type SpeciesQuestion } from './reducer';
import { buildQuestions, reverseBiome, reverseMax } from './reverse';

const core = catalog.species.filter(isCore);

describe('buildQuestions', () => {
  it('in 500 rounds: a share of reverse questions, each with exactly one right option from the level', () => {
    let rounds = 0;
    let withReverse = 0;
    for (let seed = 0; seed < 500; seed++) {
      const random = seeded(seed);
      const size = seed % 2 ? 10 : 20;
      const drawn = drawRound(core, BIOME_IDS, new Set(), random, size);
      const questions = buildQuestions(drawn, core, random);
      rounds++;
      expect(questions.map((q) => q.speciesId)).toEqual(drawn.map((s) => s.id));
      const reverse = questions.filter(isSpeciesQuestion) as SpeciesQuestion[];
      expect(reverse.length).toBeLessThanOrEqual(reverseMax(size));
      if (reverse.length > 0) withReverse++;
      for (const q of reverse) {
        const subject = findSpecies(q.speciesId);
        if (!subject) throw new Error(q.speciesId);
        // The named biome is the primary or only biome; a species with neither is never asked.
        expect(reverseBiome(subject)).toBe(q.biome);
        expect(new Set(q.options).size).toBe(4);
        expect(q.options).toContain(q.speciesId);
        const living = q.options.filter((id) => findSpecies(id)?.biomes.includes(q.biome));
        expect(living).toEqual([q.speciesId]);
        for (const id of q.options) expect(isCore(findSpecies(id) ?? { rank: 0 })).toBe(true);
      }
    }
    expect(withReverse).toBe(rounds);
  });

  it('names only a biome the pupil chose', () => {
    const tiger = findSpecies('tigar');
    if (!tiger) throw new Error('no tiger');
    expect(tiger.primaryBiome).toBe('tropske-kisne-sume');
    for (let seed = 0; seed < 50; seed++) {
      const random = seeded(seed);
      const drawn = drawRound(core, ['tundra', 'tajga'], new Set(), random);
      const questions = buildQuestions(drawn, core, random, ['tundra', 'tajga']);
      for (const q of questions.filter(isSpeciesQuestion) as SpeciesQuestion[])
        expect(['tundra', 'tajga']).toContain(q.biome);
      expect(buildQuestions([tiger], core, random, ['tajga'])[0]?.kind).not.toBe('species');
    }
  });

  it('never asks a reverse question about a species with several biomes and no primary one', () => {
    const raven = findSpecies('gavran');
    if (!raven) throw new Error('no raven');
    expect(raven.primaryBiome).toBeNull();
    expect(reverseBiome(raven)).toBeNull();
    for (let seed = 0; seed < 50; seed++) {
      const q = buildQuestions([raven], catalog.species, seeded(seed));
      expect(q[0]?.kind).not.toBe('species');
    }
  });
});
