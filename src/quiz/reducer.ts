import type { BiomeId } from '../content/types';
import { judge, type Outcome } from './judge';

/** "In which biome does it live?": one species, the biomes to choose from. */
export interface BiomeQuestion {
  kind?: 'biome';
  speciesId: string;
  /** Every biome of the species; more than one makes it a multi-biome question. */
  biomes: BiomeId[];
  primaryBiome: BiomeId | null;
}

/** Reverse question, "Which of these lives in this biome?": one biome, four species. */
export interface SpeciesQuestion {
  kind: 'species';
  /** The species that lives in the biome: the right answer, and the one that can be learned. */
  speciesId: string;
  /** Its primary or only biome. */
  biome: BiomeId;
  /** Four species ids in the order shown, the right one among them. */
  options: string[];
}

export type Question = BiomeQuestion | SpeciesQuestion;

export function isSpeciesQuestion(q: Question): q is SpeciesQuestion {
  return q.kind === 'species';
}

export function isMultiQuestion(q: Question): boolean {
  return !isSpeciesQuestion(q) && q.biomes.length > 1;
}

export interface FirstAnswer {
  speciesId: string;
  /** The biome chosen (single-biome question) or the biomes ticked (multi-biome question). */
  chosen: BiomeId[];
  /** The species picked in a reverse question. */
  picked?: string;
  outcome: Outcome;
}

/**
 * One round as a state machine:
 *   single-biome question: asking --choose--> answered
 *   multi-biome question:  asking --toggle*--> asking --check--> answered
 *   reverse question:      asking --pick--> answered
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
  /** The species picked in a reverse question, once answered. */
  picked: string | null;
  /** The outcome of the current question, once answered. */
  outcome: Outcome | null;
  /** First-attempt answers of the main stage, in order. */
  firstAnswers: FirstAnswer[];
}

export type QuizAction =
  | { type: 'choose'; biome: BiomeId }
  | { type: 'toggle'; biome: BiomeId }
  | { type: 'check' }
  | { type: 'pick'; speciesId: string }
  | { type: 'next' };

export function startRound(questions: Question[]): QuizState {
  return {
    questions,
    repeats: [],
    stage: 'main',
    index: 0,
    status: questions.length === 0 ? 'done' : 'asking',
    chosen: [],
    picked: null,
    outcome: null,
    firstAnswers: [],
  };
}

export function currentQuestion(state: QuizState): Question | undefined {
  if (state.status === 'done') return undefined;
  const list = state.stage === 'main' ? state.questions : state.repeats;
  return list[state.index];
}

function record(state: QuizState, answer: FirstAnswer, picked: string | null): QuizState {
  return {
    ...state,
    status: 'answered',
    chosen: answer.chosen,
    picked,
    outcome: answer.outcome,
    firstAnswers: state.stage === 'main' ? [...state.firstAnswers, answer] : state.firstAnswers,
  };
}

function answer(state: QuizState, q: BiomeQuestion, chosen: BiomeId[]): QuizState {
  return record(state, { speciesId: q.speciesId, chosen, outcome: judge(q, chosen) }, null);
}

/** A repeat shows a reverse question's four species in a new order: each moves one place. */
function forRepeat(q: Question): Question {
  return isSpeciesQuestion(q)
    ? { ...q, options: [...q.options.slice(1), ...q.options.slice(0, 1)] }
    : q;
}

export function quizReducer(state: QuizState, action: QuizAction): QuizState {
  const q = currentQuestion(state);
  switch (action.type) {
    case 'choose': {
      if (state.status !== 'asking' || !q || isSpeciesQuestion(q) || isMultiQuestion(q))
        return state;
      return answer(state, q, [action.biome]);
    }
    case 'pick': {
      if (state.status !== 'asking' || !q || !isSpeciesQuestion(q)) return state;
      if (!q.options.includes(action.speciesId)) return state;
      const outcome = action.speciesId === q.speciesId ? 'exact' : 'wrong';
      return record(
        state,
        { speciesId: q.speciesId, chosen: [], picked: action.speciesId, outcome },
        action.speciesId,
      );
    }
    case 'toggle': {
      if (state.status !== 'asking' || !q || isSpeciesQuestion(q) || !isMultiQuestion(q))
        return state;
      const chosen = state.chosen.includes(action.biome)
        ? state.chosen.filter((b) => b !== action.biome)
        : [...state.chosen, action.biome];
      return { ...state, chosen };
    }
    case 'check': {
      if (state.status !== 'asking' || !q || isSpeciesQuestion(q) || !isMultiQuestion(q))
        return state;
      if (state.chosen.length === 0) return state;
      return answer(state, q, state.chosen);
    }
    case 'next': {
      if (state.status !== 'answered') return state;
      const fresh = { status: 'asking' as const, chosen: [], picked: null, outcome: null };
      const list = state.stage === 'main' ? state.questions : state.repeats;
      const nextIndex = state.index + 1;
      if (nextIndex < list.length) return { ...state, ...fresh, index: nextIndex };
      if (state.stage === 'main') {
        const again = new Set(
          state.firstAnswers.filter((a) => a.outcome !== 'exact').map((a) => a.speciesId),
        );
        const repeats = state.questions.filter((x) => again.has(x.speciesId)).map(forRepeat);
        if (repeats.length > 0) return { ...state, ...fresh, stage: 'repeat', repeats, index: 0 };
      }
      return { ...state, status: 'done', chosen: [], picked: null, outcome: null };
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
