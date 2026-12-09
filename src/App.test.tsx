import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';
import { expectNoAxeViolations } from './test/axe';
import { mockSystemTheme } from './test/matchMedia';

function go(hash: string) {
  act(() => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
}

beforeEach(() => {
  mockSystemTheme(false);
  window.location.hash = '';
});

describe('App frame', () => {
  it('moves between the start, quiz, atlas and information addresses', async () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Kviz: u kom biomu živi?');

    // The quiz address with no round in progress leads back to the start.
    go('#/kviz');
    await waitFor(() => expect(window.location.hash).toBe('#/'));

    await userEvent.click(screen.getByRole('link', { name: 'Atlas' }));
    go(window.location.hash);
    expect(window.location.hash).toBe('#/atlas');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Atlas bioma');
    expect(screen.getByRole('link', { name: 'Atlas' })).toHaveAttribute('aria-current', 'page');

    go('#/izvori');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Izvori');
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();

    go('#/nepostojece');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Ova stranica ne postoji.');
  });

  it('has a skip link, named navigation and a labelled theme switch', () => {
    render(<App />);
    expect(screen.getByRole('link', { name: 'Preskoči na sadržaj' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Glavni meni' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Izgled' })).toBeInTheDocument();
  });

  it('passes the automated accessibility check', async () => {
    const { container } = render(<App />);
    await expectNoAxeViolations(container);
  });
});
