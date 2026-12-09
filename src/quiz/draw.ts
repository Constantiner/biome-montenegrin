import type { BiomeId, Species } from '../content/types';

export const ROUND_SIZE = 20;

/** A function returning numbers in [0, 1), like Math.random; injected so tests are repeatable. */
export type Random = () => number;

function shuffle<T>(items: readonly T[], random: Random): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j] as T, a[i] as T];
  }
  return a;
}

/**
 * Draws a round: species of the chosen biomes, those not yet learned first, at most `size`,
 * without repeats. The drawn species are shuffled again so learned ones do not all come last.
 * A pool smaller than `size` gives a shorter round.
 */
export function drawRound(
  species: readonly Species[],
  chosenBiomes: readonly BiomeId[],
  learned: ReadonlySet<string>,
  random: Random,
  size = ROUND_SIZE,
): Species[] {
  const chosen = new Set(chosenBiomes);
  const pool = species.filter((s) => chosen.has(s.biome));
  const fresh = shuffle(
    pool.filter((s) => !learned.has(s.id)),
    random,
  );
  const known = shuffle(
    pool.filter((s) => learned.has(s.id)),
    random,
  );
  return shuffle([...fresh, ...known].slice(0, size), random);
}
