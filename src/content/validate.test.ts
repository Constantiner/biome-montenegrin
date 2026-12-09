import { describe, expect, it } from 'vitest';
import biomesJson from '../../content/biomes.json';
import type { Biome, BiomeId, CreditsFile, SpeciesFile } from './types';
import { BIOME_IDS } from './types';
import {
  countSentences,
  findEkavian,
  isAllowedLicense,
  validateContent,
  type ValidationInput,
} from './validate';

const biomes = biomesJson as Biome[];

const EXPLANATION =
  'Ova životinja ima gusto krzno. Krzno je čuva od hladnoće. Zato živi na sjeveru.';

function speciesFor(biome: BiomeId, count: number): SpeciesFile {
  return {
    biome,
    species: Array.from({ length: count }, (_, i) => ({
      id: `${biome}-${i}`,
      name: `Vrsta ${i}`,
      scientificName: `Genus ${biome.replace(/[^a-z]/g, '')}${'abcdefghijklmnopqrstu'[i]}`,
      animalClass: 'sisar' as const,
      explanation: EXPLANATION,
      inMontenegro: false,
      habitatSource: { title: 'IUCN', url: 'https://www.iucnredlist.org/' },
    })),
  };
}

function validInput(): ValidationInput {
  const speciesFiles = BIOME_IDS.map((id) => ({
    file: `species/${id}.json`,
    data: speciesFor(id, 20),
  }));
  const credits: CreditsFile = {};
  for (const f of speciesFiles) {
    for (const s of f.data.species) {
      credits[s.id] = {
        file: 'File:X.jpg',
        author: 'Autor',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:X.jpg',
      };
    }
  }
  return { biomes, speciesFiles, credits, exceptions: {}, photoExists: () => true };
}

function firstSpecies(input: ValidationInput) {
  const s = input.speciesFiles[0]?.data.species[0];
  if (!s) throw new Error('no species');
  return s;
}

describe('validateContent', () => {
  it('accepts a complete catalog', () => {
    expect(validateContent(validInput())).toEqual([]);
  });

  it('rejects a wrong biome list or order', () => {
    const input = validInput();
    input.biomes = [...biomes].reverse();
    expect(validateContent(input).join('\n')).toMatch(/biomi moraju biti/);
  });

  it('rejects a species with a missing field, naming the entry', () => {
    const input = validInput();
    firstSpecies(input).name = '';
    expect(validateContent(input).join('\n')).toMatch(/tundra-0: nedostaje polje "name"/);
  });

  it('rejects a species file pointing to an unknown biome', () => {
    const input = validInput();
    input.speciesFiles.push({
      file: 'species/x.json',
      data: { ...speciesFor('tundra', 0), biome: 'sahara' as BiomeId },
    });
    expect(validateContent(input).join('\n')).toMatch(/nepoznat biom "sahara"/);
  });

  it('rejects an explanation outside three to five sentences', () => {
    const input = validInput();
    firstSpecies(input).explanation = 'Samo jedna rečenica.';
    expect(validateContent(input).join('\n')).toMatch(/tundra-0: objašnjenje ima 1 rečenica/);
  });

  it('rejects a duplicate scientific name across biomes', () => {
    const input = validInput();
    const a = firstSpecies(input);
    const b = input.speciesFiles[1]?.data.species[0];
    if (!b) throw new Error('no species');
    b.scientificName = a.scientificName;
    expect(validateContent(input).join('\n')).toMatch(/je već navedena u species\/tundra.json/);
  });

  it('rejects a biome with fewer than 20 species and no documented reason', () => {
    const input = validInput();
    input.speciesFiles[0] = { file: 'species/tundra.json', data: speciesFor('tundra', 19) };
    expect(validateContent(input).join('\n')).toMatch(/tundra: 19 vrsta umjesto 20/);
  });

  it('accepts fewer than 20 species with a documented reason', () => {
    const input = validInput();
    input.speciesFiles[0] = { file: 'species/tundra.json', data: speciesFor('tundra', 19) };
    input.exceptions = { tundra: 'Nema više vrsta koje ispunjavaju pravilo.' };
    expect(validateContent(input)).toEqual([]);
  });

  it('rejects a missing photo file', () => {
    const input = validInput();
    input.photoExists = (id) => id !== 'tundra-3';
    expect(validateContent(input).join('\n')).toMatch(/tundra-3: nedostaje fotografija/);
  });

  it('rejects a missing credit record', () => {
    const input = validInput();
    delete input.credits['tundra-4'];
    expect(validateContent(input).join('\n')).toMatch(/tundra-4: nedostaju podaci o autoru/);
  });

  it('rejects a licence that does not allow redistribution', () => {
    const input = validInput();
    const credit = input.credits['tundra-5'];
    if (!credit) throw new Error('no credit');
    credit.license = 'CC BY-NC 4.0';
    expect(validateContent(input).join('\n')).toMatch(/tundra-5: licenca fotografije/);
  });

  it('rejects a missing habitat source', () => {
    const input = validInput();
    firstSpecies(input).habitatSource = { title: '', url: '' };
    expect(validateContent(input).join('\n')).toMatch(/tundra-0: nedostaje izvor za biom/);
  });

  it('rejects Cyrillic text', () => {
    const input = validInput();
    firstSpecies(input).name = 'Ирвас';
    expect(validateContent(input).join('\n')).toMatch(/tundra-0: tekst sadrži ćirilicu/);
  });

  it('rejects ekavian forms, including in the interface texts', () => {
    const input = validInput();
    input.extraTexts = [{ source: 'src/texts.ts', text: 'Živi pored reke.' }];
    expect(validateContent(input).join('\n')).toMatch(/src\/texts.ts: ekavski oblik "reke"/);
  });
});

describe('helpers', () => {
  it('counts sentences', () => {
    expect(countSentences('Prva. Druga! Treća?')).toBe(3);
    expect(countSentences('Teži oko 2.5 kilograma. Živi u Africi.')).toBe(2);
  });

  it('accepts free licences and rejects restricted ones', () => {
    for (const ok of [
      'CC BY 4.0',
      'CC BY-SA 3.0',
      'CC BY-SA 2.0 de',
      'CC0',
      'Public domain',
      'PD-self',
    ])
      expect(isAllowedLicense(ok), ok).toBe(true);
    for (const bad of [
      'CC BY-NC 4.0',
      'CC BY-ND 2.0',
      'CC BY-NC-SA 3.0',
      'All rights reserved',
      '',
    ])
      expect(isAllowedLicense(bad), bad).toBe(false);
  });

  it('finds ekavian words but not their ijekavian forms', () => {
    expect(findEkavian('Na severu je hladno.')).toBe('severu');
    expect(findEkavian('Na sjeveru je hladno, a rijeka je zaleđena.')).toBeUndefined();
    expect(findEkavian('Mesožder lovi ribu.')).toBeUndefined();
    // "vremena" is the genitive of ijekavian "vrijeme" as well as of ekavian "vreme".
    expect(findEkavian('Ostaje pod vodom više vremena.')).toBeUndefined();
    expect(findEkavian('Lijepo je vreme.')).toBe('vreme');
  });
});
