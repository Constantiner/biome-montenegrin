import { describe, expect, it } from 'vitest';
import { resetProgress } from './progress';
import { DEFAULT_SETTINGS, SETTINGS_KEY, readSettings, writeSettings } from './settings';

describe('settings storage', () => {
  it('starts at level "Osnovno" with rounds of 20', () => {
    expect(readSettings()).toEqual({ level: 'core', roundSize: 20 });
  });

  it('is remembered (written, then read back)', () => {
    writeSettings({ level: 'all', roundSize: 10 });
    expect(readSettings()).toEqual({ level: 'all', roundSize: 10 });
  });

  it.each([
    ['not JSON', '{oops'],
    ['null', 'null'],
    ['wrong version', JSON.stringify({ version: 2, level: 'all', roundSize: 10 })],
  ])('falls back to the defaults on corrupted data: %s', (_, raw) => {
    localStorage.setItem(SETTINGS_KEY, raw);
    expect(readSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it('keeps a valid field when the other one is broken', () => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ version: 1, level: 'all', roundSize: 15 }));
    expect(readSettings()).toEqual({ level: 'all', roundSize: 20 });
  });

  it('survives a reset of learning progress', () => {
    writeSettings({ level: 'all', roundSize: 10 });
    resetProgress();
    expect(readSettings()).toEqual({ level: 'all', roundSize: 10 });
  });
});
