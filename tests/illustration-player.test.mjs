import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createInitialState } from '../src/simulation/state.js';
import { applyStoryEffect } from '../src/simulation/effects.js';
import { createSaveRepository } from '../src/persistence/save-repository.js';
import { createInkAdapter } from '../src/narrative/ink-adapter.js';
import { compileInkSources } from '../tools/compile_ink.mjs';
import { makeSceneCheckpoint, restoreSceneCheckpoint } from '../src/narrative/scene-checkpoint.js';
import { parseNarrativeTag, validateAuthoredTags } from '../src/narrative/tag-contract.js';
import { ILLUSTRATIONS, validateIllustrationCatalog } from '../src/narrative/illustration-catalog.js';
import { createIllustrationPlayer } from '../src/presentation/illustration-player.js';
import { sendRoxyKnockChoice, deliverPendingKnockReplies } from '../src/communication/contextual-knock.js';

const { Story } = createRequire(import.meta.url)('../node_modules/inkjs/dist/ink-full.js');
const payload = compileInkSources();
const garden = 'a1_2_lumi_arrival', reveal = 'a1_4_private_reveal';
const adapter = () => createInkAdapter({ Story, payload });

function fixture(state = createInitialState(), assets = true) {
  const actions = [];
  let clock = 0;
  const callbacks = {};
  const player = createIllustrationPlayer({
    now: () => clock,
    stateFor: () => state,
    assetFor: id => assets ? id : undefined,
    onChange: () => actions.push('saved'),
    view: {
      load: (asset, ready) => { actions.push('load ' + asset); callbacks.load = ready; },
      show: (id, entry) => actions.push('show ' + id + ' ' + entry.mode),
      hide: (duration, done) => { actions.push('exit ' + duration); callbacks.exit = done; },
      reset: () => actions.push('reset'),
    },
  });
  return { state, actions, callbacks, player, advanceTime: elapsed => { clock += elapsed; } };
}

test('catalog rejects malformed IDs, modes, guards, timing and Ink placement', () => {
  const valid = { knot: garden, mode: 'fullscreen' };
  for (const entry of [
    { ...valid, mode: 'popup' }, { ...valid, entryMs: -1 }, { ...valid, exitMs: 10001 },
    { ...valid, minimumMs: 0.5 }, { ...valid, skippable: 'false' }, { ...valid, pov: 'any' },
    { ...valid, knowledge: 'objective_truth' }, { ...valid, url: 'https://example.org/art.webp' },
  ]) assert.throws(() => validateIllustrationCatalog({ demo: entry }), /Invalid illustration/);
  assert.throws(() => validateIllustrationCatalog({ 'INVALID ID': valid }), /Invalid illustration/);
  assert.throws(() => parseNarrativeTag('illustration:unknown'), /Invalid narrative tag/);
  assert.throws(() => validateAuthoredTags('=== another ===\n# illustration:rainy-garden\nText'), /Misplaced/);
  assert.throws(() => validateAuthoredTags(
    '=== a1_2_lumi_arrival ===\n# illustration:rainy-garden\nText\n# illustration:rainy-garden\nAgain'
  ), /duplicate/);
});

test('fullscreen owns input while loading, entering, holding and exiting, then returns to the same line', () => {
  const { player, callbacks, actions, advanceTime } = fixture();
  assert.equal(player.cue('rainy-garden', garden), true);
  assert.equal(player.cue('rainy-garden', garden), false);
  assert.equal(player.advance(), true);
  callbacks.load(true);
  const { entryMs, minimumMs, exitMs } = ILLUSTRATIONS['rainy-garden'];
  advanceTime(entryMs + minimumMs - 1);
  assert.equal(player.advance(), true);
  assert.deepEqual(actions, ['load rainy-garden', 'show rainy-garden fullscreen']);
  advanceTime(1);
  assert.equal(player.advance(true), true);
  player.advance(false, () => assert.fail('A fullscreen dismiss cannot consume Ink'));
  assert.equal(player.blocked, true);
  assert.equal(player.advance(), true);
  assert.deepEqual(player.snapshot(), { seen: ['rainy-garden'], active: null });
  callbacks.exit();
  assert.equal(player.advance(), false);
  assert.deepEqual(actions, ['load rainy-garden', 'show rainy-garden fullscreen', 'exit ' + exitMs, 'saved']);
});

