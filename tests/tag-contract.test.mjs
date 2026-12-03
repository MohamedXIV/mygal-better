import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseNarrativeTag, validateEffect, validateAuthoredTags } from '../src/narrative/tag-contract.js';

test('authored effect tags have identical ordered sequences per knot in both languages', () => {
  const parse = lang => validateAuthoredTags(readFileSync(new URL('../story/' + lang + '/mygal.ink', import.meta.url),'utf8'));
  const en = parse('en');
  assert.deepEqual(parse('ar'), en);
  assert.equal(Object.values(en).flat().length, 174);
});

test('effect contract rejects invalid commands, targets, values and immutable fact writes', () => {
  for (const raw of ['rel:roxy:trust:abc','rel:roxy:unknown:+2','fact:lumi_species:human','fact:lumi_relation_to_milo:cousin','fact:__proto__:true','set_belief:roxy:knows_alien:maybe','set_belief:luca:lumi_relation:overseas_cousin','set_belief:__proto__:knows_alien:true','complete:missing','unlock_ending:missing','advance_time:extra','lumi_state:other','set_act:5','bogus']) {
    assert.throws(() => validateEffect(raw), /Invalid narrative effect/, raw);
  }
  assert.equal(validateEffect('set_belief:roxy:lumi_relation:overseas_cousin'),'set_belief:roxy:lumi_relation:overseas_cousin');
});

test('presentation tags are allowlisted and malformed authoring identifies source line', () => {
  assert.deepEqual(parseNarrativeTag('speaker:luca'), {key:'speaker',value:'luca'});
  for (const tag of ['speaker:unknown','music:unknown','sfx:unknown','unsupported:x','expr:','not_a_tag']) assert.throws(() => parseNarrativeTag(tag), /Invalid/);
  assert.throws(() => validateAuthoredTags('=== demo ===\n# effect:complete:missing'), /Line 2/);
});
