import type { BiomeId, Species } from '../content/types';
import { isMultiBiome } from '../content/types';

export const ROUND_SIZE = 20;
/** One review slot per this many learned species, so a pupil who knows few is not drilled on them. */
export const LEARNED_PER_REVIEW_SLOT = 4;

/** At most this many learned species come back in a round, as review: 5 of 20, 2 of 10. */
export function reviewMax(size: number): number {
  return Math.floor(size / 4);
}

/** At most this many multi-biome questions in a round, while single-biome species can fill the rest: 8 of 20, 4 of 10. */
export function multiMax(size: number): number {
  return Math.floor(size * 0.4);
}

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

/** How strongly a rank pulls a species into a round. */
export function rankWeight(rank: number): number {
  return Math.max(1, rank) ** 2;
}

/**
 * Orders species at random, weighted by rank squared, without repeats (Efraimidis and
 * Spirakis): each gets the key u^(1/weight) and the highest keys come first. Taking the first
 * k of the order is drawing k species where each draw favours higher ranks in proportion to
 * the weight. The square keeps the many low-ranked species from crowding out the few
 * important ones: rank 10 is drawn 4 times as often as rank 5 and 100 times as often as rank 1.
 */
export function weightedOrder(species: readonly Species[], random: Random): Species[] {
  return species
    .map((s) => ({ s, key: random() ** (1 / rankWeight(s.rank)) }))
    .sort((a, b) => b.key - a.key)
    .map((x) => x.s);
}

/**
 * Draws a round from the species that live in at least one chosen biome:
 *  1. learned species are drawn for up to reviewMax(size) review slots (one per
 *     LEARNED_PER_REVIEW_SLOT learned species), unlearned species for the rest;
 *     whichever group runs short is topped up from the other;
 *  2. within each group, higher ranks are drawn more often;
 *  3. no more than multiMax(size) multi-biome species, unless single-biome species run out.
 * The round is shuffled at the end. A pool smaller than `size` gives a shorter round.
 */
export function drawRound(
  species: readonly Species[],
  chosenBiomes: readonly BiomeId[],
  learned: ReadonlySet<string>,
  random: Random,
  size = ROUND_SIZE,
): Species[] {
  const chosen = new Set(chosenBiomes);
  const pool = species.filter((s) => s.biomes.some((b) => chosen.has(b)));
  const fresh = weightedOrder(
    pool.filter((s) => !learned.has(s.id)),
    random,
  );
  const known = weightedOrder(
    pool.filter((s) => learned.has(s.id)),
    random,
  );
  const reviewSlots = Math.min(reviewMax(size), Math.floor(known.length / LEARNED_PER_REVIEW_SLOT));
  const multiCap = multiMax(size);

  // In order of preference: the review share, then unlearned species, then more learned ones.
  const preference = [...known.slice(0, reviewSlots), ...fresh, ...known.slice(reviewSlots)];
  const round: Species[] = [];
  const overCap: Species[] = [];
  let multi = 0;
  for (const s of preference) {
    if (round.length === size) break;
    if (isMultiBiome(s)) {
      if (multi === multiCap) {
        overCap.push(s);
        continue;
      }
      multi++;
    }
    round.push(s);
  }
  // Not enough single-biome species: the cap gives way.
  round.push(...overCap.slice(0, size - round.length));
  return shuffle(round, random);
}
