import { validateContent } from '../src/content/validate';
import { loadValidationInput } from './load-content';

const input = loadValidationInput();
const errors = validateContent(input);
const speciesCount = input.speciesFiles.reduce((n, f) => n + f.data.species.length, 0);

if (errors.length > 0) {
  console.error(`content:check: ${errors.length} grešaka\n`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`content:check: u redu (${input.biomes.length} bioma, ${speciesCount} vrsta).`);
