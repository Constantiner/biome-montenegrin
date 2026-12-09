import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../test/axe';
import { RevealNames } from './RevealNames';

const WOLF = { ru: 'Волк', en: 'Wolf' };

describe('RevealNames', () => {
  it('hides the names until "Prikaži prevod" is pressed', async () => {
    const { container } = render(<RevealNames names={WOLF} />);
    expect(screen.queryByText('Волк')).not.toBeInTheDocument();
    expect(screen.queryByText('Wolf')).not.toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('shows both names with their languages and no labels, and takes focus', async () => {
    const { container } = render(<RevealNames names={WOLF} />);
    await userEvent.click(screen.getByRole('button', { name: 'Prikaži prevod' }));
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByText('Волк')).toHaveAttribute('lang', 'ru');
    expect(screen.getByText('Wolf')).toHaveAttribute('lang', 'en');
    const names = container.querySelector('.translated-names');
    expect(names).toHaveTextContent(/^Волк Wolf$/);
    expect(names).toHaveFocus();
    await expectNoAxeViolations(container);
  });

  it('starts hidden again under a new key', async () => {
    const { rerender } = render(<RevealNames key="a" names={WOLF} />);
    await userEvent.click(screen.getByRole('button', { name: 'Prikaži prevod' }));
    rerender(<RevealNames key="b" names={{ ru: 'Лиса', en: 'Red fox' }} />);
    expect(screen.queryByText('Лиса')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Prikaži prevod' })).toBeInTheDocument();
  });
});
