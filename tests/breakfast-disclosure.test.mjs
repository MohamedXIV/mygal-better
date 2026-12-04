import { sendRoxyKnockChoice,deliverPendingKnockReplies } from '../src/communication/contextual-knock.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState,migrateState } from '../src/simulation/state.js';
import { createConversation,appendTurn,readConversation } from '../src/narrative/conversation-session.js';
import { recordEvent,rememberAssertion,selectMemory } from '../src/narrative/social-memory.js';
import { runAmbientExchange,readWitnessedAmbientExchange } from '../src/narrative/ambient-conversation.js';
const KEY='milo.explained_breakfast_routine';
function fixture(witness=true){
 const s=createInitialState();Object.assign(s.facts,{lumi_sheltered:true,roxy_returned:true,mira_visiting:false});
 s.narrative.completedEvents.push('a3_1_roxy_returns');s.clock.minutes=17*60;s.npcNeeds.lumi.social=20;
 s.world.room=witness?'apartment_living':'cafe';
 const id='physical:lumi:1',c=createConversation({id,channel:'in_person',topic:'breakfast',participants:['milo','lumi'],owner:'lumi'});
 const add=(actor,contentId,next,at)=>assert.equal(appendTurn(c,{id:id+':t'+c.history.length,actor,addressee:actor==='lumi'?'milo':'lumi',contentId,en:'fixture',ar:'اختبار',at},next),true);
 add('lumi','physical.lumi.breakfast.open.light','milo',540);add('milo','physical.lumi.answer','lumi',540);add('lumi','physical.lumi.breakfast.reply.light','milo',540);
 add('milo','physical.lumi.bye','lumi',541);add('lumi','physical.lumi.breakfast.end.light',null,541);
 s.conversations.push(c);
 assert.equal(recordEvent(s.socialMemory,{id:id+':answer',kind:'physical_explanation',actor:'milo',day:1,minute:540,location:'apartment_living',participants:['milo','lumi'],witnesses:['milo','lumi'],assertion:{key:KEY,value:true,mode:'observation'}}),true);
 for(const a of ['milo','lumi'])assert.equal(rememberAssertion(s.socialMemory,a,id+':answer',100),true);
 return s;
}
test('intentional offscreen disclosure creates a new attributed claim without sharing the private source',()=>{
 let s=fixture(false);const original=structuredClone(s.socialMemory.events[0]);
 assert.equal(selectMemory(s.socialMemory,'roxy').beliefs.length,0);
 assert.equal(runAmbientExchange(s,null),true);
 const c=s.conversations.at(-1);assert.equal(c.topic,'breakfast-routine');assert.equal(c.history[1].contentId,'ambient.lumi.disclose.breakfast.light');
 assert.equal(readConversation(c,'milo'),null);assert.deepEqual(s.socialMemory.events[0],original);
 const m=selectMemory(s.socialMemory,'roxy');assert.equal(m.events.length,1);assert.equal(m.beliefs[0].source,'lumi');assert.equal(m.beliefs[0].mode,'claim');assert.equal(m.beliefs[0].confidence,70);
 assert.equal(m.events.some(e=>e.id===original.id),false);assert.equal(selectMemory(s.socialMemory,'milo').events.length,1);
 for(const a of ['mira','luca'])assert.equal(selectMemory(s.socialMemory,a).events.length,0);
 s=migrateState(s);assert.deepEqual(selectMemory(s.socialMemory,'roxy'),m);s.clock.day++;s.npcNeeds.lumi.social=20;assert.equal(runAmbientExchange(s,null),true);assert.notEqual(s.conversations.at(-1).topic,'breakfast-routine');
});
test('disclosure is facet sensitive and visible only to actual nearby witnesses',()=>{
 const s=fixture();s.lumi.state='fire';assert.equal(runAmbientExchange(s,null,{attentive:true}),true);
 assert.equal(readWitnessedAmbientExchange(s,'roxy').history[1].contentId,'ambient.lumi.disclose.breakfast.fire');
 assert.equal(selectMemory(s.socialMemory,'milo').beliefs.at(-1).mode,'claim');assert.equal(selectMemory(s.socialMemory,'lumi').beliefs[0].mode,'observation');
});
test('missing source, belief, witness or willingness falls back to ordinary dialogue',()=>{
 for(const scenario of ['source','belief','witness','flicker','motive']){
  const s=fixture();if(scenario==='source')s.conversations=[];
  if(scenario==='belief')s.socialMemory.beliefs=s.socialMemory.beliefs.filter(b=>b.observer!=='lumi');
  if(scenario==='witness')s.socialMemory.events[0].witnesses=['lumi'];
  if(scenario==='flicker')s.lumi.state='flicker';
  if(scenario==='motive'){s.npcNeeds.lumi.social=80;s.npcNeeds.roxy.social=20;}
  assert.equal(runAmbientExchange(s,null,{attentive:true}),true);assert.equal(s.conversations.at(-1).topic,'quiet-company');assert.equal(selectMemory(s.socialMemory,'roxy').beliefs.length,0);
 }
});

