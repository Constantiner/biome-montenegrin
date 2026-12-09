import { useEffect, useRef, useState } from 'react';
import { catalog, speciesOfBiome } from '../content/catalog';
import { Photo } from '../components/Photo';
import { RevealButton } from '../components/RevealNames';
import { isMultiBiome } from '../content/types';
import { t } from '../texts';

export function BiomeScreen({ biomeId }: { biomeId: string }) {
  // The biome whose translations are shown; another biome, or a new visit, starts hidden.
  const [revealedFor, setRevealedFor] = useState<string | null>(null);
  const revealed = revealedFor === biomeId;
  const gridRef = useRef<HTMLUListElement>(null);

  // The button is gone once pressed: continue at the first card, which now has its names.
  useEffect(() => {
    if (revealed) gridRef.current?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true });
  }, [revealed]);

  const biome = catalog.biomes.find((b) => b.id === biomeId);
  if (!biome) return null;
  const species = speciesOfBiome(biome.id);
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
          <RevealButton onReveal={() => setRevealedFor(biome.id)} />
        </p>
      )}
      <ul ref={gridRef} className="species-grid">
        {species.map((s) => (
          <li key={s.id} data-species={s.id}>
            <a className="species-card" href={`#/atlas/${biome.id}/${s.id}`}>
              <Photo key={s.id} species={s} lazy className="species-card__photo" />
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
          </li>
        ))}
      </ul>
    </div>
  );
}
