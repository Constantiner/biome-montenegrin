import { catalog } from '../content/catalog';
import { homeBiome } from '../content/types';
import { t } from '../texts';

/** Every photo with its species, author, licence and source link. */
export function CreditsScreen() {
  return (
    <div className="info">
      <h1>{t.info.creditsTitle}</h1>
      <p className="lead">{t.info.creditsIntro}</p>
      {catalog.biomes.map((b) => (
        <section key={b.id} aria-labelledby={`foto-${b.id}`}>
          <h2 id={`foto-${b.id}`}>
            <span className="swatch" data-biome={b.id} aria-hidden="true" /> {b.name}
          </h2>
          <ul className="credits">
            {catalog.species
              .filter((s) => homeBiome(s) === b.id)
              .map((s) => {
                const c = catalog.credits[s.id];
                if (!c) return null;
                return (
                  <li key={s.id} data-species={s.id}>
                    <span className="credits__species">{s.name}</span>
                    <span>
                      <span className="visually-hidden">{t.info.creditsColumns.author}: </span>
                      {c.author}
                    </span>
                    <span>
                      <span className="visually-hidden">{t.info.creditsColumns.license}: </span>
                      {c.licenseUrl ? (
                        <a href={c.licenseUrl} target="_blank" rel="noopener noreferrer">
                          {c.license}
                        </a>
                      ) : (
                        c.license
                      )}
                    </span>
                    <a href={c.sourceUrl} target="_blank" rel="noopener noreferrer">
                      {t.species.source}
                      <span className="visually-hidden">: {s.name}</span>
                    </a>
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
    </div>
  );
}
