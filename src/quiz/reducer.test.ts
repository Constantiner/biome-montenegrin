import { describe, expect, it } from 'vitest';
import type { BiomeId } from '../content/types';
import {
  currentQuestion,
  currentStreak,
  quizReducer,
  roundPosition,
  roundScore,
  startRound,
  type Question,
  type QuizState,
} from './reducer';

const single = (speciesId: string, biome: BiomeId): Question => ({
  speciesId,
  biomes: [biome],
  primaryBiome: biome,
});

const Q: Question[] = [single('a', 'tundra'), single('b', 'stepe'), single('c', 'savane')];

const WOLF: Question = {
  speciesId: 'vuk',
  biomes: ['tundra', 'tajga', 'listopadne-sume'],
  primaryBiome: 'tajga',
};

function play(state: QuizState, ...choices: BiomeId[]): QuizState {
  for (const biome of choices) {
    state = quizReducer(state, { type: 'choose', biome });
    state = quizReducer(state, { type: 'next' });
  }
  return state;
}

describe('quizReducer', () => {
  it('starts asking the first question', () => {
    const s = startRound(Q);
    expect(s.status).toBe('asking');
    expect(currentQuestion(s)?.speciesId).toBe('a');
    expect(roundPosition(s)).toEqual({ n: 1, total: 3 });
  });

  it('a right choice is recorded as correct', () => {
    const s = quizReducer(startRound(Q), { type: 'choose', biome: 'tundra' });
    expect(s.status).toBe('answered');
    expect(s.chosen).toEqual(['tundra']);
    expect(s.outcome).toBe('exact');
    expect(s.firstAnswers).toEqual([{ speciesId: 'a', chosen: ['tundra'], outcome: 'exact' }]);
  });

  it('a wrong choice is recorded as wrong', () => {
    const s = quizReducer(startRound(Q), { type: 'choose', biome: 'tajga' });
    expect(s.firstAnswers).toEqual([{ speciesId: 'a', chosen: ['tajga'], outcome: 'wrong' }]);
  });

  it('an answer is final: a second choice changes nothing', () => {
    const answered = quizReducer(startRound(Q), { type: 'choose', biome: 'tajga' });
    const again = quizReducer(answered, { type: 'choose', biome: 'tundra' });
    expect(again).toBe(answered);
  });

  it('"next" before answering does nothing', () => {
    const s = startRound(Q);
    expect(quizReducer(s, { type: 'next' })).toBe(s);
  });

  it('"next" moves to the following question with no choice marked', () => {
    const s = play(startRound(Q), 'tundra');
    expect(s.status).toBe('asking');
    expect(s.chosen).toEqual([]);
    expect(s.outcome).toBeNull();
    expect(currentQuestion(s)?.speciesId).toBe('b');
    expect(roundPosition(s)).toEqual({ n: 2, total: 3 });
  });

  it('with no mistakes the results follow the last question', () => {
    const s = play(startRound(Q), 'tundra', 'stepe', 'savane');
    expect(s.status).toBe('done');
    expect(s.repeats).toEqual([]);
    expect(roundScore(s)).toEqual({ correct: 3, total: 3 });
  });

  it('missed species are asked once more after the round, without changing the score', () => {
    let s = play(startRound(Q), 'tajga', 'stepe', 'pustinje');
    expect(s.stage).toBe('repeat');
    expect(s.status).toBe('asking');
    expect(s.repeats.map((q) => q.speciesId)).toEqual(['a', 'c']);
    expect(currentQuestion(s)?.speciesId).toBe('a');
    expect(roundPosition(s)).toEqual({ n: 1, total: 2 });

    // Right on the repeat, wrong again on the other: still once each, score unchanged.
    s = play(s, 'tundra', 'tajga');
    expect(s.status).toBe('done');
    expect(roundScore(s)).toEqual({ correct: 1, total: 3 });
    expect(s.firstAnswers).toHaveLength(3);
  });

  it('an empty round is done at once', () => {
    expect(startRound([]).status).toBe('done');
  });

  it('nothing happens once the round is done', () => {
    const done = play(startRound(Q), 'tundra', 'stepe', 'savane');
    expect(quizReducer(done, { type: 'choose', biome: 'tundra' })).toBe(done);
    expect(quizReducer(done, { type: 'next' })).toBe(done);
  });
});

