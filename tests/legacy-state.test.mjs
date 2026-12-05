import { getContextualKnock } from "../src/communication/contextual-knock.js";
import { canOpenLumiPhysical, canInitiateLumiPhysical, openLumiPhysical, initiateLumiPhysical, leaveLumiPhysical, viewLumiPhysical, lumiPhysicalOptions, chooseLumiPhysical, expireLumiPhysical } from '../src/narrative/lumi-conversation.js';
import { runAmbientExchange, readWitnessedAmbientExchange } from '../src/narrative/ambient-conversation.js';
import { ambientContinuationOptions, chooseAmbientContinuation, readAmbientContinuation, suspendAmbientContinuation, resumeAmbientContinuation, expireAmbientContinuations } from '../src/narrative/ambient-continuation.js';
import { dispatchStorylet, finishStorylet, validStoryletCheckpoint } from '../src/narrative/storylet-director.js';
import { canOpenApartmentConversation, openApartmentConversation, leaveApartmentConversation, apartmentConversationOptions, viewApartmentConversation, chooseApartmentTurn } from '../src/narrative/apartment-conversation.js';
import { syncKnockContacts, advanceKnockTiming, expireKnockSessions, deliverKnockContacts } from '../src/communication/contextual-knock.js';
import { minutesToDigitalBoundary } from '../src/communication/digital-timing.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { createInitialState, migrateState, periodFromMinutes } from '../src/simulation/state.js';
import { createSaveRepository, SAVE_SLOTS } from '../src/persistence/save-repository.js';
import { clampStat, addNeed as mutateNeed, addMemory as remember, applyStoryEffect } from '../src/simulation/effects.js';

import { ensureClockMinutes as normalizeClock, formatClockTime as formatTime, getLightingPeriod as lightingPeriod, advanceClock } from '../src/simulation/clock.js';
import { getNeedRefusal, decayNeeds, prepareTea } from '../src/simulation/needs.js';
import { spendMoney, earnMoney, payRent, extendRent } from '../src/simulation/economy.js';

import { createInkAdapter } from '../src/narrative/ink-adapter.js';

import { parseNarrativeTag } from '../src/narrative/tag-contract.js';
import { STORY_SEQUENCE, canStartStoryBeat, isStoryBeatReady, nextStoryBeat } from '../src/narrative/story-sequence.js';

import { makeSceneCheckpoint, restoreSceneCheckpoint } from '../src/narrative/scene-checkpoint.js';
import { createIllustrationPlayer } from '../src/presentation/illustration-player.js';
import { createIllustrationView } from '../src/presentation/illustration-view.js';

import { getCharacterDefinition, getCharacterScale } from '../src/characters/definitions.js';
import { getRoomNPCs, readCharacterActivity } from '../src/characters/presence.js';
import { wantsInitiative, selectSmartObject, initiativeResponse, advanceNpcNeeds, rewardNpcSocial } from '../src/characters/npc-policy.js';
import { createNavigationGrid } from '../src/world/navigation-grid.js';
import { worldFrame } from '../src/presentation/world-frame.js';

import { SHOPKEEPERS, ensureClerkState as clerkState, getClerkTier as clerkTier } from '../src/characters/clerk-social.js';
import { getTodayWeather as townWeather, getTodayNewspaper as townNews, getFeaturedTvChannel as townTv } from '../src/world/town-context.js';
import { createDialogueEngine, lumiMainTopics } from '../src/narrative/dialogue-engine.js';
import { syncStoryPhoneMessages, syncPhoneOutreach, replyToPhoneMessage, deliverPendingPhoneReplies } from '../src/communication/phone.js';
import { advanceSmsTiming, deliverRepeatableSms, expireRepeatableSms, getRepeatableSms } from '../src/communication/repeatable-sms.js';
import { advanceContextualSmsTiming } from '../src/communication/contextual-sms.js';
import { readPhoneReplyStatus, renderPhoneThread } from '../src/communication/phone-panel.js';

import { ensureVirtualMachine } from '../src/computer/state.js';
import { createAppRenderer } from '../src/computer/app-renderer.js';
import { createDesktopShell } from '../src/computer/desktop-shell.js';
import { handleMessengerRollover } from '../src/communication/legacy-messenger.js';

