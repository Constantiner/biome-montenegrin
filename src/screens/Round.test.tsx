import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../App';
import { catalog, speciesOfBiome } from '../content/catalog';
import type { BiomeId } from '../content/types';
import { PROGRESS_KEY, readProgress } from '../quiz/progress';
import { mockSystemTheme } from '../test/matchMedia';
import { answerAndNext, askedSpecies, keyFor } from '../test/quiz';
import { seeded } from '../test/random';

async function tabTo(name: RegExp | string) {
  for (let i = 0; i < 60; i++) {
    await userEvent.tab();
    const el = document.activeElement;
    if (
      el &&
      (typeof name === 'string' ? el.textContent === name : name.test(el.textContent ?? ''))
    ) {
      return;
    }
  }
  throw new Error(`Not reached with Tab: ${name}`);
}

async function waitForQuestion(n: number, total = 20) {
  await waitFor(() => expect(screen.getByText(`${n} / ${total}`)).toBeInTheDocument());
}

beforeEach(() => {
  mockSystemTheme(false);
  window.location.hash = '';
});

describe('a whole round', () => {
  it('can be started, answered and finished with the keyboard only', async () => {
    render(<App random={seeded(7)} />);
    await tabTo('Počni kviz');
    await userEvent.keyboard('{Enter}');

    for (let n = 1; n <= 20; n++) {
      await waitForQuestion(n);
      // Miss questions 3 and 9; answer everything else right.
      await answerAndNext(n !== 3 && n !== 9);
    }

    // The two missed species come back once each, marked as repeats.
    for (let n = 1; n <= 2; n++) {
      await waitForQuestion(n, 2);
      expect(screen.getByText('Ponavljanje')).toBeInTheDocument();
      await answerAndNext();
    }

    await screen.findByRole('heading', { level: 1, name: 'Rezultat' });
    expect(window.location.hash).toBe('#/rezultati');
    expect(screen.getByText('18 od 20')).toBeInTheDocument();
    const missed = screen.getByRole('heading', { name: 'Promašene životinje' }).nextElementSibling;
    expect(missed?.querySelectorAll('li')).toHaveLength(2);

    // 18 first-attempt right answers are remembered; correct repeats are not.
    expect(readProgress().size).toBe(18);

    // A new round starts from the results with the keyboard.
    await tabTo('Novi kviz');
    await userEvent.keyboard('{Enter}');
    await waitForQuestion(1);
  });

  it('with no mistakes the results follow the twentieth question', async () => {
    render(<App random={seeded(8)} />);
    await userEvent.click(screen.getByRole('button', { name: 'Počni kviz' }));
    for (let n = 1; n <= 20; n++) {
      await waitForQuestion(n);
      await answerAndNext();
    }
    await screen.findByText('20 od 20');
    expect(screen.queryByRole('heading', { name: 'Promašene životinje' })).not.toBeInTheDocument();
  });
});

describe('learning progress', () => {
  it('"Skoro!" with the primary biome ticked is learned; a wrong biome ticked is not', async () => {
    render(<App random={seeded(21)} />);
    await userEvent.click(screen.getByRole('button', { name: 'Počni kviz' }));
    let almost: string | undefined;
    let wrong: string | undefined;
    for (let n = 1; n <= 20; n++) {
      await waitForQuestion(n);
      const s = askedSpecies();
      const primary = s.primaryBiome;
      if (s.biomes.length > 1 && primary && (!almost || !wrong)) {
        await userEvent.keyboard(keyFor(primary));
        if (!almost) {
          // Only the primary biome: "Skoro!", and learned.
          almost = s.id;
        } else {
          // The primary biome and one it does not live in: "Netačno", not learned.
          wrong = s.id;
          const other = catalog.biomes.find((b) => !s.biomes.includes(b.id));
          await userEvent.keyboard(keyFor(other?.id ?? 'tundra'));
        }
        await userEvent.keyboard('{Enter}');
        expect(
          screen.getByRole('heading', { level: 2, name: s.id === almost ? 'Skoro!' : 'Netačno' }),
        ).toBeInTheDocument();
        await userEvent.keyboard('{Enter}');
      } else {
        await answerAndNext();
      }
    }
    expect(almost).toBeDefined();
    expect(wrong).toBeDefined();
    const learned = readProgress();
    expect(learned.has(almost ?? '')).toBe(true);
    expect(learned.has(wrong ?? '')).toBe(false);
  });

  it('progress stored before multi-biome species existed is still read', () => {
    // "los" and "jelen" were single-biome species then; they keep their ids.
    localStorage.setItem(
      PROGRESS_KEY,
      JSON.stringify({ version: 1, learned: ['sajga', 'los', 'jelen'] }),
    );
    render(<App />);
    expect(
      screen.getByText(`Naučeno: 3 od ${catalog.species.length} životinja`),
    ).toBeInTheDocument();
  });
});

