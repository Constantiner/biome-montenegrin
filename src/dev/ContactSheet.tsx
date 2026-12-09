import { catalog, photoPath } from '../content/catalog';
import './contact-sheet.css';

/**
 * Development-only page that shows every photo with its names, so a wrong species,
 * a drawing or a museum specimen can be spotted. Not part of the production build.
 */
export default function ContactSheet() {
  return (
    <main className="contact-sheet">
      <h1>Pregled fotografija (samo u razvoju)</h1>
      {catalog.biomes.map((biome) => {
        const species = catalog.species.filter((s) => s.biome === biome.id);
        return (
          <section key={biome.id}>
            <h2>
              {biome.name} ({species.length})
            </h2>
            <ul>
              {species.map((s) => {
                const credit = catalog.credits[s.id];
                return (
                  <li key={s.id}>
                    <img src={photoPath(s.id)} alt={s.name} loading="lazy" />
                    <strong>{s.name}</strong>
                    <em>{s.scientificName}</em>
                    <small>
                      {s.id} · {credit ? `${credit.license} · ${credit.file}` : 'NEMA PODATAKA'}
                    </small>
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
