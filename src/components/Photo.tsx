import { useState } from 'react';
import { photoPath } from '../content/catalog';
import type { Species } from '../content/types';
import { t } from '../texts';

interface Props {
  species: Species;
  className?: string;
  lazy?: boolean;
  /** The species is already named next to the photo (a card button): no text alternative. */
  decorative?: boolean;
}

/**
 * Species photo with a neutral text alternative (the name only, never the biome).
 * If the file cannot be shown, a placeholder with the name keeps the screen usable.
 * Give it key={species.id} so the error state resets for the next species.
 */
export function Photo({ species, className = '', lazy = false, decorative = false }: Props) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div
        className={`photo photo--missing ${className}`}
        {...(decorative
          ? { 'aria-hidden': true }
          : { role: 'img', 'aria-label': t.species.photo(species.name) })}
      >
        <span>{species.name}</span>
        <small>{t.species.photoMissing}</small>
      </div>
    );
  }
  return (
    <img
      className={`photo ${className}`}
      src={photoPath(species.id)}
      alt={decorative ? '' : t.species.photo(species.name)}
      width={960}
      height={640}
      loading={lazy ? 'lazy' : 'eager'}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}
