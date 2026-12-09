/**
 * Research aid for curating species (see docs/content.md, "Rules for choosing species").
 * For every species, single-biome and multi-biome, it reports:
 *  - the habitat tags of its Animal Diversity Web (University of Michigan) account and, for
 *    each biome the species lists, whether the tags support it;
 *  - its Wikidata labels in Serbian (transliterated), Serbo-Croatian, Croatian and Bosnian,
 *    to cross-check the local name;
 *  - its IUCN Red List taxon id.
 * Usage: npx tsx scripts/verify-species.ts [biome-id] [--json report.json] [--file entries.json]
 *   biome-id   only species that list this biome
 *   --file     check the entries of another multi-biome file instead of the content
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { BiomeId, Species } from '../src/content/types';
import { SPARQL_ENDPOINT, USER_AGENT } from './images/commons';
import { flattenSpecies } from '../src/content/species';
import type { MultiBiomeFile } from '../src/content/types';
import { ROOT, loadAllSpecies } from './load-content';

const CACHE = join(ROOT, 'node_modules', '.cache', 'biomi-adw');
const args = process.argv.slice(2);
function option(name: string): string | undefined {
  return args.includes(name) ? args[args.indexOf(name) + 1] : undefined;
}
const jsonOut = option('--json');
const entriesFile = option('--file');
const onlyBiome = args.find((a) => !a.startsWith('--') && a !== jsonOut && a !== entriesFile);

const CYR: Record<string, string> = {
  а: 'a',
  б: 'b',
  в: 'v',
  г: 'g',
  д: 'd',
  ђ: 'đ',
  е: 'e',
  ж: 'ž',
  з: 'z',
  и: 'i',
  ј: 'j',
  к: 'k',
  л: 'l',
  љ: 'lj',
  м: 'm',
  н: 'n',
  њ: 'nj',
  о: 'o',
  п: 'p',
  р: 'r',
  с: 's',
  т: 't',
  ћ: 'ć',
  у: 'u',
  ф: 'f',
  х: 'h',
  ц: 'c',
  ч: 'č',
  џ: 'dž',
  ш: 'š',
};
export function toLatin(s: string): string {
  return [...s]
    .map((ch) => {
      const lower = ch.toLowerCase();
      const t = CYR[lower];
      if (t === undefined) return ch;
      return ch === lower ? t : t.charAt(0).toUpperCase() + t.slice(1);
    })
    .join('');
}

/**
 * ADW evidence for the habitat type of each biome. ADW does not always add the climate zone
 * (temperate or tropical) to its tags, so steppe and savanna, and temperate forest and taiga,
 * are told apart by the species' range, which the curator checks when reading the result.
 */
