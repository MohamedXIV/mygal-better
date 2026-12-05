import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState, migrateState } from '../src/simulation/state.js';
import { advanceClock } from '../src/simulation/clock.js';
import { worldFrame } from '../src/presentation/world-frame.js';
import { sampleHomeLighting } from '../src/presentation/home-lighting.js';
import { createHomeFloor, floorZone, fromFloor, toFloor } from '../src/world/home-floor.js';

test('home coordinates round trip, furniture blocks movement, and the open kitchen stays in the same floor', () => {
  const floor = createHomeFloor({ bounds: [-3.7, 3.7, 0, 4.65], colliders: [[-.8, 0, 2, 3]] });
  const center = fromFloor(-.5, 2.5), left = fromFloor(-1.25, 2.5), right = fromFloor(2, 2.5);
  assert.deepEqual(toFloor(center.x, center.y), { x: -.5, depth: 2.5 });
  assert.equal(floor.canStand(center.x, center.y), false);
  assert.equal(floor.clearPath(left.x, left.y, right.x, right.y), false);
  const open = fromFloor(-1.25, 3.8);
  assert.equal(floor.clearPath(left.x, left.y, open.x, open.y), true);
  const safe = floor.safePoint(center.x, center.y);
  assert.ok(floor.canStand(safe.x, safe.y));
  assert.deepEqual(floor.safePoint(center.x, center.y), safe);
  assert.equal(floorZone(-1.25, 2.5), 'living');
  assert.equal(floorZone(2, 2.5), 'kitchenette');
});

test('canonical minutes drive smooth light across dusk and midnight, and restore the lamp independently', () => {
  const state = createInitialState();
  const morning = sampleHomeLighting(state.clock.minutes);
  advanceClock(state, 570);
  const dusk = sampleHomeLighting(state.clock.minutes);
  assert.ok(dusk.sun > 0 && dusk.sun < morning.sun);
  assert.ok(dusk.color[2] < morning.color[2]);
  assert.ok(sampleHomeLighting(1079).sun > dusk.sun);
  advanceClock(state, 210);
  state.world.lampOn = false;
  const snapshot = migrateState(JSON.parse(JSON.stringify(state)));
  const frame = worldFrame(snapshot, [], 'night', 0);
  assert.equal(frame.minutes, 1290);
  assert.equal(frame.lampOn, false);
  assert.equal(frame.kitchenLightOn, true);
  assert.equal(sampleHomeLighting(frame.minutes).sun, 0);
  assert.deepEqual(sampleHomeLighting(1440), sampleHomeLighting(0));
  assert.deepEqual(sampleHomeLighting(-1), sampleHomeLighting(1439));
});
