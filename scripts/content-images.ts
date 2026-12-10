/**
 * Fetches a photo and its credit for every species that has none yet.
 * Usage: npm run content:images [-- --only <id>] [-- --refresh]
 * See docs/content.md.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { CreditsFile, Species } from '../src/content/types';
import {
  COMMONS_API,
  PHOTO_WIDTH,
  SPARQL_ENDPOINT,
  USER_AGENT,
  buildImageQuery,
  parseImageInfo,
  parseImageQuery,
  toCredit,
  type ImageInfo,
} from './images/commons';
import { framingWarnings } from './images/framing';
import { jpegSize } from './images/jpeg-size';
import { CREDITS_PATH, IMAGES_DIR, loadAllSpecies, loadCredits } from './load-content';

const args = process.argv.slice(2);
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : undefined;
const refresh = args.includes('--refresh');

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, {
      ...init,
      headers: { 'User-Agent': USER_AGENT, ...init?.headers },
    });
    if (res.ok) return (await res.json()) as T;
    if (attempt >= 4 || (res.status !== 429 && res.status < 500)) {
      throw new Error(`${res.status} ${res.statusText}: ${url.slice(0, 120)}`);
    }
    await sleep(2000 * attempt);
  }
}

async function wikidataImages(names: string[]): Promise<Map<string, string[]>> {
  const result = new Map<string, string[]>();
  for (let i = 0; i < names.length; i += 50) {
    const query = buildImageQuery(names.slice(i, i + 50));
    const json = await fetchJson<Parameters<typeof parseImageQuery>[0]>(SPARQL_ENDPOINT, {
      method: 'POST',
      headers: {
        Accept: 'application/sparql-results+json',
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({ query }).toString(),
    });
    for (const [k, v] of parseImageQuery(json)) result.set(k, v);
  }
  return result;
}

async function commonsInfo(titles: string[]): Promise<Map<string, ImageInfo>> {
  const result = new Map<string, ImageInfo>();
  for (let i = 0; i < titles.length; i += 40) {
    const params = new URLSearchParams({
      action: 'query',
      titles: titles.slice(i, i + 40).join('|'),
      prop: 'imageinfo',
      iiprop: 'url|extmetadata|mime',
      iiurlwidth: String(PHOTO_WIDTH),
      iiextmetadatafilter: 'Artist|LicenseShortName|LicenseUrl',
      format: 'json',
      formatversion: '2',
    });
    const json = await fetchJson<Parameters<typeof parseImageInfo>[0]>(`${COMMONS_API}?${params}`);
    for (const [k, v] of parseImageInfo(json)) result.set(k, v);
    await sleep(300);
  }
  return result;
}

async function fetchWithRetry(url: string): Promise<Response> {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
    if (res.ok || attempt >= 6 || (res.status !== 429 && res.status < 500)) return res;
    // Respect Retry-After when Wikimedia sends it; otherwise back off progressively.
    const retryAfter = Number(res.headers.get('retry-after'));
    await sleep(Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 5000 * attempt);
  }
}

async function download(info: ImageInfo, target: string): Promise<void> {
  const res = await fetchWithRetry(info.downloadUrl);
  if (!res.ok) throw new Error(`${res.status} while downloading ${info.title}`);
  const bytes = Buffer.from(await res.arrayBuffer());
  if (info.mime === 'image/jpeg' && /\.jpe?g(\?|$)/i.test(info.downloadUrl)) {
    writeFileSync(target, bytes);
  } else {
    // Thumbnails of PNG or TIFF files are not JPEG: convert with the macOS image tool.
    const tmp = `${target}.download`;
    writeFileSync(tmp, bytes);
    execFileSync('sips', ['-s', 'format', 'jpeg', tmp, '--out', target], { stdio: 'ignore' });
    execFileSync('rm', [tmp]);
  }
  // Keep photos at most PHOTO_WIDTH wide (originals smaller than that are left alone).
  const width = Number(
    /pixelWidth: (\d+)/.exec(
      execFileSync('sips', ['-g', 'pixelWidth', target], { encoding: 'utf8' }),
    )?.[1],
  );
  if (width > PHOTO_WIDTH) {
    execFileSync('sips', ['--resampleWidth', String(PHOTO_WIDTH), target], { stdio: 'ignore' });
  }
}

/** Writes the size of the species' photo file into its credit, when both exist. */
function recordSize(credits: CreditsFile, id: string): void {
  const file = join(IMAGES_DIR, `${id}.jpg`);
  const credit = credits[id];
  if (!credit || !existsSync(file)) return;
  const { width, height } = jpegSize(readFileSync(file));
  credits[id] = { ...credit, width, height };
}

