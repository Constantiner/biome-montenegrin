import type { BiomeId, Species } from '../content/types';
import { weightedOrder, type Random } from './draw';
import type { BiomeQuestion, Question, SpeciesQuestion } from './reducer';

/** Options shown in a reverse question: the right species and three that do not live in the biome. */
export const REVERSE_OPTIONS = 4;

/** At most this many reverse questions in a round: 4 of 20, 2 of 10. */
export function reverseMax(size: number): number {
  return Math.floor(size / 5);
}

/** The biome a reverse question about this species names: its primary or only biome, if any. */
export function reverseBiome(s: Pick<Species, 'biomes' | 'primaryBiome'>): BiomeId | null {
  if (s.biomes.length === 1) return s.biomes[0] ?? null;
  return s.primaryBiome;
}

function shuffle<T>(items: readonly T[], random: Random): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j] as T, a[i] as T];
  }
  return a;
}

export function biomeQuestion(s: Species): BiomeQuestion {
  return { speciesId: s.id, biomes: s.biomes, primaryBiome: s.primaryBiome };
}

/**
 * Turns a drawn round into questions: up to reverseMax(size) of its species, chosen at random
 * among those whose primary or only biome is one of the chosen biomes, become reverse
 * questions; the rest ask for the biome. The three wrong options come from `pool` (the species of the chosen level), never
 * list the named biome in any position, and favour well-known species, so the question is
 * about the biome and not about recognising an obscure animal.
 */
export function buildQuestions(
  drawn: readonly Species[],
  pool: readonly Species[],
  random: Random,
  chosenBiomes: readonly BiomeId[] = [],
): Question[] {
  const chosen = new Set(chosenBiomes);
  const candidates = shuffle(
    drawn.filter((s) => {
      const b = reverseBiome(s);
      return b !== null && (chosen.size === 0 || chosen.has(b));
    }),
    random,
  ).slice(0, reverseMax(drawn.length));
  const reverse = new Map<string, SpeciesQuestion>();
  for (const s of candidates) {
    const biome = reverseBiome(s) as BiomeId;
    const wrong = weightedOrder(
      pool.filter((o) => o.id !== s.id && !o.biomes.includes(biome)),
      random,
    ).slice(0, REVERSE_OPTIONS - 1);
    if (wrong.length < REVERSE_OPTIONS - 1) continue;
    reverse.set(s.id, {
      kind: 'species',
      speciesId: s.id,
      biome,
      options: shuffle([s.id, ...wrong.map((o) => o.id)], random),
    });
  }
  return drawn.map((s) => reverse.get(s.id) ?? biomeQuestion(s));
}
