import { catalog, findSpecies, getBiome } from '../content/catalog';
import { Credit } from '../components/Credit';
import { MontenegroMark } from '../components/MontenegroMark';
import { Photo } from '../components/Photo';
import { RevealNames } from '../components/RevealNames';
import { isMultiBiome, livesIn } from '../content/types';
import { t } from '../texts';

export function SpeciesScreen({ biomeId, speciesId }: { biomeId: string; speciesId: string }) {
  const species = findSpecies(speciesId);
  if (!species || !livesIn(species, biomeId)) return null;
  // The biome the page was opened from: the way back leads there.
  const biome = getBiome(biomeId);
  const several = isMultiBiome(species);
  return (
    <article className="species">
      <p className="backlink">
        <a href={`#/atlas/${biome.id}`}>{t.atlas.backToBiome(biome.name)}</a>
      </p>
      <Photo key={species.id} species={species} className="species__photo" />
      <h1 className="species__name">{species.name}</h1>
      <p className="species__scientific">
        <i lang="la">{species.scientificName}</i>
      </p>
      <RevealNames key={`names-${species.id}`} names={species.names} />
      <dl className="species__facts">
        <div>
          <dt>{several ? t.atlas.biomes : t.atlas.biome}</dt>
          <dd>
            <ul className="species__biomes">
              {species.biomes.map((id) => (
                <li key={id}>
                  <span className="swatch" data-biome={id} aria-hidden="true" />{' '}
                  <a href={`#/atlas/${id}`}>{getBiome(id).name}</a>
                  {several && species.primaryBiome === id && (
                    <span className="biome-tag">{t.quiz.primary}</span>
                  )}
                </li>
              ))}
            </ul>
          </dd>
        </div>
        <div>
          <dt>{t.atlas.animalClass}</dt>
          <dd>{t.classes[species.animalClass]}</dd>
        </div>
      </dl>
      {species.inMontenegro && <MontenegroMark />}
      <p className="species__explanation">{species.explanation}</p>
      <Credit credit={catalog.credits[species.id]} />
      <p className="credit">
        {t.atlas.habitatSource}:{' '}
        <a href={species.habitatSource.url} target="_blank" rel="noopener noreferrer">
          {species.habitatSource.title}
        </a>
      </p>
    </article>
  );
}
