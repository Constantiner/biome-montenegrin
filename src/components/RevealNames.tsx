import { useEffect, useRef } from 'react';
import type { SpeciesNames } from '../content/types';
import { t } from '../texts';
import { isDialogOpen } from './dialog';

/**
 * The Russian and the English name, each marked with its language. No labels: the scripts
 * tell them apart. `focus` moves focus here as the names appear, in place of the button that
 * revealed them.
 */
export function TranslatedNames({
  names,
  focus = false,
  className = '',
}: {
  names: SpeciesNames;
  focus?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  // Only as the names appear: later renders of the question must not pull focus back here.
  const focusOnMount = useRef(focus);
  useEffect(() => {
    const el = ref.current;
    // Names revealed from the lightbox also appear on the page behind: leave focus in the dialog.
    if (focusOnMount.current && el && (el.closest('dialog') || !isDialogOpen()))
      el.focus({ preventScroll: true });
  }, []);
  return (
    <p ref={ref} className={`translated-names ${className}`} tabIndex={focus ? -1 : undefined}>
      <span lang="ru">{names.ru}</span> <span lang="en">{names.en}</span>
    </p>
  );
}

/** The "Prikaži prevod" button. */
export function RevealButton({ onReveal }: { onReveal: () => void }) {
  return (
    <button type="button" className="button button--quiet reveal-button" onClick={onReveal}>
      {t.species.showTranslation}
    </button>
  );
}
