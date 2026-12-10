import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../App';
import { catalog, findSpecies } from '../content/catalog';
import { isCore, livesIn } from '../content/types';
import { meetList } from '../quiz/meet';
import { PROGRESS_KEY } from '../quiz/progress';
import { expectNoAxeViolations } from '../test/axe';
import { mockSystemTheme } from '../test/matchMedia';
import { askedSpecies } from '../test/quiz';
import { seeded } from '../test/random';

const ORDER = catalog.biomes.map((b) => b.id);

function go(hash: string) {
  act(() => {
    window.location.hash = hash;
  });
}

/** The position "n / total" on the card. */
function position(): [number, number] {
  const text = document.querySelector('.meet__position [aria-hidden]')?.textContent ?? '';
  const [n, total] = text.split('/').map((x) => Number(x.trim()));
  return [n ?? 0, total ?? 0];
}

/** Names on every card from here to the end, moving with the right arrow. */
async function walkToEnd(): Promise<string[]> {
  const names: string[] = [];
  for (;;) {
    const h1 = await screen.findByRole('heading', { level: 1 });
    names.push(h1.textContent ?? '');
    const [n, total] = position();
    if (n >= total) return names;
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(position()[0]).toBe(n + 1));
  }
}

beforeEach(() => {
  mockSystemTheme(false);
  window.location.hash = '';
});

