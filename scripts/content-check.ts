import { validateContent } from '../src/content/validate';
import { loadValidationInput } from './load-content';

const input = loadValidationInput();
const errors = validateContent(input);
const singleCount = input.speciesFiles.reduce((n, f) => n + f.data.species.length, 0);
const multiCount = input.multiBiome?.data.species.length ?? 0;

if (errors.length > 0) {
  console.error(`content:check: ${errors.length} errors\n`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(
  `content:check: OK (${input.biomes.length} biomes, ${singleCount + multiCount} species, ${multiCount} of them in several biomes).`,
);
