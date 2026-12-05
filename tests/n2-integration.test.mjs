import {readRelationshipPilot} from '../src/narrative/relationship-pilot.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { compileInkSources } from '../tools/compile_ink.mjs';
import { createInkAdapter } from '../src/narrative/ink-adapter.js';
import { createInitialState,migrateState } from '../src/simulation/state.js';
import { applyStoryEffect } from '../src/simulation/effects.js';
import { STORY_SEQUENCE,canStartStoryBeat,isStoryBeatReady,nextStoryBeat } from '../src/narrative/story-sequence.js';
import { getRoomNPCs, readCharacterActivity } from '../src/characters/presence.js';
import { createSaveRepository } from '../src/persistence/save-repository.js';
import { advanceClock } from '../src/simulation/clock.js';
import { decayNeeds, prepareTea } from '../src/simulation/needs.js';
import { getTodayWeather } from '../src/world/town-context.js';
import { lumiMainTopics } from '../src/narrative/dialogue-engine.js';
import { makeSceneCheckpoint, restoreSceneCheckpoint } from '../src/narrative/scene-checkpoint.js';
import { canInitiateLumiPhysical,openLumiPhysical,chooseLumiPhysical } from '../src/narrative/lumi-conversation.js';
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
 if (!isStoryBeatReady(state,beat)) state.clock.day++;
 state.world.room=beat.room;
 assert.ok(canStartStoryBeat(state,beat.id));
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
 for(const b of STORY_SEQUENCE.slice(0,STORY_SEQUENCE.findIndex(b=>b.id==='a2_3_luca_visit')))playBeat(s,lang,b);
 let beat=nextStoryBeat(s);assert.equal(beat.id,'a2_3_luca_visit');assert.equal(s.world.activePov,'milo');assert.equal(s.facts.mira_visiting,true);
 s.world.room='apartment_living';s.clock.minutes=9*60;Object.assign(s.npcNeeds.lumi,{energy:80,hunger:40,social:80,curiosity:80});
 assert.ok(getRoomNPCs(s,beat,s.world.room).some(n=>n.id==='mira'));assert.equal(openLumiPhysical(s,beat),null);
 s.clock.minutes=12*60+15;assert.deepEqual(getRoomNPCs(s,beat,s.world.room).map(n=>n.id),['lumi']);
 const session=openLumiPhysical(s,beat);assert.equal(session?.topic,'breakfast');
 assert.equal(chooseLumiPhysical(s,beat,'physical.lumi.answer'),true);
 assert.equal(chooseLumiPhysical(s,beat,'physical.lumi.bye'),true);
 s=migrateState(JSON.parse(JSON.stringify(s)));
 for(const b of STORY_SEQUENCE.slice(STORY_SEQUENCE.findIndex(b=>b.id==='a2_3_luca_visit'),STORY_SEQUENCE.findIndex(b=>b.id==='mira_interlude_2')))playBeat(s,lang,b);
 beat=nextStoryBeat(s);assert.equal(beat.id,'mira_interlude_2');assert.equal(s.world.activePov,'mira');assert.equal(s.facts.roxy_returned,true);assert.equal(s.facts.mira_voluntarily_left,true);
 s.clock.day++;s.clock.minutes=17*60+15;s.world.room='park';Object.assign(s.npcNeeds.lumi,{energy:80,hunger:80,social:20,curiosity:80});
 assert.equal(runAmbientExchange(s,beat),true);const exchange=s.conversations.at(-1);assert.equal(exchange.topic,'breakfast-routine');
 assert.equal(readConversation(exchange,'milo'),null);assert.equal(selectMemory(s.socialMemory,'roxy').beliefs.find(b=>b.key===KEY)?.source,'lumi');
 assert.ok(!selectMemory(s.socialMemory,'roxy').events.some(e=>e.id===session.id+':answer'));
 s=migrateState(JSON.parse(JSON.stringify(s)));
 for(const b of STORY_SEQUENCE.slice(STORY_SEQUENCE.findIndex(b=>b.id==='mira_interlude_2'),STORY_SEQUENCE.findIndex(b=>b.id==='a4_1_definitions_of_love')))playBeat(s,lang,b);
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

