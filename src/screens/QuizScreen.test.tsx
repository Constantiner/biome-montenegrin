import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useReducer } from 'react';
import { describe, expect, it } from 'vitest';
import { findSpecies } from '../content/catalog';
import { quizReducer, startRound } from '../quiz/reducer';
import { expectNoAxeViolations } from '../test/axe';
import { QuizScreen } from './QuizScreen';

// Two steppe species: saiga, then the American bison.
const QUESTIONS = [
  { speciesId: 'sajga', biome: 'stepe' as const },
  { speciesId: 'bizon', biome: 'stepe' as const },
];

function Harness() {
  const [state, dispatch] = useReducer(quizReducer, QUESTIONS, startRound);
  return (
    <QuizScreen
      state={state}
      onChoose={(biome) => dispatch({ type: 'choose', biome })}
      onNext={() => dispatch({ type: 'next' })}
    />
  );
}

const saiga = findSpecies('sajga');

describe('QuizScreen', () => {
  it('shows the photo, both names and the question, and gives nothing away', async () => {
    const { container } = render(<Harness />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Sajga');
    expect(screen.getByText(saiga?.scientificName ?? '')).toBeInTheDocument();
    expect(screen.getByText('U kom biomu živi?')).toBeInTheDocument();
    expect(screen.getByRole('img')).toHaveAccessibleName('Fotografija: Sajga');
    expect(screen.getByText('1 / 2')).toBeInTheDocument();
    expect(screen.queryByText(saiga?.explanation ?? '')).not.toBeInTheDocument();
    expect(screen.queryByText(/Tačno|Netačno/)).not.toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('a right answer is marked green with check and "Tačno", congratulated and explained', async () => {
    const { container } = render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: /Stepe/ }));
    const option = screen.getByRole('button', { name: /Stepe/ });
    expect(option).toHaveClass('is-right');
    expect(option).toHaveTextContent('Tačno');
    expect(screen.getByRole('heading', { level: 2, name: /Tačno\. Bravo!/ })).toBeInTheDocument();
    expect(screen.getByText(saiga?.explanation ?? '')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Tačno. Biom: Stepe.');
    expect(screen.getByText(/^Foto:/)).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('a wrong answer marks the choice red and the right biome green, and is announced', async () => {
    render(<Harness />);
    await userEvent.keyboard('7'); // Savane
    expect(screen.getByRole('button', { name: /Savane/ })).toHaveClass('is-wrong');
    expect(screen.getByRole('button', { name: /Savane/ })).toHaveTextContent('Netačno');
    expect(screen.getByRole('button', { name: /Stepe/ })).toHaveClass('is-right');
    expect(screen.getByRole('status')).toHaveTextContent(
      'Netačno. Izabrao si Savane. Tačan odgovor je Stepe.',
    );
    expect(screen.getByText(saiga?.explanation ?? '')).toBeInTheDocument();
  });

  it('a second choice is ignored', async () => {
    render(<Harness />);
    await userEvent.keyboard('7');
    await userEvent.keyboard('4');
    await userEvent.click(screen.getByRole('button', { name: /Tundra/ }));
    expect(screen.getByRole('button', { name: /Savane/ })).toHaveClass('is-wrong');
    expect(screen.getByRole('button', { name: /Tundra/ })).not.toHaveClass('is-wrong');
    expect(screen.getByRole('status')).toHaveTextContent('Izabrao si Savane');
  });

  it('Enter moves to the next question with no biome marked', async () => {
    render(<Harness />);
    await userEvent.keyboard('4');
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Američki bizon');
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
    expect(document.querySelector('.is-right, .is-wrong')).toBeNull();
  });

  it('a photo that cannot load is replaced by a placeholder and the question still works', async () => {
    render(<Harness />);
    fireEvent.error(screen.getByRole('img'));
    const placeholder = screen.getByRole('img', { name: 'Fotografija: Sajga' });
    expect(placeholder).toHaveTextContent('Fotografija nije dostupna');
    await userEvent.keyboard('4');
    expect(screen.getByRole('button', { name: /Stepe/ })).toHaveClass('is-right');
  });
});
