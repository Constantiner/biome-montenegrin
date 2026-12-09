import { describe, expect, it } from 'vitest';
import biomesJson from '../../content/biomes.json';
import type { Biome, BiomeId, CreditsFile, MultiBiomeEntry, SpeciesFile } from './types';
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
      rank: 5,
      habitatSource: { title: 'IUCN', url: 'https://www.iucnredlist.org/' },
    })),
  };
}

const CREDIT = {
  file: 'File:X.jpg',
  author: 'Autor',
  license: 'CC BY-SA 4.0',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:X.jpg',
};

function multiEntry(id: string, biomes: BiomeId[], primaryBiome?: BiomeId): MultiBiomeEntry {
  return {
    id,
    name: `Vrsta ${id}`,
    scientificName: `Multi ${id.replace(/[^a-z]/g, '')}`,
    animalClass: 'sisar',
    biomes,
    ...(primaryBiome ? { primaryBiome } : {}),
    rank: 7,
    explanation: EXPLANATION,
    inMontenegro: false,
    habitatSource: { title: 'IUCN', url: 'https://www.iucnredlist.org/' },
  };
}

/** A valid input with multi-biome species added; each gets a credit. */
function withMulti(entries: MultiBiomeEntry[]): ValidationInput {
  const input = validInput();
  input.multiBiome = { file: 'multi-biome-species.json', data: { species: entries } };
  for (const e of entries) input.credits[e.id] = { ...CREDIT };
  return input;
}