describe('Upoznaj životinje', () => {
  it('a card shows photo, names, all biomes with the primary marked, explanation and position', async () => {
    const list = meetList(catalog.species, ORDER, ['tajga'], 'core');
    const n = list.findIndex((s) => s.id === 'vuk') + 1;
    const wolf = findSpecies('vuk');
    window.location.hash = `#/atlas/tajga/upoznaj/${n}`;
    const { container } = render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Vuk' })).toBeInTheDocument();
    expect(container.querySelector('.meet__photo')).not.toBeNull();
    expect(screen.getByText(wolf?.scientificName ?? '?')).toBeInTheDocument();
    for (const id of wolf?.biomes ?? []) {
      const name = catalog.biomes.find((b) => b.id === id)?.name ?? '?';
      expect(container.querySelector('.meet__biomes')).toHaveTextContent(name);
    }
    if (wolf?.primaryBiome)
      expect(container.querySelector('.meet__biomes .biome-tag')).toHaveTextContent('glavni biom');
    // The primary biome comes first, the others follow in the fixed order.
    expect(container.querySelector('.meet__biomes')).toHaveTextContent(
      /^Tajga\s*glavni biom.*Tundra.*Listopadne/,
    );
    expect(screen.getByText(wolf?.explanation ?? '?')).toBeInTheDocument();
    expect(screen.getByText(`${n} / ${list.length}`)).toBeInTheDocument();
    expect(screen.getByText(`Životinja ${n} od ${list.length}`)).toBeInTheDocument();
    expect(screen.queryByText('Волк')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Prikaži prevod' })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('follows the level: only core species at "Osnovno", all at "Sve"', async () => {
    window.location.hash = '#/';
    render(<App />);
    const tundra = catalog.species.filter((s) => livesIn(s, 'tundra'));
    go('#/atlas/tundra/upoznaj/1');
    await screen.findByText(`1 / ${tundra.filter(isCore).length}`);
    const names = await walkToEnd();
    expect(names.every((name) => catalog.species.find((s) => s.name === name && isCore(s)))).toBe(
      true,
    );

    go('#/');
    await userEvent.click(await screen.findByRole('radio', { name: /^Sve/ }));
    go('#/atlas/tundra/upoznaj/1');
    await screen.findByText(`1 / ${tundra.length}`);
  });

  it('opens for the biomes chosen on the start screen: tundra, then taiga, each once, best-known first', async () => {
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: 'Nijedan' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'Tundra' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'Tajga' }));
    await userEvent.click(screen.getByRole('link', { name: 'Upoznaj životinje' }));
    const expected = meetList(catalog.species, ORDER, ['tundra', 'tajga'], 'core');
    expect(ORDER.indexOf('tundra')).toBeLessThan(ORDER.indexOf('tajga'));
    expect(await walkToEnd()).toEqual(expected.map((s) => s.name));
    expect(new Set(expected.map((s) => s.id)).size).toBe(expected.length);
  });

  it('opens from a biome page with only that biome, and starts a quiz with it at the end', async () => {
    window.location.hash = '#/atlas/stepe';
    const { container } = render(<App random={seeded(4)} />);
    await userEvent.click(screen.getByRole('link', { name: 'Upoznaj životinje ovog bioma' }));
    await screen.findByText(/^Upoznaj životinje: Stepe/);
    const names = await walkToEnd();
    for (const name of names) {
      const s = catalog.species.find((x) => x.name === name);
      expect(s && livesIn(s, 'stepe')).toBe(true);
    }
    expect(screen.queryByRole('button', { name: 'Dalje' })).not.toBeInTheDocument();
    expect(screen.getByText(/posljednja životinja/)).toBeInTheDocument();
    await expectNoAxeViolations(container);

    await userEvent.click(screen.getByRole('button', { name: 'Počni kviz' }));
    await screen.findByText(/^1 \//);
    const asked = askedSpecies();
    expect(asked && livesIn(asked, 'stepe')).toBe(true);
  });

  it('scores nothing: going through every species leaves the learned set as it was', async () => {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify({ version: 1, learned: ['vuk'] }));
    const before = localStorage.getItem(PROGRESS_KEY);
    window.location.hash = '#/atlas/kopnene-vode/upoznaj/1';
    render(<App />);
    await walkToEnd();
    expect(localStorage.getItem(PROGRESS_KEY)).toBe(before);
  });

  it('keyboard: the right arrow shows the next species and puts focus on its name; left goes back', async () => {
    window.location.hash = '#/atlas/savane/upoznaj/1';
    render(<App />);
    const first = screen.getByRole('heading', { level: 1 }).textContent;
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(position()[0]).toBe(2));
    const h1 = screen.getByRole('heading', { level: 1 });
    expect(h1).not.toHaveTextContent(first ?? '');
    await waitFor(() => expect(h1).toHaveFocus());
    expect(window.location.hash).toBe('#/atlas/savane/upoznaj/2');
    await userEvent.keyboard('{ArrowLeft}');
    await waitFor(() => expect(position()[0]).toBe(1));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(first ?? '');
    // No "Nazad" before the first species.
    expect(screen.queryByRole('button', { name: 'Nazad' })).not.toBeInTheDocument();
  });

  it('the buttons move too, and the translation is hidden again on the next species', async () => {
    window.location.hash = '#/atlas/pustinje/upoznaj/1';
    const { container } = render(<App />);
    await userEvent.click(screen.getByRole('button', { name: 'Prikaži prevod' }));
    expect(container.querySelector('.translated-names')).not.toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Dalje' }));
    await waitFor(() => expect(position()[0]).toBe(2));
    expect(container.querySelector('.translated-names')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Nazad' }));
    await waitFor(() => expect(position()[0]).toBe(1));
  });

  it('with no biome chosen it says so and links to the start', async () => {
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: 'Nijedan' }));
    await userEvent.click(screen.getByRole('link', { name: 'Upoznaj životinje' }));
    expect(await screen.findByText('Nije izabran nijedan biom.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Izaberi biome' })).toHaveAttribute('href', '#/');
  });

  it('an unknown biome is not found', () => {
    window.location.hash = '#/atlas/mjesec/upoznaj/1';
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Ova stranica ne postoji.');
  });
});

describe('"Upoznaj životinje", photo lightbox', () => {
  it('opens the photo, keeps the arrow keys for itself, and follows the translation of the page', async () => {
    window.location.hash = '#/atlas/stepe/upoznaj/1';
    render(<App />);
    const first = screen.getByRole('heading', { level: 1 }).textContent ?? '';
    await userEvent.click(screen.getByRole('button', { name: `Uvećaj fotografiju: ${first}` }));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent('Foto:');
    await userEvent.keyboard('{ArrowRight}');
    expect(dialog.querySelector('.translated-names')).toBeNull();
    expect(within(dialog).queryByRole('button', { name: 'Prikaži prevod' })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: /Zatvori/ }));
    expect(position()[0]).toBe(1);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(first);

    await userEvent.click(screen.getByRole('button', { name: 'Prikaži prevod' }));
    await userEvent.click(screen.getByRole('button', { name: `Uvećaj fotografiju: ${first}` }));
    expect(screen.getByRole('dialog').querySelector('.translated-names')).not.toBeNull();
    await userEvent.click(screen.getByRole('button', { name: /Zatvori/ }));
    await userEvent.keyboard('{ArrowRight}');
    expect(position()[0]).toBe(2);
    expect(document.querySelector('.meet .translated-names')).toBeNull();
  });
});
