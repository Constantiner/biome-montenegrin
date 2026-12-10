import { useCallback, useEffect, useRef, useState } from 'react';
import type { Species } from '../content/types';

export interface LightboxState {
  /** Opens the lightbox at this species. */
  open: (speciesId: string) => void;
  /** Report a photo that failed to load: it gets no enlarge control and stepping skips it. */
  onPhotoError: (speciesId: string) => void;
  /** Whether the photo of this species can be opened. */
  canOpen: (speciesId: string) => boolean;
  /** Props for <Lightbox>, or null while it is closed. */
  props: {
    species: Species[];
    index: number;
    onStep: (index: number) => void;
    onClose: () => void;
  } | null;
}

/** Attribute on every control that opens a photo, holding the species id. */
export const ENLARGE_ATTR = 'data-enlarge';

/**
 * The lightbox of one page: which photo is open, and the photos that failed. `list` is the
 * page's photos in page order; `pageKey` names the page (a question, a species, a biome), so
 * the lightbox counts as closed for any other page without resetting state in an effect.
 * On close, focus goes to the control of the photo shown last, which is scrolled into view.
 */
export function useLightbox(list: readonly Species[], pageKey: string): LightboxState {
  const [opened, setOpened] = useState<{ pageKey: string; id: string } | null>(null);
  const [failed, setFailed] = useState<ReadonlySet<string>>(() => new Set());
  const returnTo = useRef<string | null>(null);

  const items = list.filter((s) => !failed.has(s.id));
  const openId = opened?.pageKey === pageKey ? opened.id : null;
  const index = openId === null ? -1 : items.findIndex((s) => s.id === openId);

  // After the dialog has closed, continue at the control of the photo shown last.
  useEffect(() => {
    if (index >= 0 || returnTo.current === null) return;
    const id = returnTo.current;
    returnTo.current = null;
    const control = document.querySelector<HTMLElement>(`[${ENLARGE_ATTR}="${id}"]`);
    if (!control) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    control.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
    control.focus({ preventScroll: true });
  }, [index]);

  const open = useCallback((id: string) => setOpened({ pageKey, id }), [pageKey]);
  const onPhotoError = useCallback(
    (id: string) => setFailed((prev) => (prev.has(id) ? prev : new Set(prev).add(id))),
    [],
  );

  return {
    open,
    onPhotoError,
    canOpen: (id) => !failed.has(id),
    props:
      index < 0
        ? null
        : {
            species: items,
            index,
            onStep: (i) => {
              const s = items[i];
              if (s) setOpened({ pageKey, id: s.id });
            },
            onClose: () => {
              returnTo.current = items[index]?.id ?? null;
              setOpened(null);
            },
          },
  };
}
