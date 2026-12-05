import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState,migrateState } from '../src/simulation/state.js';
import { runAmbientExchange,readWitnessedAmbientExchange,AMBIENT_INTENTS } from '../src/narrative/ambient-conversation.js';
import { validateIntentCatalog } from '../src/narrative/intent-resolver.js';
import { createConversation,readConversation } from '../src/narrative/conversation-session.js';
import { selectMemory } from '../src/narrative/social-memory.js';
function fixture(){
  const s=createInitialState();Object.assign(s.facts,{lumi_sheltered:true,mira_visiting:true,mira_voluntarily_left:false});
  s.narrative.completedEvents.push('a2_1_mira_arrival');s.clock.minutes=9*60;
  s.npcNeeds.mira.social=30;return s;
}
test('offscreen NPC exchange is autonomous, scoped and exactly once across reload',()=>{
  let s=fixture();s.world.room='cafe';
  assert.deepEqual(validateIntentCatalog(AMBIENT_INTENTS),[]);
  assert.equal(runAmbientExchange(s,null),true);
  const c=s.conversations[0];
  assert.deepEqual(c.participants,['mira','lumi']);assert.equal(c.owner,null);
  assert.deepEqual(c.history.map(t=>t.actor),['mira','lumi']);
  assert.equal(readConversation(c,'milo'),null);
  assert.equal(s.npcNeeds.mira.social,34);
  s=migrateState(JSON.parse(JSON.stringify(s)));
  s.world.room='apartment_living';
  assert.equal(readWitnessedAmbientExchange(s),null);
  assert.equal(runAmbientExchange(s,null,{attentive:true}),false);
  assert.equal(s.npcNeeds.mira.social,34);
  for(const a of ['milo','roxy','luca'])assert.equal(selectMemory(s.socialMemory,a).events.length,0);
  for(const a of ['mira','lumi'])assert.equal(selectMemory(s.socialMemory,a).events.length,1);
});
test('attentive nearby player can review NPC dialogue without speaking, including Lumi facet',()=>{
  const s=fixture();s.lumi.state='fire';
  assert.equal(runAmbientExchange(s,null),false);
  assert.equal(runAmbientExchange(s,null,{attentive:true}),true);
  const v=readWitnessedAmbientExchange(s);
  assert.deepEqual(v.history.map(t=>t.actor),['mira','lumi']);
  assert.equal(v.history[1].contentId,'ambient.lumi.sounds.fire');
  assert.equal(selectMemory(s.socialMemory,'milo').events.length,1);
  assert.equal(readWitnessedAmbientExchange(migrateState(s)).id,v.id);
  s.world.room='cafe';assert.equal(readWitnessedAmbientExchange(s),null);
});
test('ambient exchange respects co-presence, mandatory story and urgent self-care',()=>{
  const s=fixture();s.world.room='cafe';
  assert.equal(runAmbientExchange(s,{id:'a2_4_mira_leaves',room:'apartment_living'}),false);
  s.clock.minutes=13*60;assert.equal(runAmbientExchange(s,null),false);
  s.clock.minutes=9*60;s.npcNeeds.lumi.hunger=5;
  assert.equal(runAmbientExchange(s,null),false);
  s.npcNeeds.lumi.hunger=80;s.facts.mira_voluntarily_left=true;
  assert.equal(runAmbientExchange(s,null),false);
  assert.equal(s.conversations.length,0);
});

test('Roxy and Lumi have distinct topics and witnessed history, without Mira or Luca learning the exchange',()=>{
  const s=fixture();Object.assign(s.facts,{roxy_returned:true,mira_visiting:false});
  s.narrative.completedEvents.push('a3_1_roxy_returns');s.npcNeeds.roxy.social=20;
  assert.equal(runAmbientExchange(s,null,{attentive:true}),true);
  const v=readWitnessedAmbientExchange(s,'roxy');
  assert.equal(v.topic,'quiet-company');
  assert.deepEqual(v.history.map(t=>t.actor),['roxy','lumi']);
  assert.equal(readWitnessedAmbientExchange(s,'mira'),null);
  for(const actor of ['mira','luca'])assert.equal(selectMemory(s.socialMemory,actor).events.length,0);
  assert.equal(s.npcNeeds.roxy.social,24);
});
test('topic rotation survives reload without repeating the same first topic on the next day',()=>{
  let s=fixture();assert.equal(runAmbientExchange(s,null,{attentive:true}),true);
  assert.equal(s.conversations[0].topic,'small-sounds');
  s=migrateState(s);s.clock.day++;s.npcNeeds.mira.social=30;
  assert.equal(runAmbientExchange(s,null,{attentive:true}),true);
  assert.equal(readWitnessedAmbientExchange(s,'mira').topic,'little-details');
  assert.equal(runAmbientExchange(s,null,{attentive:true}),false);
});
test('shared NPC cooldown blocks consecutive pairs while preserving exclusive audience',()=>{
  const s=fixture();s.clock.minutes=17*60;
  assert.equal(runAmbientExchange(s,null,{attentive:true}),true);
  Object.assign(s.facts,{roxy_returned:true,mira_visiting:false});s.narrative.completedEvents.push('a3_1_roxy_returns');s.npcNeeds.roxy.social=20;
  s.clock.minutes+=60;
  assert.equal(runAmbientExchange(s,null,{attentive:true}),false);
  s.clock.minutes+=120;
  assert.equal(runAmbientExchange(s,null,{attentive:true}),true);
  assert.equal(readWitnessedAmbientExchange(s,'roxy').topic,'quiet-company');
  assert.equal(readWitnessedAmbientExchange(s,'mira').topic,'small-sounds');
});

test('an open remote turn does not occupy an available actor’s physical speaking slot',()=>{
  const s=fixture();
  const pending=createConversation({id:'test:sms',channel:'sms',topic:'test',participants:['milo','mira'],owner:'mira'});
  const physical=createConversation({id:'test:visit',channel:'in_person',topic:'test',participants:['milo','mira'],owner:'mira'});
  s.conversations.push(pending,physical);
  assert.equal(runAmbientExchange(s,null,{attentive:true}),false);
  s.conversations.pop();
  assert.equal(runAmbientExchange(s,null,{attentive:true}),true);
  assert.equal(pending.owner,'mira');
  assert.deepEqual(readWitnessedAmbientExchange(s).history.map(turn=>turn.actor),['mira','lumi']);
});