// Temporary test seam for the legacy IIFE; never shipped in the browser build.
// Delete this harness as the pure domain modules are extracted (#7).
const source = readFileSync(new URL('../src/engine_bundle.js', import.meta.url), 'utf8');
const stateImport = "import { createInitialState, migrateState, periodFromMinutes } from './simulation/state.js';";
assert.ok(source.startsWith(stateImport + '\n'), 'legacy state import changed');
const persistenceImport = "import { createSaveRepository, SAVE_SLOTS } from './persistence/save-repository.js';";
const effectsImport = "import { clampStat, addNeed as mutateNeed, addMemory as remember, applyStoryEffect } from './simulation/effects.js';";
const extraImports = ["import { ensureClockMinutes as normalizeClock, formatClockTime as formatTime, getLightingPeriod as lightingPeriod, advanceClock } from './simulation/clock.js';","import { getNeedRefusal, decayNeeds, prepareTea } from './simulation/needs.js';","import { spendMoney, earnMoney, payRent, extendRent } from './simulation/economy.js';"];
const homeFloorImport = "import { HOME_LIVING, createHomeFloor } from './world/home-floor.js';";
const imports = [stateImport, persistenceImport, effectsImport, ...extraImports, "import { createInkAdapter } from './narrative/ink-adapter.js';", "import { parseNarrativeTag } from './narrative/tag-contract.js';", "import { STORY_SEQUENCE, canStartStoryBeat, isStoryBeatReady, nextStoryBeat } from './narrative/story-sequence.js';", "import { makeSceneCheckpoint, restoreSceneCheckpoint } from './narrative/scene-checkpoint.js';", "import { createIllustrationPlayer } from './presentation/illustration-player.js';", "import { createIllustrationView } from './presentation/illustration-view.js';", "import { getCharacterDefinition, getCharacterScale } from './characters/definitions.js';", "import { getRoomNPCs, readCharacterActivity } from './characters/presence.js';", "import { wantsInitiative, selectSmartObject, initiativeResponse, advanceNpcNeeds, rewardNpcSocial } from './characters/npc-policy.js';", "import { createNavigationGrid } from './world/navigation-grid.js';", "import { worldFrame } from './presentation/world-frame.js';", "import { SHOPKEEPERS, ensureClerkState as clerkState, getClerkTier as clerkTier } from './characters/clerk-social.js';", "import { getTodayWeather as townWeather, getTodayNewspaper as townNews, getFeaturedTvChannel as townTv } from './world/town-context.js';", "import { createDialogueEngine, lumiMainTopics } from './narrative/dialogue-engine.js';", "import { syncStoryPhoneMessages, syncPhoneOutreach, replyToPhoneMessage, deliverPendingPhoneReplies } from './communication/phone.js';", "import { advanceSmsTiming, deliverRepeatableSms, expireRepeatableSms, getRepeatableSms } from './communication/repeatable-sms.js';", "import { advanceContextualSmsTiming } from './communication/contextual-sms.js';", "import { readPhoneReplyStatus, renderPhoneThread } from './communication/phone-panel.js';", "import { ensureVirtualMachine } from './computer/state.js';", "import { createAppRenderer } from './computer/app-renderer.js';", "import { createDesktopShell } from './computer/desktop-shell.js';", "import { handleMessengerRollover } from './communication/legacy-messenger.js';", "import { syncKnockContacts, advanceKnockTiming, expireKnockSessions, deliverKnockContacts } from './communication/contextual-knock.js';", "import { minutesToDigitalBoundary } from './communication/digital-timing.js';", "import { canOpenApartmentConversation, openApartmentConversation, leaveApartmentConversation, apartmentConversationOptions, viewApartmentConversation, chooseApartmentTurn } from './narrative/apartment-conversation.js';", "import { dispatchStorylet, finishStorylet, validStoryletCheckpoint } from './narrative/storylet-director.js';", "import { runAmbientExchange, readWitnessedAmbientExchange } from './narrative/ambient-conversation.js';", "import { ambientContinuationOptions, chooseAmbientContinuation, readAmbientContinuation, suspendAmbientContinuation, resumeAmbientContinuation, expireAmbientContinuations } from './narrative/ambient-continuation.js';", "import { canOpenLumiPhysical, canInitiateLumiPhysical, openLumiPhysical, initiateLumiPhysical, leaveLumiPhysical, viewLumiPhysical, lumiPhysicalOptions, chooseLumiPhysical, expireLumiPhysical } from './narrative/lumi-conversation.js';", homeFloorImport].join('\n');
assert.ok(source.startsWith(imports + '\n'), 'legacy persistence import changed');
const legacySource = source.slice(imports.length);
const seam = '  window.MYGAL_TEST =';
assert.equal(source.split(seam).length, 2, 'legacy test seam moved');
const instrumented = legacySource.replace(seam, `  window.__baseline = {
    createInitialState, migrateState, applyEffect, addMemory, syncDynamicMessages,
    getNextStoryBeat, saveToSlot, state: () => state,
    useState: (next) => { state = next; },
    clampStat, CharacterSystem, DialogueAI, advanceMinutes, NpcAI, NavGrid, ROOM_DATA, TOWN_NODES, WorldManager,
    setPaused: (value) => { WorldManager.paused = value; },
    setLanguage: (lang) => { meta.settings.lang = lang; },
    silenceHUD: () => { UI.updateHUD = () => {}; },
    onRefresh: (fn) => { WorldManager.refreshScene = fn; }
  };\n${seam}`);

