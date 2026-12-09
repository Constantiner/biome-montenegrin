import { describe, expect, it } from 'vitest';
import type { BiomeId } from '../content/types';
import {
  currentQuestion,
  quizReducer,
  roundPosition,
  roundScore,
  startRound,
  type Question,
  type QuizState,
} from './reducer';

const Q: Question[] = [
  { speciesId: 'a', biome: 'tundra' },
  { speciesId: 'b', biome: 'stepe' },
  { speciesId: 'c', biome: 'savane' },
];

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
    expect(s.chosen).toBe('tundra');
    expect(s.firstAnswers).toEqual([{ speciesId: 'a', chosen: 'tundra', correct: true }]);
  });

  it('a wrong choice is recorded as wrong', () => {
    const s = quizReducer(startRound(Q), { type: 'choose', biome: 'tajga' });
    expect(s.firstAnswers).toEqual([{ speciesId: 'a', chosen: 'tajga', correct: false }]);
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
    expect(s.chosen).toBeNull();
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