describe('multi-biome questions', () => {
  const round = () => startRound([WOLF, ...Q]);
  const tick = (s: QuizState, ...biomes: BiomeId[]) =>
    biomes.reduce((x, biome) => quizReducer(x, { type: 'toggle', biome }), s);

  it('ticking does not answer, and a second tick unticks', () => {
    let s = tick(round(), 'tajga', 'tundra');
    expect(s.status).toBe('asking');
    expect(s.chosen).toEqual(['tajga', 'tundra']);
    s = tick(s, 'tundra');
    expect(s.chosen).toEqual(['tajga']);
    expect(s.firstAnswers).toEqual([]);
  });

  it('"check" with nothing ticked does nothing', () => {
    const s = round();
    expect(quizReducer(s, { type: 'check' })).toBe(s);
  });

  it('"choose" is ignored in a multi-biome question, "toggle" and "check" in a single one', () => {
    const multi = round();
    expect(quizReducer(multi, { type: 'choose', biome: 'tajga' })).toBe(multi);
    const one = startRound(Q);
    expect(quizReducer(one, { type: 'toggle', biome: 'tundra' })).toBe(one);
    expect(quizReducer(one, { type: 'check' })).toBe(one);
  });

  it('checking records the ticked biomes and the outcome', () => {
    const s = quizReducer(tick(round(), 'tajga', 'tundra'), { type: 'check' });
    expect(s.status).toBe('answered');
    expect(s.outcome).toBe('almost');
    expect(s.firstAnswers).toEqual([
      { speciesId: 'vuk', chosen: ['tajga', 'tundra'], outcome: 'almost' },
    ]);
  });

  it('ticks are locked after checking', () => {
    const checked = quizReducer(tick(round(), 'tajga'), { type: 'check' });
    expect(tick(checked, 'tundra')).toBe(checked);
    expect(quizReducer(checked, { type: 'check' })).toBe(checked);
  });

  it('"almost" comes back at the end and does not score', () => {
    let s = quizReducer(tick(round(), 'tajga', 'tundra'), { type: 'check' });
    s = quizReducer(s, { type: 'next' });
    expect(s.chosen).toEqual([]);
    s = play(s, 'tundra', 'stepe', 'savane');
    expect(s.stage).toBe('repeat');
    expect(s.repeats.map((q) => q.speciesId)).toEqual(['vuk']);
    expect(roundScore(s)).toEqual({ correct: 3, total: 4 });
  });

  it('an exact multi-biome answer scores', () => {
    let s = quizReducer(tick(round(), 'tundra', 'tajga', 'listopadne-sume'), { type: 'check' });
    expect(s.outcome).toBe('exact');
    s = play(quizReducer(s, { type: 'next' }), 'tundra', 'stepe', 'savane');
    expect(s.status).toBe('done');
    expect(roundScore(s)).toEqual({ correct: 4, total: 4 });
  });
});

describe('currentStreak', () => {
  const many = Array.from({ length: 8 }, (_, i) => single(`s${i}`, 'tundra'));

  function answerAll(...right: boolean[]): QuizState {
    let s = startRound(many);
    right.forEach((r, i) => {
      if (i > 0) s = quizReducer(s, { type: 'next' });
      s = quizReducer(s, { type: 'choose', biome: r ? 'tundra' : 'tajga' });
    });
    return s;
  }

  it('counts exact answers in a row, ending with the current one', () => {
    expect(currentStreak(answerAll(true, true, true, true, true))).toBe(5);
  });

  it('a non-exact answer ends the streak', () => {
    expect(currentStreak(answerAll(true, true, true, false))).toBe(0);
    expect(currentStreak(answerAll(true, true, true, false, true))).toBe(1);
  });

  it('an "almost" answer ends the streak', () => {
    let s = startRound([single('a', 'tundra'), single('b', 'tundra'), WOLF]);
    s = play(s, 'tundra', 'tundra');
    s = quizReducer(quizReducer(s, { type: 'toggle', biome: 'tajga' }), { type: 'check' });
    expect(s.outcome).toBe('almost');
    expect(currentStreak(s)).toBe(0);
  });

  it('there is no streak before answering or in the repeat stage', () => {
    let s = startRound([single('a', 'tundra'), single('b', 'stepe')]);
    expect(currentStreak(s)).toBe(0);
    s = play(s, 'tundra', 'tundra');
    expect(s.stage).toBe('repeat');
    s = quizReducer(s, { type: 'choose', biome: 'stepe' });
    expect(currentStreak(s)).toBe(0);
  });
});

describe('quizReducer: reverse questions', () => {
  const REINDEER: Question = {
    kind: 'species',
    speciesId: 'sjeverni-jelen',
    biome: 'tundra',
    options: ['lav', 'sjeverni-jelen', 'kamila', 'tukan'],
  };

  it('a right pick is exact and recorded with the species asked about', () => {
    const s = quizReducer(startRound([REINDEER]), { type: 'pick', speciesId: 'sjeverni-jelen' });
    expect(s.status).toBe('answered');
    expect(s.outcome).toBe('exact');
    expect(s.picked).toBe('sjeverni-jelen');
    expect(s.firstAnswers).toEqual([
      { speciesId: 'sjeverni-jelen', chosen: [], picked: 'sjeverni-jelen', outcome: 'exact' },
    ]);
    expect(roundScore(s)).toEqual({ correct: 1, total: 1 });
  });

  it('a wrong pick is wrong, and the question comes back with its options in a new order', () => {
    let s = quizReducer(startRound([REINDEER, single('a', 'tundra')]), {
      type: 'pick',
      speciesId: 'lav',
    });
    expect(s.outcome).toBe('wrong');
    expect(s.picked).toBe('lav');
    s = quizReducer(s, { type: 'next' });
    s = play(s, 'tundra');
    expect(s.stage).toBe('repeat');
    const again = currentQuestion(s);
    expect(again).toMatchObject({ kind: 'species', speciesId: 'sjeverni-jelen', biome: 'tundra' });
    expect(again && 'options' in again ? again.options : []).toEqual([
      'sjeverni-jelen',
      'kamila',
      'tukan',
      'lav',
    ]);
    expect(s.picked).toBeNull();
  });

  it('ignores biome actions on a reverse question, a pick on a biome question, and a species not shown', () => {
    const r = startRound([REINDEER]);
    expect(quizReducer(r, { type: 'choose', biome: 'tundra' })).toBe(r);
    expect(quizReducer(r, { type: 'toggle', biome: 'tundra' })).toBe(r);
    expect(quizReducer(r, { type: 'check' })).toBe(r);
    expect(quizReducer(r, { type: 'pick', speciesId: 'vuk' })).toBe(r);
    const b = startRound(Q);
    expect(quizReducer(b, { type: 'pick', speciesId: 'a' })).toBe(b);
  });

  it('an answer is final', () => {
    const s = quizReducer(startRound([REINDEER]), { type: 'pick', speciesId: 'lav' });
    expect(quizReducer(s, { type: 'pick', speciesId: 'sjeverni-jelen' })).toBe(s);
  });
});