for(const lang of ['en','ar'])test('N3 relationship pilot uses a real authored story gap ('+lang+')',()=>{
 let s=createInitialState();
 for(const b of STORY_SEQUENCE.slice(0,STORY_SEQUENCE.findIndex(b=>b.id==='mira_interlude_2')))playBeat(s,lang,b);
 const beat=nextStoryBeat(s);assert.equal(beat.id,'mira_interlude_2');assert.equal(s.world.activePov,'mira');
 assert.equal(s.facts.roxy_returned,true);assert.equal(s.facts.mira_voluntarily_left,true);
 s.world.room='park';s.clock.minutes=17*60+15;
 for(const [topic,energy] of [['quiet-company',80],['n3-space',35],['n3-release',80],['n3-offer',80],['n3-check-in',80]]){
  s.clock.day++;Object.assign(s.npcNeeds.roxy,{energy,hunger:80,social:20});Object.assign(s.npcNeeds.lumi,{energy:80,hunger:80,social:20});
  s.lumiActivityPlan=null;s.npcActivityPlans={};
  assert.equal(runAmbientExchange(s,beat),true);const c=s.conversations.at(-1);assert.equal(c.topic,topic);
  assert.equal(readConversation(c,'milo'),null);s=migrateState(JSON.parse(JSON.stringify(s)));
 }
 assert.equal(readRelationshipPilot(s).phase,'kept');assert.equal(readRelationshipPilot(s).comfort,53);
 assert.equal(selectMemory(s.socialMemory,'milo').events.filter(e=>e.kind==='relationship_exchange').length,0);
});

const opening = STORY_SEQUENCE.slice(0, STORY_SEQUENCE.findIndex(beat => beat.id === 'a1_4_private_reveal'));
const reveal = STORY_SEQUENCE[opening.length];

test('the first meeting belongs to the rainy front garden even if Milo goes out late', () => {
 const s=createInitialState();
 assert.equal(readCharacterActivity(s,'lumi').activity,'unintroduced');
 for(const lang of ['en','ar']){
  const world=structuredClone(s);
  playBeat(world,lang,opening[0]);
  advanceClock(world,3*24*60);
  assert.equal(getTodayWeather(world).id,'rain');
  assert.equal(canStartStoryBeat(world,opening[1].id),false);
  assert.deepEqual(getRoomNPCs(world,nextStoryBeat(world),'apartment_living').map(n=>n.id),[]);
  world.world.room='apartment_hall';
  assert.deepEqual(getRoomNPCs(world,nextStoryBeat(world),'apartment_hall').map(n=>n.id),['lumi']);
  assert.equal(canStartStoryBeat(world,opening[1].id),true);
  world.world.activePov='mira';
  assert.equal(canStartStoryBeat(world,opening[1].id),false);
  world.world.activePov='milo';
  playBeat(world,lang,opening[1]);
  assert.equal(world.narrative.lumiArrivalDay,world.clock.day);
  assert.equal(getTodayWeather(world).id,'rain');
  assert.equal(world.facts.lumi_species,'alien');
  assert.ok(Object.values(world.beliefs).every(b=>!b.knows_alien));
  assert.equal(world.relationships.lumi.affection,0);
 }
});