function setup() {
  const storage = new Map();
  const window = { MYGAL_ASSETS: {}, MYGAL_INK_SOURCES: {}, addEventListener() {} };
  const localStorage = { getItem: (key) => storage.get(key) ?? null, setItem: (key, val) => storage.set(key, val) };
  const math = Object.create(Math);
  math.random = () => 0;
  runInNewContext(instrumented, { window, localStorage, console, Math: math, createInitialState, migrateState, periodFromMinutes, createSaveRepository, SAVE_SLOTS, clampStat, mutateNeed, remember, applyStoryEffect, normalizeClock, formatTime, lightingPeriod, advanceClock, getNeedRefusal, decayNeeds, prepareTea, spendMoney, earnMoney, payRent, extendRent, createInkAdapter, parseNarrativeTag, STORY_SEQUENCE, canStartStoryBeat, isStoryBeatReady, nextStoryBeat, makeSceneCheckpoint, restoreSceneCheckpoint, createIllustrationPlayer, createIllustrationView, getCharacterDefinition, getCharacterScale, getRoomNPCs, readCharacterActivity, wantsInitiative, selectSmartObject, initiativeResponse, advanceNpcNeeds, rewardNpcSocial, createNavigationGrid, worldFrame, SHOPKEEPERS, clerkState, clerkTier, townWeather, townNews, townTv, createDialogueEngine, lumiMainTopics, syncStoryPhoneMessages, syncPhoneOutreach, replyToPhoneMessage, deliverPendingPhoneReplies, advanceSmsTiming, deliverRepeatableSms, expireRepeatableSms, getRepeatableSms, advanceContextualSmsTiming, readPhoneReplyStatus, renderPhoneThread, syncKnockContacts, advanceKnockTiming, expireKnockSessions, deliverKnockContacts, minutesToDigitalBoundary, canOpenApartmentConversation, openApartmentConversation, leaveApartmentConversation, apartmentConversationOptions, viewApartmentConversation, chooseApartmentTurn, dispatchStorylet, finishStorylet, validStoryletCheckpoint, runAmbientExchange, readWitnessedAmbientExchange, ambientContinuationOptions, chooseAmbientContinuation, readAmbientContinuation, suspendAmbientContinuation, resumeAmbientContinuation, expireAmbientContinuations, canOpenLumiPhysical, canInitiateLumiPhysical, openLumiPhysical, initiateLumiPhysical, leaveLumiPhysical, viewLumiPhysical, lumiPhysicalOptions, chooseLumiPhysical, expireLumiPhysical, ensureVirtualMachine, createAppRenderer, createDesktopShell, handleMessengerRollover }, { filename: 'engine_bundle.js' });
  return { ...window.__baseline, storage };
}

const plain = (value) => JSON.parse(JSON.stringify(value));

test('new game has independent state, canonical facts and private beliefs', () => {
  const h = setup();
  const a = h.createInitialState(), b = h.createInitialState();
  assert.equal(a.schema, 'mygal.save.v4');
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
    assert.equal(Object.hasOwn(h.state().phone.threads,'lumi'), false);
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
  assert.equal(migrated.schema, 'mygal.save.v4');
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
  const payload = JSON.parse(h.storage.get('mygal_save_v2_1'));
  assert.ok(payload.savedAt);
  assert.deepEqual(plain(h.migrateState(payload.state)), plain(h.state()));
});

