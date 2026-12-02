import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { INK_LANGUAGES } from '../src/narrative/ink-adapter.js';
import { validateAuthoredTags } from '../src/narrative/tag-contract.js';

const require = createRequire(import.meta.url);
const { Compiler } = require('../node_modules/inkjs/dist/ink-full.js');
export function compileInkSources() {
  const stories = {};
  let referenceEffects;
  for (const lang of INK_LANGUAGES) {
    const source = readFileSync(new URL('../story/' + lang + '/mygal.ink', import.meta.url), 'utf8');
    const effects = validateAuthoredTags(source);
    if (referenceEffects && JSON.stringify(effects) !== JSON.stringify(referenceEffects)) throw new Error('EN/AR ordered effect tags differ by knot: ' + lang);
    referenceEffects = effects;
    const story = JSON.parse(new Compiler(source).Compile().ToJson());
    const revision = createHash('sha256').update(JSON.stringify(story)).digest('hex');
    stories[lang] = { revision, story };
  }
  return { version: 1, stories };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) process.stdout.write(JSON.stringify(compileInkSources()));
