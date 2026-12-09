import type { PhotoCredit } from '../../src/content/types';
import { isAllowedLicense } from '../../src/content/validate';

/** Generic client name, as Wikimedia asks of automated clients. No personal details. */
export const USER_AGENT = 'BiomiContentFetcher/1.0 (offline educational app)';

export const SPARQL_ENDPOINT = 'https://query.wikidata.org/sparql';
export const COMMONS_API = 'https://commons.wikimedia.org/w/api.php';
export const PHOTO_WIDTH = 960;

interface SparqlBinding {
  name?: { value: string };
  image?: { value: string };
}
interface SparqlResponse {
  results: { bindings: SparqlBinding[] };
}

export function buildImageQuery(scientificNames: string[]): string {
  const values = scientificNames.map((n) => JSON.stringify(n)).join(' ');
  return `SELECT ?name ?image WHERE { VALUES ?name { ${values} } ?item wdt:P225 ?name . ?item wdt:P18 ?image . }`;
}

/** Turns a Special:FilePath URL into a Commons title such as "File:Caribou.jpg". */
export function filePathToTitle(url: string): string {
  const name = decodeURIComponent(url.slice(url.lastIndexOf('/') + 1)).replace(/_/g, ' ');
  return `File:${name}`;
}

/** Scientific name -> Commons file titles, in the order Wikidata returned them. */
export function parseImageQuery(json: SparqlResponse): Map<string, string[]> {
  const result = new Map<string, string[]>();
  for (const b of json.results.bindings) {
    if (!b.name || !b.image) continue;
    const list = result.get(b.name.value) ?? [];
    const title = filePathToTitle(b.image.value);
    if (!list.includes(title)) list.push(title);
    result.set(b.name.value, list);
  }
  return result;
}

export interface ImageInfo {
  title: string;
  mime: string;
  downloadUrl: string;
  descriptionUrl: string;
  author: string;
  license: string;
  licenseUrl?: string;
}

interface ExtValue {
  value?: string;
}
interface ImageInfoResponse {
  query?: {
    normalized?: { from: string; to: string }[];
    pages: {
      title: string;
      missing?: boolean;
      imageinfo?: {
        mime: string;
        url: string;
        thumburl?: string;
        descriptionurl: string;
        extmetadata?: Record<string, ExtValue | undefined>;
      }[];
    }[];
  };
}

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  '#39': "'",
  nbsp: ' ',
};

/** Reduces the HTML Commons uses for authors to plain text. */
export function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, e: string) => ENTITIES[e] ?? '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Commons title (as requested, before normalisation) -> image info. */
export function parseImageInfo(json: ImageInfoResponse): Map<string, ImageInfo> {
  const result = new Map<string, ImageInfo>();
  const pages = json.query?.pages ?? [];
  const originalTitle = new Map<string, string>();
  for (const n of json.query?.normalized ?? []) originalTitle.set(n.to, n.from);

  for (const page of pages) {
    const info = page.imageinfo?.[0];
    if (page.missing || !info) continue;
    const meta = info.extmetadata ?? {};
    const parsed: ImageInfo = {
      title: page.title,
      mime: info.mime,
      downloadUrl: info.thumburl ?? info.url,
      descriptionUrl: info.descriptionurl,
      author: stripHtml(meta['Artist']?.value ?? ''),
      license: stripHtml(meta['LicenseShortName']?.value ?? ''),
      licenseUrl: meta['LicenseUrl']?.value || undefined,
    };
    result.set(page.title, parsed);
    const from = originalTitle.get(page.title);
    if (from) result.set(from, parsed);
  }
  return result;
}

export type CreditDecision = { ok: true; credit: PhotoCredit } | { ok: false; reason: string };

/** Decides whether an image may be used and, if so, builds its credit record. */
export function toCredit(info: ImageInfo): CreditDecision {
  if (!isAllowedLicense(info.license)) {
    return { ok: false, reason: `licenca "${info.license || 'nepoznata'}" nije dozvoljena` };
  }
  const isPublicDomain = /^(public domain|pd-|cc0)/i.test(info.license);
  const author = info.author || (isPublicDomain ? 'nepoznat autor (javno vlasništvo)' : '');
  if (!author) return { ok: false, reason: 'nema podatka o autoru' };
  if (!/^image\/(jpeg|png|webp|tiff)$/.test(info.mime)) {
    return { ok: false, reason: `vrsta fajla ${info.mime} nije fotografija` };
  }
  return {
    ok: true,
    credit: {
      file: info.title,
      author,
      license: info.license,
      ...(info.licenseUrl ? { licenseUrl: info.licenseUrl } : {}),
      sourceUrl: info.descriptionUrl,
    },
  };
}