for(const lang of ['en','ar'])test('private reveal needs an overnight boundary and survives the consumed Ink line ('+lang+')',()=>{
 const s=createInitialState();
 for(const beat of opening)playBeat(s,lang,beat);
 const rulesDay=s.clock.day;
 assert.equal(s.narrative.houseRulesDay,rulesDay);
 assert.equal(canStartStoryBeat(s,reveal.id),false);
 assert.equal(canStartStoryBeat(s,'a2_1_mira_arrival'),false);
 s.npcNeeds.lumi.social=15;
 Object.assign(s.relationships.lumi,{affection:100,comfort:100,trust:100});
 assert.deepEqual(lumiMainTopics(s),['casual']);
 assert.equal(openLumiPhysical(s,nextStoryBeat(s)),null);
 assert.equal(canInitiateLumiPhysical(s,nextStoryBeat(s)),false);
 advanceClock(s,24*60-s.clock.minutes);
 assert.equal(canStartStoryBeat(s,reveal.id),false);
 advanceClock(s,8*60);
 assert.equal(canStartStoryBeat(s,reveal.id),true);
 assert.deepEqual(getRoomNPCs(s,nextStoryBeat(s),s.world.room).map(n=>n.id),['lumi']);

 const storage=new Map();
 const saves=createSaveRepository(()=>({getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}));
 const adapter=createInkAdapter({Story,payload});
 adapter.start(lang,reveal.id,s);
 let line;
 for(let i=0;i<30&&!s.beliefs.milo.knows_alien;i++){
  line=adapter.nextStep();
  for(const tag of line.tags.filter(t=>t.startsWith('effect:')))applyStoryEffect(s,{},tag.slice(7));
 }
 assert.match(line.text,lang==='en'?/not from Earth/:/مش من الأرض/);
 assert.equal(s.beliefs.milo.knows_alien,true);
 assert.equal(s.lumi.state,'flicker');
 assert.equal(s.clock.act,1);
 const saved=makeSceneCheckpoint(adapter,{currentSpeaker:'lumi_light',currentExpr:'flicker',fullText:line.text,pendingChoices:[]});
 assert.ok(saves.saveSlot('auto',s,saved));
 const restored=saves.readGame('auto');
 assert.equal(restored.state.narrative.houseRulesDay,rulesDay);
 assert.equal(restored.state.beliefs.milo.knows_alien,true);
 assert.ok(['mira','roxy','luca'].every(actor=>!restored.state.beliefs[actor].knows_alien));
 const resumed=createInkAdapter({Story,payload});
 assert.equal(restoreSceneCheckpoint(resumed,restored.scene).text,line.text);
 const nextLine=resumed.nextStep();
 assert.notDeepEqual(nextLine,line);
 for(const tag of nextLine.tags.filter(t=>t.startsWith('effect:')))applyStoryEffect(restored.state,{},tag.slice(7));
 for(let i=0;i<40;i++){
  const step=resumed.nextStep();
  if(step.done)break;
  for(const tag of step.tags.filter(t=>t.startsWith('effect:')))applyStoryEffect(restored.state,{},tag.slice(7));
  if(step.choices.length)resumed.choose(0);
 }
 assert.equal(restored.state.lumi.state,'light');
 assert.equal(restored.state.clock.act,2);
 assert.equal(restored.state.narrative.completedEvents.filter(id=>id===reveal.id).length,1);
 assert.equal(nextStoryBeat(restored.state).id,'a2_1_mira_arrival');
 assert.deepEqual(lumiMainTopics(restored.state),['casual','world','tv']);
 assert.equal(restored.state.phone.threads.lumi,undefined);
});

const routes=[
 ['roxy_romance',0],['lumi_romance',1],['chosen_family',2],['consensual_triad',3],
 ['fire_mira',-1,'a2_2_mira_lumi_friendship'],['fire_luca',-1,'a2_3_luca_visit'],
 ['fire_roxy',-1,'a3_2_same_couch'],['fire_milo',-1],
];

