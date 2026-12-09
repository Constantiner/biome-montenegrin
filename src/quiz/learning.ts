import { isLearned } from './judge';
import { currentQuestion, type QuizState } from './reducer';

/**
 * The learned set after a step of the round: when `after` records the first answer of a
 * main-stage question and that answer makes the species learned, the species is added.
 * Returns `learned` itself when nothing changes.
 */
export function learnedAfter(
  before: QuizState,
  after: QuizState,
  learned: ReadonlySet<string>,
): ReadonlySet<string> {
  if (before.stage !== 'main' || before.status !== 'asking' || after.status !== 'answered') {
    return learned;
  }
  const q = currentQuestion(before);
  if (!q || !after.outcome || learned.has(q.speciesId)) return learned;
  return isLearned(q, after.outcome) ? new Set(learned).add(q.speciesId) : learned;
}
