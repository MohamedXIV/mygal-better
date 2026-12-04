import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { compileInkSources } from '../tools/compile_ink.mjs';
import { createInkAdapter } from '../src/narrative/ink-adapter.js';
import { createInitialState,migrateState } from '../src/simulation/state.js';
import { applyStoryEffect } from '../src/simulation/effects.js';
import { STORY_SEQUENCE,nextStoryBeat } from '../src/narrative/story-sequence.js';
import { getRoomNPCs } from '../src/characters/presence.js';
import { openLumiPhysical,chooseLumiPhysical } from '../src/narrative/lumi-conversation.js';
import { runAmbientExchange } from '../src/narrative/ambient-conversation.js';
import { selectMemory } from '../src/narrative/social-memory.js';
import { readConversation } from '../src/narrative/conversation-session.js';
import { sendRoxyKnockChoice,deliverPendingKnockReplies } from '../src/communication/contextual-knock.js';
const require=createRequire(import.meta.url);
const {Story}=require('../node_modules/inkjs/dist/ink-full.js');
const payload=compileInkSources();
const KEY='milo.explained_breakfast_routine';
// Domain integration, not a browser playthrough. Traverse actual Ink paths and
// apply their tags; sample clock/needs explicitly rather than simulating travel.
function playBeat(state,lang,beat){
 assert.equal(nextStoryBeat(state)?.id,beat.id);
 state.world.room=beat.room;
 const adapter=createInkAdapter({Story,payload});adapter.start(lang,beat.id,state);
 for(let n=0;n<250;n++){
  const step=adapter.nextStep();
  if(step.done){assert.ok(state.narrative.completedEvents.includes(beat.id));return;}
  for(const tag of step.tags??[])if(tag.startsWith('effect:'))applyStoryEffect(state,{unlockedEndings:[]},tag.slice(7));
  if(step.choices?.length)adapter.choose(0);
 }
 throw Error('Unterminated '+beat.id);
}
for(const lang of ['en','ar'])test('N2 authored route: private explanation, offscreen disclosure and later Knock ('+lang+')',()=>{
 let s=createInitialState();
 for(const b of STORY_SEQUENCE.slice(0,5))playBeat(s,lang,b);
 let beat=nextStoryBeat(s);assert.equal(beat.id,'a2_3_luca_visit');assert.equal(s.world.activePov,'milo');assert.equal(s.facts.mira_visiting,true);
 s.world.room='apartment_living';s.clock.minutes=9*60;Object.assign(s.npcNeeds.lumi,{energy:80,hunger:40,social:80,curiosity:80});
 assert.ok(getRoomNPCs(s,beat,s.world.room).some(n=>n.id==='mira'));assert.equal(openLumiPhysical(s,beat),null);
 s.clock.minutes=12*60+15;assert.deepEqual(getRoomNPCs(s,beat,s.world.room).map(n=>n.id),['lumi']);
 const session=openLumiPhysical(s,beat);assert.equal(session?.topic,'breakfast');
 assert.equal(chooseLumiPhysical(s,beat,'physical.lumi.answer'),true);
 assert.equal(chooseLumiPhysical(s,beat,'physical.lumi.bye'),true);
 s=migrateState(JSON.parse(JSON.stringify(s)));
 for(const b of STORY_SEQUENCE.slice(5,12))playBeat(s,lang,b);
 beat=nextStoryBeat(s);assert.equal(beat.id,'mira_interlude_2');assert.equal(s.world.activePov,'mira');assert.equal(s.facts.roxy_returned,true);assert.equal(s.facts.mira_voluntarily_left,true);
 s.clock.day++;s.clock.minutes=17*60+15;s.world.room='park';Object.assign(s.npcNeeds.lumi,{energy:80,hunger:80,social:20,curiosity:80});
 assert.equal(runAmbientExchange(s,beat),true);const exchange=s.conversations.at(-1);assert.equal(exchange.topic,'breakfast-routine');
 assert.equal(readConversation(exchange,'milo'),null);assert.equal(selectMemory(s.socialMemory,'roxy').beliefs.find(b=>b.key===KEY)?.source,'lumi');
 assert.ok(!selectMemory(s.socialMemory,'roxy').events.some(e=>e.id===session.id+':answer'));
 s=migrateState(JSON.parse(JSON.stringify(s)));
 for(const b of STORY_SEQUENCE.slice(12,14))playBeat(s,lang,b);
 assert.equal(nextStoryBeat(s).id,'a4_1_definitions_of_love');assert.equal(s.world.activePov,'milo');
 s.world.room='apartment_bedroom';s.clock.minutes=21*60;Object.assign(s.npcNeeds.roxy,{energy:80,hunger:80,social:80,curiosity:80});
 for(const choice of ['knock.hello','knock.stay','knock.more']){
  assert.equal(sendRoxyKnockChoice(s,choice),true);
  s=migrateState(JSON.parse(JSON.stringify(s)));s.clock.minutes+=5;
  assert.equal(deliverPendingKnockReplies(s),1);assert.equal(deliverPendingKnockReplies(s),0);
 }
 assert.equal(s.conversations.at(-1).history.at(-1).contentId,'knock.roxy.more.breakfast');
 assert.equal(s.conversations.at(-1).owner,null);
 assert.equal(selectMemory(s.socialMemory,'milo').events.some(e=>e.id===exchange.id+':heard'),false);
});