function validInput(): ValidationInput {
  const speciesFiles = BIOME_IDS.map((id) => ({
    file: `species/${id}.json`,
    data: speciesFor(id, 20),
  }));
  const credits: CreditsFile = {};
  for (const f of speciesFiles) {
    for (const s of f.data.species) {
      credits[s.id] = { ...CREDIT };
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
    expect(validateContent(input).join('\n')).toMatch(/biomes must be exactly/);
  });

  it('rejects a species with a missing field, naming the entry', () => {
    const input = validInput();
    firstSpecies(input).name = '';
    expect(validateContent(input).join('\n')).toMatch(/tundra-0: missing field "name"/);
  });

  it('rejects a species file pointing to an unknown biome', () => {
    const input = validInput();
    input.speciesFiles.push({
      file: 'species/x.json',
      data: { ...speciesFor('tundra', 0), biome: 'sahara' as BiomeId },
    });
    expect(validateContent(input).join('\n')).toMatch(/unknown biome "sahara"/);
  });

  it('rejects an explanation outside three to five sentences', () => {
    const input = validInput();
    firstSpecies(input).explanation = 'Samo jedna rečenica.';
    expect(validateContent(input).join('\n')).toMatch(/tundra-0: explanation has 1 sentence,/);
  });

  it('rejects a duplicate scientific name across biomes', () => {
    const input = validInput();
    const a = firstSpecies(input);
    const b = input.speciesFiles[1]?.data.species[0];
    if (!b) throw new Error('no species');
    b.scientificName = a.scientificName;
    expect(validateContent(input).join('\n')).toMatch(/is already listed in species\/tundra.json/);
  });

  it('rejects a biome with fewer than 20 species and no documented reason', () => {
    const input = validInput();
    input.speciesFiles[0] = { file: 'species/tundra.json', data: speciesFor('tundra', 19) };
    expect(validateContent(input).join('\n')).toMatch(/tundra: 19 species \(19 single-biome\)/);
  });

  it('counts multi-biome species toward the 20 of each of their biomes', () => {
    const input = withMulti([
      multiEntry('vuk', ['tundra', 'tajga'], 'tajga'),
      multiEntry('irvas', ['tundra', 'tajga'], 'tundra'),
    ]);
    input.speciesFiles[0] = { file: 'species/tundra.json', data: speciesFor('tundra', 18) };
    expect(validateContent(input)).toEqual([]);
  });

  it('rejects a biome with fewer than 15 single-biome species', () => {
    const entries = Array.from({ length: 10 }, (_, i) =>
      multiEntry(`m-${'abcdefghij'[i]}`, ['tundra', 'tajga']),
    );
    const input = withMulti(entries);
    input.speciesFiles[0] = { file: 'species/tundra.json', data: speciesFor('tundra', 14) };
    expect(validateContent(input).join('\n')).toMatch(/tundra: 24 species \(14 single-biome\)/);
  });

  it('rejects a missing or out-of-range rank', () => {
    const input = validInput();
    firstSpecies(input).rank = 11;
    const b = input.speciesFiles[1]?.data.species[0];
    if (!b) throw new Error('no species');
    b.rank = 2.5;
    const errors = validateContent(input).join('\n');
    expect(errors).toMatch(/tundra-0: rank must be a whole number from 1 to 10 \(found: 11\)/);
    expect(errors).toMatch(/tajga-0: rank must be a whole number/);
  });

  it('accepts valid multi-biome species, with and without a primary biome', () => {
    const input = withMulti([
      multiEntry('vuk', ['tundra', 'tajga', 'stepe'], 'tajga'),
      multiEntry('losos', ['mora-i-okeani', 'kopnene-vode']),
    ]);
    expect(validateContent(input)).toEqual([]);
  });

  it('rejects a multi-biome species with fewer than two distinct biomes', () => {
    const input = withMulti([
      multiEntry('jedan', ['tundra']),
      multiEntry('dupli', ['tundra', 'tundra']),
    ]);
    const errors = validateContent(input).join('\n');
    expect(errors).toMatch(/jedan: a multi-biome species needs two or more biomes/);
    expect(errors).toMatch(/dupli: a biome is listed twice/);
  });

  it('rejects an unknown biome in a multi-biome species', () => {
    const input = withMulti([multiEntry('vuk', ['tundra', 'sahara' as BiomeId])]);
    expect(validateContent(input).join('\n')).toMatch(/vuk: unknown biome "sahara"/);
  });

  it('rejects a primary biome that is not one of the species biomes', () => {
    const input = withMulti([multiEntry('vuk', ['tundra', 'tajga'], 'savane')]);
    expect(validateContent(input).join('\n')).toMatch(
      /vuk: primary biome "savane" is not one of its biomes/,
    );
  });

  it('rejects an id or a scientific name used in both kinds of file', () => {
    const dup = multiEntry('tundra-0', ['tundra', 'tajga']);
    dup.scientificName = firstSpecies(validInput()).scientificName;
    const errors = validateContent(withMulti([dup])).join('\n');
    expect(errors).toMatch(
      /multi-biome-species.json\/tundra-0: id already used in species\/tundra.json/,
    );
    expect(errors).toMatch(/is already listed in species\/tundra.json/);
  });

  describe('minimum of multi-biome species', () => {
    it('rejects fewer multi-biome species than the minimum', () => {
      const input = withMulti([multiEntry('vuk', [...BIOME_IDS.slice(0, 6)])]);
      input.minMultiBiomeSpecies = 2;
      expect(validateContent(input).join('\n')).toMatch(/1 multi-biome species, needs at least 2/);
    });

    it('rejects a biome that no multi-biome species lists', () => {
      const input = withMulti([
        multiEntry('vuk', [...BIOME_IDS.slice(0, 6)]),
        multiEntry('orao', [...BIOME_IDS.slice(6, 11)]),
      ]);
      input.minMultiBiomeSpecies = 2;
      expect(validateContent(input)).toEqual([
        'kopnene-vode: no multi-biome species lists this biome',
      ]);
    });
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
    expect(validateContent(input).join('\n')).toMatch(/tundra-3: missing photo/);
  });

  it('rejects a missing credit record', () => {
    const input = validInput();
    delete input.credits['tundra-4'];
    expect(validateContent(input).join('\n')).toMatch(/tundra-4: missing photo author/);
  });

  it('rejects a licence that does not allow redistribution', () => {
    const input = validInput();
    const credit = input.credits['tundra-5'];
    if (!credit) throw new Error('no credit');
    credit.license = 'CC BY-NC 4.0';
    expect(validateContent(input).join('\n')).toMatch(/tundra-5: photo licence/);
  });

  it('rejects a missing habitat source', () => {
    const input = validInput();
    firstSpecies(input).habitatSource = { title: '', url: '' };
    expect(validateContent(input).join('\n')).toMatch(/tundra-0: missing biome source/);
  });

  it('rejects Cyrillic text', () => {
    const input = validInput();
    firstSpecies(input).name = 'Ирвас';
    expect(validateContent(input).join('\n')).toMatch(/tundra-0: text contains Cyrillic/);
  });

  it('rejects ekavian forms, including in the interface texts', () => {
    const input = validInput();
    input.extraTexts = [{ source: 'src/texts.ts', text: 'Živi pored reke.' }];
    expect(validateContent(input).join('\n')).toMatch(/src\/texts.ts: ekavian form "reke"/);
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
