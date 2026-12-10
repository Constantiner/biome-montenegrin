import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { findSpecies } from '../content/catalog';
import type { FirstAnswer, Question, QuizState } from '../quiz/reducer';
import { expectNoAxeViolations } from '../test/axe';
import { ResultsScreen } from './ResultsScreen';

function question(id: string): Question {
  const s = findSpecies(id);
  if (!s) throw new Error(`No species ${id}`);
  return { speciesId: s.id, biomes: s.biomes, primaryBiome: s.primaryBiome };
}

function finished(answers: FirstAnswer[]): QuizState {
  return {
    questions: answers.map((a) => question(a.speciesId)),
    repeats: [],
    stage: 'main',
    index: answers.length - 1,
    status: 'done',
    chosen: [],
    picked: null,
    outcome: null,
    firstAnswers: answers,
  };
}

describe('ResultsScreen', () => {
  const state = finished([
    { speciesId: 'sajga', chosen: ['stepe'], outcome: 'exact' },
    { speciesId: 'bizon', chosen: ['savane'], outcome: 'wrong' },
    { speciesId: 'vuk', chosen: ['tajga'], outcome: 'almost' },
    { speciesId: 'gavran', chosen: ['tundra'], outcome: 'almost' },
  ]);

  it('scores only exact answers and lists "Skoro!" answers with all their biomes', async () => {
    const { container } = render(<ResultsScreen state={state} onNewRound={() => {}} />);
    expect(screen.getByText('1 od 4')).toBeInTheDocument();
    const list = screen.getByRole('list');
    const items = within(list).getAllByRole('listitem');
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveTextContent('Stepe');
    expect(items[0]).not.toHaveTextContent('glavni biom');
    expect(items[1]).toHaveTextContent(/Tajga.*glavni biom.*Tundra.*Listopadne/);
    // No primary biome: no tag.
    expect(items[2]).toHaveTextContent(/Tundra.*Tajga.*Pustinje/);
    expect(items[2]).not.toHaveTextContent('glavni biom');
    await expectNoAxeViolations(container);
  });

  it('links to the primary biome, or the first one when there is none', () => {
    render(<ResultsScreen state={state} onNewRound={() => {}} />);
    expect(screen.getByRole('link', { name: 'Vuk' })).toHaveAttribute('href', '#/atlas/tajga/vuk');
    expect(screen.getByRole('link', { name: 'Gavran' })).toHaveAttribute(
      'href',
      '#/atlas/tundra/gavran',
    );
  });
});
