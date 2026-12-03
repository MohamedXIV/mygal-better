import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState, migrateState } from '../src/simulation/state.js';
import { readCharacterMind } from '../src/characters/mind.js';
import { replyToPhoneMessage } from '../src/communication/phone.js';

test('a committed phone reply is remembered exactly once by its two parties', () => {
  const s = createInitialState();
  assert.equal(replyToPhoneMessage(s, 'luca', 'l1', 'l1_a'), true);
  assert.equal(replyToPhoneMessage(s, 'luca', 'l1', 'l1_a'), false);
  const restored = migrateState(JSON.parse(JSON.stringify(s)));
  const view = id => readCharacterMind(restored, id).memory;
  assert.deepEqual(view('luca').events.map(e => [e.id, e.kind]), [['phone-reply:l1', 'sms_exchange']]);
  assert.equal(view('milo').events.length, 1);
  for (const id of ['mira', 'roxy', 'lumi']) assert.deepEqual(view(id), { events: [], beliefs: [] });
});

test('character identity is stable while goals reflect canonical needs', () => {
  const s = createInitialState();
  const original = readCharacterMind(s, 'lumi');
  s.npcNeeds.lumi.hunger = 3;
  s.lumi.state = 'fire';
  const current = readCharacterMind(s, 'lumi');
  assert.deepEqual(original.profile, current.profile);
  assert.deepEqual(current.profile.channels, ['in_person']);
  assert.equal(current.facet, 'fire');
  assert.equal(current.goals[0].id, 'eat');
  current.needs.hunger = 100;
  assert.equal(s.npcNeeds.lumi.hunger, 3);
  assert.equal(readCharacterMind(s, 'nobody'), null);
});
