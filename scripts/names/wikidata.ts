/** Looks up Russian and English common names for scientific names in Wikidata. */

interface SparqlValue {
  value: string;
}
interface NamesBinding {
  name?: SparqlValue;
  ruTitle?: SparqlValue;
  enTitle?: SparqlValue;
  ruLabel?: SparqlValue;
  enLabel?: SparqlValue;
}
export interface NamesResponse {
  results: { bindings: NamesBinding[] };
}

/** A suggestion for one species, with where each name came from. */
export interface NameSuggestion {
  ru?: string;
  en?: string;
  /** "article" when taken from the Wikipedia article title, "label" from the Wikidata label. */
  ruFrom?: 'article' | 'label';
  enFrom?: 'article' | 'label';
}

export function buildNamesQuery(scientificNames: string[]): string {
  const values = scientificNames.map((n) => JSON.stringify(n)).join(' ');
  return `SELECT ?name ?ruTitle ?enTitle ?ruLabel ?enLabel WHERE {
  VALUES ?name { ${values} }
  ?item wdt:P225 ?name .
  OPTIONAL { ?ru schema:about ?item ; schema:isPartOf <https://ru.wikipedia.org/> ; schema:name ?ruTitle . }
  OPTIONAL { ?en schema:about ?item ; schema:isPartOf <https://en.wikipedia.org/> ; schema:name ?enTitle . }
  OPTIONAL { ?item rdfs:label ?ruLabel . FILTER(LANG(?ruLabel) = "ru") }
  OPTIONAL { ?item rdfs:label ?enLabel . FILTER(LANG(?enLabel) = "en") }
}`;
}

/**
 * Turns an article title or a label into a name in sentence case, as the Montenegrin names
 * are written ("Vuk", "Evropski dabar"): drops a disambiguation in brackets and starts with a
 * capital letter. Wikipedia titles are already in sentence case, so proper nouns inside the
 * name keep their capitals.
 */
export function titleToName(title: string): string {
  const plain = title.replace(/\s*\([^)]*\)\s*$/, '').trim();
  return plain.charAt(0).toUpperCase() + plain.slice(1);
}

/** True when a title is just the scientific name, which is no help as a common name. */
function isScientific(title: string, scientificName: string): boolean {
  return title.replace(/\s*\([^)]*\)\s*$/, '').toLowerCase() === scientificName.toLowerCase();
}

/** Scientific name -> suggestion; the article title wins over the label. */
export function parseNamesQuery(json: NamesResponse): Map<string, NameSuggestion> {
  const result = new Map<string, NameSuggestion>();
  for (const b of json.results.bindings) {
    const name = b.name?.value;
    if (!name) continue;
    const s = result.get(name) ?? {};
    for (const lang of ['ru', 'en'] as const) {
      const title = b[`${lang}Title`]?.value;
      const label = b[`${lang}Label`]?.value;
      if (title && !isScientific(title, name)) {
        s[lang] = titleToName(title);
        s[`${lang}From`] = 'article';
      } else if (!s[lang] && label && !isScientific(label, name)) {
        s[lang] = titleToName(label);
        s[`${lang}From`] = 'label';
      }
    }
    result.set(name, s);
  }
  return result;
}
