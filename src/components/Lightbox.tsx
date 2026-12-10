import { useEffect, useRef, type KeyboardEvent, type MouseEvent } from 'react';
import { catalog, photoPath } from '../content/catalog';
import type { Species } from '../content/types';
import { t } from '../texts';
import { Credit } from './Credit';
import { ChevronIcon, CrossIcon } from './Icons';
import { TranslatedNames } from './RevealNames';

export interface LightboxProps {
  /** The photos of the page, in page order; photos that failed to load are left out. */
  species: readonly Species[];
  /** Which of them is shown. */
  index: number;
  onStep: (index: number) => void;
  onClose: () => void;
  /** The Russian and English names are revealed on the page behind: shown here too. */
  revealed: boolean;
  /** False while the photo belongs to an unanswered question: no author and licence yet. */
  showCredit: boolean;
}

/**
 * The whole photo of a species, fitted to the window, in a native modal dialog: the browser
 * keeps focus inside, makes the page behind inert and closes it on Escape. It shows the names
 * (the translations only as revealed on the page, with no button of its own) and, when allowed,
 * the credit, never a biome. The close button sits in the top right corner, over the photo if
 * the photo reaches it. Several photos can be stepped through with the
 * buttons and the arrow keys. It has no address of its own.
 */
export function Lightbox({ species, index, onStep, onClose, revealed, showCredit }: LightboxProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const current = species[index];
  const total = species.length;
  const several = total > 1;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    closeRef.current?.focus();
    return () => dialog.close();
  }, []);

  if (!current) return null;
  const credit = catalog.credits[current.id];

  function step(to: number) {
    if (to >= 0 && to < total) onStep(to);
  }

  function onKeyDown(e: KeyboardEvent<HTMLDialogElement>) {
    if (!several || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      step(index + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      step(index - 1);
    }
  }

  // A press on the dialog itself, outside the photo and its controls.
  function onClick(e: MouseEvent<HTMLDialogElement>) {
    if (e.target === e.currentTarget) onClose();
  }

  return (
    // The dialog handles its own keys; a press outside its content closes it like "Zatvori".
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={ref}
      className="lightbox"
      aria-label={t.lightbox.label(current.name)}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onKeyDown={onKeyDown}
      onClick={onClick}
    >
      <button
        ref={closeRef}
        type="button"
        className="lightbox__close"
        aria-label={t.lightbox.close}
        onClick={onClose}
      >
        <CrossIcon />
      </button>
      <img
        key={current.id}
        className="lightbox__photo"
        src={photoPath(current.id)}
        width={credit?.width}
        height={credit?.height}
        alt={t.species.photo(current.name)}
        decoding="async"
      />
      <div className="lightbox__caption" aria-live="polite">
        <p className="lightbox__name">{current.name}</p>
        <p className="lightbox__scientific">
          <i lang="la">{current.scientificName}</i>
        </p>
        {revealed && <TranslatedNames names={current.names} className="lightbox__names" />}
        {showCredit && <Credit credit={credit} />}
      </div>
      {several && (
        <nav className="lightbox__nav" aria-label={t.lightbox.navLabel}>
          <button
            type="button"
            className="lightbox__button"
            aria-label={t.lightbox.previous}
            aria-disabled={index === 0 || undefined}
            onClick={() => step(index - 1)}
          >
            <ChevronIcon direction="left" />
          </button>
          <span className="lightbox__position">
            <span aria-hidden="true">{t.lightbox.position(index + 1, total)}</span>
            <span className="visually-hidden">{t.lightbox.positionLabel(index + 1, total)}</span>
          </span>
          <button
            type="button"
            className="lightbox__button"
            aria-label={t.lightbox.next}
            aria-disabled={index === total - 1 || undefined}
            onClick={() => step(index + 1)}
          >
            <ChevronIcon direction="right" />
          </button>
        </nav>
      )}
    </dialog>
  );
}
