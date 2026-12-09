import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../App';
import { catalog, speciesOfBiome } from '../content/catalog';
import { isCore, type BiomeId } from '../content/types';
import { expectNoAxeViolations } from '../test/axe';
import { PROGRESS_KEY, readProgress } from '../quiz/progress';
import { mockSystemTheme } from '../test/matchMedia';
import { answerAndNext, askedSpecies, keyFor, reverseOnScreen } from '../test/quiz';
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
    const missed = screen.getByRole('heading', { name: 'Za ponavljanje' }).nextElementSibling;
    expect(missed?.querySelectorAll('li')).toHaveLength(2);
    // Encouraging wording: the listed species are not called missed or failed.
    expect(screen.getByRole('main')).not.toHaveTextContent(/proma[sš]|neuspje/i);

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
    expect(screen.queryByRole('heading', { name: 'Za ponavljanje' })).not.toBeInTheDocument();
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

describe('level and round length', () => {
  it('starts at "Osnovno" with 20 questions', () => {
    render(<App />);
    expect(screen.getByRole('radio', { name: /^Osnovno/ })).toBeChecked();
    expect(screen.getByRole('radio', { name: '20' })).toBeChecked();
  });

  it('at "Osnovno" every question is about a core species', async () => {
    render(<App random={seeded(31)} />);
    await userEvent.click(screen.getByRole('button', { name: 'Počni kviz' }));
    for (let n = 1; n <= 20; n++) {
      await waitForQuestion(n);
      expect(askedSpecies().rank).toBeGreaterThanOrEqual(6);
      await answerAndNext();
    }
  });

  it('remembers "Sve" and 10 after a restart', async () => {
    const { unmount } = render(<App />);
    await userEvent.click(screen.getByRole('radio', { name: /^Sve/ }));
    await userEvent.click(screen.getByRole('radio', { name: '10' }));
    unmount();
    render(<App />);
    expect(screen.getByRole('radio', { name: /^Sve/ })).toBeChecked();
    expect(screen.getByRole('radio', { name: '10' })).toBeChecked();
  });

  it('a round of 10 has 10 questions and is scored out of 10', async () => {
    render(<App random={seeded(32)} />);
    await userEvent.click(screen.getByRole('radio', { name: '10' }));
    await userEvent.click(screen.getByRole('button', { name: 'Počni kviz' }));
    for (let n = 1; n <= 10; n++) {
      await waitForQuestion(n, 10);
      await answerAndNext();
    }
    await screen.findByText('10 od 10');
  });

  it('a small pool gives a shorter round, with the progress out of its real length', async () => {
    const pool = speciesOfBiome('mediteranski').filter(isCore).length;
    expect(pool).toBeLessThan(20);
    render(<App random={seeded(33)} />);
    await userEvent.click(screen.getByRole('button', { name: 'Nijedan' }));
    await userEvent.click(
      screen.getByRole('checkbox', { name: 'Mediteranska vječnozelena vegetacija' }),
    );
    await userEvent.click(screen.getByRole('button', { name: 'Počni kviz' }));
    await waitForQuestion(1, pool);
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
    // At "Osnovno" these two biomes have fewer than 20 species; "Sve" has more.
    await userEvent.click(screen.getByRole('radio', { name: /^Sve/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Počni kviz' }));
    for (let n = 1; n <= 20; n++) {
      await waitForQuestion(n);
      expect(askedSpecies().biomes.some((b) => b === 'tundra' || b === 'tajga')).toBe(true);
      // A biome question offers all twelve biomes; a reverse question names one of the chosen ones.
      const reverse = reverseOnScreen();
      if (reverse) expect(['tundra', 'tajga']).toContain(reverse.biome);
      else expect(document.querySelectorAll('.biome-option')).toHaveLength(12);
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

  it('counts a learned multi-biome species in each of its biomes and once in the total', async () => {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify({ version: 1, learned: ['vuk', 'sajga'] }));
    render(<App />);
    expect(
      screen.getByText(`Naučeno: 2 od ${catalog.species.length} životinja`),
    ).toBeInTheDocument();
    const count = (id: string) => document.querySelector(`[data-biome-count="${id}"]`);
    // At "Osnovno" each biome counts its core species; at "Sve", all its species.
    const total = (id: BiomeId, core: boolean) =>
      speciesOfBiome(id).filter((s) => !core || isCore(s)).length;
    for (const core of [true, false]) {
      if (!core) await userEvent.click(screen.getByRole('radio', { name: /^Sve/ }));
      for (const id of ['tundra', 'tajga', 'listopadne-sume'] as const) {
        expect(count(id)).toHaveTextContent(`naučeno 1 od ${total(id, core)}`);
      }
      expect(count('stepe')).toHaveTextContent(`naučeno 1 od ${total('stepe', core)}`);
      expect(count('savane')).toHaveTextContent(`naučeno 0 od ${total('savane', core)}`);
    }
    // The count does not change the checkbox's name.
    expect(screen.getByRole('checkbox', { name: 'Tundra' })).toBeInTheDocument();
  });

  it('shows the core goal, "Osnovno: N od M"', () => {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify({ version: 1, learned: ['vuk', 'tit-x'] }));
    render(<App />);
    const core = catalog.species.filter(isCore).length;
    expect(screen.getByText(`Osnovno: 1 od ${core}`)).toBeInTheDocument();
  });

  it('marks a biome whose core species are all learned, with an icon and a text', async () => {
    const tundraCore = speciesOfBiome('tundra')
      .filter(isCore)
      .map((s) => s.id);
    localStorage.setItem(
      PROGRESS_KEY,
      JSON.stringify({ version: 1, learned: tundraCore.slice(1) }),
    );
    const { container, unmount } = render(<App />);
    expect(container.querySelector('[data-biome-done="tundra"]')).toBeNull();
    unmount();
    localStorage.setItem(PROGRESS_KEY, JSON.stringify({ version: 1, learned: tundraCore }));
    const again = render(<App />);
    const badge = again.container.querySelector('[data-biome-done="tundra"]');
    expect(badge).toHaveTextContent('osnovne životinje naučene');
    expect(badge?.querySelector('svg')).not.toBeNull();
    await expectNoAxeViolations(again.container);
  });

  it('says when the core species of the chosen biomes are learned, and still plays them as review', async () => {
    const tundraCore = speciesOfBiome('tundra')
      .filter(isCore)
      .map((s) => s.id);
    localStorage.setItem(PROGRESS_KEY, JSON.stringify({ version: 1, learned: tundraCore }));
    render(<App random={seeded(4)} />);
    expect(screen.queryByText(/Sve osnovne životinje/)).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Nijedan' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'Tundra' }));
    expect(
      screen.getByText(/Sve osnovne životinje izabranih bioma su naučene/),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Počni kviz' }));
    await waitForQuestion(1, tundraCore.length);
    expect(isCore(askedSpecies())).toBe(true);
  });

  it('the quiz address without a round leads back to the start', async () => {
    window.location.hash = '#/kviz';
    render(<App />);
    await screen.findByRole('heading', { level: 1, name: 'Kviz: u kom biomu živi?' });
  });
});