test('every existing ending is reachable through bilingual authored progression',()=>{
 for(const [ending,decision,delayBefore] of routes){
  const states=[];
  for(const lang of ['en','ar']){
   const state=createInitialState();
   const meta={unlockedEndings:[]};
   const endingCues=[];
   const adapter=createInkAdapter({Story,payload});
   for(const beat of STORY_SEQUENCE){
    if(beat.id===reveal.id)advanceClock(state,24*60-state.clock.minutes+8*60);
    if(beat.id===delayBefore){
     // Delay this encounter until stability falls just under its escalation
     // threshold through the normal elapsed-time decay.
     const minutes=Math.ceil((state.lumi.stability-44)*60/1.6);
     advanceClock(state,minutes);
     decayNeeds(state,minutes);
    }
    // Steady Lumi with the existing kitchen action before another NPC's
    // escalation beat. This keeps the intended consequence in isolation.
    if(delayBefore && beat.id!==delayBefore && ['a2_3_luca_visit','a3_2_same_couch'].includes(beat.id)){
     state.world.room='apartment_living';
     while(state.lumi.stability<45)prepareTea(state);
    }
    state.world.room=beat.room;
    assert.ok(canStartStoryBeat(state,beat.id),beat.id);
    adapter.start(lang,beat.id,state);
    for(let i=0;i<250;i++){
     const step=adapter.nextStep();
     if(step.done)break;
     endingCues.push(...step.tags.filter(tag=>tag.startsWith('illustration:ending-')));
     for(const tag of step.tags.filter(tag=>tag.startsWith('effect:'))){
      if(applyStoryEffect(state,meta,tag.slice(7))==='advance_time'){
       advanceClock(state,180);decayNeeds(state,180);
      }
     }
     if(step.choices.length){
      const choice = beat.id==='a4_2_decision_about_truth' ? (decision<0?step.choices.length-1:decision)
       : beat.id==='a1_3_house_rules' || (beat.id===reveal.id && ending==='fire_milo') ? 1 : 0;
      adapter.choose(choice);
     }
    }
    assert.ok(state.narrative.completedEvents.includes(beat.id==='a4_2_decision_about_truth'?'a4_3_resolution':beat.id),beat.id);
   }
   assert.deepEqual(meta.unlockedEndings,[ending],lang+':'+ending);
   const cue = { roxy_romance:'roxy', lumi_romance:'lumi', consensual_triad:'triad' }[ending] ?? ending.replaceAll('_','-');
   assert.deepEqual(endingCues,['illustration:ending-'+cue],lang+':'+ending);
   states.push({beliefs:state.beliefs,facts:state.facts,relationships:state.relationships,lumi:state.lumi});
  }
  assert.deepEqual(states[0],states[1],ending+' effect parity');
 }
});

test('disclosure branches change only the listeners who actually hear Lumi or her authorized account',()=>{
 const scenes=[
  ['a2_1_mira_arrival','mira',1],
  ['a2_3_luca_visit','luca',0],
  ['a3_4_conflicting_claims','roxy',0],
 ];
 for(const lang of ['en','ar'])for(const [knot,listener,disclose] of scenes){
  function run(known,choice){
   const state=createInitialState();
   state.beliefs.milo.knows_alien=known;
   const adapter=createInkAdapter({Story,payload});
   adapter.start(lang,knot,state);
   for(let i=0;i<60;i++){
    const step=adapter.nextStep();
    if(step.done)return state;
    for(const tag of step.tags.filter(t=>t.startsWith('effect:')))applyStoryEffect(state,{},tag.slice(7));
    if(step.choices.length)adapter.choose(choice);
   }
   throw Error('Unterminated disclosure test: '+knot);
  }
  const discussed=run(true,disclose);
  assert.deepEqual(Object.keys(discussed.beliefs).filter(actor=>discussed.beliefs[actor].knows_alien),['milo',listener]);
  const guarded=run(true,disclose===0?1:0);
  assert.deepEqual(Object.keys(guarded.beliefs).filter(actor=>guarded.beliefs[actor].knows_alien),['milo']);
  if(listener==='luca')assert.equal(run(false,0).beliefs.luca.knows_alien,false);
 }
});

test('the bilingual café scene honors an actual date promise and gives the date reward only when kept',()=>{
  for(const lang of ['en','ar'])for(const outcome of ['none','kept','missed']){
    const s=createInitialState(),meta={unlockedEndings:[]};
    if(outcome!=='none')applyStoryEffect(s,meta,'promise:roxy_cafe_date');
    if(outcome==='missed')s.memories.push('mem_overslept_roxy_date');
    const before={...s.relationships.roxy};
    const adapter=createInkAdapter({Story,payload});
    adapter.start(lang,'a3_5_breathing_room',s);
    for(let n=0;n<40;n++){
      const step=adapter.nextStep();
      if(step.done)break;
      for(const tag of step.tags.filter(t=>t.startsWith('effect:')))applyStoryEffect(s,meta,tag.slice(7));
    }
    assert.ok(s.narrative.completedEvents.includes('a3_5_breathing_room'));
    assert.equal(s.promises[0]?.status,outcome==='none'?undefined:outcome);
    assert.equal(s.facts.roxy_date_kept,outcome==='kept');
    assert.equal(s.relationships.roxy.affection,before.affection+(outcome==='kept'?10:0));
    assert.equal(s.relationships.roxy.trust,before.trust+(outcome==='kept'?8:0));
  }
});