test('only the allowed POV and learned knowledge can resolve sensitive assets, even after load or restore', () => {
  const { player, state, actions, callbacks, advanceTime } = fixture();
  assert.equal(player.cue('private-revelation', reveal), false);
  state.beliefs.milo.knows_alien = true;
  assert.equal(player.cue('private-revelation', garden), false);
  state.world.activePov = 'mira';
  state.beliefs.mira.knows_alien = true;
  assert.equal(player.cue('private-revelation', reveal), false);
  assert.deepEqual(actions, []);
  state.world.activePov = 'milo';
  assert.equal(player.cue('private-revelation', reveal), true);
  const saved = player.snapshot();
  state.world.activePov = 'mira';
  callbacks.load(true);
  assert.ok(!actions.some(action => action.startsWith('show')));
  player.restore(saved, reveal);
  assert.equal(player.busy, false);
  state.world.activePov = 'milo';
  player.restore(saved, reveal);
  callbacks.load(true);
  advanceTime(10000);
  let consumed = 0;
  player.advance(false, () => consumed++);
  assert.equal(consumed, 0);
  callbacks.exit();
  assert.equal(consumed, 1);
});

test('missing, failed, skipped and interrupted artwork leaves the Ink line available', () => {
  const missing = fixture(undefined, false);
  assert.equal(missing.player.cue('rainy-garden', garden), false);
  assert.equal(missing.player.advance(), false);
  assert.deepEqual(missing.player.snapshot(), { seen: ['rainy-garden'], active: null });
  const { player, callbacks, actions } = fixture();
  player.cue('rainy-garden', garden);
  callbacks.load(false);
  assert.equal(player.advance(), false);
  assert.equal(player.cue('rainy-garden', garden), false);
  player.reset();
  player.cue('rainy-garden', garden);
  const oldLoad = callbacks.load;
  assert.equal(player.skip(), true);
  assert.equal(player.snapshot().active, null);
  const oldExit = callbacks.exit;
  player.reset();
  player.cue('rainy-garden', garden);
  oldLoad(true);
  oldExit();
  assert.ok(!actions.some(action => action.startsWith('show')));
  assert.equal(player.blocked, true);
  callbacks.load(true);
  assert.ok(actions.includes('show rainy-garden fullscreen'));
});

for (const lang of ['en', 'ar']) test('revelation checkpoint preserves the Ink cursor, real pending Knock and scoped effects (' + lang + ')', () => {
  const s = createInitialState();
  s.clock.minutes = 9 * 60;
  assert.equal(sendRoxyKnockChoice(s, 'knock.hello'), true);
  const pending = structuredClone(s.conversations[0].pending);
  const a = adapter();
  a.start(lang, reveal, s);
  const { player, callbacks } = fixture(s);
  let step;
  for (let i = 0; i < 20; i++) {
    step = a.nextStep();
    const tags = (step.tags ?? []).map(parseNarrativeTag);
    for (const tag of tags.filter(t => t.key === 'effect')) applyStoryEffect(s, { unlockedEndings: [] }, tag.value);
    const cue = tags.find(t => t.key === 'illustration');
    if (cue) {
      assert.equal(s.beliefs.milo.knows_alien, true);
      assert.equal(player.cue(cue.value, reveal), true);
      break;
    }
  }
  assert.equal(player.snapshot().active, 'private-revelation');
  callbacks.load(true);
  const c = makeSceneCheckpoint(a, {
    currentSpeaker: 'lumi_light', currentExpr: 'flicker', fullText: step.text,
    pendingChoices: [], illustrationCheckpoint: player.snapshot(),
  });
  const data = new Map();
  const repo = createSaveRepository(() => ({ setItem: (key, value) => data.set(key, value), getItem: key => data.get(key) }));
  assert.equal(repo.saveSlot('auto', s, c), true);
  const loaded = repo.readGame('auto');
  const resumed = adapter();
  assert.throws(() => restoreSceneCheckpoint(resumed, { ...loaded.scene, illustration: { seen: ['rainy-garden'], active: 'rainy-garden' } }));
  const presentation = restoreSceneCheckpoint(resumed, loaded.scene);
  const restored = fixture(loaded.state);
  restored.player.restore(presentation.illustration, presentation.knotId);
  assert.deepEqual(restored.player.snapshot(), player.snapshot());
  assert.equal(restored.player.skip(), true);
  assert.deepEqual(loaded.state.conversations[0].pending, pending);
  assert.equal(loaded.state.clock.minutes, s.clock.minutes);
  assert.equal(deliverPendingKnockReplies(loaded.state), 0);
  assert.equal(loaded.state.beliefs.milo.knows_alien, true);
  assert.equal(loaded.state.beliefs.mira.knows_alien, false);
  const next = resumed.nextStep();
  assert.notEqual(next.text, step.text);
  assert.ok(!next.tags.some(tag => tag.startsWith('illustration:') || tag.includes('set_belief:milo:knows_alien')));
  loaded.state.clock.minutes += 5;
  assert.equal(deliverPendingKnockReplies(loaded.state), 1);
  assert.equal(deliverPendingKnockReplies(loaded.state), 0);
});
