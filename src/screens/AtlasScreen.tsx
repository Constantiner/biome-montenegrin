import { catalog, speciesOfBiome } from '../content/catalog';
import { BIOME_GROUPS } from '../content/types';
import { t } from '../texts';

/** All twelve biomes in their groups, with regional names; each opens its page. */
export function AtlasScreen() {
  return (
    <div className="atlas">
      <h1>{t.atlas.title}</h1>
      <p className="lead">{t.atlas.intro}</p>
      {BIOME_GROUPS.map((group) => (
        <section key={group} className="atlas__group" aria-labelledby={`atlas-${group}`}>
          <h2 id={`atlas-${group}`}>
            {t.groups[group]}
            {group === 'zonalni' && <span className="muted"> ({t.zonalHint})</span>}
          </h2>
          <ul className="atlas__list">
            {catalog.biomes
              .filter((b) => b.group === group)
              .map((b) => (
                <li key={b.id}>
                  <a className="atlas__biome" href={`#/atlas/${b.id}`}>
                    <span className="swatch swatch--large" data-biome={b.id} aria-hidden="true" />
                    <span className="atlas__biome-text">
                      <span className="atlas__biome-name">{b.name}</span>
                      <span className="atlas__biome-regional">
                        {b.regionalNames.map((r) => r.name).join(', ')}
                      </span>
                    </span>
                    <span className="atlas__count">
                      {t.atlas.species(speciesOfBiome(b.id).length)}
                    </span>
                  </a>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