describe('start screen', () => {
  it('a round narrowed to Tundra and Tajga asks only their species, with all twelve answers', async () => {
    render(<App random={seeded(9)} />);
    await userEvent.click(screen.getByRole('button', { name: 'Nijedan' }));
    await userEvent.click(screen.getByRole('button', { name: 'Počni kviz' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Izaberi bar jedan biom.');

    await userEvent.click(screen.getByRole('checkbox', { name: 'Tundra' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'Tajga' }));
    await userEvent.click(screen.getByRole('button', { name: 'Počni kviz' }));
    for (let n = 1; n <= 20; n++) {
      await waitForQuestion(n);
      expect(askedSpecies().biomes.some((b) => b === 'tundra' || b === 'tajga')).toBe(true);
      expect(document.querySelectorAll('.biome-option')).toHaveLength(12);
      await answerAndNext();
    }
  });

  it('shows the learned count and resets it only after confirmation', async () => {
    localStorage.setItem(
      PROGRESS_KEY,
      JSON.stringify({ version: 1, learned: ['sajga', 'bizon', 'nepostojeca'] }),
    );
    render(<App />);
    expect(
      screen.getByText(`Naučeno: 2 od ${catalog.species.length} životinja`),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Počni ispočetka' }));
    expect(screen.getByRole('button', { name: 'Odustani' })).toHaveFocus();
    await userEvent.click(screen.getByRole('button', { name: 'Odustani' }));
    expect(screen.getByText(/Naučeno: 2 od/)).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Počni ispočetka' }));
    await userEvent.click(screen.getByRole('button', { name: 'Da, obriši napredak' }));
    expect(screen.getByText(/Naučeno: 0 od/)).toBeInTheDocument();
    expect(screen.getByText('Napredak je obrisan.')).toBeInTheDocument();
    expect(localStorage.getItem(PROGRESS_KEY)).toBeNull();
  });

  it('counts a learned multi-biome species in each of its biomes and once in the total', () => {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify({ version: 1, learned: ['vuk', 'sajga'] }));
    render(<App />);
    expect(
      screen.getByText(`Naučeno: 2 od ${catalog.species.length} životinja`),
    ).toBeInTheDocument();
    const count = (id: string) => document.querySelector(`[data-biome-count="${id}"]`);
    const total = (id: BiomeId) => speciesOfBiome(id).length;
    for (const id of ['tundra', 'tajga', 'listopadne-sume'] as const) {
      expect(count(id)).toHaveTextContent(`naučeno 1 od ${total(id)}`);
    }
    expect(count('stepe')).toHaveTextContent(`naučeno 1 od ${total('stepe')}`);
    expect(count('savane')).toHaveTextContent(`naučeno 0 od ${total('savane')}`);
    // The count does not change the checkbox's name.
    expect(screen.getByRole('checkbox', { name: 'Tundra' })).toBeInTheDocument();
  });

  it('the quiz address without a round leads back to the start', async () => {
    window.location.hash = '#/kviz';
    render(<App />);
    await screen.findByRole('heading', { level: 1, name: 'Kviz: u kom biomu živi?' });
  });
});
