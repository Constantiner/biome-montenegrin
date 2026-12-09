import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { ThemeSwitch } from './components/ThemeSwitch';
import { THEME_KEY, readThemeChoice, resolveTheme, useTheme } from './theme';
import { mockSystemTheme } from './test/matchMedia';

function Shown() {
  const { resolved } = useTheme();
  return <output>{resolved}</output>;
}

beforeEach(() => {
  document.documentElement.removeAttribute('data-theme');
});

describe('theme', () => {
  it('resolves a choice against the system setting', () => {
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
  });

  it('follows the system by default: a dark system gives the dark theme', () => {
    mockSystemTheme(true);
    render(
      <>
        <ThemeSwitch />
        <Shown />
      </>,
    );
    expect(screen.getByRole('radio', { name: 'Sistem' })).toBeChecked();
    expect(screen.getByRole('status')).toHaveTextContent('dark');
    expect(document.documentElement).not.toHaveAttribute('data-theme');
  });

  it('switches when the system changes while the app is open', () => {
    const system = mockSystemTheme(false);
    render(<Shown />);
    expect(screen.getByRole('status')).toHaveTextContent('light');
    act(() => system.setDark(true));
    expect(screen.getByRole('status')).toHaveTextContent('dark');
  });

  it('remembers a manual choice over the system setting', async () => {
    mockSystemTheme(false);
    const first = render(
      <>
        <ThemeSwitch />
        <Shown />
      </>,
    );
    await userEvent.click(screen.getByRole('radio', { name: 'Tamna' }));
    expect(localStorage.getItem(THEME_KEY)).toBe('dark');
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    first.unmount();

    // A new start: the stored choice wins over the light system setting.
    document.documentElement.removeAttribute('data-theme');
    render(<Shown />);
    expect(readThemeChoice()).toBe('dark');
    expect(screen.getByRole('status')).toHaveTextContent('dark');
  });

  it('"Sistem" forgets the manual choice', async () => {
    mockSystemTheme(false);
    localStorage.setItem(THEME_KEY, 'dark');
    render(<ThemeSwitch />);
    await userEvent.click(screen.getByRole('radio', { name: 'Sistem' }));
    expect(localStorage.getItem(THEME_KEY)).toBeNull();
    expect(document.documentElement).not.toHaveAttribute('data-theme');
  });

  it('the pre-paint script applies a stored choice before React starts', async () => {
    localStorage.setItem(THEME_KEY, 'light');
    const fs = await import('node:fs');
    const html = fs.readFileSync('index.html', 'utf8');
    const code = /<script id="theme-init">([\s\S]*?)<\/script>/.exec(html)?.[1] ?? '';
    new Function(code)();
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
  });
});
