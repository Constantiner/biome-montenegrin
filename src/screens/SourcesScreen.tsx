import { catalog, speciesOfBiome } from '../content/catalog';
import { t } from '../texts';

export const REPOSITORY_URL = 'https://github.com/Constantiner/biome-montenegrin';

export function SourcesScreen() {
  return (
    <div className="info">
      <h1>{t.info.title}</h1>
      <p className="lead">{t.info.sourcesIntro}</p>
      <h2>{t.info.generalTitle}</h2>
      <ul className="info__list">
        {t.info.general.map((s) => (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noopener noreferrer">
              {s.title}
            </a>
            <span className="muted">, {s.note}</span>
          </li>
        ))}
      </ul>
      <p>
        <a href="#/fotografije">{t.info.creditsTitle}</a>
      </p>
      <h2>{t.info.habitatSourcesTitle}</h2>
      {catalog.biomes.map((b) => (
        <section key={b.id} aria-labelledby={`izvori-${b.id}`}>
          <h3 id={`izvori-${b.id}`}>
            <span className="swatch" data-biome={b.id} aria-hidden="true" /> {b.name}
          </h3>
          <ul className="info__list info__list--compact">
            {speciesOfBiome(b.id).map((s) => (
              <li key={s.id}>
                {s.name}:{' '}
                <a href={s.habitatSource.url} target="_blank" rel="noopener noreferrer">
                  {s.habitatSource.title}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <h2>{t.info.codeTitle}</h2>
      <p>
        {t.info.codeText}{' '}
        <a href={REPOSITORY_URL} target="_blank" rel="noopener noreferrer">
          {t.info.codeLink}
        </a>
      </p>
    </div>
  );
}
