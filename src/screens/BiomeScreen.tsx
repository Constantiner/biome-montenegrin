import { useEffect, useRef, useState } from 'react';
import { atlasSpecies, catalog } from '../content/catalog';
import { Lightbox } from '../components/Lightbox';
import { EnlargeButton, Photo } from '../components/Photo';
import { useLightbox } from '../components/useLightbox';
import { RevealButton } from '../components/RevealNames';
import { isMultiBiome } from '../content/types';
import { isDialogOpen } from '../components/dialog';
import { t } from '../texts';

export function BiomeScreen({ biomeId }: { biomeId: string }) {
  // The biome whose translations are shown; another biome, or a new visit, starts hidden.
  const [revealedFor, setRevealedFor] = useState<string | null>(null);
  const revealed = revealedFor === biomeId;
  const gridRef = useRef<HTMLUListElement>(null);

  // The button is gone once pressed: continue at the first card, which now has its names.
  useEffect(() => {
    // Revealed from the lightbox: focus stays in the dialog.
    if (revealed && !isDialogOpen())
      gridRef.current?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true });
  }, [revealed]);

  const biome = catalog.biomes.find((b) => b.id === biomeId);
  const species = biome ? atlasSpecies(biome.id) : [];
  const lightbox = useLightbox(species, biomeId);
  if (!biome) return null;
  const reveal = () => setRevealedFor(biome.id);
  return (
    <div className="biome">
      <p className="backlink">
        <a href="#/atlas">{t.atlas.back}</a>
      </p>
      <h1 className="biome__title">
        <span className="swatch swatch--large" data-biome={biome.id} aria-hidden="true" />
        {biome.name}
      </h1>
      <p className="lead">{biome.description}</p>
      <p className="biome__meet">
        <a className="button button--quiet" href={`#/atlas/${biome.id}/upoznaj/1`}>
          {t.meet.biomeLink}
        </a>
      </p>

      <h2>{t.atlas.regionalNames}</h2>
      <dl className="regional">
        {biome.regionalNames.map((r) => (
          <div key={r.name} className="regional__item">
            <dt>{r.name}</dt>
            <dd>{r.region}</dd>
          </div>
        ))}
      </dl>

      <h2>{t.atlas.animals}</h2>
      {!revealed && (
        <p className="biome__translate">
          <RevealButton onReveal={reveal} />
        </p>
      )}
      <ul ref={gridRef} className="species-grid">
        {species.map((s) => (
          <li key={s.id} data-species={s.id} className="species-grid__item">
            <a className="species-card" href={`#/atlas/${biome.id}/${s.id}`}>
              <Photo
                key={s.id}
                species={s}
                lazy
                className="species-card__photo"
                onError={() => lightbox.onPhotoError(s.id)}
              />
              <span className="species-card__name">{s.name}</span>
              <i lang="la" className="species-card__scientific">
                {s.scientificName}
              </i>
              {revealed && (
                <span className="species-card__names">
                  <span lang="ru">{s.names.ru}</span> <span lang="en">{s.names.en}</span>
                </span>
              )}
              {isMultiBiome(s) && <span className="species-card__multi">{t.atlas.multiBiome}</span>}
            </a>
            {lightbox.canOpen(s.id) && (
              <EnlargeButton species={s} onOpen={() => lightbox.open(s.id)} />
            )}
          </li>
        ))}
      </ul>
      {lightbox.props && (
        <Lightbox {...lightbox.props} revealed={revealed} onReveal={reveal} showCredit />
      )}
    </div>
  );
}
