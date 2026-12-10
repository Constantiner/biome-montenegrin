import type {
  Biome,
  CreditsFile,
  ExceptionsFile,
  MultiBiomeFile,
  PhotoCredit,
  SpeciesEntry,
  SpeciesFile,
} from './types';
import {
  ANIMAL_CLASSES,
  BIOME_GROUPS,
  BIOME_IDS,
  CORE_RANK,
  fitsFrame,
  isCore,
  MIN_PHOTO_SIDE,
} from './types';

/** Every biome is listed by at least this many species... */
export const SPECIES_PER_BIOME = 20;
/** ...of which at least this many are single-biome species of that biome. */
export const MIN_SINGLE_BIOME_SPECIES = 15;

/**
 * Licences that allow redistribution with credit. Non-commercial (NC) and
 * no-derivatives (ND) licences are rejected.
 */
const ALLOWED_LICENSE =
  /^(?:CC0(?: 1\.0)?|CC BY(?:-SA)? \d\.\d(?: [a-z]{2,3})?|Public domain|PD-[\w-]+)$/i;

export function isAllowedLicense(name: string): boolean {
  return ALLOWED_LICENSE.test(name.trim());
}

const CYRILLIC = /[Ѐ-ӿ]/;
const LATIN_LETTER = /[A-Za-z]/;

/**
 * Common ekavian word forms whose ijekavian form differs (reka/rijeka, mleko/mlijeko...).
 * Ambiguous words such as "leti" (flies / in summer) are left out on purpose.
 */
const EKAVIAN_WORDS = [
  'reka',
  'reke',
  'reku',
  'rekom',
  'rekama',
  'vreme',
  'mleko',
  'mleka',
  'deca',
  'dece',
  'dete',
  'deteta',
  'mesto',
  'mesta',
  'mestu',
  'beo',
  'bela',
  'belo',
  'beli',
  'bele',
  'belog',
  'belim',
  'lep',
  'lepa',
  'lepo',
  'sever',
  'severa',
  'severu',
  'severni',
  'severna',
  'severno',
  'severnoj',
  'severnog',
  'leto',
  'letnji',
  'letnja',
  'letnje',
  'sneg',
  'snega',
  'snegu',
  'svet',
  'sveta',
  'svetu',
  'cvet',
  'cveta',
  'cveće',
  'zvezda',
  'telo',
  'tela',
  'telu',
  'telom',
  'medved',
  'medveda',
  'gnezdo',
  'gnezda',
  'gnezdi',
  'pesak',
  'peska',
  'seme',
  'semena',
  'deo',
  'delovi',
  'delova',
  'ceo',
  'celo',
  'celog',
  'celu',
  'vek',
  'veka',
  'mesec',
  'meseca',
  'meseci',
  'videti',
  'živeti',
  'leteti',
  'voleti',
  'umeti',
  'uvek',
  'gde',
  'dve',
  'vetar',
  'vetra',
  'vetrovi',
  'nedelja',
  'menja',
  'menjaju',
  'promena',
  'promene',
  'stena',
  'stene',
  'stenama',
  'hleb',
  'reč',
  'reči',
  'pre',
  'posle',
  'devojka',
  'senka',
  'senci',
  'beže',
  'beži',
  'bežati',
  'cev',
  'cevi',
  'mera',
  'mere',
  'sedi',
  'sedeti',
  'vredan',
  'vredno',
  'pevač',
  'peva',
  'pevaju',
  'razume',
  'pena',
  'koren',
  'korena',
  'koreni',
  'svetlo',
  'svetlost',
  'svetlosti',
];

const EKAVIAN_PATTERN = new RegExp(`(?<![\\p{L}])(?:${EKAVIAN_WORDS.join('|')})(?![\\p{L}])`, 'iu');

/** Returns the first ekavian word found in the text, or undefined. */
export function findEkavian(text: string): string | undefined {
  return EKAVIAN_PATTERN.exec(text)?.[0];
}

