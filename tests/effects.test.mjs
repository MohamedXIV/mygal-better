import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState } from '../src/simulation/state.js';
import { clampStat, addNeed, addMemory, applyStoryEffect } from '../src/simulation/effects.js';

function setup() {
  const state = createInitialState();
  const meta = { unlockedEndings: [] };
  const apply = raw => applyStoryEffect(state, meta, raw);
  return { state, meta, apply };
}

test('stat and memory mutations stay isolated to the explicit state', () => {
  const a = createInitialState(), b = createInitialState();
  assert.equal(clampStat(150), 100);
  assert.equal(clampStat(-1), 0);
  assert.equal(clampStat(30.6), 31);
  addNeed(a, 'hunger', -200);
  addMemory(a, 'event');
  addMemory(a, 'event');
  assert.equal(a.needs.hunger, 0);
  assert.deepEqual(a.memories, ['event']);
  assert.equal(b.needs.hunger, 82);
  assert.deepEqual(b.memories, []);
});

test('authored relationship effects preserve clamp and mood bonus', () => {
  const { state, apply } = setup();
  const initialMood = state.needs.mood;
  assert.equal(apply('rel:roxy:trust:500'), undefined);
  assert.equal(state.relationships.roxy.trust, 100);
  assert.equal(state.needs.mood, initialMood + 3);
  apply('rel:roxy:trust:-500');
  assert.equal(state.relationships.roxy.trust, 0);
});

test('facts and observer-specific beliefs remain separate', () => {
  const { state, apply } = setup();
  apply('fact:lumi_species:human');
  apply('fact:lumi_relation_to_milo:cousin');
  apply('fact:mira_visited:true');
  apply('set_belief:mira:lumi_relation:girlfriend');
  apply('set_belief:roxy:lumi_relation:cousin');
  apply('set_belief:luca:knows_alien:true');
  assert.equal(state.facts.lumi_species, 'alien');
  assert.equal(state.facts.lumi_relation_to_milo, 'none');
  assert.equal(state.facts.mira_visited, true);
  assert.equal(state.beliefs.mira.lumi_relation, 'girlfriend');
  assert.equal(state.beliefs.roxy.lumi_relation, 'cousin');
  assert.equal(state.beliefs.luca.knows_alien, true);
  assert.equal(state.beliefs.mira.knows_alien, false);
});

test('Lumi state, stability and monotonic act transitions retain authored semantics', () => {
  const { state, apply } = setup();
  apply('lumi_state:fire');
  apply('lumi_state:unknown');
  assert.equal(state.lumi.state, 'fire');
  apply('lumi_stability:+500');
  assert.equal(state.lumi.stability, 100);
  apply('set_act:3');
  apply('set_act:1');
  assert.equal(state.clock.act, 3);
});

test('completed beats and promises remain unique and request runtime synchronization', () => {
  const { state, apply } = setup();
  assert.equal(apply('promise:roxy_cafe_date'), undefined);
  apply('promise:roxy_cafe_date');
  assert.equal(state.promises.length, 1);
  assert.equal(state.promises[0].status, 'active');
  assert.equal(apply('complete:a2_1_mira_arrival'), 'sync_and_save');
  assert.equal(state.facts.mira_visiting, true);
  apply('fact:roxy_date_kept:true');
  assert.equal(apply('complete:a3_5_breathing_room'), 'sync_and_save');
  assert.equal(apply('complete:a3_5_breathing_room'), 'sync_and_save');
  assert.equal(state.promises[0].status, 'kept');
  assert.deepEqual(state.narrative.completedEvents, ['a2_1_mira_arrival', 'a3_5_breathing_room']);
});

test('POV, clock and ending persistence are explicit follow-up requests', () => {
  const { state, meta, apply } = setup();
  const clock = { ...state.clock };
  assert.equal(apply('set_pov:mira'), 'resolve_pov');
  assert.equal(state.world.activePov, 'mira');
  assert.equal(apply('set_pov:milo'), undefined);
  assert.equal(state.world.activePov, 'milo');
  assert.equal(apply('advance_time'), 'advance_time');
  assert.deepEqual(state.clock, clock);
  assert.equal(apply('unlock_ending:chosen_family'), 'save_meta');
  assert.equal(apply('unlock_ending:chosen_family'), undefined);
  assert.deepEqual(meta.unlockedEndings, ['chosen_family']);
  assert.equal(apply('unknown_command'), undefined);
});

test('stability effects recover from a real zero without resetting escalation eligibility', ()=>{
  const {state,apply}=setup();
  apply('lumi_stability:-100');
  assert.equal(state.lumi.stability,0);
  apply('lumi_stability:+8');
  assert.equal(state.lumi.stability,8);
});
