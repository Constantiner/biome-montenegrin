import type { BiomeId, Species } from '../content/types';
import { isCore } from '../content/types';
import { isLearned } from './judge';
import type { Level } from './settings';
import { currentQuestion, isSpeciesQuestion, type QuizState } from './reducer';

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
  // A reverse question has one right answer: only an exact pick makes the species learned.
  const ok = isSpeciesQuestion(q) ? after.outcome === 'exact' : isLearned(q, after.outcome);
  return ok ? new Set(learned).add(q.speciesId) : learned;
}

/** The species a level asks about: core species at "Osnovno", every species at "Sve". */
export function speciesAtLevel<S extends Pick<Species, 'rank'>>(
  species: readonly S[],
  level: Level,
): S[] {
  return level === 'core' ? species.filter(isCore) : [...species];
}

export interface Count {
  learned: number;
  total: number;
}

function count(species: readonly Pick<Species, 'id'>[], learned: ReadonlySet<string>): Count {
  return { learned: species.filter((s) => learned.has(s.id)).length, total: species.length };
}

/** Learned out of all species of a level; a multi-biome species counts once. */
export function levelCount(
  species: readonly Species[],
  level: Level,
  learned: ReadonlySet<string>,
): Count {
  return count(speciesAtLevel(species, level), learned);
}

/** Learned out of the species of a level that list the biome; a multi-biome species counts in each of its biomes. */
export function biomeCount(
  species: readonly Species[],
  biome: BiomeId,
  level: Level,
  learned: ReadonlySet<string>,
): Count {
  return count(
    speciesAtLevel(species, level).filter((s) => s.biomes.includes(biome)),
    learned,
  );
}

/** True when every core species that lists the biome is learned: the biome earns its badge. */
export function biomeCoreDone(
  species: readonly Species[],
  biome: BiomeId,
  learned: ReadonlySet<string>,
): boolean {
  const c = biomeCount(species, biome, 'core', learned);
  return c.total > 0 && c.learned === c.total;
}
