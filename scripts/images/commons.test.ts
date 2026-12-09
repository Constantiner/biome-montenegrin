import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  buildImageQuery,
  filePathToTitle,
  parseImageInfo,
  parseImageQuery,
  stripHtml,
  toCredit,
  type ImageInfo,
} from './commons';

const fixture = (name: string) => JSON.parse(readFileSync(`scripts/fixtures/${name}`, 'utf8'));

const base: ImageInfo = {
  title: 'File:Example.jpg',
  mime: 'image/jpeg',
  downloadUrl: 'https://upload.wikimedia.org/example.jpg',
  descriptionUrl: 'https://commons.wikimedia.org/wiki/File:Example.jpg',
  author: 'Ana Anić',
  license: 'CC BY-SA 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
};

describe('Wikidata image query', () => {
  it('quotes the scientific names', () => {
    expect(buildImageQuery(['Lagopus muta'])).toContain('VALUES ?name { "Lagopus muta" }');
  });

  it('maps scientific names to Commons titles from a saved response', () => {
    const map = parseImageQuery(fixture('wikidata-images.json'));
    expect(map.get('Rangifer tarandus')).toContain('File:Caribou.jpg');
    expect(map.get('Lagopus muta')?.length).toBeGreaterThanOrEqual(1);
  });

  it('decodes file path URLs', () => {
    expect(
      filePathToTitle(
        'http://commons.wikimedia.org/wiki/Special:FilePath/Rock%20Ptarmigan%20%28Lagopus%20Muta%29.jpg',
      ),
    ).toBe('File:Rock Ptarmigan (Lagopus Muta).jpg');
  });
});

describe('Commons image info', () => {
  const info = parseImageInfo(fixture('commons-imageinfo.json'));

  it('reads author, licence and links from a saved response', () => {
    expect(info.get('File:Caribou.jpg')).toMatchObject({
      author: 'Dean Biggins (U.S. Fish and Wildlife Service)',
      license: 'Public domain',
      descriptionUrl: 'https://commons.wikimedia.org/wiki/File:Caribou.jpg',
      mime: 'image/jpeg',
    });
    expect(info.get('File:Caribou.jpg')?.downloadUrl).toMatch(/960px/);
  });

  it('finds a file under the title it was requested with', () => {
    expect(info.get('File:Lagopus_muta2.jpg')?.author).toBe('Tim Bowman');
  });

  it('skips missing files', () => {
    expect(info.has('File:Does not exist 12345.jpg')).toBe(false);
  });

  it('reduces HTML authors to text', () => {
    expect(stripHtml('<a href="//commons.wikimedia.org/wiki/User:X">Ana &amp; Ivo</a>\n')).toBe(
      'Ana & Ivo',
    );
  });
});

describe('licence decision', () => {
  it('accepts a free licence and builds the credit record', () => {
    const d = toCredit(base);
    expect(d).toEqual({
      ok: true,
      credit: {
        file: 'File:Example.jpg',
        author: 'Ana Anić',
        license: 'CC BY-SA 4.0',
        licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Example.jpg',
      },
    });
  });

  it('rejects a non-commercial licence', () => {
    expect(toCredit({ ...base, license: 'CC BY-NC 2.0' })).toMatchObject({ ok: false });
  });

  it('rejects a free licence without an author', () => {
    expect(toCredit({ ...base, author: '' })).toMatchObject({ ok: false });
  });

  it('allows public domain without an author', () => {
    expect(toCredit({ ...base, author: '', license: 'Public domain' })).toMatchObject({ ok: true });
  });

  it('rejects drawings and other non-photo formats', () => {
    expect(toCredit({ ...base, mime: 'image/svg+xml' })).toMatchObject({ ok: false });
  });
});
