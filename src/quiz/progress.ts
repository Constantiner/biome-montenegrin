/**
 * Learning progress on this device: the ids of species answered correctly at the first
 * attempt. Stored under a versioned key; anything unreadable is treated as no progress.
 */
export const PROGRESS_KEY = 'biomi.progress.v1';

interface StoredProgress {
  version: 1;
  learned: string[];
}

export function readProgress(storage: Storage = localStorage): Set<string> {
  try {
    const raw = storage.getItem(PROGRESS_KEY);
    if (!raw) return new Set();
    const data = JSON.parse(raw) as Partial<StoredProgress> | null;
    if (!data || data.version !== 1 || !Array.isArray(data.learned)) return new Set();
    return new Set(data.learned.filter((x): x is string => typeof x === 'string'));
  } catch {
    return new Set();
  }
}

export function writeProgress(learned: ReadonlySet<string>, storage: Storage = localStorage): void {
  const data: StoredProgress = { version: 1, learned: [...learned].sort() };
  try {
    storage.setItem(PROGRESS_KEY, JSON.stringify(data));
  } catch {
    // Storage full or unavailable: progress lasts for this visit only.
  }
}

export function resetProgress(storage: Storage = localStorage): void {
  try {
    storage.removeItem(PROGRESS_KEY);
  } catch {
    // Nothing stored that could be removed.
  }
}
