import test from 'node:test';
import assert from 'node:assert/strict';
import { createSaveRepository, SAVE_SLOTS } from '../src/persistence/save-repository.js';
import { createInitialState } from '../src/simulation/state.js';

function setup() {
  const storage = new Map();
  const repo = createSaveRepository(() => ({
    getItem: key => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
  }), () => 'fixed timestamp');
  return { repo, storage };
}

test('legacy save slot keys and envelope stay compatible, including autosave', () => {
  const { repo, storage } = setup();
  const state = createInitialState();
  state.economy.money = 19;
  assert.equal(repo.hasAnySave(), false);
  for (const slot of SAVE_SLOTS) {
    assert.equal(repo.saveSlot(slot, state), true);
    assert.deepEqual(JSON.parse(storage.get('mygal_save_v1_' + slot)), { savedAt: 'fixed timestamp', state });
    assert.deepEqual(repo.readState(slot), state);
  }
  assert.equal(repo.hasAnySave(), true);
  state.economy.money = 20;
  assert.equal(repo.readState('auto').economy.money, 19);
});

test('existing partial v1 payload is migrated on load without overwriting stored bytes', () => {
  const { repo, storage } = setup();
  const raw = JSON.stringify({ savedAt: 'old', state: { schema: 'mygal.save.v1', clock: { period: 'night' }, beliefs: { luca: { knows_alien: true } } } });
  storage.set('mygal_save_v1_2', raw);
  const state = repo.readState('2');
  assert.equal(state.clock.minutes, 1290);
  assert.equal(state.beliefs.luca.knows_alien, true);
  assert.equal(state.beliefs.roxy.knows_alien, false);
  assert.equal(storage.get('mygal_save_v1_2'), raw);
});

test('missing and unreadable saves are handled without throwing', () => {
  const { repo, storage } = setup();
  assert.equal(repo.readSlot('1'), null);
  assert.equal(repo.readState('1'), null);
  storage.set('mygal_save_v1_1', '{invalid');
  storage.set('mygal_save_v1_2', '{"state":[]}');
  assert.equal(repo.readState('1'), null);
  assert.equal(repo.readState('2'), null);
  // Preserve existing title Continue semantics: any stored nonempty slot counts.
  assert.equal(repo.hasAnySave(), true);
});

test('metadata settings and unlocked endings use the existing independent key', () => {
  const { repo, storage } = setup();
  const meta = repo.loadMeta();
  assert.equal(meta.settings.lang, 'en');
  assert.deepEqual(meta.unlockedEndings, []);
  meta.settings.lang = 'ar';
  meta.unlockedEndings.push('chosen_family');
  assert.equal(repo.saveMeta(meta), true);
  assert.deepEqual(JSON.parse(storage.get('mygal_meta_v1')), meta);
  assert.deepEqual(repo.loadMeta(), meta);
  assert.equal(repo.hasAnySave(), false);
  storage.set('mygal_meta_v1', '{bad');
  assert.equal(repo.loadMeta().settings.lang, 'en');
});

test('storage access and quota failures do not crash runtime callers', () => {
  const blocked = createSaveRepository(() => { throw new Error('Storage disabled'); });
  assert.equal(blocked.saveSlot('auto', createInitialState()), false);
  assert.equal(blocked.readState('auto'), null);
  assert.equal(blocked.hasAnySave(), false);
  assert.equal(blocked.loadMeta().settings.lang, 'en');
  assert.equal(blocked.saveMeta({}), false);
});
