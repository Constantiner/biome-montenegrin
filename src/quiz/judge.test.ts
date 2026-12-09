import { describe, expect, it } from 'vitest';
import { BIOME_IDS } from '../content/types';
import { isLearned, judge, type Answerable } from './judge';

const wolf: Answerable = {
  biomes: ['tundra', 'tajga', 'listopadne-sume', 'stepe'],
  primaryBiome: 'tajga',
};
const salmon: Answerable = { biomes: ['mora-i-okeani', 'kopnene-vode'], primaryBiome: null };
const polarBear: Answerable = { biomes: ['polarne-oblasti'], primaryBiome: 'polarne-oblasti' };

describe('judge', () => {
  it('exact answer: exactly the species biomes', () => {
    expect(judge(wolf, ['stepe', 'tundra', 'listopadne-sume', 'tajga'])).toBe('exact');
  });

  it('almost: primary ticked, one missed, nothing wrong', () => {
    expect(judge(wolf, ['tajga', 'tundra'])).toBe('almost');
  });

  it('wrong: primary ticked together with a wrong biome', () => {
    expect(judge(wolf, ['tajga', 'savane'])).toBe('wrong');
  });

  it('wrong: only right biomes, but the primary is missed', () => {
    expect(judge(wolf, ['tundra', 'stepe'])).toBe('wrong');
  });

  it('wrong: all twelve biomes ticked', () => {
    expect(judge(wolf, [...BIOME_IDS])).toBe('wrong');
  });

  it('wrong: nothing chosen', () => {
    expect(judge(wolf, [])).toBe('wrong');
  });

  it('no primary biome: one of the biomes is almost, both is exact', () => {
    expect(judge(salmon, ['kopnene-vode'])).toBe('almost');
    expect(judge(salmon, ['kopnene-vode', 'mora-i-okeani'])).toBe('exact');
    expect(judge(salmon, ['kopnene-vode', 'tundra'])).toBe('wrong');
  });

  it('a single-biome species is only ever exact or wrong', () => {
    expect(judge(polarBear, ['polarne-oblasti'])).toBe('exact');
    expect(judge(polarBear, ['tundra'])).toBe('wrong');
  });
});

describe('isLearned', () => {
  it('learned through the primary biome with "almost"', () => {
    expect(isLearned(wolf, judge(wolf, ['tajga', 'tundra']))).toBe(true);
  });

  it('not learned with a wrong biome, even with the primary', () => {
    expect(isLearned(wolf, judge(wolf, ['tajga', 'savane']))).toBe(false);
  });

  it('no primary biome needs the exact answer', () => {
    expect(isLearned(salmon, judge(salmon, ['kopnene-vode']))).toBe(false);
    expect(isLearned(salmon, judge(salmon, ['kopnene-vode', 'mora-i-okeani']))).toBe(true);
  });

  it('a single-biome species is learned only when right', () => {
    expect(isLearned(polarBear, 'exact')).toBe(true);
    expect(isLearned(polarBear, 'wrong')).toBe(false);
  });
});
