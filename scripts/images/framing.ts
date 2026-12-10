import type { Species } from '../../src/content/types';

/**
 * Warnings for species whose photo was just replaced while they record a framing: the framing
 * was chosen for the old photo and must be checked on the review page.
 */
export function framingWarnings(replaced: readonly Pick<Species, 'id' | 'photoFrame'>[]): string[] {
  return replaced
    .filter((s) => s.photoFrame !== undefined)
    .map(
      (s) =>
        `${s.id}: photo replaced, but "photoFrame": ${JSON.stringify(s.photoFrame)} was set for the old photo; check it on #/pregled-fotografija`,
    );
}