/** Counts sentences ending in . ! or ? followed by a capital letter or the end of the text. */
export function countSentences(text: string): number {
  const ends = text.trim().match(/[.!?](?=\s+["„«(]?[A-ZČĆŠŽĐ0-9]|\s*$)/g);
  return ends?.length ?? 0;
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SCIENTIFIC_NAME = /^[A-Z][a-z]+ [a-z]+(?: [a-z]+)?$/;

export interface TextSource {
  source: string;
  text: string;
}

export interface ValidationInput {
  biomes: Biome[];
  speciesFiles: { file: string; data: SpeciesFile }[];
  /** content/multi-biome-species.json, when present. */
  multiBiome?: { file: string; data: MultiBiomeFile };
  /**
   * Minimum number of multi-biome species; when above 0, every biome must also be listed by
   * at least one of them. Left at 0 by tests that are not about this rule.
   */
  minMultiBiomeSpecies?: number;
  /** Fewest core species (rank CORE_RANK or higher) each biome must have; 0 or absent to skip. */
  minCoreSpecies?: number;
  credits: CreditsFile;
  exceptions: ExceptionsFile;
  photoExists: (speciesId: string) => boolean;
  /** Size of the photo file, to compare with the recorded size; absent to skip that check. */
  photoSize?: (speciesId: string) => { width: number; height: number } | undefined;
  /** Further texts to check for language rules, e.g. the interface texts. */
  extraTexts?: TextSource[];
}

function isPositiveInteger(v: unknown): v is number {
  return typeof v === 'number' && Number.isInteger(v) && v > 0;
}

function isNonEmptyString(v: unknown): v is string {
  return typeof v === 'string' && v.trim().length > 0;
}

/** Checks every automatically checkable rule of the biome-catalog spec. Returns error messages. */
export function validateContent(input: ValidationInput): string[] {
  const errors: string[] = [];
  const texts: TextSource[] = [...(input.extraTexts ?? [])];

  // Biomes
  const ids = input.biomes.map((b) => b.id);
  if (ids.join(',') !== BIOME_IDS.join(',')) {
    errors.push(
      `biomes.json: biomes must be exactly ${BIOME_IDS.join(', ')}, in this order (found: ${ids.join(', ')})`,
    );
  }
  for (const b of input.biomes) {
    if (!(BIOME_GROUPS as readonly string[]).includes(b.group)) {
      errors.push(`biomes.json/${b.id}: unknown group "${b.group}"`);
    }
    if (!isNonEmptyString(b.name)) errors.push(`biomes.json/${b.id}: missing name`);
    if (!isNonEmptyString(b.description)) errors.push(`biomes.json/${b.id}: missing description`);
    if (!Array.isArray(b.regionalNames) || b.regionalNames.length === 0) {
      errors.push(`biomes.json/${b.id}: missing regional names`);
    }
    texts.push({
      source: `biomes.json/${b.id}`,
      text: [
        b.name,
        b.description,
        ...(b.regionalNames ?? []).flatMap((r) => [r.name, r.region]),
      ].join(' '),
    });
  }

  // Species
  const knownBiomes = new Set<string>(BIOME_IDS);
  const seenIds = new Map<string, string>();
  const seenScientific = new Map<string, string>();
  const singleCounts = new Map<string, number>();
  const coreCounts = new Map<string, number>();
  const multiCounts = new Map<string, number>();

  function checkPhotoSize(where: string, id: string, credit: PhotoCredit): void {
    const { width, height } = credit;
    if (!isPositiveInteger(width) || !isPositiveInteger(height)) {
      errors.push(`${where}: photo has no recorded size (run npm run content:images)`);
      return;
    }
    if (Math.max(width, height) < MIN_PHOTO_SIDE) {
      errors.push(
        `${where}: photo is ${width}×${height} pixels; its longer side must be at least ${MIN_PHOTO_SIDE}`,
      );
    }
    const actual = input.photoSize?.(id);
    if (actual && (actual.width !== width || actual.height !== height)) {
      errors.push(
        `${where}: recorded photo size ${width}×${height} differs from the file (${actual.width}×${actual.height}); run npm run content:images`,
      );
    }
  }

  function checkPhotoFrame(where: string, frame: unknown, credit: PhotoCredit | undefined): void {
    if (frame === undefined) return;
    if (frame === 'whole') return;
    if (typeof frame !== 'number' || !Number.isInteger(frame) || frame < 0 || frame > 100) {
      errors.push(
        `${where}: photoFrame must be "whole" or a whole number from 0 to 100 (found: ${JSON.stringify(frame)})`,
      );
      return;
    }
    const { width, height } = credit ?? {};
    if (isPositiveInteger(width) && isPositiveInteger(height) && fitsFrame(width, height)) {
      errors.push(
        `${where}: photoFrame position has no effect: the ${width}×${height} photo already fits the 3:2 frame`,
      );
    }
  }

  /** Rules every entry meets, whichever file it is in. */
  function checkEntry(file: string, s: SpeciesEntry): void {
    const where = `${file}/${s.id ?? '?'}`;
    for (const field of ['id', 'name', 'scientificName', 'explanation'] as const) {
      if (!isNonEmptyString(s[field])) errors.push(`${where}: missing field "${field}"`);
    }
    if (typeof s.inMontenegro !== 'boolean') errors.push(`${where}: missing field "inMontenegro"`);
    if (!(ANIMAL_CLASSES as readonly string[]).includes(s.animalClass)) {
      errors.push(`${where}: unknown animal class "${s.animalClass}"`);
    }
    if (!Number.isInteger(s.rank) || s.rank < 1 || s.rank > 10) {
      errors.push(`${where}: rank must be a whole number from 1 to 10 (found: ${String(s.rank)})`);
    }
    if (
      !isNonEmptyString(s.habitatSource?.title) ||
      !/^https:\/\//.test(s.habitatSource?.url ?? '')
    ) {
      errors.push(`${where}: missing biome source (habitatSource with a title and an https URL)`);
    }
    if (isNonEmptyString(s.id) && !SLUG.test(s.id))
      errors.push(`${where}: id must look like "lowercase-with-hyphens"`);
    if (isNonEmptyString(s.scientificName) && !SCIENTIFIC_NAME.test(s.scientificName)) {
      errors.push(
        `${where}: scientific name "${s.scientificName}" is not of the form "Genus species"`,
      );
    }
    // Russian and English names: the only text in another language, so the Cyrillic ban
    // below does not see them; instead each must be in its own script.
    if (!isNonEmptyString(s.names?.ru)) errors.push(`${where}: missing Russian name (names.ru)`);
    else if (!CYRILLIC.test(s.names.ru) || LATIN_LETTER.test(s.names.ru))
      errors.push(`${where}: Russian name "${s.names.ru}" must be in Cyrillic letters only`);
    if (!isNonEmptyString(s.names?.en)) errors.push(`${where}: missing English name (names.en)`);
    else if (CYRILLIC.test(s.names.en))
      errors.push(`${where}: English name "${s.names.en}" contains Cyrillic`);
    if (isNonEmptyString(s.explanation)) {
      const n = countSentences(s.explanation);
      if (n < 3 || n > 5)
        errors.push(`${where}: explanation has ${n} sentence${n === 1 ? '' : 's'}, needs 3 to 5`);
    }

    if (isNonEmptyString(s.id)) {
      const prev = seenIds.get(s.id);
      if (prev) errors.push(`${where}: id already used in ${prev}`);
      seenIds.set(s.id, file);

      const credit = input.credits[s.id];
      if (!input.photoExists(s.id))
        errors.push(`${where}: missing photo public/images/species/${s.id}.jpg`);
      if (!credit) {
        errors.push(`${where}: missing photo author and licence (credits.json)`);
      } else {
        if (!isNonEmptyString(credit.author)) errors.push(`${where}: photo has no author`);
        if (!/^https:\/\//.test(credit.sourceUrl ?? ''))
          errors.push(`${where}: photo has no source`);
        if (!isAllowedLicense(credit.license ?? '')) {
          errors.push(`${where}: photo licence "${credit.license}" is not allowed`);
        }
        checkPhotoSize(where, s.id, credit);
      }
      checkPhotoFrame(where, s.photoFrame, credit);
    }
    if (isNonEmptyString(s.scientificName)) {
      const key = s.scientificName.toLowerCase();
      const prev = seenScientific.get(key);
      if (prev) errors.push(`${where}: species ${s.scientificName} is already listed in ${prev}`);
      seenScientific.set(key, file);
    }
    texts.push({ source: where, text: [s.name, s.explanation].join(' ') });
  }

  for (const { file, data } of input.speciesFiles) {
    if (!knownBiomes.has(data.biome)) {
      errors.push(`${file}: unknown biome "${data.biome}"`);
      continue;
    }
    if (!Array.isArray(data.species)) {
      errors.push(`${file}: missing list "species"`);
      continue;
    }
    singleCounts.set(data.biome, (singleCounts.get(data.biome) ?? 0) + data.species.length);
    const core = data.species.filter(isCore).length;
    coreCounts.set(data.biome, (coreCounts.get(data.biome) ?? 0) + core);
    for (const s of data.species) checkEntry(file, s);
  }

  const multi = input.multiBiome;
  let multiTotal = 0;
  if (multi) {
    if (!Array.isArray(multi.data.species)) {
      errors.push(`${multi.file}: missing list "species"`);
    } else {
      multiTotal = multi.data.species.length;
      for (const s of multi.data.species) {
        const where = `${multi.file}/${s.id ?? '?'}`;
        checkEntry(multi.file, s);
        const biomes = Array.isArray(s.biomes) ? s.biomes : [];
        const unknown = biomes.filter((b) => !knownBiomes.has(b));
        for (const b of unknown) errors.push(`${where}: unknown biome "${b}"`);
        const distinct = new Set(biomes);
        if (distinct.size !== biomes.length) errors.push(`${where}: a biome is listed twice`);
        if (distinct.size < 2) {
          errors.push(
            `${where}: a multi-biome species needs two or more biomes; put a single-biome species in its biome's file`,
          );
        }
        if (s.primaryBiome !== undefined && !distinct.has(s.primaryBiome)) {
          errors.push(`${where}: primary biome "${s.primaryBiome}" is not one of its biomes`);
        }
        if (unknown.length === 0) {
          for (const b of distinct) {
            multiCounts.set(b, (multiCounts.get(b) ?? 0) + 1);
            if (isCore(s)) coreCounts.set(b, (coreCounts.get(b) ?? 0) + 1);
          }
        }
      }
    }
  }

  const minMulti = input.minMultiBiomeSpecies ?? 0;
  if (minMulti > 0) {
    if (multiTotal < minMulti) {
      errors.push(
        `${multi?.file ?? 'multi-biome-species.json'}: ${multiTotal} multi-biome species, needs at least ${minMulti}`,
      );
    }
    for (const id of BIOME_IDS) {
      if (!multiCounts.get(id)) errors.push(`${id}: no multi-biome species lists this biome`);
    }
  }

  const minCore = input.minCoreSpecies ?? 0;
  if (minCore > 0) {
    for (const id of BIOME_IDS) {
      const n = coreCounts.get(id) ?? 0;
      if (n < minCore)
        errors.push(
          `${id}: ${n} core species (rank ${CORE_RANK} or higher); needs at least ${minCore}`,
        );
    }
  }

  for (const id of BIOME_IDS) {
    const single = singleCounts.get(id) ?? 0;
    const total = single + (multiCounts.get(id) ?? 0);
    const complete = total >= SPECIES_PER_BIOME && single >= MIN_SINGLE_BIOME_SPECIES;
    const reason = input.exceptions[id];
    if (!complete && !isNonEmptyString(reason)) {
      errors.push(
        `${id}: ${total} species (${single} single-biome); needs at least ${SPECIES_PER_BIOME}, of them at least ${MIN_SINGLE_BIOME_SPECIES} single-biome, or a reason in exceptions.json`,
      );
    } else if (complete && reason) {
      errors.push(
        `exceptions.json/${id}: an exception is listed, but the biome has enough species`,
      );
    }
  }

  // Language
  for (const t of texts) {
    if (CYRILLIC.test(t.text)) errors.push(`${t.source}: text contains Cyrillic`);
    const ek = findEkavian(t.text);
    if (ek) errors.push(`${t.source}: ekavian form "${ek}"`);
  }

  return errors;
}
