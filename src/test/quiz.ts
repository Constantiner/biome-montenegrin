import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BIOME_KEYS } from '../components/BiomePicker';
import { catalog } from '../content/catalog';
import type { BiomeId, Species } from '../content/types';

export function keyFor(biome: BiomeId): string {
  return BIOME_KEYS[catalog.biomes.findIndex((b) => b.id === biome)] ?? '';
}

/** The species currently asked, read from its name on screen. */
export function askedSpecies(): Species {
  const name = screen.getByRole('heading', { level: 1 }).textContent;
  const s = catalog.species.find((x) => x.name === name);
  if (!s) throw new Error(`Unknown species on screen: ${name}`);
  return s;
}

/**
 * Answers the current question with the keyboard: exactly right, or with one biome the
 * species does not live in. A multi-biome question is ticked, then checked with Enter.
 * Leaves the feedback on screen; press Enter again to move on.
 */
export async function answer(right: boolean): Promise<void> {
  const s = askedSpecies();
  const wrong = catalog.biomes.find((b) => !s.biomes.includes(b.id))?.id;
  if (!wrong) throw new Error(`${s.id} lives in every biome`);
  const picks = right ? s.biomes : [wrong];
  for (const b of picks) await userEvent.keyboard(keyFor(b));
  if (s.biomes.length > 1) await userEvent.keyboard('{Enter}');
}

/** Answers the current question and moves on. */
export async function answerAndNext(right = true): Promise<void> {
  await answer(right);
  await userEvent.keyboard('{Enter}');
}