test('partial nested save restores independent defaults and preserves valid data', () => {
  const h = setup();
  const input = { schema: 'mygal.save.v1', clock: { day: 3, period: 'evening' },
    world: { room: 'park', miloX: 0 }, beliefs: { roxy: { lumi_relation: 'cousin', knows_alien: false }, luca: { knows_alien: true } },
    relationships: { roxy: { trust: 0 } }, npcNeeds: { lumi: { energy: 20 } },
    phone: { unread: 0, threads: { roxy: [] } }, narrative: { completedEvents: ['a1_1_ordinary_day'] },
    maxos: { status: 'away', custom: [1, 2] } };
  const s = h.migrateState(input), base = h.createInitialState();
  assert.equal(s.clock.minutes, 1080);
  assert.equal(s.clock.period, 'evening');
  assert.equal(s.clock.day, 3);
  assert.equal(s.world.miloX, 0);
  assert.equal(s.world.miloY, base.world.miloY);
  assert.equal(s.beliefs.roxy.lumi_relation, 'cousin');
  assert.equal(s.beliefs.roxy.knows_alien, false);
  assert.equal(s.beliefs.luca.knows_alien, true);
  assert.equal(s.beliefs.mira.knows_alien, false);
  assert.equal(s.relationships.roxy.trust, 0);
  assert.equal(s.relationships.roxy.affection, base.relationships.roxy.affection);
  assert.equal(s.npcNeeds.lumi.energy, 20);
  assert.equal(s.npcNeeds.lumi.social, base.npcNeeds.lumi.social);
  assert.equal(s.phone.unread, 0);
  assert.deepEqual(plain(s.phone.threads.roxy), []);
  assert.deepEqual(plain(s.phone.threads.luca), plain(base.phone.threads.luca));
  assert.deepEqual(plain(s.narrative.completedEvents), ['a1_1_ordinary_day']);
  assert.deepEqual(plain(s.narrative.backlog), []);
  assert.deepEqual(plain(s.maxos), input.maxos);
  s.maxos.custom.push(3);
  assert.deepEqual(input.maxos.custom, [1, 2]);
  assert.deepEqual(plain(h.migrateState(s)), plain(s));
});

test('wrong-shaped fields fall back without importing prototype keys or rewriting facts', () => {
  const h = setup();
  const input = JSON.parse('{"beliefs":{"roxy":null,"luca":{"knows_alien":"true"}},"memories":{},"phone":{"threads":{"mira":null}},"lumi":{"state":"invalid"},"facts":{"lumi_species":"human","lumi_relation_to_milo":"cousin"},"__proto__":{"polluted":true}}');
  const s = h.migrateState(input);
  assert.equal(s.beliefs.roxy.knows_alien, false);
  assert.equal(s.beliefs.luca.knows_alien, false);
  assert.deepEqual(plain(s.memories), []);
  assert.ok(Array.isArray(s.phone.threads.mira));
  assert.equal(s.lumi.state, 'light');
  assert.equal(s.facts.lumi_species, 'alien');
  assert.equal(s.facts.lumi_relation_to_milo, 'none');
  assert.equal(Object.hasOwn(s, '__proto__'), false);
  assert.equal(s.polluted, undefined);
  assert.throws(() => h.migrateState(null), /Invalid save state/);
});

test('canonical Lumi state chooses the appropriate character and bilingual dialogue', () => {
  for (const lang of ['en', 'ar']) {
    for (const form of ['light', 'flicker', 'fire']) {
      const h = setup(); h.setLanguage(lang); h.silenceHUD();
      h.state().facts.lumi_sheltered = true;
      h.state().beliefs.milo.knows_alien = true;
      h.applyEffect('lumi_state:' + form);
      const key = form === 'fire' ? 'lumi_fire' : 'lumi_light';
      assert.equal(h.CharacterSystem.getDef('lumi').id, key);
      assert.ok(h.DialogueAI.composeMain('lumi', 'casual').text.length);
      assert.equal(h.state().npcSocial.main_lumi.lastLineIdx['main_' + key + '_casual'], 0);
      assert.equal(Object.keys(h.state().npcSocial.main_lumi.lastLineIdx).length, 1);
    }
  }
});

