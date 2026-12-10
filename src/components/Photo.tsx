import { useState, type CSSProperties } from 'react';
import { catalog, photoPath } from '../content/catalog';
import { FRAME_RATIO, type Species } from '../content/types';
import { t } from '../texts';
import { MagnifierIcon } from './Icons';
import { ENLARGE_ATTR } from './useLightbox';

interface Props {
  species: Species;
  className?: string;
  lazy?: boolean;
  /** The species is already named next to the photo (a card button): no text alternative. */
  decorative?: boolean;
  /** Called when the file cannot be shown and the placeholder takes its place. */
  onError?: () => void;
  /**
   * Makes the photo itself the button that opens it in the lightbox, for a photo that is not
   * inside another control. A placeholder is never a button.
   */
  onOpen?: () => void;
}

/**
 * The CSS `object-position` of a crop at `percent` along the side the 3:2 frame cuts: down a
 * photo taller than the frame, across a wider one. The style object is assigned through the
 * DOM, which the Content Security Policy allows (it blocks only style attributes in markup).
 */
export function cropPosition(percent: number, width: number, height: number): string {
  return width / height < FRAME_RATIO ? `50% ${percent}%` : `${percent}% 50%`;
}

/**
 * Species photo in a 3:2 frame, framed as the species records it (centre crop, crop at a
 * position, or the whole photo over a blurred copy), with a neutral text alternative: the name
 * only, never the biome. If the file cannot be shown, a placeholder with the name keeps the
 * screen usable. Give it key={species.id} so the error state resets for the next species.
 */
export function Photo({
  species,
  className = '',
  lazy = false,
  decorative = false,
  onError,
  onOpen,
}: Props) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span
        className={`photo photo--missing ${className}`}
        {...(decorative
          ? { 'aria-hidden': true }
          : { role: 'img', 'aria-label': t.species.photo(species.name) })}
      >
        <span>{species.name}</span>
        <small>{t.species.photoMissing}</small>
      </span>
    );
  }

  const credit = catalog.credits[species.id];
  const width = credit?.width ?? 960;
  const height = credit?.height ?? 640;
  const frame = species.photoFrame;
  const whole = frame === 'whole';
  const style: CSSProperties | undefined =
    typeof frame === 'number' ? { objectPosition: cropPosition(frame, width, height) } : undefined;
  const common = {
    src: photoPath(species.id),
    width,
    height,
    loading: lazy ? ('lazy' as const) : ('eager' as const),
    decoding: 'async' as const,
  };

  const framed = (
    <span className={`photo ${whole ? 'photo--whole' : ''} ${className}`} data-frame={frame}>
      {whole && <img {...common} className="photo__backdrop" alt="" aria-hidden="true" />}
      <img
        {...common}
        className="photo__img"
        alt={decorative ? '' : t.species.photo(species.name)}
        style={style}
        onError={() => {
          setFailed(true);
          onError?.();
        }}
      />
    </span>
  );
  if (!onOpen) return framed;
  return (
    <button
      type="button"
      className="photo-button"
      aria-label={t.lightbox.open(species.name)}
      {...{ [ENLARGE_ATTR]: species.id }}
      onClick={onOpen}
    >
      {framed}
    </button>
  );
}

/** The corner button that opens the photo of a card (a link or an answer) in the lightbox. */
export function EnlargeButton({ species, onOpen }: { species: Species; onOpen: () => void }) {
  return (
    <button
      type="button"
      className="enlarge-button"
      aria-label={t.lightbox.open(species.name)}
      {...{ [ENLARGE_ATTR]: species.id }}
      onClick={onOpen}
    >
      <MagnifierIcon />
    </button>
  );
}
