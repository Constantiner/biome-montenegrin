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
      `biomes.json: biomi moraju biti tačno ${BIOME_IDS.join(', ')}, tim redom (ima: ${ids.join(', ')})`,
    );
  }
  for (const b of input.biomes) {
    if (!(BIOME_GROUPS as readonly string[]).includes(b.group)) {
      errors.push(`biomes.json/${b.id}: nepoznata grupa "${b.group}"`);
    }
    if (!isNonEmptyString(b.name)) errors.push(`biomes.json/${b.id}: nedostaje naziv`);
    if (!isNonEmptyString(b.description)) errors.push(`biomes.json/${b.id}: nedostaje opis`);
    if (!Array.isArray(b.regionalNames) || b.regionalNames.length === 0) {
      errors.push(`biomes.json/${b.id}: nedostaju regionalni nazivi`);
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
      errors.push(`${file}: nepoznat biom "${data.biome}"`);
      continue;
    }
    if (!Array.isArray(data.species)) {
      errors.push(`${file}: nedostaje lista "species"`);
      continue;
    }
    counts.set(data.biome, (counts.get(data.biome) ?? 0) + data.species.length);

    for (const s of data.species) {
      const where = `${file}/${s.id ?? '?'}`;
      for (const field of ['id', 'name', 'scientificName', 'explanation'] as const) {
        if (!isNonEmptyString(s[field])) errors.push(`${where}: nedostaje polje "${field}"`);
      }
      if (typeof s.inMontenegro !== 'boolean')
        errors.push(`${where}: nedostaje polje "inMontenegro"`);
      if (!(ANIMAL_CLASSES as readonly string[]).includes(s.animalClass)) {
        errors.push(`${where}: nepoznata grupa životinja "${s.animalClass}"`);
      }
      if (
        !isNonEmptyString(s.habitatSource?.title) ||
        !/^https:\/\//.test(s.habitatSource?.url ?? '')
      ) {
        errors.push(`${where}: nedostaje izvor za biom (habitatSource s naslovom i https adresom)`);
      }
      if (isNonEmptyString(s.id) && !SLUG.test(s.id))
        errors.push(`${where}: id mora biti oblika "mala-slova-i-crtice"`);
      if (isNonEmptyString(s.scientificName) && !SCIENTIFIC_NAME.test(s.scientificName)) {
        errors.push(`${where}: naučni naziv "${s.scientificName}" nije oblika "Rod vrsta"`);
      }
      if (isNonEmptyString(s.explanation)) {
        const n = countSentences(s.explanation);
        if (n < 3 || n > 5) errors.push(`${where}: objašnjenje ima ${n} rečenica, a treba 3 do 5`);
      }

      if (isNonEmptyString(s.id)) {
        const prev = seenIds.get(s.id);
        if (prev) errors.push(`${where}: id je već korišćen u ${prev}`);
        seenIds.set(s.id, file);

        const credit = input.credits[s.id];
        if (!input.photoExists(s.id))
          errors.push(`${where}: nedostaje fotografija public/images/species/${s.id}.jpg`);
        if (!credit) {
          errors.push(`${where}: nedostaju podaci o autoru i licenci fotografije (credits.json)`);
        } else {
          if (!isNonEmptyString(credit.author))
            errors.push(`${where}: fotografiji nedostaje autor`);
          if (!/^https:\/\//.test(credit.sourceUrl ?? ''))
            errors.push(`${where}: fotografiji nedostaje izvor`);
          if (!isAllowedLicense(credit.license ?? '')) {
            errors.push(`${where}: licenca fotografije "${credit.license}" nije dozvoljena`);
          }
        }
      }
      if (isNonEmptyString(s.scientificName)) {
        const key = s.scientificName.toLowerCase();
        const prev = seenScientific.get(key);
        if (prev) errors.push(`${where}: vrsta ${s.scientificName} je već navedena u ${prev}`);
        seenScientific.set(key, file);
      }
      texts.push({ source: where, text: [s.name, s.explanation].join(' ') });
    }
  }

  for (const id of BIOME_IDS) {
    const n = counts.get(id) ?? 0;
    const reason = input.exceptions[id];
    if (n > SPECIES_PER_BIOME) {
      errors.push(`${id}: ${n} vrsta, a najviše je ${SPECIES_PER_BIOME}`);
    } else if (n < SPECIES_PER_BIOME && !isNonEmptyString(reason)) {
      errors.push(
        `${id}: ${n} vrsta umjesto ${SPECIES_PER_BIOME}, bez obrazloženja u exceptions.json`,
      );
    } else if (n === SPECIES_PER_BIOME && reason) {
      errors.push(
        `exceptions.json/${id}: izuzetak je naveden, a biom ima punih ${SPECIES_PER_BIOME} vrsta`,
      );
    }
  }

  // Language
  for (const t of texts) {
    if (CYRILLIC.test(t.text)) errors.push(`${t.source}: tekst sadrži ćirilicu`);
    const ek = findEkavian(t.text);
    if (ek) errors.push(`${t.source}: ekavski oblik "${ek}"`);
  }

  return errors;
}
