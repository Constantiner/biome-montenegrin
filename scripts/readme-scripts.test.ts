import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('README', () => {
  it('lists exactly the scripts defined in package.json', () => {
    const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as {
      scripts: Record<string, string>;
    };
    const readme = readFileSync('README.md', 'utf8');
    const documented = [...readme.matchAll(/`npm run ([\w:-]+)`/g)].map((m) => m[1]);
    const unique = [...new Set(documented)].sort();
    // Every documented script exists, and every script is documented.
    expect(unique).toEqual(Object.keys(pkg.scripts).sort());
  });
});
