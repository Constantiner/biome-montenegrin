import { useEffect, useRef, useState } from 'react';
import type { SpeciesNames } from '../content/types';
import { t } from '../texts';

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
    if (focusOnMount.current) ref.current?.focus({ preventScroll: true });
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

/**
 * A button that reveals the Russian and English name of one species. It remembers nothing:
 * render it with a `key` of the species or question so every new one starts hidden.
 */
export function RevealNames({ names }: { names: SpeciesNames }) {
  const [shown, setShown] = useState(false);
  return shown ? (
    <TranslatedNames names={names} focus />
  ) : (
    <RevealButton onReveal={() => setShown(true)} />
  );
}
