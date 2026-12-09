/**
 * Suggests Russian and English common names for species, for a person to review.
 * Prints one line per species: id, Montenegrin name, scientific name, then the suggested
 * Russian and English names (marked "?" when taken from a Wikidata label rather than a
 * Wikipedia article, or missing). Nothing is written to the content files.
 * Usage: npm run content:names [-- --missing] [-- --json <file>]
 * See docs/content.md.
 */
import { writeFileSync } from 'node:fs';
import { SPARQL_ENDPOINT, USER_AGENT } from './images/commons';
import { loadAllSpecies } from './load-content';
import { buildNamesQuery, parseNamesQuery, type NameSuggestion } from './names/wikidata';

const args = process.argv.slice(2);
const missingOnly = args.includes('--missing');
const jsonOut = args.includes('--json') ? args[args.indexOf('--json') + 1] : undefined;

async function lookUp(names: string[]): Promise<Map<string, NameSuggestion>> {
  const result = new Map<string, NameSuggestion>();
  for (let i = 0; i < names.length; i += 50) {
    const res = await fetch(SPARQL_ENDPOINT, {
      method: 'POST',
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'application/sparql-results+json',
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({ query: buildNamesQuery(names.slice(i, i + 50)) }).toString(),
    });
    if (!res.ok) throw new Error(`Wikidata: ${res.status} ${res.statusText}`);
    for (const [k, v] of parseNamesQuery(
      (await res.json()) as Parameters<typeof parseNamesQuery>[0],
    ))
      result.set(k, v);
  }
  return result;
}

async function main() {
  const all = await loadAllSpecies();
  const species = missingOnly ? all.filter((s) => !s.names?.ru || !s.names?.en) : all;
  const found = await lookUp(species.map((s) => s.scientificName));
  const out: Record<string, NameSuggestion & { scientificName: string }> = {};
  for (const s of species) {
    const f = found.get(s.scientificName) ?? {};
    out[s.id] = { scientificName: s.scientificName, ...f };
    const show = (v?: string, from?: string) => (v ? `${v}${from === 'label' ? ' ?' : ''}` : '?');
    console.log(
      [s.id, s.name, s.scientificName, show(f.ru, f.ruFrom), show(f.en, f.enFrom)].join(' | '),
    );
  }
  if (jsonOut) writeFileSync(jsonOut, `${JSON.stringify(out, null, 2)}\n`);
  console.log(`content:names: ${species.length} species looked up.`);
}

main().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
