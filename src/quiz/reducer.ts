import type { BiomeId } from '../content/types';

export interface Question {
  speciesId: string;
  biome: BiomeId;
}

export interface FirstAnswer {
  speciesId: string;
  chosen: BiomeId;
  correct: boolean;
}

/**
 * One round as a state machine:
 *   asking --choose--> answered --next--> asking ... (20 questions)
 *   then, if any were missed: the missed species once each ("repeat" stage), then done.
 * Answers are final; repeats do not change the score.
 */
export interface QuizState {
  questions: Question[];
  repeats: Question[];
  stage: 'main' | 'repeat';
  index: number;
  status: 'asking' | 'answered' | 'done';
  /** The choice for the current question, once answered. */
  chosen: BiomeId | null;
  /** First-attempt answers of the main stage, in order. */
  firstAnswers: FirstAnswer[];
}

export type QuizAction = { type: 'choose'; biome: BiomeId } | { type: 'next' };

export function startRound(questions: Question[]): QuizState {
  return {
    questions,
    repeats: [],
    stage: 'main',
    index: 0,
    status: questions.length === 0 ? 'done' : 'asking',
    chosen: null,
    firstAnswers: [],
  };
}

export function currentQuestion(state: QuizState): Question | undefined {
  if (state.status === 'done') return undefined;
  const list = state.stage === 'main' ? state.questions : state.repeats;
  return list[state.index];
}

export function quizReducer(state: QuizState, action: QuizAction): QuizState {
  const q = currentQuestion(state);
  switch (action.type) {
    case 'choose': {
      if (state.status !== 'asking' || !q) return state;
      const correct = action.biome === q.biome;
      return {
        ...state,
        status: 'answered',
        chosen: action.biome,
        firstAnswers:
          state.stage === 'main'
            ? [...state.firstAnswers, { speciesId: q.speciesId, chosen: action.biome, correct }]
            : state.firstAnswers,
      };
    }
    case 'next': {
      if (state.status !== 'answered') return state;
      const list = state.stage === 'main' ? state.questions : state.repeats;
      const nextIndex = state.index + 1;
      if (nextIndex < list.length) {
        return { ...state, index: nextIndex, status: 'asking', chosen: null };
      }
      if (state.stage === 'main') {
        const missed = new Set(
          state.firstAnswers.filter((a) => !a.correct).map((a) => a.speciesId),
        );
        const repeats = state.questions.filter((x) => missed.has(x.speciesId));
        if (repeats.length > 0) {
          return { ...state, stage: 'repeat', repeats, index: 0, status: 'asking', chosen: null };
        }
      }
      return { ...state, status: 'done', chosen: null };
    }
  }
}

/** Score of the round: first-attempt correct answers out of the round's questions. */
export function roundScore(state: QuizState): { correct: number; total: number } {
  return {
    correct: state.firstAnswers.filter((a) => a.correct).length,
    total: state.questions.length,
  };
}

/** Where the pupil is: 7 of 20 in the main stage, or 1 of 3 among the repeats. */
export function roundPosition(state: QuizState): { n: number; total: number } {
  const list = state.stage === 'main' ? state.questions : state.repeats;
  return { n: Math.min(state.index + 1, list.length), total: list.length };
}
