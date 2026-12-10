import { useState } from 'react';
import { Photo } from '../components/Photo';
import { catalog, photoPath, speciesOfBiome } from '../content/catalog';
import { FRAME_RATIO, type Species } from '../content/types';
import './contact-sheet.css';

/** A photo worth a look when framing: it records a framing, or is far from the 3:2 frame. */
export function needsFramingReview(s: Species): boolean {
  if (s.photoFrame !== undefined) return true;
  const credit = catalog.credits[s.id];
  if (!credit?.width || !credit.height) return true;
  return Math.abs(credit.width / credit.height / FRAME_RATIO - 1) > 0.1;
}

/**
 * Development-only page that shows every photo with its names, so a wrong species,
 * a drawing or a museum specimen can be spotted, and so each framing can be checked:
 * the photo as framed in the app next to the whole photo. Not part of the production build.
 */
export default function ContactSheet() {
  const [onlyFraming, setOnlyFraming] = useState(false);
  return (
    <main className="contact-sheet">
      <h1>Photo review (development only)</h1>
      <label className="contact-sheet__filter">
        <input
          type="checkbox"
          checked={onlyFraming}
          onChange={(e) => setOnlyFraming(e.target.checked)}
        />{' '}
        Only photos with a framing or far from 3:2 (more than 10%)
      </label>
      {catalog.biomes.map((biome) => {
        const species = speciesOfBiome(biome.id).filter(
          (s) => !onlyFraming || needsFramingReview(s),
        );
        return (
          <section key={biome.id}>
            <h2>
              {biome.name} ({species.length})
            </h2>
            <ul>
              {species.map((s) => {
                const credit = catalog.credits[s.id];
                return (
                  <li key={s.id} data-review={s.id}>
                    <div className="contact-sheet__pair">
                      <Photo key={s.id} species={s} lazy />
                      <img
                        className="contact-sheet__whole"
                        src={photoPath(s.id)}
                        alt={s.name}
                        loading="lazy"
                      />
                    </div>
                    <strong>{s.name}</strong>
                    <em>{s.scientificName}</em>
                    <small>
                      {s.id} · {credit ? `${credit.width ?? '?'}×${credit.height ?? '?'}` : ''} ·
                      frame: {s.photoFrame === undefined ? 'centre' : String(s.photoFrame)}
                    </small>
                    <small>{credit ? `${credit.license} · ${credit.file}` : 'NEMA PODATAKA'}</small>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </main>
  );
}
