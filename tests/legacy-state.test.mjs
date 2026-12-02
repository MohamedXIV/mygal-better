import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// Temporary test seam for the legacy IIFE; never shipped in the browser build.
// Delete this harness as the pure domain modules are extracted (#7).
const source = readFileSync(new URL('../src/engine_bundle.js', import.meta.url), 'utf8');
const seam = '  window.MYGAL_TEST =';
assert.equal(source.split(seam).length, 2, 'legacy test seam moved');
const instrumented = source.replace(seam, `  window.__baseline = {
    createInitialState, migrateState, applyEffect, addMemory, syncDynamicMessages,
    getNextStoryBeat, saveToSlot, state: () => state,
    useState: (next) => { state = next; },
    clampStat, CharacterSystem, DialogueAI
  };\n${seam}`);

function setup() {
  const storage = new Map();
  const window = { MYGAL_ASSETS: {}, MYGAL_INK_SOURCES: {}, addEventListener() {} };
  const localStorage = { getItem: (key) => storage.get(key) ?? null, setItem: (key, val) => storage.set(key, val) };
  const math = Object.create(Math);
  math.random = () => 0;
  runInNewContext(instrumented, { window, localStorage, console, Math: math }, { filename: 'engine_bundle.js' });
  return { ...window.__baseline, storage };
}

const plain = (value) => JSON.parse(JSON.stringify(value));

test('new game has independent state, canonical facts and private beliefs', () => {
  const h = setup();
  const a = h.createInitialState(), b = h.createInitialState();
  assert.equal(a.schema, 'mygal.save.v2');
  assert.equal(a.facts.lumi_species, 'alien');
  assert.equal(a.facts.lumi_relation_to_milo, 'none');
  assert.equal(a.lumi.state, 'light');
  for (const id of ['mira', 'roxy', 'luca']) assert.equal(a.beliefs[id].knows_alien, false);
  a.beliefs.mira.knows_alien = true;
  assert.equal(b.beliefs.mira.knows_alien, false);
  assert.equal(a.beliefs.roxy.knows_alien, false);
});

test('belief effects are observer-specific and cannot rewrite immutable facts', () => {
  const h = setup();
  h.applyEffect('set_belief:roxy:lumi_relation:cousin');
  h.applyEffect('set_belief:mira:lumi_relation:girlfriend');
  h.applyEffect('set_belief:luca:knows_alien:true');
  h.applyEffect('fact:lumi_species:human');
  h.applyEffect('fact:lumi_relation_to_milo:cousin');
  const s = h.state();
  assert.equal(s.beliefs.roxy.lumi_relation, 'cousin');
  assert.equal(s.beliefs.mira.lumi_relation, 'girlfriend');
  assert.equal(s.beliefs.luca.knows_alien, true);
  assert.equal(s.beliefs.roxy.knows_alien, false);
  assert.equal(s.beliefs.mira.knows_alien, false);
  assert.equal(s.facts.lumi_species, 'alien');
  assert.equal(s.facts.lumi_relation_to_milo, 'none');
});

test('relationship effects clamp and memory tags remain unique', () => {
  const h = setup();
  h.applyEffect('rel:roxy:trust:500');
  assert.equal(h.state().relationships.roxy.trust, 100);
  h.applyEffect('rel:roxy:trust:-500');
  assert.equal(h.state().relationships.roxy.trust, 0);
  h.addMemory('worked_diner'); h.addMemory('worked_diner');
  assert.deepEqual(plain(h.state().memories), ['worked_diner']);
});

test('phone messages follow completed events, scoped knowledge and deduplication', () => {
  for (const knows of [false, true]) {
    const h = setup();
    h.state().beliefs.mira.knows_alien = knows;
    h.syncDynamicMessages();
    assert.equal(h.state().phone.threads.lumi.length, 0);
    h.state().narrative.completedEvents.push('a1_2_lumi_arrival', 'a2_4_mira_leaves');
    h.syncDynamicMessages();
    const expected = knows ? 'm2_alien' : 'm2_norm';
    assert.ok(h.state().phone.threads.mira.some(m => m.id === expected));
    assert.ok(!h.state().phone.threads.mira.some(m => m.id === (knows ? 'm2_norm' : 'm2_alien')));
    const first = plain(h.state().phone);
    h.syncDynamicMessages();
    assert.deepEqual(plain(h.state().phone), first);
  }
});

test('story progression uses incomplete beats and stops at the resolution', () => {
  const h = setup();
  assert.equal(h.getNextStoryBeat().id, 'a1_1_ordinary_day');
  h.state().narrative.completedEvents.push('a1_1_ordinary_day');
  assert.equal(h.getNextStoryBeat().id, 'a1_2_lumi_arrival');
  h.state().narrative.completedEvents.push('a4_3_resolution');
  assert.equal(h.getNextStoryBeat(), null);
});

test('legacy partial save fills existing supported defaults and preserves values', () => {
  const h = setup();
  const migrated = h.migrateState({ schema: 'mygal.save.v1', needs: { hunger: 35 }, economy: { money: 18 }, memories: ['worked_diner'], lumi: { state: 'fire' } });
  assert.equal(migrated.schema, 'mygal.save.v2');
  assert.equal(migrated.needs.hunger, 35);
  assert.equal(migrated.needs.hydration, h.createInitialState().needs.hydration);
  assert.equal(migrated.economy.money, 18);
  assert.equal(migrated.lumi.state, 'fire');
  assert.equal(migrated.beliefs.luca.knows_alien, false);
  assert.deepEqual(plain(migrated.memories), ['worked_diner']);
});

test('save payload round-trips through the existing slot and migration', () => {
  const h = setup();
  h.state().economy.money = 17;
  h.applyEffect('set_belief:luca:knows_alien:true');
  h.addMemory('worked_diner');
  assert.equal(h.saveToSlot('1'), true);
  const payload = JSON.parse(h.storage.get('mygal_save_v1_1'));
  assert.ok(payload.savedAt);
  assert.deepEqual(plain(h.migrateState(payload.state)), plain(h.state()));
});

test.todo('partial nested belief/relationship/NPC saves retain schema defaults (#6)');
test.todo('canonical lumi.state selects Fire character and dialogue (#6)');
test.todo('Luca dialogue reads canonical knows_alien rather than knows_lumi (#6)');