test('Luca dialogue responds to his canonical private belief in both languages', () => {
  for (const lang of ['en', 'ar']) {
    const line = (knows, roxyKnows) => {
      const h = setup(); h.setLanguage(lang); h.silenceHUD();
      h.state().beliefs.luca.knows_alien = knows;
      h.state().beliefs.roxy.knows_alien = roxyKnows;
      return h.DialogueAI.composeMain('luca', 'casual').text;
    };
    const unknown = line(false, false), known = line(true, false);
    assert.notEqual(unknown, known);
    assert.equal(line(false, true), unknown);
    assert.equal(line(true, true), known);
  }
});

test('runtime rollover preserves legacy message sync, time period and skipped decay', () => {
  const h = setup(); h.silenceHUD();
  const s = h.state();
  s.clock.minutes = 1430; s.clock.period = 'night';
  const before = plain(s.needs);
  h.advanceMinutes(20, { skipDecay: true, skipClosingCheck: true });
  assert.equal(s.clock.day, 2);
  assert.equal(s.clock.minutes, 10);
  assert.equal(s.clock.period, 'night');
  assert.deepEqual(plain(s.needs), before);
  assert.equal(s.maxos.chats.roxy.unread, 2);
  assert.equal(s.maxos.chats.roxy.msgs.at(-1).time, '12:10 AM');
  assert.equal(s.relationships.roxy.suspicion, 20);
  h.advanceMinutes(10, { skipDecay: true, skipClosingCheck: true });
  assert.equal(s.maxos.chats.roxy.unread, 2);
});

test('paused runtime does not decay NPC needs or advance timers', () => {
  const h=setup(); h.NpcAI.syncRoom('cafe'); h.setPaused(true);
  const before=plain(h.state().npcNeeds), cooldown=h.NpcAI.globalInitCooldown;
  h.NpcAI.tick(1);
  assert.deepEqual(plain(h.state().npcNeeds),before);
  assert.equal(h.NpcAI.globalInitCooldown,cooldown);
});

test('unreachable smart objects do not receive reservations or satisfy needs remotely', () => {
  const h=setup(); h.NpcAI.syncRoom('cafe');
  const ag=h.NpcAI.agents[0];
  h.NavGrid.cache.cafe=new Uint8Array(880).fill(1);
  h.NpcAI.chooseNextGoal(ag);
  assert.equal(ag.mode,'idle');
  assert.equal(ag.slotId,null);
  assert.deepEqual(plain(h.NpcAI.reservations),{});
});

test('runtime refreshes physical roster on activity changes within the same lighting period',()=>{
  const h=setup();h.silenceHUD();const s=h.state();
  s.world.room='cafe';s.clock.minutes=10*60+55;s.clock.period='morning';
  h.NpcAI.syncRoom('cafe');assert.equal(h.NpcAI.agents[0].id,'luca');
  let refreshes=0;h.onRefresh(()=>{refreshes++;h.NpcAI.syncRoom('cafe');});
  h.advanceMinutes(5,{skipClosingCheck:true});assert.equal(refreshes,1);assert.equal(h.NpcAI.agents.length,0);
});

test('runtime advances NPC needs even when player decay is skipped and NPC is off-map',()=>{
  const h=setup();h.silenceHUD();const s=h.state();
  s.clock.minutes=9*60;s.world.room='apartment_living';
  const social=s.npcNeeds.roxy.social;
  h.advanceMinutes(60,{skipDecay:true,skipClosingCheck:true});
  assert.equal(s.npcNeeds.roxy.social,social-2.5);
});

test('runtime advances interrupted Knock composing deadlines across activity transitions',()=>{
  const h=setup();h.silenceHUD();const s=h.state();
  s.clock.minutes=11*60+58;
  // Canonical pending record, equivalent to the contextual send path.
  s.conversations.push({id:'knock:roxy:catch-up',channel:'knock',topic:'catch-up',
    participants:['milo','roxy'],initialOwner:'milo',owner:'roxy',paused:false,
    history:[{id:'knock:roxy:catch-up:m0',actor:'milo',addressee:'roxy',audience:['roxy'],contentId:'knock.hello',en:'Hi',ar:'هاي',at:718,nextOwner:'roxy'}],
    pending:{id:'knock:roxy:catch-up:r1',after:'knock:roxy:catch-up:m0',notBefore:723}});
  h.advanceMinutes(302,{skipClosingCheck:true});
  assert.equal(s.clock.minutes,1020);
  assert.equal(s.conversations[0].pending.notBefore,1023);
  assert.equal(s.conversations[0].history.length,1);
  h.advanceMinutes(3,{skipClosingCheck:true});
  assert.equal(s.conversations[0].pending,null);
  assert.equal(s.conversations[0].history.length,2);
});

