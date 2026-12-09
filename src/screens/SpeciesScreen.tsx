import { catalog, findSpecies, getBiome } from '../content/catalog';
import { Credit } from '../components/Credit';
import { MontenegroMark } from '../components/MontenegroMark';
import { Photo } from '../components/Photo';
import { t } from '../texts';

export function SpeciesScreen({ biomeId, speciesId }: { biomeId: string; speciesId: string }) {
  const species = findSpecies(speciesId);
  if (!species || species.biome !== biomeId) return null;
  const biome = getBiome(species.biome);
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
      <dl className="species__facts">
        <div>
          <dt>{t.atlas.biome}</dt>
          <dd>
            <span className="swatch" data-biome={biome.id} aria-hidden="true" />{' '}
            <a href={`#/atlas/${biome.id}`}>{biome.name}</a>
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
