import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BIOME_KEYS } from '../components/BiomePicker';
import { catalog, findSpecies } from '../content/catalog';
import type { BiomeId, Species } from '../content/types';

export function keyFor(biome: BiomeId): string {
  return BIOME_KEYS[catalog.biomes.findIndex((b) => b.id === biome)] ?? '';
}

/** A reverse question on screen: the named biome and the four species, in order. */
export function reverseOnScreen(): { biome: BiomeId; options: Species[] } | null {
  const picker = document.querySelector('.species-picker');
  if (!picker) return null;
  const biome = document.querySelector('.quiz__reverse-title .swatch')?.getAttribute('data-biome');
  const options = [...picker.querySelectorAll<HTMLElement>('[data-option]')].map((li) => {
    const s = findSpecies(li.dataset.option ?? '');
    if (!s) throw new Error(`Unknown option ${li.dataset.option}`);
    return s;
  });
  return { biome: biome as BiomeId, options };
}

/**
 * The species currently asked about: the one named in a biome question, or the right answer
 * of a reverse question (the one that lives in the named biome).
 */
export function askedSpecies(): Species {
  const reverse = reverseOnScreen();
  if (reverse) {
    const right = reverse.options.filter((s) => s.biomes.includes(reverse.biome));
    if (right.length !== 1) throw new Error(`Expected one right option, found ${right.length}`);
    return right[0] as Species;
  }
  const name = screen.getByRole('heading', { level: 1 }).textContent;
  const s = catalog.species.find((x) => x.name === name);
  if (!s) throw new Error(`Unknown species on screen: ${name}`);
  return s;
}

/**
 * Answers the current question with the keyboard: exactly right, or wrong. A multi-biome
 * question is ticked, then checked with Enter; a reverse question is answered with keys 1–4.
 * Leaves the feedback on screen; press Enter again to move on.
 */
export async function answer(right: boolean): Promise<void> {
  const s = askedSpecies();
  const reverse = reverseOnScreen();
  if (reverse) {
    const i = reverse.options.findIndex((o) => (right ? o.id === s.id : o.id !== s.id));
    await userEvent.keyboard(String(i + 1));
    return;
  }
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
