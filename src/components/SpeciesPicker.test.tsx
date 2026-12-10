import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../test/axe';
import { SpeciesPicker } from './SpeciesPicker';

const OPTIONS = ['lav', 'sjeverni-jelen', 'dromedar', 'orangutan'];

describe('SpeciesPicker', () => {
  it('shows four species as buttons named by the species, with keys 1 to 4', async () => {
    const onPick = vi.fn();
    const { container } = render(<SpeciesPicker options={OPTIONS} answer={null} onPick={onPick} />);
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(4);
    expect(buttons[1]).toHaveAccessibleName(/Sjeverni jelen/);
    expect(buttons[1]).toHaveAttribute('aria-keyshortcuts', '2');
    await userEvent.click(buttons[1] as HTMLElement);
    expect(onPick).toHaveBeenCalledWith('sjeverni-jelen');
    await expectNoAxeViolations(container);
  });

  it('once answered: locked, marks the right and the picked species, shows biomes and credits', async () => {
    const onPick = vi.fn();
    const { container } = render(
      <SpeciesPicker
        options={OPTIONS}
        answer={{ right: 'sjeverni-jelen', picked: 'lav' }}
        onPick={onPick}
      />,
    );
    const card = (id: string) => container.querySelector(`[data-option="${id}"]`) as HTMLElement;
    expect(card('lav')).toHaveTextContent('Netačno');
    expect(card('lav')).toHaveClass('is-wrong');
    expect(card('sjeverni-jelen')).toHaveTextContent('tačan odgovor');
    expect(card('lav')).toHaveTextContent('Savane');
    expect(card('sjeverni-jelen')).toHaveTextContent(/Tundra.*glavni biom.*Tajga/);
    expect(within(card('dromedar')).getByText(/^Foto:/)).toBeInTheDocument();
    await userEvent.click(screen.getAllByRole('button')[0] as HTMLElement);
    expect(onPick).not.toHaveBeenCalled();
    await expectNoAxeViolations(container);
  });

  it('once answered, lists the primary biome of a species first', () => {
    const { container } = render(
      <SpeciesPicker
        options={['lav', 'mrki-medvjed', 'dromedar', 'orangutan']}
        answer={{ right: 'lav', picked: 'lav' }}
        onPick={vi.fn()}
      />,
    );
    const bear = container.querySelector('[data-option="mrki-medvjed"] .species-choice__biomes');
    expect(bear).toHaveTextContent(/^\s*Tajga\s*glavni biom\s*Tundra.*Listopadne.*Visokoplaninski/);
  });
});