const SUPPORT: Record<BiomeId, (t: Set<string>) => boolean> = {
  tundra: (t) => t.has('tundra'),
  tajga: (t) => t.has('taiga') || t.has('forest'),
  'listopadne-sume': (t) => t.has('forest'),
  stepe: (t) => t.has('savanna or grassland'),
  mediteranski: (t) => t.has('chaparral') || t.has('scrub forest') || t.has('forest'),
  pustinje: (t) => t.has('desert or dune'),
  savane: (t) => t.has('savanna or grassland'),
  'tropske-kisne-sume': (t) => t.has('rainforest'),
  visokoplaninski: (t) => t.has('mountains') || t.has('savanna or grassland'),
  'polarne-oblasti': (t) => t.has('polar'),
  'mora-i-okeani': (t) =>
    t.has('saltwater or marine') ||
    t.has('pelagic') ||
    t.has('reef') ||
    t.has('benthic') ||
    t.has('coastal'),
  // Marshes, swamps and bogs are freshwater wetlands.
  'kopnene-vode': (t) =>
    t.has('freshwater') ||
    t.has('marsh') ||
    t.has('swamp') ||
    t.has('bog') ||
    t.has('lakes and ponds') ||
    t.has('rivers and streams') ||
    t.has('coastal'),
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function adwTags(scientificName: string): Promise<string[] | null> {
  const slug = scientificName.split(' ').slice(0, 2).join('_');
  mkdirSync(CACHE, { recursive: true });
  const cached = join(CACHE, `${slug}.html`);
  let html: string;
  if (existsSync(cached)) {
    html = readFileSync(cached, 'utf8');
  } else {
    const res = await fetch(`https://animaldiversity.org/accounts/${slug}/`, {
      headers: { 'User-Agent': USER_AGENT },
    });
    html = res.ok ? await res.text() : '';
    writeFileSync(cached, html);
    await sleep(400);
  }
  if (!html.includes('keywords-header')) return null;
  const tags = new Set<string>();
  for (const ul of html.matchAll(/<ul class="keywords[^"]*">([\s\S]*?)<\/ul>/g)) {
    const body = ul[1] ?? '';
    const header = /keywords-header">\s*([\s\S]*?)\s*<\/li>/.exec(body)?.[1]?.trim() ?? '';
    if (!/Habitat Regions|Terrestrial Biomes|Aquatic Biomes|Wetlands/.test(header)) continue;
    for (const a of body.matchAll(/<a [^>]*>\s*([\s\S]*?)\s*<\/a>/g)) {
      if (a[1]) tags.add(a[1].trim().toLowerCase());
    }
  }
  return [...tags];
}

interface Labels {
  sr?: string;
  sh?: string;
  hr?: string;
  bs?: string;
  iucn?: string;
}

async function wikidataLabels(names: string[]): Promise<Map<string, Labels>> {
  const result = new Map<string, Labels>();
  for (let i = 0; i < names.length; i += 60) {
    const values = names
      .slice(i, i + 60)
      .map((n) => JSON.stringify(n))
      .join(' ');
    const query = `SELECT ?name ?lang ?label ?iucn WHERE { VALUES ?name { ${values} } ?item wdt:P225 ?name .
      OPTIONAL { ?item wdt:P627 ?iucn }
      OPTIONAL { ?item rdfs:label ?label . BIND(LANG(?label) AS ?lang) FILTER(?lang IN ("sr","sh","hr","bs")) } }`;
    const res = await fetch(SPARQL_ENDPOINT, {
      method: 'POST',
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'application/sparql-results+json',
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({ query }).toString(),
    });
    const json = (await res.json()) as {
      results: { bindings: Record<string, { value: string } | undefined>[] };
    };
    for (const b of json.results.bindings) {
      const name = b['name']?.value;
      if (!name) continue;
      const entry = result.get(name) ?? {};
      if (b['iucn']) entry.iucn = b['iucn'].value;
      const lang = b['lang']?.value as keyof Labels | undefined;
      const label = b['label']?.value;
      if (lang && label) entry[lang] = lang === 'sr' ? toLatin(label) : label;
      result.set(name, entry);
    }
  }
  return result;
}

async function main() {
  const all: Species[] = entriesFile
    ? flattenSpecies([], (JSON.parse(readFileSync(entriesFile, 'utf8')) as MultiBiomeFile).species)
    : loadAllSpecies();
  const species = all.filter((s) => !onlyBiome || s.biomes.includes(onlyBiome as BiomeId));
  const labels = await wikidataLabels(species.map((s) => s.scientificName));
  const report = [];
  for (const s of species) {
    const tags = await adwTags(s.scientificName);
    const tagSet = new Set(tags ?? []);
    // One verdict per listed biome, so a multi-biome species shows which biomes ADW backs.
    const support = s.biomes.map((b) => ({
      biome: b,
      verdict: tags === null ? 'NO-ADW' : SUPPORT[b](tagSet) ? 'SUPPORTED' : 'NOT-SUPPORTED',
    }));
    const l = labels.get(s.scientificName) ?? {};
    report.push({
      biomes: s.biomes,
      primaryBiome: s.primaryBiome,
      id: s.id,
      name: s.name,
      scientificName: s.scientificName,
      support,
      tags,
      ...l,
    });
    const primary = s.biomes.length > 1 ? ` (primary: ${s.primaryBiome ?? 'none'})` : '';
    console.log(
      `${s.scientificName.padEnd(30)} ${s.name}${primary}` +
        support.map((x) => `\n${' '.repeat(4)}${x.verdict.padEnd(14)} ${x.biome}`).join('') +
        `\n${' '.repeat(4)}ADW: ${tags?.join(', ') ?? '-'}` +
        `\n${' '.repeat(4)}sr: ${l.sr ?? '-'} | sh: ${l.sh ?? '-'} | hr: ${l.hr ?? '-'} | bs: ${l.bs ?? '-'} | IUCN: ${l.iucn ?? '-'}`,
    );
  }
  if (jsonOut) writeFileSync(jsonOut, JSON.stringify(report, null, 2));
}

main().catch((e: unknown) => {
  console.error(e);
  process.exit(1);
});
