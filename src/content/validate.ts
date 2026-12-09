import type { Biome, CreditsFile, ExceptionsFile, SpeciesFile } from './types';
import { ANIMAL_CLASSES, BIOME_GROUPS, BIOME_IDS } from './types';

export const SPECIES_PER_BIOME = 20;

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
  credits: CreditsFile;
  exceptions: ExceptionsFile;
  photoExists: (speciesId: string) => boolean;
  /** Further texts to check for language rules, e.g. the interface texts. */
  extraTexts?: TextSource[];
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
  const counts = new Map<string, number>();

  for (const { file, data } of input.speciesFiles) {
    if (!knownBiomes.has(data.biome)) {
      errors.push(`${file}: unknown biome "${data.biome}"`);
      continue;
    }
    if (!Array.isArray(data.species)) {
      errors.push(`${file}: missing list "species"`);
      continue;
    }
    counts.set(data.biome, (counts.get(data.biome) ?? 0) + data.species.length);

    for (const s of data.species) {
      const where = `${file}/${s.id ?? '?'}`;
      for (const field of ['id', 'name', 'scientificName', 'explanation'] as const) {
        if (!isNonEmptyString(s[field])) errors.push(`${where}: missing field "${field}"`);
      }
      if (typeof s.inMontenegro !== 'boolean')
        errors.push(`${where}: missing field "inMontenegro"`);
      if (!(ANIMAL_CLASSES as readonly string[]).includes(s.animalClass)) {
        errors.push(`${where}: unknown animal class "${s.animalClass}"`);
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
        }
      }
      if (isNonEmptyString(s.scientificName)) {
        const key = s.scientificName.toLowerCase();
        const prev = seenScientific.get(key);
        if (prev) errors.push(`${where}: species ${s.scientificName} is already listed in ${prev}`);
        seenScientific.set(key, file);
      }
      texts.push({ source: where, text: [s.name, s.explanation].join(' ') });
    }
  }

  for (const id of BIOME_IDS) {
    const n = counts.get(id) ?? 0;
    const reason = input.exceptions[id];
    if (n > SPECIES_PER_BIOME) {
      errors.push(`${id}: ${n} species, the maximum is ${SPECIES_PER_BIOME}`);
    } else if (n < SPECIES_PER_BIOME && !isNonEmptyString(reason)) {
      errors.push(
        `${id}: ${n} species instead of ${SPECIES_PER_BIOME}, with no reason in exceptions.json`,
      );
    } else if (n === SPECIES_PER_BIOME && reason) {
      errors.push(
        `exceptions.json/${id}: an exception is listed, but the biome has all ${SPECIES_PER_BIOME} species`,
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