/** Writes credits sorted by id, dropping species that no longer exist. */
function saveCredits(credits: CreditsFile, ids: Set<string>): void {
  const sorted = Object.fromEntries(
    Object.entries(credits)
      .filter(([k]) => ids.has(k))
      .sort(([a], [b]) => a.localeCompare(b)),
  );
  writeFileSync(CREDITS_PATH, `${JSON.stringify(sorted, null, 2)}\n`);
}

async function main() {
  mkdirSync(IMAGES_DIR, { recursive: true });
  const credits: CreditsFile = loadCredits();
  const all: Species[] = loadAllSpecies();
  const ids = new Set(all.map((s) => s.id));

  // Sizes of the photos already present: no network needed.
  for (const s of all) recordSize(credits, s.id);
  saveCredits(credits, ids);

  const todo = all.filter((s) => {
    if (only && s.id !== only) return false;
    const has = existsSync(join(IMAGES_DIR, `${s.id}.jpg`)) && credits[s.id];
    return refresh || !has;
  });
  if (only && todo.length === 0) throw new Error(`No species with id "${only}"`);
  console.log(`Species to process: ${todo.length}`);
  if (todo.length === 0) return;

  const fromWikidata = await wikidataImages(
    todo.filter((s) => !s.commonsFile).map((s) => s.scientificName),
  );
  const candidates = new Map<string, string[]>();
  for (const s of todo) {
    candidates.set(
      s.id,
      s.commonsFile
        ? [`File:${s.commonsFile.replace(/^File:/, '')}`]
        : (fromWikidata.get(s.scientificName) ?? []),
    );
  }
  const info = await commonsInfo([...new Set([...candidates.values()].flat())]);

  const failures: string[] = [];
  const replaced: Species[] = [];
  for (const s of todo) {
    const titles = candidates.get(s.id) ?? [];
    if (titles.length === 0) {
      failures.push(`${s.id} (${s.scientificName}): Wikidata nema sliku; upišite "commonsFile"`);
      continue;
    }
    const reasons: string[] = [];
    let done = false;
    for (const title of titles) {
      const i = info.get(title);
      if (!i) {
        reasons.push(`${title}: ne postoji na Commons`);
        continue;
      }
      const decision = toCredit(i);
      if (!decision.ok) {
        reasons.push(`${title}: ${decision.reason}`);
        continue;
      }
      const hadPhoto = existsSync(join(IMAGES_DIR, `${s.id}.jpg`));
      try {
        await download(i, join(IMAGES_DIR, `${s.id}.jpg`));
      } catch (e) {
        reasons.push(`${title}: ${(e as Error).message}`);
        continue;
      }
      credits[s.id] = decision.credit;
      recordSize(credits, s.id);
      if (hadPhoto) replaced.push(s);
      saveCredits(credits, ids);
      console.log(`  ✓ ${s.id}  ${i.title}  (${decision.credit.license})`);
      done = true;
      await sleep(1500);
      break;
    }
    if (!done) failures.push(`${s.id} (${s.scientificName}): ${reasons.join('; ')}`);
  }

  saveCredits(credits, ids);

  const warnings = framingWarnings(replaced);
  if (warnings.length > 0) {
    console.warn(`\nCheck the framing of ${warnings.length} replaced photos:`);
    for (const w of warnings) console.warn(`  - ${w}`);
  }

  if (failures.length > 0) {
    console.error(`\nFailed for ${failures.length} species:`);
    for (const f of failures) console.error(`  - ${f}`);
    process.exitCode = 1;
  }
}

main().catch((e: unknown) => {
  console.error(e);
  process.exit(1);
});
