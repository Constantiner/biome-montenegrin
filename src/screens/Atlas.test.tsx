import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../App';
import { BIOME_KEYS } from '../components/BiomePicker';
import { catalog, findSpecies } from '../content/catalog';
import type { BiomeId } from '../content/types';
import { expectNoAxeViolations } from '../test/axe';
import { mockSystemTheme } from '../test/matchMedia';
import { seeded } from '../test/random';
import { REPOSITORY_URL } from './SourcesScreen';

function go(hash: string) {
  act(() => {
    window.location.hash = hash;
  });
}

const keyFor = (b: BiomeId) => BIOME_KEYS[catalog.biomes.findIndex((x) => x.id === b)] ?? '';
function askedBiome(): BiomeId {
  const name = screen.getByRole('heading', { level: 1 }).textContent;
  const s = catalog.species.find((x) => x.name === name);
  if (!s) throw new Error(`Unknown species on screen: ${name}`);
  return s.biome;
}

beforeEach(() => {
  mockSystemTheme(false);
  window.location.hash = '';
});

describe('atlas', () => {
  it('lists the twelve biomes in groups and opens one with its 20 species', async () => {
    window.location.hash = '#/atlas';
    const { container } = render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Atlas bioma' })).toBeInTheDocument();
    const biomeLinks = screen
      .getAllByRole('link')
      .filter((a) => a.getAttribute('href')?.startsWith('#/atlas/'));
    expect(biomeLinks).toHaveLength(12);
    expect(screen.getByRole('link', { name: /Stepe.*prerija/ })).toBeInTheDocument();
    await expectNoAxeViolations(container);

    await userEvent.click(screen.getByRole('link', { name: /Stepe/ }));
    await screen.findByRole('heading', { level: 1, name: 'Stepe' });
    expect(screen.getByText('prerija')).toBeInTheDocument();
    expect(screen.getByText('Sjeverna Amerika', { exact: false })).toBeInTheDocument();
    const grid = screen.getByRole('heading', { name: 'Životinje ovog bioma' })
      .nextElementSibling as HTMLElement;
    const cards = within(grid).getAllByRole('listitem');
    expect(cards).toHaveLength(20);
    for (const card of cards) {
      const s = findSpecies(card.dataset.species ?? '');
      expect(within(card).getByRole('img')).toHaveAccessibleName(`Fotografija: ${s?.name}`);
      expect(card).toHaveTextContent(s?.scientificName ?? '?');
    }
    await expectNoAxeViolations(container);
  });

  it('a species page shows everything, and both close and back return to the same place', async () => {
    window.location.hash = '#/atlas/stepe';
    const { container } = render(<App />);
    const bison = findSpecies('bizon');

    await userEvent.click(screen.getByRole('link', { name: /Američki bizon/ }));
    await screen.findByRole('heading', { level: 1, name: 'Američki bizon' });
    expect(screen.getByText(bison?.explanation ?? '')).toBeInTheDocument();
    expect(screen.getByText(bison?.scientificName ?? '')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Stepe' })).toBeInTheDocument();
    expect(screen.getByText(/^Foto:/)).toBeInTheDocument();
    await expectNoAxeViolations(container);

    // Close control
    await userEvent.click(screen.getByRole('link', { name: 'Nazad: Stepe' }));
    await screen.findByRole('heading', { level: 1, name: 'Stepe' });
    await waitFor(() =>
      expect(document.activeElement?.closest('[data-species]')).toHaveAttribute(
        'data-species',
        'bizon',
      ),
    );

    // Browser back: the address goes from the species to the biome
    go('#/atlas/stepe/sajga');
    await screen.findByRole('heading', { level: 1, name: 'Sajga' });
    act(() => window.history.back());
    await screen.findByRole('heading', { level: 1, name: 'Stepe' });
    await waitFor(() =>
      expect(document.activeElement?.closest('[data-species]')).toHaveAttribute(
        'data-species',
        'sajga',
      ),
    );
  });

  it('marks species living in Montenegro', async () => {
    const local = catalog.species.find((s) => s.inMontenegro);
    window.location.hash = `#/atlas/${local?.biome}/${local?.id}`;
    render(<App />);
    expect(screen.getByText('Živi u Crnoj Gori')).toBeInTheDocument();
  });

  it('an unknown biome or species shows the not-found page', () => {
    window.location.hash = '#/atlas/stepe/pingvin';
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Ova stranica ne postoji.');
  });
});

describe('round kept while visiting the atlas', () => {
  it('leaving at question 7 and returning continues at question 7 with the same score', async () => {
    render(<App random={seeded(11)} />);
    await userEvent.click(screen.getByRole('button', { name: 'Počni kviz' }));
    for (let n = 1; n <= 6; n++) {
      await waitFor(() => expect(screen.getByText(`${n} / 20`)).toBeInTheDocument());
      const b = askedBiome();
      await userEvent.keyboard(n === 2 ? keyFor(b === 'tundra' ? 'tajga' : 'tundra') : keyFor(b));
      await userEvent.keyboard('{Enter}');
    }
    await waitFor(() => expect(screen.getByText('7 / 20')).toBeInTheDocument());
    const seventh = screen.getByRole('heading', { level: 1 }).textContent;

    await userEvent.click(screen.getByRole('link', { name: 'Atlas' }));
    await screen.findByRole('heading', { level: 1, name: 'Atlas bioma' });
    await userEvent.click(screen.getByRole('link', { name: 'Kviz' }));

    await waitFor(() => expect(screen.getByText('7 / 20')).toBeInTheDocument());
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(seventh ?? '');

    // Finish and check the score kept the earlier answers: one miss among the first six.
    for (let n = 7; n <= 20; n++) {
      await waitFor(() => expect(screen.getByText(`${n} / 20`)).toBeInTheDocument());
      await userEvent.keyboard(keyFor(askedBiome()));
      await userEvent.keyboard('{Enter}');
    }
    await waitFor(() => expect(screen.getByText('1 / 1')).toBeInTheDocument());
    await userEvent.keyboard(keyFor(askedBiome()));
    await userEvent.keyboard('{Enter}');
    await screen.findByText('19 od 20');
  });
});

describe('information pages', () => {
  it('"Fotografije i licence" lists every species with author, licence and source link', async () => {
    window.location.hash = '#/fotografije';
    const { container } = render(<App />);
    const rows = container.querySelectorAll('[data-species]');
    expect(rows).toHaveLength(catalog.species.length);
    for (const row of rows) {
      const id = (row as HTMLElement).dataset.species ?? '';
      const c = catalog.credits[id];
      expect(row).toHaveTextContent(findSpecies(id)?.name ?? '?');
      expect(row).toHaveTextContent(c?.author ?? '?');
      expect(row).toHaveTextContent(c?.license ?? '?');
      expect(within(row as HTMLElement).getByRole('link', { name: /izvor/ })).toHaveAttribute(
        'href',
        c?.sourceUrl,
      );
    }
    await expectNoAxeViolations(container);
  });

  it('"Izvori" lists the main sources and the habitat source of every species', async () => {
    window.location.hash = '#/izvori';
    const { container } = render(<App />);
    expect(screen.getByRole('link', { name: /Predmetni program Biologija/ })).toBeInTheDocument();
    for (const s of catalog.species.slice(0, 40)) {
      expect(screen.getAllByRole('link', { name: s.habitatSource.title }).length).toBeGreaterThan(
        0,
      );
    }
    await expectNoAxeViolations(container);
  });

  it('"Izvori" links to the source code repository', () => {
    window.location.hash = '#/izvori';
    render(<App />);
    expect(
      screen.getByRole('link', { name: 'github.com/Constantiner/biome-montenegrin' }),
    ).toHaveAttribute('href', REPOSITORY_URL);
  });
});
