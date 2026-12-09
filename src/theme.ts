import { useCallback, useSyncExternalStore } from 'react';

export type ThemeChoice = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

/** Same key as the pre-paint script in index.html. */
export const THEME_KEY = 'biomi.theme';

const DARK_QUERY = '(prefers-color-scheme: dark)';

/** Bridge offered by the desktop app's preload script; absent in the browser. */
interface DesktopBridge {
  setTheme?: (choice: ThemeChoice) => void;
}
declare global {
  interface Window {
    biomiDesktop?: DesktopBridge;
  }
}

/** Used only when storage is unavailable (for example in private browsing). */
let unsavedChoice: ThemeChoice | null = null;

export function readThemeChoice(): ThemeChoice {
  if (unsavedChoice) return unsavedChoice;
  try {
    const v = localStorage.getItem(THEME_KEY);
    return v === 'light' || v === 'dark' ? v : 'system';
  } catch {
    return 'system';
  }
}

export function resolveTheme(choice: ThemeChoice, systemDark: boolean): ResolvedTheme {
  if (choice === 'system') return systemDark ? 'dark' : 'light';
  return choice;
}

/** Applies a choice to the page: "Sistem" removes the attribute so the media query decides. */
export function applyThemeChoice(choice: ThemeChoice): void {
  const root = document.documentElement;
  if (choice === 'system') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', choice);
  window.biomiDesktop?.setTheme?.(choice);
}

const listeners = new Set<() => void>();

function systemDark(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia(DARK_QUERY).matches;
}

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange);
  const mq = typeof window.matchMedia === 'function' ? window.matchMedia(DARK_QUERY) : null;
  mq?.addEventListener('change', onChange);
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_KEY) {
      applyThemeChoice(readThemeChoice());
      onChange();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(onChange);
    mq?.removeEventListener('change', onChange);
    window.removeEventListener('storage', onStorage);
  };
}

/** Snapshot as a primitive string, so useSyncExternalStore compares by value. */
function snapshot(): string {
  return `${readThemeChoice()}|${systemDark() ? 'dark' : 'light'}`;
}

export function setThemeChoice(choice: ThemeChoice): void {
  try {
    if (choice === 'system') localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, choice);
    unsavedChoice = null;
  } catch {
    // Storage is unavailable; the choice still applies for this visit.
    unsavedChoice = choice;
  }
  applyThemeChoice(choice);
  listeners.forEach((l) => l());
}

/** The stored choice and the theme actually shown, following system changes while open. */
export function useTheme(): {
  choice: ThemeChoice;
  resolved: ResolvedTheme;
  setChoice: (c: ThemeChoice) => void;
} {
  const snap = useSyncExternalStore(subscribe, snapshot, snapshot);
  const [choice, system] = snap.split('|') as [ThemeChoice, ResolvedTheme];
  const setChoice = useCallback((c: ThemeChoice) => setThemeChoice(c), []);
  return { choice, resolved: resolveTheme(choice, system === 'dark'), setChoice };
}
