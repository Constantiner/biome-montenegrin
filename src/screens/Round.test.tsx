import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../App';
import { BIOME_KEYS } from '../components/BiomePicker';
import { catalog } from '../content/catalog';
import type { BiomeId } from '../content/types';
import { PROGRESS_KEY, readProgress } from '../quiz/progress';
import { mockSystemTheme } from '../test/matchMedia';
import { seeded } from '../test/random';

function keyFor(biome: BiomeId): string {
  return BIOME_KEYS[catalog.biomes.findIndex((b) => b.id === biome)] ?? '';
}

/** The biome of the species currently asked, read from its name on screen. */
function askedBiome(): BiomeId {
  const name = screen.getByRole('heading', { level: 1 }).textContent;
  const s = catalog.species.find((x) => x.name === name);
  if (!s) throw new Error(`Nepoznata vrsta na ekranu: ${name}`);
  return s.biome;
}

const wrongFor = (b: BiomeId): BiomeId => (b === 'tundra' ? 'tajga' : 'tundra');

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
  throw new Error(`Nije pronađeno tabom: ${name}`);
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
      const biome = askedBiome();
      // Miss questions 3 and 9; answer everything else right.
      await userEvent.keyboard(n === 3 || n === 9 ? keyFor(wrongFor(biome)) : keyFor(biome));
      await userEvent.keyboard('{Enter}');
    }

    // The two missed species come back once each, marked as repeats.
    for (let n = 1; n <= 2; n++) {
      await waitForQuestion(n, 2);
      expect(screen.getByText('Ponavljanje')).toBeInTheDocument();
      await userEvent.keyboard(keyFor(askedBiome()));
      await userEvent.keyboard('{Enter}');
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
      await userEvent.keyboard(keyFor(askedBiome()));
      await userEvent.keyboard('{Enter}');
    }
    await screen.findByText('20 od 20');
    expect(screen.queryByRole('heading', { name: 'Promašene životinje' })).not.toBeInTheDocument();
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
      expect(['tundra', 'tajga']).toContain(askedBiome());
      expect(document.querySelectorAll('.biome-option')).toHaveLength(12);
      await userEvent.keyboard(keyFor(askedBiome()));
      await userEvent.keyboard('{Enter}');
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

  it('the quiz address without a round leads back to the start', async () => {
    window.location.hash = '#/kviz';
    render(<App />);
    await screen.findByRole('heading', { level: 1, name: 'Kviz: u kom biomu živi?' });
  });
});
