import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { INK_LANGUAGES } from '../src/narrative/ink-adapter.js';
import { ILLUSTRATIONS } from '../src/narrative/illustration-catalog.js';
import { validateAuthoredTags } from '../src/narrative/tag-contract.js';

const require = createRequire(import.meta.url);
const { Compiler } = require('../node_modules/inkjs/dist/ink-full.js');
export function compileInkSources() {
  const stories = {};
  let referenceEffects, referenceIllustrations;
  for (const lang of INK_LANGUAGES) {
    const source = readFileSync(new URL('../story/' + lang + '/mygal.ink', import.meta.url), 'utf8');
    const illustrations = [];
    const effects = validateAuthoredTags(source, illustrations);
    if (illustrations.length !== Object.keys(ILLUSTRATIONS).length) throw new Error('Missing authored illustration hooks: ' + lang);
    for (const [id, entry] of Object.entries(ILLUSTRATIONS)) {
      if (!Object.hasOwn(effects, entry.scene)) throw new Error('Unknown outer Ink scene for illustration ' + id + ': ' + lang);
    }
    if (referenceIllustrations && JSON.stringify(illustrations) !== JSON.stringify(referenceIllustrations)) {
      throw new Error('EN/AR illustration placement differs: ' + lang);
    }
    referenceIllustrations = illustrations;
    if (referenceEffects && JSON.stringify(effects) !== JSON.stringify(referenceEffects)) throw new Error('EN/AR ordered effect tags differ by knot: ' + lang);
    referenceEffects = effects;
    const story = JSON.parse(new Compiler(source).Compile().ToJson());
    const revision = createHash('sha256').update(JSON.stringify(story)).digest('hex');
    stories[lang] = { revision, story };
  }
  return { version: 1, stories };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) process.stdout.write(JSON.stringify(compileInkSources()));
