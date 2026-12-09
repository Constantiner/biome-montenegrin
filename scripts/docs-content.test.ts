import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { SpeciesFile } from '../src/content/types';
import { validateContent } from '../src/content/validate';
import { loadValidationInput } from './load-content';

describe('docs/content.md', () => {
  it('has an example species entry that passes the content rules', () => {
    const doc = readFileSync('docs/content.md', 'utf8');
    const json = /```json\n([\s\S]*?)\n```/.exec(doc)?.[1];
    expect(json).toBeDefined();
    const example = JSON.parse(json ?? '') as SpeciesFile['species'][number];

    const input = loadValidationInput();
    const file = {
      file: 'species/example.json',
      data: { biome: 'tundra' as const, species: [example] },
    };
    input.speciesFiles = [file];
    input.photoExists = () => true;
    input.credits = {
      [example.id]: {
        file: 'File:X.jpg',
        author: 'Author',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:X.jpg',
      },
    };
    // Only errors about the example itself matter; counts per biome are not the point here.
    const errors = validateContent(input).filter((e) => e.includes('species/example.json'));
    expect(errors).toEqual([]);
  });
});
