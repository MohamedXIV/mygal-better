import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { compileInkSources } from '../tools/compile_ink.mjs';
import { createInkAdapter, syncVarsToStory } from '../src/narrative/ink-adapter.js';
import { createInitialState } from '../src/simulation/state.js';
import { applyStoryEffect } from '../src/simulation/effects.js';
const require = createRequire(import.meta.url);
const { Story, Compiler } = require('../node_modules/inkjs/dist/ink-full.js');
const payload = compileInkSources();
const make = () => createInkAdapter({ Story, payload });
const langs = ['en', 'ar'];
const sources = Object.fromEntries(langs.map(lang => [lang, readFileSync(new URL('../story/' + lang + '/mygal.ink', import.meta.url), 'utf8')]));
const knots = lang => [...sources[lang].matchAll(/^===\s*(\w+)\s*===/gm)].map(m => m[1]);

function traverse(adapter, choose = () => 0) {
  const steps = [];
  for (let i = 0; i < 250; i++) {
    const step = adapter.nextStep();
    steps.push(step);
    if (step.done) return steps;
    if (step.choices?.length) adapter.choose(choose(step.choices));
  }
  throw new Error('Unterminated narrative path');
}
const effects = steps => steps.flatMap(s => s.tags || []).filter(t => t.startsWith('effect:')).map(t => t.slice(7));

test('build compiler produces equivalent bilingual Ink JSON and deterministic content revisions', () => {
  assert.deepEqual(knots('en'), knots('ar'));
  assert.equal(knots('en').length, 48);
  for (const lang of langs) {
    assert.match(payload.stories[lang].revision, /^[a-f0-9]{64}$/);
    assert.deepEqual(payload.stories[lang].story, JSON.parse(new Compiler(sources[lang]).Compile().ToJson()));
  }
  assert.deepEqual(compileInkSources(), payload);
});

test('all declared knots in both languages execute a default-fixture route to completion', () => {
  for (const lang of langs) for (const knot of knots(lang)) {
    const adapter = make();
    adapter.start(lang, knot, createInitialState());
    const steps = traverse(adapter);
    if (['init_lumi_shy', 'init_lumi_fire'].includes(knot)) {
      assert.deepEqual(steps, [{done:true}], lang + ':' + knot);
      continue;
    }
    assert.ok(steps.some(s => s.text || s.tags?.length || s.choices?.length), lang + ':' + knot);
    assert.equal(steps.at(-1).done, true);
  }
});

test('Ink variable projection matches declared variables and keeps private beliefs scoped', () => {
  for (const lang of langs) {
    const s = createInitialState();
    s.beliefs.luca.knows_alien = true;
    s.beliefs.roxy.lumi_relation = 'overseas_cousin';
    s.memories.push('mem_worked_diner');
    const story = new Story(JSON.stringify(payload.stories[lang].story));
    syncVarsToStory(story, s);
    const v = story.variablesState;
    assert.equal(v['luca_knows_alien'], true);
    assert.equal(v['roxy_knows_alien'], false);
    assert.equal(v['mira_knows_alien'], false);
    assert.equal(v['roxy_believes_cousin'], true);
    assert.equal(v['mem_worked_diner'], true);
    for (const [,name] of sources[lang].matchAll(/^VAR\s+(\w+)\s*=/gm)) assert.notEqual(v[name], undefined, name);
  }
});

test('all eight endings execute from the final decision under targeted fixtures', () => {
  for (const lang of langs) {
    for (const [i, ending] of ['roxy_romance','lumi_romance','chosen_family','consensual_triad'].entries()) {
      const s = createInitialState();
      s.narrative.completedEvents.push('a2_2_mira_lumi_friendship');
      s.relationships.roxy_lumi.rapport = 40; s.relationships.lumi.trust = 60;
      const adapter = make(); adapter.start(lang, 'a4_2_decision_about_truth', s);
      const fx = effects(traverse(adapter, () => i));
      assert.ok(fx.includes('unlock_ending:' + ending), lang + ':' + ending);
      assert.ok(fx.includes('complete:a4_3_resolution'));
    }
    for (const who of ['luca','roxy','mira','milo']) {
      const s = createInitialState();
      s.lumi.stability = 30;
      if (who === 'milo') s.facts.over_appeased_lumi = true;
      else s.facts['fire_escalated_' + who] = true;
      const adapter = make(); adapter.start(lang, 'a4_2_decision_about_truth', s);
      const fx = effects(traverse(adapter));
      assert.ok(fx.includes('unlock_ending:fire_' + who), lang + ':' + who);
    }
  }
});

