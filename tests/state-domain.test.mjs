import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState, migrateState, periodFromMinutes } from '../src/simulation/state.js';

test('state domain is importable without browser globals and creates isolated records', () => {
  const first = createInitialState(), second = createInitialState();
  first.phone.threads.roxy.length = 0;
  first.beliefs.luca.knows_alien = true;
  assert.equal(second.phone.threads.roxy.length, 1);
  assert.equal(second.beliefs.luca.knows_alien, false);
  assert.deepEqual(migrateState(second), second);
});

test('clock period boundaries are deterministic including midnight and wrapping', () => {
  for (const [minute, expected] of [[0,'night'],[359,'night'],[360,'morning'],[719,'morning'],[720,'afternoon'],[1019,'afternoon'],[1020,'evening'],[1199,'evening'],[1200,'night'],[1439,'night'],[1440,'night'],[-1,'night']]) {
    assert.equal(periodFromMinutes(minute), expected, String(minute));
  }
});

test('migration keeps save data independent and idempotent', () => {
  const original = { clock: { period: 'afternoon' }, beliefs: { mira: { knows_alien: true } }, memories: ['event'], inventory: { gifts: [{ id: 'coffee' }] } };
  const restored = migrateState(original);
  assert.equal(restored.clock.minutes, 810);
  assert.equal(restored.beliefs.mira.knows_alien, true);
  assert.equal(restored.beliefs.luca.knows_alien, false);
  assert.deepEqual(migrateState(restored), restored);
  restored.inventory.gifts[0].id = 'changed';
  assert.equal(original.inventory.gifts[0].id, 'coffee');
});
