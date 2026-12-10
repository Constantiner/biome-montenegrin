import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { MultiBiomeEntry, SpeciesEntry } from '../src/content/types';
import { validateContent } from '../src/content/validate';
import { loadValidationInput } from './load-content';

const CREDIT = {
  file: 'File:X.jpg',
  author: 'Author',
  license: 'CC BY-SA 4.0',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:X.jpg',
  width: 960,
  height: 640,
};

describe('docs/content.md', () => {
  const doc = readFileSync('docs/content.md', 'utf8');
  const blocks = [...doc.matchAll(/```json\n([\s\S]*?)\n```/g)].map((m) => m[1] ?? '');

  it('has a single-biome and a multi-biome example that pass the content rules', () => {
    expect(blocks).toHaveLength(2);
    const single = JSON.parse(blocks[0] ?? '') as SpeciesEntry;
    const multi = JSON.parse(blocks[1] ?? '') as MultiBiomeEntry;

    const input = loadValidationInput();
    input.speciesFiles = [
      { file: 'species/example.json', data: { biome: 'tundra', species: [single] } },
    ];
    input.multiBiome = { file: 'multi-biome-example.json', data: { species: [multi] } };
    input.minMultiBiomeSpecies = 0;
    input.photoExists = () => true;
    input.photoSize = undefined;
    input.credits = { [single.id]: CREDIT, [multi.id]: CREDIT };
    // Only errors about the examples themselves matter; counts per biome are not the point here.
    const errors = validateContent(input).filter(
      (e) => e.includes('species/example.json') || e.includes('multi-biome-example.json'),
    );
    expect(errors).toEqual([]);
    expect(multi.biomes.length).toBeGreaterThan(1);
  });
});