test('runtime integrates activity decisions and interrupted composing on the same clock intervals',()=>{
  const h=setup();h.silenceHUD();const s=h.state();
  s.clock.minutes=9*60;s.npcNeeds.roxy.energy=14;s.npcNeeds.roxy.hunger=80;
  h.advanceMinutes(58,{skipClosingCheck:true});
  assert.equal(s.npcActivityPlans.roxy.activity,'routine');
  s.conversations.push({id:'knock:roxy:catch-up',channel:'knock',topic:'catch-up',
    participants:['milo','roxy'],initialOwner:'milo',owner:'roxy',paused:false,
    history:[{id:'knock:roxy:catch-up:m0',actor:'milo',addressee:'roxy',audience:['roxy'],contentId:'knock.hello',en:'Hi',ar:'هاي',at:598,nextOwner:'roxy'}],
    pending:{id:'knock:roxy:catch-up:r1',after:'knock:roxy:catch-up:m0',notBefore:603}});
  h.advanceMinutes(62,{skipClosingCheck:true});
  assert.equal(s.clock.minutes,660);
  assert.equal(s.npcActivityPlans.roxy.activity,'rest');
  assert.equal(s.conversations[0].pending.notBefore,663);
  h.advanceMinutes(3,{skipClosingCheck:true});
  assert.equal(s.conversations[0].pending,null);
  assert.equal(s.conversations[0].history.length,2);
});


test('home v2 connects the garden and two floors with reciprocal walkable arrivals',()=>{
  const h=setup(),rooms=h.ROOM_DATA,home=h.TOWN_NODES.apartment;
  assert.equal(home.room,'apartment_hall');
  assert.equal(home.homeRooms.length,7);
  const visited=new Set(),queue=['apartment_hall'];
  while(queue.length){
    const id=queue.shift();if(visited.has(id))continue;visited.add(id);
    for(const obj of rooms[id].interactables.filter(o=>o.toRoom)){
      assert.ok(home.homeRooms.includes(obj.toRoom));
      assert.ok(rooms[obj.toRoom].interactables.some(o=>o.toRoom===id));
      assert.ok(h.WorldManager.canStandAt(obj.toRoom,obj.destX,obj.destY),id+' -> '+obj.toRoom);
      assert.notEqual(h.NavGrid.findPath(id,320,290,obj.x,obj.y),null,id+' '+obj.id);
      queue.push(obj.toRoom);
    }
  }
  assert.equal(visited.size,7);
  assert.ok(!rooms.apartment_living.interactables.some(o=>o.toRoom==='apartment_bedroom'));
  assert.equal(rooms.apartment_bedroom.interactables.find(o=>o.toRoom).toRoom,'apartment_landing');
  assert.ok(rooms.apartment_bedroom.interactables.some(o=>o.id==='pc'));
  assert.ok(rooms.apartment_bedroom.interactables.some(o=>o.id==='bed'));
});

test('runtime delivers queued SMS and Knock at the first reachable minute during a long skip',()=>{
  const seed=createInitialState();
  seed.clock.minutes=12*60;
  const sms=getRepeatableSms('roxy'),knock=getContextualKnock('roxy');
  assert.equal(sms.sendChoice(seed,'sms.roxy.day'),true);
  assert.equal(knock.sendChoice(seed,'knock.hello'),true);
  const play=steps=>{
    const h=setup();
    h.silenceHUD();
    h.useState(migrateState(plain(seed)));
    for(const minutes of steps)h.advanceMinutes(minutes,{skipDecay:true,skipClosingCheck:true});
    return h.state();
  };
  const long=play([420]),split=play([120,5,175,5,115]);
  for(const state of [long,split]){
    const sent=state.conversations.filter(c=>c.participants.includes('roxy')).map(c=>[c.channel,c.history.at(-1).at,c.pending]);
    assert.deepEqual(plain(sent),[['sms',14*60+5,null],['knock',17*60+5,null]]);
    assert.equal(state.phone.threads.roxy.filter(m=>m.id==='sms:roxy:catch-up:r1').length,1);
  }
});
