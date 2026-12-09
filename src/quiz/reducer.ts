import type { BiomeId } from '../content/types';
import { judge, type Outcome } from './judge';

export interface Question {
  speciesId: string;
  /** Every biome of the species; more than one makes it a multi-biome question. */
  biomes: BiomeId[];
  primaryBiome: BiomeId | null;
}

export function isMultiQuestion(q: Pick<Question, 'biomes'>): boolean {
  return q.biomes.length > 1;
}

export interface FirstAnswer {
  speciesId: string;
  /** The biome chosen (single-biome question) or the biomes ticked (multi-biome question). */
  chosen: BiomeId[];
  outcome: Outcome;
}

/**
 * One round as a state machine:
 *   single-biome question: asking --choose--> answered
 *   multi-biome question:  asking --toggle*--> asking --check--> answered
 *   answered --next--> the next question ... (20 questions)
 * then, if any first answer was not exact: those species once each ("repeat" stage), then done.
 * Answers are final; repeats do not change the score.
 */
export interface QuizState {
  questions: Question[];
  repeats: Question[];
  stage: 'main' | 'repeat';
  index: number;
  status: 'asking' | 'answered' | 'done';
  /** The biomes ticked so far (multi-biome) or the biome chosen once answered (single-biome). */
  chosen: BiomeId[];
  /** The outcome of the current question, once answered. */
  outcome: Outcome | null;
  /** First-attempt answers of the main stage, in order. */
  firstAnswers: FirstAnswer[];
}

export type QuizAction =
  | { type: 'choose'; biome: BiomeId }
  | { type: 'toggle'; biome: BiomeId }
  | { type: 'check' }
  | { type: 'next' };

export function startRound(questions: Question[]): QuizState {
  return {
    questions,
    repeats: [],
    stage: 'main',
    index: 0,
    status: questions.length === 0 ? 'done' : 'asking',
    chosen: [],
    outcome: null,
    firstAnswers: [],
  };
}

export function currentQuestion(state: QuizState): Question | undefined {
  if (state.status === 'done') return undefined;
  const list = state.stage === 'main' ? state.questions : state.repeats;
  return list[state.index];
}

function answer(state: QuizState, q: Question, chosen: BiomeId[]): QuizState {
  const outcome = judge(q, chosen);
  return {
    ...state,
    status: 'answered',
    chosen,
    outcome,
    firstAnswers:
      state.stage === 'main'
        ? [...state.firstAnswers, { speciesId: q.speciesId, chosen, outcome }]
        : state.firstAnswers,
  };
}

export function quizReducer(state: QuizState, action: QuizAction): QuizState {
  const q = currentQuestion(state);
  switch (action.type) {
    case 'choose': {
      if (state.status !== 'asking' || !q || isMultiQuestion(q)) return state;
      return answer(state, q, [action.biome]);
    }
    case 'toggle': {
      if (state.status !== 'asking' || !q || !isMultiQuestion(q)) return state;
      const chosen = state.chosen.includes(action.biome)
        ? state.chosen.filter((b) => b !== action.biome)
        : [...state.chosen, action.biome];
      return { ...state, chosen };
    }
    case 'check': {
      if (state.status !== 'asking' || !q || !isMultiQuestion(q)) return state;
      if (state.chosen.length === 0) return state;
      return answer(state, q, state.chosen);
    }
    case 'next': {
      if (state.status !== 'answered') return state;
      const fresh = { status: 'asking' as const, chosen: [], outcome: null };
      const list = state.stage === 'main' ? state.questions : state.repeats;
      const nextIndex = state.index + 1;
      if (nextIndex < list.length) return { ...state, ...fresh, index: nextIndex };
      if (state.stage === 'main') {
        const again = new Set(
          state.firstAnswers.filter((a) => a.outcome !== 'exact').map((a) => a.speciesId),
        );
        const repeats = state.questions.filter((x) => again.has(x.speciesId));
        if (repeats.length > 0) return { ...state, ...fresh, stage: 'repeat', repeats, index: 0 };
      }
      return { ...state, status: 'done', chosen: [], outcome: null };
    }
  }
}

/** Score of the round: first-attempt exact answers out of the round's questions. */
export function roundScore(state: QuizState): { correct: number; total: number } {
  return {
    correct: state.firstAnswers.filter((a) => a.outcome === 'exact').length,
    total: state.questions.length,
  };
}

/** Where the pupil is: 7 of 20 in the main stage, or 1 of 3 among the repeats. */
export function roundPosition(state: QuizState): { n: number; total: number } {
  const list = state.stage === 'main' ? state.questions : state.repeats;
  return { n: Math.min(state.index + 1, list.length), total: list.length };
}

/** A streak is worth showing from this many exact answers in a row. */
export const STREAK_MIN = 3;

/**
 * Exact first answers in a row, ending with the question just answered. Zero outside the
 * main stage and before the current question is answered.
 */
export function currentStreak(state: QuizState): number {
  if (state.stage !== 'main' || state.status !== 'answered') return 0;
  let n = 0;
  for (let i = state.firstAnswers.length - 1; i >= 0; i--) {
    if (state.firstAnswers[i]?.outcome !== 'exact') break;
    n++;
  }
  return n;
}
