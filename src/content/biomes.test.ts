import { describe, expect, it } from 'vitest';
import biomes from '../../content/biomes.json';
import { BIOME_IDS } from './types';

describe('content/biomes.json', () => {
  it('has the twelve biomes of the spec, in order', () => {
    expect(biomes.map((b) => b.name)).toEqual([
      'Tundra',
      'Tajga',
      'Listopadne šume umjerenog pojasa',
      'Stepe',
      'Mediteranska vječnozelena vegetacija',
      'Pustinje i polupustinje',
      'Savane',
      'Tropske kišne šume',
      'Visokoplaninski biom',
      'Polarne oblasti',
      'Mora i okeani',
      'Kopnene vode',
    ]);
    expect(biomes.map((b) => b.id)).toEqual([...BIOME_IDS]);
  });

  it('puts each biome in its group', () => {
    const group = Object.fromEntries(biomes.map((b) => [b.id, b.group]));
    expect(BIOME_IDS.slice(0, 8).every((id) => group[id] === 'zonalni')).toBe(true);
    expect(group['visokoplaninski']).toBe('ostali-kopneni');
    expect(group['polarne-oblasti']).toBe('ostali-kopneni');
    expect(group['mora-i-okeani']).toBe('vodeni');
    expect(group['kopnene-vode']).toBe('vodeni');
  });

  it('lists the regional names the spec requires', () => {
    const names = (id: string) =>
      biomes.find((b) => b.id === id)?.regionalNames.map((r) => r.name) ?? [];
    expect(names('stepe')).toEqual(['stepa', 'prerija', 'pampa', 'veld', 'pusta']);
    expect(names('savane')).toEqual(['savana', 'ljanos', 'serado']);
    expect(names('tajga')).toContain('borealna šuma');
    expect(names('tropske-kisne-sume')).toEqual(expect.arrayContaining(['džungla', 'selva']));
    expect(names('mediteranski')).toEqual(
      expect.arrayContaining(['makija', 'gariga', 'šaparal', 'fynbos']),
    );
    expect(names('visokoplaninski')).toEqual(
      expect.arrayContaining(['alpske livade i rudine', 'páramo', 'puna']),
    );
  });
});
