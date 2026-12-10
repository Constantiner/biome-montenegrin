import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../App';
import { atlasSpecies, catalog, findSpecies, speciesOfBiome } from '../content/catalog';
import { expectNoAxeViolations } from '../test/axe';
import { mockSystemTheme } from '../test/matchMedia';
import { answerAndNext } from '../test/quiz';
import { seeded } from '../test/random';
import { REPOSITORY_URL } from './SourcesScreen';
import { homeBiome } from '../content/types';

function go(hash: string) {
  act(() => {
    window.location.hash = hash;
  });
}

beforeEach(() => {
  mockSystemTheme(false);
  window.location.hash = '';
});

describe('atlas', () => {
  it('lists the twelve biomes in groups and opens one with all its species', async () => {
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
    const grid = container.querySelector('.species-grid') as HTMLElement;
    const cards = within(grid).getAllByRole('listitem');
    expect(cards).toHaveLength(speciesOfBiome('stepe').length);
    for (const card of cards) {
      const s = findSpecies(card.dataset.species ?? '');
      expect(within(card).getByRole('img')).toHaveAccessibleName(`Fotografija: ${s?.name}`);
      expect(card).toHaveTextContent(s?.scientificName ?? '?');
    }
    await expectNoAxeViolations(container);
  });

  it('one button on a biome page adds the Russian and English names to every card, for that visit only', async () => {
    window.location.hash = '#/atlas/tundra';
    const { container } = render(<App />);
    const cards = () => [...container.querySelectorAll<HTMLElement>('[data-species]')];
    expect(container.querySelector('.species-card__names')).toBeNull();
    expect(screen.queryByText('Волк')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Prikaži prevod' }));
    expect(screen.queryByRole('button', { name: 'Prikaži prevod' })).not.toBeInTheDocument();
    for (const card of cards()) {
      const s = findSpecies(card.dataset.species ?? '');
      const names = card.querySelector('.species-card__names');
      expect(names).toHaveTextContent(`${s?.names.ru} ${s?.names.en}`);
      expect(names?.querySelector('[lang="ru"]')).toHaveTextContent(s?.names.ru ?? '?');
      expect(names?.querySelector('[lang="en"]')).toHaveTextContent(s?.names.en ?? '?');
    }
    // The first card takes focus in place of the button that disappeared.
    expect(document.activeElement).toBe(cards()[0]?.querySelector('a'));
    await expectNoAxeViolations(container);

    // Another biome starts hidden, and so does the same biome on the next visit.
    go('#/atlas/tajga');
    await screen.findByRole('heading', { level: 1, name: 'Tajga' });
    expect(container.querySelector('.species-card__names')).toBeNull();
    go('#/atlas/tundra/vuk');
    await screen.findByRole('heading', { level: 1, name: 'Vuk' });
    go('#/atlas/tundra');
    await screen.findByRole('heading', { level: 1, name: 'Tundra' });
    expect(container.querySelector('.species-card__names')).toBeNull();
    expect(screen.getByRole('button', { name: 'Prikaži prevod' })).toBeInTheDocument();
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

  it('shows the wolf under each of its biomes, and closing returns to the biome it came from', async () => {
    window.location.hash = '#/atlas/tundra';
    const { container } = render(<App />);
    for (const id of ['tundra', 'tajga', 'listopadne-sume']) {
      go(`#/atlas/${id}`);
      const card = await waitFor(() => {
        const el = container.querySelector('[data-species="vuk"]');
        if (!el) throw new Error(`No wolf in ${id}`);
        return el as HTMLElement;
      });
      expect(card).toHaveTextContent('više bioma');
    }
    // A single-biome species has no mark.
    const single = speciesOfBiome('listopadne-sume').find((s) => s.biomes.length === 1);
    expect(container.querySelector(`[data-species="${single?.id}"]`)).not.toHaveTextContent(
      'više bioma',
    );

    go('#/atlas/tundra/vuk');
    await screen.findByRole('heading', { level: 1, name: 'Vuk' });
    await userEvent.click(screen.getByRole('link', { name: 'Nazad: Tundra' }));
    await screen.findByRole('heading', { level: 1, name: 'Tundra' });
    await waitFor(() =>
      expect(document.activeElement?.closest('[data-species]')).toHaveAttribute(
        'data-species',
        'vuk',
      ),
    );
  });

  it('the species page lists all biomes and tags the primary one', async () => {
    window.location.hash = '#/atlas/tundra/vuk';
    const { container } = render(<App />);
    const term = screen.getByText('Biomi', { selector: 'dt' });
    const biomes = within(term.nextElementSibling as HTMLElement).getAllByRole('listitem');
    expect(biomes.map((li) => li.textContent)).toEqual([
      ' Tajgaglavni biom',
      ' Tundra',
      ' Listopadne šume umjerenog pojasa',
    ]);
    expect(within(biomes[0] as HTMLElement).getByRole('link', { name: 'Tajga' })).toHaveAttribute(
      'href',
      '#/atlas/tajga',
    );
    await expectNoAxeViolations(container);

    // No primary biome: all biomes, no tag.
    go('#/atlas/pustinje/gavran');
    await screen.findByRole('heading', { level: 1, name: 'Gavran' });
    expect(screen.getByRole('link', { name: 'Tundra' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Pustinje i polupustinje' })).toBeInTheDocument();
    expect(screen.queryByText('glavni biom')).not.toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('the species page hides the Russian and English name until "Prikaži prevod" is pressed', async () => {
    window.location.hash = '#/atlas/tundra/vuk';
    const { container } = render(<App />);
    await screen.findByRole('heading', { level: 1, name: 'Vuk' });
    expect(screen.queryByText('Волк')).not.toBeInTheDocument();
    expect(screen.queryByText('Wolf')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Prikaži prevod' }));
    expect(screen.getByText('Волк')).toHaveAttribute('lang', 'ru');
    expect(screen.getByText('Wolf')).toHaveAttribute('lang', 'en');
    expect(container.querySelector('.translated-names')).toHaveTextContent(/^Волк Wolf$/);
    await expectNoAxeViolations(container);

    // The next species starts hidden.
    go('#/atlas/tundra/arkticka-lisica');
    await screen.findByRole('heading', { level: 1, name: /Polarna/ });
    expect(screen.queryByText('Волк')).not.toBeInTheDocument();
    expect(container.querySelector('.translated-names')).toBeNull();
    expect(screen.getByRole('button', { name: 'Prikaži prevod' })).toBeInTheDocument();
  });

  it('marks species living in Montenegro', async () => {
    const local = catalog.species.find((s) => s.inMontenegro);
    window.location.hash = `#/atlas/${local ? homeBiome(local) : ''}/${local?.id}`;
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
      await answerAndNext(n !== 2);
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
      await answerAndNext();
    }
    await waitFor(() => expect(screen.getByText('1 / 1')).toBeInTheDocument());
    await answerAndNext();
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

  it('"Izvori" lists multi-biome species once, with all biomes and the primary marked', () => {
    window.location.hash = '#/izvori';
    const { container } = render(<App />);
    const multi = catalog.species.filter((s) => s.biomes.length > 1);
    expect(container.querySelectorAll('[data-multi-source]')).toHaveLength(multi.length);
    const wolf = container.querySelector('[data-multi-source="vuk"]');
    expect(wolf).toHaveTextContent(/Vuk \(Tajgaglavni biom, Tundra, Listopadne/);
    // Under the biome headings, only single-biome species are listed.
    const tundra = screen.getByRole('region', { name: 'Tundra' });
    expect(tundra).not.toHaveTextContent('Vuk');
  });

  it('"Izvori" links to the source code repository', () => {
    window.location.hash = '#/izvori';
    render(<App />);
    expect(
      screen.getByRole('link', { name: 'github.com/Constantiner/biome-montenegrin' }),
    ).toHaveAttribute('href', REPOSITORY_URL);
  });
});

describe('species page, photo lightbox', () => {
  it('opens the whole photo with names and credit, and returns focus to the photo', async () => {
    window.location.hash = '#/atlas/tundra/vuk';
    const { container } = render(<App />);
    await userEvent.click(screen.getByRole('button', { name: 'Uvećaj fotografiju: Vuk' }));
    const dialog = screen.getByRole('dialog', { name: 'Fotografija: Vuk' });
    expect(dialog).toHaveTextContent('Canis lupus');
    expect(dialog).toHaveTextContent('Foto:');
    expect(dialog).not.toHaveTextContent('Tajga');
    expect(within(dialog).queryByRole('button', { name: 'Sljedeća fotografija' })).toBeNull();
    await expectNoAxeViolations(container);
    expect(within(dialog).queryByText('Wolf')).not.toBeInTheDocument();
    expect(within(dialog).queryByRole('button', { name: 'Prikaži prevod' })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: /Zatvori/ }));
    expect(screen.getByRole('button', { name: 'Uvećaj fotografiju: Vuk' })).toHaveFocus();
    expect(window.location.hash).toBe('#/atlas/tundra/vuk');

    await userEvent.click(screen.getByRole('button', { name: 'Prikaži prevod' }));
    await userEvent.click(screen.getByRole('button', { name: 'Uvećaj fotografiju: Vuk' }));
    expect(within(screen.getByRole('dialog')).getByText('Wolf')).toBeInTheDocument();
  });
});

describe('biome page, photo lightbox', () => {
  it('opens a card photo without leaving the page, steps in grid order and follows the translation of the grid', async () => {
    window.location.hash = '#/atlas/tundra';
    const { container } = render(<App />);
    const list = atlasSpecies('tundra');
    const [first, second, third] = list;
    if (!first || !second || !third) throw new Error('too few species');

    await userEvent.click(
      screen.getByRole('button', { name: `Uvećaj fotografiju: ${first.name}` }),
    );
    expect(window.location.hash).toBe('#/atlas/tundra');
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent(first.name);
    expect(screen.getByText(`Fotografija 1 od ${list.length}`)).toBeInTheDocument();
    await expectNoAxeViolations(container);

    await userEvent.keyboard('{ArrowRight}');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Sljedeća fotografija' }));
    expect(dialog).toHaveTextContent(third.name);
    expect(screen.getByText(`Fotografija 3 od ${list.length}`)).toBeInTheDocument();

    expect(within(dialog).queryByText(third.names.en)).not.toBeInTheDocument();
    expect(within(dialog).queryByRole('button', { name: 'Prikaži prevod' })).toBeNull();
    await userEvent.click(within(dialog).getByRole('button', { name: /Zatvori/ }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: `Uvećaj fotografiju: ${third.name}` })).toHaveFocus();

    // Revealed for the grid: every photo of the lightbox has its names.
    await userEvent.click(screen.getByRole('button', { name: 'Prikaži prevod' }));
    await userEvent.click(
      screen.getByRole('button', { name: `Uvećaj fotografiju: ${second.name}` }),
    );
    expect(within(screen.getByRole('dialog')).getByText(second.names.en)).toBeInTheDocument();
  });

  it('the card link still opens the species page', async () => {
    window.location.hash = '#/atlas/tundra';
    const { container } = render(<App />);
    const first = atlasSpecies('tundra')[0];
    const link = container.querySelector(`[data-species="${first?.id}"] a`) as HTMLElement;
    expect(link).toHaveTextContent(first?.name ?? '?');
    await userEvent.click(link);
    expect(window.location.hash).toBe(`#/atlas/tundra/${first?.id}`);
  });

  it('a photo that fails to load has no enlarge button and the card still works', async () => {
    window.location.hash = '#/atlas/tundra';
    const { container } = render(<App />);
    const first = atlasSpecies('tundra')[0];
    const card = container.querySelector(`[data-species="${first?.id}"]`) as HTMLElement;
    act(() => {
      card.querySelector('img')?.dispatchEvent(new Event('error'));
    });
    expect(card.querySelector('.photo--missing')).not.toBeNull();
    expect(
      within(card).queryByRole('button', { name: /Uvećaj fotografiju/ }),
    ).not.toBeInTheDocument();
    expect(within(card).getByRole('link')).toHaveAttribute('href', `#/atlas/tundra/${first?.id}`);
  });
});
