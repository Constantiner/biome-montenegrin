import { describe, expect, it } from 'vitest';
import biomesJson from '../../content/biomes.json';
import type { Biome, BiomeId, CreditsFile, MultiBiomeEntry, SpeciesFile } from './types';
import { BIOME_IDS, isCore } from './types';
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
      names: { ru: 'вид', en: 'species' },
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
  width: 960,
  height: 640,
};

function multiEntry(id: string, biomes: BiomeId[], primaryBiome?: BiomeId): MultiBiomeEntry {
  return {
    id,
    name: `Vrsta ${id}`,
    names: { ru: 'вид', en: 'species' },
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

  describe('core species per biome', () => {
    /** Every biome gets `n` species of rank 6 (core); the rest stay at 5. */
    function withCore(n: number): ValidationInput {
      const input = validInput();
      input.minCoreSpecies = 5;
      for (const f of input.speciesFiles)
        f.data.species.forEach((s, i) => (s.rank = i < n ? 6 : 5));
      return input;
    }

    it('accepts five core species in every biome', () => {
      expect(validateContent(withCore(5))).toEqual([]);
    });

    it('rejects a biome with fewer than five, counting multi-biome species in each biome', () => {
      const input = withCore(5);
      const tundra = input.speciesFiles[0]?.data.species[0];
      if (!tundra) throw new Error('no species');
      tundra.rank = 5;
      expect(validateContent(input)).toEqual([
        'tundra: 4 core species (rank 6 or higher); needs at least 5',
      ]);
      // A core multi-biome species listing the tundra makes up for it.
      const fixed = withMulti([multiEntry('vuk', ['tundra', 'tajga'])]);
      fixed.minCoreSpecies = 5;
      for (const f of fixed.speciesFiles)
        f.data.species.forEach(
          (s, i) => (s.rank = i < (f.data.biome === 'tundra' ? 4 : 5) ? 6 : 5),
        );
      expect(validateContent(fixed)).toEqual([]);
    });

    it('a species becomes core when its rank reaches 6', () => {
      expect(isCore({ rank: 5 })).toBe(false);
      expect(isCore({ rank: 6 })).toBe(true);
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

  it('accepts Cyrillic in the Russian name only', () => {
    const input = validInput();
    firstSpecies(input).names = { ru: 'Северный олень', en: 'Reindeer' };
    expect(validateContent(input)).toEqual([]);
  });

  it('rejects a missing Russian or English name', () => {
    const input = validInput();
    firstSpecies(input).names = { ru: '', en: 'Reindeer' };
    const b = input.speciesFiles[1]?.data.species[0];
    if (!b) throw new Error('no species');
    b.names = { ru: 'Волк', en: '' };
    const errors = validateContent(input).join('\n');
    expect(errors).toMatch(/tundra-0: missing Russian name \(names\.ru\)/);
    expect(errors).toMatch(/tajga-0: missing English name \(names\.en\)/);
  });

  it('rejects names in the wrong script', () => {
    const input = validInput();
    firstSpecies(input).names = { ru: 'Severny olen', en: 'Reindeer' };
    const b = input.speciesFiles[1]?.data.species[0];
    if (!b) throw new Error('no species');
    b.names = { ru: 'Волк', en: 'Волк' };
    const errors = validateContent(input).join('\n');
    expect(errors).toMatch(
      /tundra-0: Russian name "Severny olen" must be in Cyrillic letters only/,
    );
    expect(errors).toMatch(/tajga-0: English name "Волк" contains Cyrillic/);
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

describe('photo size and framing', () => {
  function withFrame(frame: unknown, size = { width: 960, height: 1413 }) {
    const input = validInput();
    const s = input.speciesFiles[0]?.data.species[0];
    if (!s) throw new Error('no species');
    (s as { photoFrame?: unknown }).photoFrame = frame;
    input.credits[s.id] = { ...CREDIT, ...size };
    return { input, id: s.id };
  }

  it('accepts "whole", 0, 50 and 100 on a tall photo', () => {
    for (const frame of ['whole', 0, 50, 100]) {
      expect(validateContent(withFrame(frame).input)).toEqual([]);
    }
  });

  it('rejects a position outside 0 to 100, a fraction and another word', () => {
    for (const frame of [140, -1, 12.5, 'top']) {
      const { input, id } = withFrame(frame);
      const errors = validateContent(input);
      expect(errors).toHaveLength(1);
      expect(errors[0]).toMatch(new RegExp(`${id}: photoFrame must be`));
    }
  });

  it('rejects a position on a photo that already fits the frame', () => {
    const { input, id } = withFrame(30, { width: 960, height: 640 });
    expect(validateContent(input)).toEqual([
      expect.stringMatching(new RegExp(`${id}: photoFrame position has no effect`)),
    ]);
  });

  it('accepts "whole" on a photo that fits the frame', () => {
    expect(validateContent(withFrame('whole', { width: 960, height: 640 }).input)).toEqual([]);
  });

  it('rejects a photo whose longer side is under 600 pixels', () => {
    const { input, id } = withFrame(undefined, { width: 392, height: 580 });
    expect(validateContent(input)).toEqual([
      expect.stringMatching(new RegExp(`${id}: photo is 392×580 pixels`)),
    ]);
  });

  it('rejects a photo with no recorded size', () => {
    const input = validInput();
    const id = input.speciesFiles[0]?.data.species[0]?.id ?? '';
    input.credits[id] = { ...CREDIT, width: undefined, height: undefined };
    expect(validateContent(input)).toEqual([
      expect.stringMatching(new RegExp(`${id}: photo has no recorded size`)),
    ]);
  });

  it('rejects a recorded size that differs from the file', () => {
    const input = validInput();
    const id = input.speciesFiles[0]?.data.species[0]?.id ?? '';
    input.photoSize = (sid) =>
      sid === id ? { width: 900, height: 600 } : { width: 960, height: 640 };
    expect(validateContent(input)).toEqual([
      expect.stringMatching(new RegExp(`${id}: recorded photo size 960×640 differs from the file`)),
    ]);
  });
});