test('bilingual Luca initiative uses observer knowledge and authored effect tags', () => {
  for (const lang of langs) {
    const run = knows => {
      const state = createInitialState(); state.beliefs.luca.knows_alien = knows;
      const adapter = make(); adapter.start(lang, 'init_luca_serious', state);
      return traverse(adapter);
    };
    const unknown = run(false), known = run(true);
    assert.notDeepEqual(unknown.map(s => s.text), known.map(s => s.text));
    assert.deepEqual(effects(unknown), effects(known));
    const state = createInitialState();
    for (const tag of effects(known)) applyStoryEffect(state, { unlockedEndings: [] }, tag);
    assert.equal(state.relationships.luca.trust, 88);
    assert.equal(state.relationships.luca.loyalty, 91);
  }
});

test('session snapshot restores pending choices and subsequent effects without replaying earlier lines', () => {
  for (const lang of langs) {
    const adapter = make(); adapter.start(lang, 'init_luca_serious', createInitialState());
    let step;
    for (let i = 0; i < 50; i++) { step = adapter.nextStep(); if (step.choices?.length) break; }
    assert.equal(step.choices.length, 2);
    const snapshot = JSON.parse(JSON.stringify(adapter.snapshot()));
    const resumed = make(); resumed.restore(snapshot);
    assert.deepEqual(resumed.nextStep(), step);
    adapter.choose(1); resumed.choose(1);
    assert.deepEqual(traverse(resumed), traverse(adapter));
    assert.throws(() => resumed.restore({ ...snapshot, revision: 'old' }), /Incompatible/);
    resumed.close(); assert.equal(resumed.snapshot(), null);
  }
});

test('missing compiled content fails explicitly rather than using a second interpreter', () => {
  assert.throws(() => createInkAdapter({ Story, payload: null }), /Missing compiled/);
  assert.throws(() => createInkAdapter({ Story, payload: { version:1, stories:{ en:payload.stories.en } } }), /Missing compiled Ink story: ar/);
});

test('Lumi discovers Milo’s phone while discussing house rules in both languages', () => {
  for (const lang of langs) for (const choice of [0,1]) {
    const adapter=make(); adapter.start(lang,'a1_3_house_rules',createInitialState());
    const steps=traverse(adapter,()=>choice);
    const text=steps.map(s=>s.text||'').join('\n');
    assert.ok(text.includes(lang==='en'?'How do they fit inside it':'إزاي بيساعهم جوّه'));
    assert.ok(effects(steps).includes('complete:a1_3_house_rules'));
  }
});

test('dusk storylet offers the same authored branches and optional effect in EN and AR',()=>{
  for (const lang of langs) {
    for (const [choice,expected] of [[0,['rel:lumi:comfort:2']],[1,[]]]) {
      const s=createInitialState(), adapter=make();
      adapter.start(lang,'storylet_dusk_window',s);
      const steps=traverse(adapter,()=>choice);
      assert.equal(steps.find(row=>row.choices?.length).choices.length,2);
      assert.deepEqual(effects(steps),expected);
    }
  }
});


test('morning sounds branches are bilingual, finite and free of stat or story effects',()=>{
  for (const lang of langs) for (const choice of [0,1]) {
    const adapter=make(); adapter.start(lang,'storylet_morning_sounds',createInitialState());
    const steps=traverse(adapter,()=>choice);
    assert.equal(steps.find(row=>row.choices?.length).choices.length,2);
    assert.deepEqual(effects(steps),[]);
  }
});


test('everyday café, park and kettle scenes have two equivalent effect-free branches in both languages',()=>{
  for(const knot of ['storylet_luca_coffee_break','storylet_mira_photo_walk','storylet_shared_kettle']) for(const lang of langs) for(const choice of [0,1]) {
    const adapter=make();adapter.start(lang,knot,createInitialState());
    const steps=traverse(adapter,()=>choice);
    assert.equal(steps.filter(row=>row.choices?.length).length,1);
    assert.equal(steps.find(row=>row.choices?.length).choices.length,2);
    assert.deepEqual(effects(steps),[]);
  }
});
