import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../test/axe';
import { RevealButton, TranslatedNames } from './RevealNames';

const WOLF = { ru: 'Волк', en: 'Wolf' };

describe('RevealButton', () => {
  it('is named "Prikaži prevod" and reports the press', async () => {
    const onReveal = vi.fn();
    const { container } = render(<RevealButton onReveal={onReveal} />);
    await userEvent.click(screen.getByRole('button', { name: 'Prikaži prevod' }));
    expect(onReveal).toHaveBeenCalledOnce();
    await expectNoAxeViolations(container);
  });
});

describe('TranslatedNames', () => {
  it('shows both names with their languages and no labels, and takes focus when asked', async () => {
    const { container } = render(<TranslatedNames names={WOLF} focus />);
    expect(screen.getByText('Волк')).toHaveAttribute('lang', 'ru');
    expect(screen.getByText('Wolf')).toHaveAttribute('lang', 'en');
    const names = container.querySelector('.translated-names');
    expect(names).toHaveTextContent(/^Волк Wolf$/);
    expect(names).toHaveFocus();
    await expectNoAxeViolations(container);
  });

  it('does not take focus from an open dialog when it appears on the page behind', () => {
    const dialog = document.createElement('dialog');
    const button = document.createElement('button');
    dialog.append(button);
    document.body.append(dialog);
    dialog.showModal();
    button.focus();
    render(<TranslatedNames names={WOLF} focus />);
    expect(button).toHaveFocus();
    dialog.remove();
  });
});
