import { describe, expect, it } from 'vitest';
import { buildNamesQuery, parseNamesQuery, titleToName } from './wikidata';

describe('titleToName', () => {
  it('drops a disambiguation and keeps sentence case', () => {
    expect(titleToName('Волк')).toBe('Волк');
    expect(titleToName('Wolf (animal)')).toBe('Wolf');
    expect(titleToName('Eurasian otter')).toBe('Eurasian otter');
  });
  it('capitalises a label', () => {
    expect(titleToName('gray wolf')).toBe('Gray wolf');
  });
});

describe('parseNamesQuery', () => {
  it('prefers the article title, falls back to the label, and skips scientific names', () => {
    const map = parseNamesQuery({
      results: {
        bindings: [
          {
            name: { value: 'Canis lupus' },
            ruTitle: { value: 'Волк' },
            enTitle: { value: 'Wolf' },
            enLabel: { value: 'gray wolf' },
          },
          {
            name: { value: 'Gynaephora groenlandica' },
            enTitle: { value: 'Gynaephora groenlandica' },
            enLabel: { value: 'Arctic woolly bear moth' },
            ruLabel: { value: 'Gynaephora groenlandica' },
          },
        ],
      },
    });
    expect(map.get('Canis lupus')).toEqual({
      ru: 'Волк',
      en: 'Wolf',
      ruFrom: 'article',
      enFrom: 'article',
    });
    expect(map.get('Gynaephora groenlandica')).toEqual({
      en: 'Arctic woolly bear moth',
      enFrom: 'label',
    });
  });
  it('builds one query for many names', () => {
    expect(buildNamesQuery(['A b', 'C d'])).toContain('VALUES ?name { "A b" "C d" }');
  });
});
