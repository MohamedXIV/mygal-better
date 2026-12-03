import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState, migrateState } from '../src/simulation/state.js';
import { createSaveRepository } from '../src/persistence/save-repository.js';
import {
  createSocialMemory, recordEvent, rememberAssertion, selectMemory,
  setRelation, getRelation, recordPromise, getPromises,
} from '../src/narrative/social-memory.js';

const occurrence = (id, actor, witnesses, assertion) => ({
  id, kind: 'conversation', day: 1, minute: 520, location: 'apartment_living',
  actor, participants: [actor, ...witnesses], witnesses, assertion,
});

test('only explicit witnesses remember incompatible cover stories, never the world truth', () => {
  const state = createInitialState();
  const memory = state.socialMemory;
  const cousin = occurrence('roxy-cousin', 'milo', ['roxy'], { key: 'lumi_relation', value: 'cousin', mode: 'claim' });
  assert.equal(recordEvent(memory, cousin), true);
  assert.equal(recordEvent(memory, { ...cousin, witnesses: ['luca'] }), false);
  assert.equal(rememberAssertion(memory, 'roxy', cousin.id, 60), true);
  assert.equal(rememberAssertion(memory, 'mira', cousin.id, 60), false);
  assert.equal(rememberAssertion(memory, 'roxy', cousin.id, 100), false);
  const girlfriend = occurrence('mira-girlfriend', 'milo', ['mira'], { key: 'lumi_relation', value: 'girlfriend', mode: 'claim' });
  assert.equal(recordEvent(memory, girlfriend), true);
  assert.equal(rememberAssertion(memory, 'mira', girlfriend.id, 65), true);
  assert.equal(selectMemory(memory, 'roxy').beliefs[0].value, 'cousin');
  assert.equal(selectMemory(memory, 'mira').beliefs[0].value, 'girlfriend');
  assert.deepEqual(selectMemory(memory, 'luca'), { events: [], beliefs: [] });
  assert.equal(state.facts.lumi_relation_to_milo, 'none');
});

test('directional relations, promises and observer memory survive a current save load', () => {
  const state = createInitialState();
  const memory = state.socialMemory;
  assert.equal(setRelation(memory, 'mira', 'luca', 'trust', 67), true);
  assert.equal(getRelation(memory, 'luca', 'mira', 'trust'), null);
  assert.equal(getRelation(memory, 'mira', 'luca', 'trust'), 67);
  const event = occurrence('call-later', 'mira', ['luca'], null);
  assert.equal(recordEvent(memory, event), true);
  assert.equal(recordPromise(memory, { id: 'call-after-work', eventId: event.id, from: 'mira', to: 'luca', topic: 'call-after-work' }), true);
  assert.equal(recordPromise(memory, { id: 'secret-leak', eventId: event.id, from: 'mira', to: 'roxy', topic: 'private' }), false);
  const data = new Map();
  const saves = createSaveRepository(() => ({ getItem: k => data.get(k) ?? null, setItem: (k,v) => data.set(k,v) }), () => 'fixed');
  assert.equal(saves.saveSlot('1', state), true);
  const restored = saves.readGame('1').state;
  assert.deepEqual(restored.socialMemory, memory);
  assert.deepEqual(getPromises(restored.socialMemory, 'roxy'), []);
  const view = selectMemory(restored.socialMemory, 'luca');
  view.events[0].witnesses.length = 0;
  assert.equal(selectMemory(restored.socialMemory, 'luca').events.length, 1);
});

test('malformed saved evidence cannot grant a non-witness a belief', () => {
  const state = createInitialState();
  const memory = createSocialMemory();
  const event = occurrence('private-story', 'milo', ['mira'], { key: 'lumi_relation', value: 'girlfriend', mode: 'claim' });
  recordEvent(memory, event);
  rememberAssertion(memory, 'mira', event.id, 55);
  memory.beliefs.push({ ...memory.beliefs[0], observer: 'luca' });
  state.socialMemory = memory;
  assert.deepEqual(selectMemory(migrateState(state).socialMemory, 'luca'), { events: [], beliefs: [] });
});