function sendAndWait(s,choice){
 assert.equal(sendRoxyKnockChoice(s,choice),true);s.clock.minutes+=5;assert.equal(deliverPendingKnockReplies(s),1);
}
function readyChat(s){s.clock.minutes=21*60;sendAndWait(s,'knock.hello');sendAndWait(s,'knock.stay');}
test('Roxy attributes her offscreen knowledge in a later Knock reply, once, even after reload',()=>{
 let s=fixture(false);assert.equal(runAmbientExchange(s,null),true);const source=s.conversations.at(-1);
 readyChat(s);assert.equal(sendRoxyKnockChoice(s,'knock.more'),true);
 s=migrateState(JSON.parse(JSON.stringify(s)));s.clock.minutes+=5;
 assert.equal(deliverPendingKnockReplies(s),1);const reply=s.conversations.at(-1).history.at(-1);
 assert.equal(reply.contentId,'knock.roxy.more.breakfast');assert.match(reply.en,/Lumi mentioned/);
 assert.equal(s.conversations.at(-1).owner,null);assert.equal(readConversation(source,'milo'),null);
 assert.equal(selectMemory(s.socialMemory,'milo').events.some(e=>e.id===source.id+':heard'),false);
 assert.equal(deliverPendingKnockReplies(s),0);
 s.clock.day++;readyChat(s);sendAndWait(s,'knock.more');assert.notEqual(s.conversations.at(-1).history.at(-1).contentId,reply.contentId);
});
test('callback requires Roxy’s own current evidence at delivery and respects her boundaries',()=>{
 for(const scenario of ['no-disclosure','lost-belief','lost-witness','contradiction','boundary']){
  const s=fixture(false);if(scenario!=='no-disclosure')assert.equal(runAmbientExchange(s,null),true);
  readyChat(s);assert.equal(sendRoxyKnockChoice(s,'knock.more'),true);
  if(scenario==='lost-belief')s.socialMemory.beliefs=s.socialMemory.beliefs.filter(b=>b.observer!=='roxy');
  if(scenario==='lost-witness')s.socialMemory.events.find(e=>e.kind==='ambient_conversation').witnesses=['lumi'];
  if(scenario==='contradiction'){
   assert.equal(recordEvent(s.socialMemory,{id:'test:correction',kind:'correction',actor:'lumi',day:s.clock.day,minute:s.clock.minutes,location:'apartment_living',participants:['roxy','lumi'],witnesses:['roxy','lumi'],assertion:{key:KEY,value:false,mode:'claim'}}),true);
   assert.equal(rememberAssertion(s.socialMemory,'roxy','test:correction',70),true);
  }
  if(scenario==='boundary')s.relationships.roxy.suspicion=80;
  s.clock.minutes+=5;assert.equal(deliverPendingKnockReplies(s),1);
  const id=s.conversations.at(-1).history.at(-1).contentId;
  assert.notEqual(id,'knock.roxy.more.breakfast');if(scenario==='boundary')assert.match(id,/^knock.roxy.boundary/);
 }
});
