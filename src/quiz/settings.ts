/**
 * The pupil's quiz settings on this device: the level and the round length. Kept apart from
 * learning progress, so resetting progress keeps them. Anything unreadable gives the defaults.
 */
export const SETTINGS_KEY = 'biomi.settings.v1';

/** "core": only core species (level "Osnovno"); "all": every species (level "Sve"). */
export type Level = 'core' | 'all';
export const ROUND_SIZES = [10, 20] as const;
export type RoundSize = (typeof ROUND_SIZES)[number];

export interface Settings {
  level: Level;
  roundSize: RoundSize;
}

export const DEFAULT_SETTINGS: Settings = { level: 'core', roundSize: 20 };

export function readSettings(storage: Storage = localStorage): Settings {
  try {
    const raw = storage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const data = JSON.parse(raw) as { version?: unknown; level?: unknown; roundSize?: unknown };
    if (!data || data.version !== 1) return { ...DEFAULT_SETTINGS };
    return {
      level: data.level === 'all' || data.level === 'core' ? data.level : DEFAULT_SETTINGS.level,
      roundSize: (ROUND_SIZES as readonly unknown[]).includes(data.roundSize)
        ? (data.roundSize as RoundSize)
        : DEFAULT_SETTINGS.roundSize,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function writeSettings(settings: Settings, storage: Storage = localStorage): void {
  try {
    storage.setItem(SETTINGS_KEY, JSON.stringify({ version: 1, ...settings }));
  } catch {
    // Storage full or unavailable: the choice lasts for this visit only.
  }
}
