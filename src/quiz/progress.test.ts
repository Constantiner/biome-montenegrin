import { describe, expect, it } from 'vitest';
import { PROGRESS_KEY, readProgress, resetProgress, writeProgress } from './progress';

describe('progress storage', () => {
  it('starts empty', () => {
    expect(readProgress().size).toBe(0);
  });

  it('survives a restart (written, then read back)', () => {
    writeProgress(new Set(['sajga', 'bizon']));
    expect(readProgress()).toEqual(new Set(['sajga', 'bizon']));
    expect(JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? '')).toEqual({
      version: 1,
      learned: ['bizon', 'sajga'],
    });
  });

  it.each([
    ['not JSON', '{oops'],
    ['wrong version', JSON.stringify({ version: 2, learned: ['x'] })],
    ['wrong shape', JSON.stringify({ version: 1, learned: 'x' })],
    ['null', 'null'],
  ])('treats corrupted data as empty: %s', (_, raw) => {
    localStorage.setItem(PROGRESS_KEY, raw);
    expect(readProgress().size).toBe(0);
  });

  it('drops entries that are not ids', () => {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify({ version: 1, learned: ['ok', 3, null] }));
    expect(readProgress()).toEqual(new Set(['ok']));
  });

  it('reset clears the progress', () => {
    writeProgress(new Set(['sajga']));
    resetProgress();
    expect(readProgress().size).toBe(0);
  });

  it('a storage that throws gives empty progress instead of an error', () => {
    const broken = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
      removeItem: () => {
        throw new Error('blocked');
      },
    } as unknown as Storage;
    expect(readProgress(broken).size).toBe(0);
    expect(() => writeProgress(new Set(['x']), broken)).not.toThrow();
    expect(() => resetProgress(broken)).not.toThrow();
  });
});
