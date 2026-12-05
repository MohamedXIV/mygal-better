import { ambientContinuationOptions, chooseAmbientContinuation, readAmbientContinuation, suspendAmbientContinuation, resumeAmbientContinuation, expireAmbientContinuations } from "../src/narrative/ambient-continuation.js";
import { selectMemory } from "../src/narrative/social-memory.js";
import { createConversation } from '../src/narrative/conversation-session.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { getRoomNPCs } from '../src/characters/presence.js';
import { STORY_SEQUENCE, nextStoryBeat } from '../src/narrative/story-sequence.js';
import { runAmbientExchange } from '../src/narrative/ambient-conversation.js';
import { applyStoryEffect } from '../src/simulation/effects.js';
import { createInitialState, migrateState } from '../src/simulation/state.js';
import { openApartmentConversation, chooseApartmentTurn } from '../src/narrative/apartment-conversation.js';
import { queueStorylets, dispatchStorylet, finishStorylet, storyletChecks, validStoryletCheckpoint } from '../src/narrative/storylet-director.js';

const present={audience:['milo','roxy','lumi'],activityLocked:false,requiredHere:false};
function fixture() {
  const s=createInitialState();
  s.facts.roxy_returned=true; s.facts.lumi_sheltered=true;
  openApartmentConversation(s,null); chooseApartmentTurn(s,null,'group.help');
  s.clock.minutes=1020;
  return s;
}

test('queues a witnessed completed conversation at dusk but never interrupts required Ink or an activity',()=>{
  const s=fixture();
  queueStorylets(s,{...present,requiredHere:true});
  assert.deepEqual(s.storylets.queue.map(t=>t.id),['dusk-window']);
  assert.equal(dispatchStorylet(s,{...present,requiredHere:true}),null);
  assert.equal(dispatchStorylet(s,{...present,activityLocked:true}),null);
  const reloaded=migrateState(JSON.parse(JSON.stringify(s)));
  const token=dispatchStorylet(reloaded,present);
  assert.equal(token.knot,'storylet_dusk_window');
  assert.equal(validStoryletCheckpoint(reloaded),false);
  assert.equal(validStoryletCheckpoint(migrateState(reloaded),token.knot),true);
  assert.equal(validStoryletCheckpoint(s,token.knot),false);
  assert.equal(dispatchStorylet(reloaded,present),null);
  assert.equal(finishStorylet(reloaded,'unrelated_knot'),false);
  assert.equal(finishStorylet(reloaded,token.knot),true);
  assert.equal(finishStorylet(reloaded,token.knot),false);
  assert.equal(dispatchStorylet(migrateState(reloaded),present),null);
});

test('drops a queued storylet on changed audience, gone witness or expired time',()=>{
  const s=fixture();
  for (const changed of [
    [s=>{}, {...present,audience:['milo','roxy','lumi','mira']},'audience'],
    [s=>{s.socialMemory.events=[];},present,'prerequisite'],
    [s=>{s.clock.minutes=1140;},present,'window'],
    [s=>{s.lumi.state='fire';},present,'prerequisite'],
    [s=>{s.world.room='campus_courtyard';},present,'location'],
  ]) {
    const copy=structuredClone(s),[mutate,ctx,reason]=changed;
    queueStorylets(copy,present); assert.equal(copy.storylets.queue.length,1);
    mutate(copy);
    assert.ok(storyletChecks(copy,ctx).find(t=>t.id==='dusk-window').reasons.includes(reason));
    assert.equal(dispatchStorylet(copy,ctx),null);
    assert.deepEqual(copy.storylets.queue,[]);
  }
});

test('urgency and salience order candidates, competing scenes cannot both dispatch, pacing survives a reload',()=>{
  const s=fixture();
  const make=(id,salience,exclusive)=>({id,knot:'knot_'+id,room:s.world.room,audience:present.audience,window:[1000,1030],salience,urgency:2,exclusive,requires:()=>true});
  const catalog=[make('slow',1,'window'),make('urgent',8,'window'),make('other',2,'other')];
  queueStorylets(s,present,catalog);
  assert.deepEqual(s.storylets.queue.map(t=>t.id),['urgent','other']);
  assert.equal(dispatchStorylet(s,present,catalog).id,'urgent');
  assert.equal(finishStorylet(s,'knot_urgent'),true);
  assert.equal(dispatchStorylet(s,present,catalog),null);
  s.clock.minutes=1060;
  const later=catalog.map(c=>({...c,window:[1000,1100]}));
  assert.equal(dispatchStorylet(s,present,later).id,'other');
});

test('the evening visit supplies the real eligible dusk audience after a morning conversation',()=>{
  const s=fixture();
  s.narrative.completedEvents=STORY_SEQUENCE.slice(0,STORY_SEQUENCE.findIndex(b=>b.id==='mira_interlude_2')).map(b=>b.id);
  const beat=nextStoryBeat(s);
  assert.equal(beat.id,'mira_interlude_2');
  const ctx=()=>({...present,audience:['milo',...getRoomNPCs(s,beat,s.world.room).map(n=>n.id)]});
  s.clock.minutes=16*60+59;
  assert.equal(dispatchStorylet(s,ctx()),null);
  s.clock.minutes=17*60;
  assert.deepEqual(new Set(ctx().audience),new Set(present.audience));
  assert.equal(dispatchStorylet(s,ctx()).knot,'storylet_dusk_window');
});


function morningFixture(witness=true) {
  const s=createInitialState();
  s.facts.lumi_sheltered=true;
  for(const b of STORY_SEQUENCE.slice(0,STORY_SEQUENCE.findIndex(b=>b.id==='a2_3_luca_visit'))) applyStoryEffect(s,{unlockedEndings:[]},'complete:'+b.id);
  s.clock.minutes=9*60;s.npcNeeds.mira.social=20;
  s.world.room=witness?'apartment_living':'cafe';
  assert.equal(nextStoryBeat(s).id,'a2_3_luca_visit');
  assert.equal(runAmbientExchange(s,nextStoryBeat(s),{attentive:true}),true);
  s.world.room='apartment_living';
  return s;
}
const morningContext=s=>({audience:['milo',...getRoomNPCs(s,nextStoryBeat(s),s.world.room).map(n=>n.id)],requiredHere:nextStoryBeat(s)?.room===s.world.room,activityLocked:false});
test('morning sounds is reachable between real story beats and persists exactly once',()=>{
  let s=morningFixture();const ctx=morningContext(s);
  assert.deepEqual(new Set(ctx.audience),new Set(['milo','mira','lumi']));
  assert.equal(dispatchStorylet(s,{...ctx,activityLocked:true}),null);
  assert.equal(s.storylets.queue[0].id,'morning-sounds');
  s=migrateState(JSON.parse(JSON.stringify(s)));
  const token=dispatchStorylet(s,morningContext(s));
  assert.equal(token.knot,'storylet_morning_sounds');
  assert.equal(validStoryletCheckpoint(migrateState(s),token.knot),true);
  assert.equal(finishStorylet(s,token.knot),true);
  assert.equal(dispatchStorylet(migrateState(s),morningContext(s)),null);
});
test('morning sounds requires recent witnessed light dialogue and preserves story priority',()=>{
  const offscreen=morningFixture(false);assert.equal(dispatchStorylet(offscreen,morningContext(offscreen)),null);
  const stale=morningFixture();stale.clock.minutes+=91;assert.equal(dispatchStorylet(stale,morningContext(stale)),null);
  const fire=morningFixture();fire.lumi.state='fire';assert.equal(dispatchStorylet(fire,morningContext(fire)),null);
  const gone=morningFixture();gone.facts.mira_voluntarily_left=true;assert.equal(dispatchStorylet(gone,morningContext(gone)),null);
  const required=morningFixture();applyStoryEffect(required,{unlockedEndings:[]},'complete:a2_3_luca_visit');
  assert.equal(dispatchStorylet(required,morningContext(required)),null);
});


function humanFixture(actor){
  const s=createInitialState();
  const luca=actor==='luca';
  for(const b of STORY_SEQUENCE.slice(0,STORY_SEQUENCE.findIndex(b=>b.id===(luca?'a2_4_mira_leaves':'a2_3_luca_visit'))))applyStoryEffect(s,{unlockedEndings:[]},'complete:'+b.id);
  s.world.room=luca?'cafe':'park';s.clock.minutes=(luca?17:13)*60;
  return s;
}
test('human everyday scenes are reachable in canonical act II gaps and finish exactly once',()=>{
  for(const [actor,id,beat] of [['luca','luca-coffee-break','a2_4_mira_leaves'],['mira','mira-photo-walk','a2_3_luca_visit']]){
    let s=humanFixture(actor);assert.equal(nextStoryBeat(s).id,beat);
    assert.deepEqual(morningContext(s).audience,['milo',actor]);
    assert.equal(dispatchStorylet(s,{...morningContext(s),activityLocked:true}),null);
    assert.equal(s.storylets.queue[0].id,id);
    s=migrateState(s);const token=dispatchStorylet(s,morningContext(s));assert.equal(token.id,id);
    assert.equal(validStoryletCheckpoint(migrateState(s),token.knot),true);
    assert.equal(finishStorylet(s,token.knot),true);
    assert.equal(dispatchStorylet(migrateState(s),morningContext(s)),null);
  }
});
test('human everyday scenes require actual activity, prior introduction and correct audience',()=>{
  const cases=[
    ['luca',s=>{s.npcNeeds.luca.energy=1;}],
    ['luca',s=>{s.clock.minutes=20*60;}],
    ['luca',s=>{s.narrative.completedEvents.pop();}],
    ['mira',s=>{s.facts.mira_voluntarily_left=true;}],
    ['mira',s=>{s.narrative.completedEvents.pop();}],
    ['mira',s=>{s.clock.minutes=16*60;}],
  ];
  for(const [actor,change] of cases){const s=humanFixture(actor);change(s);assert.equal(dispatchStorylet(s,morningContext(s)),null);}
  const s=humanFixture('luca');assert.equal(dispatchStorylet(s,{...morningContext(s),audience:['milo','luca','mira']}),null);
  assert.equal(dispatchStorylet(s,{...morningContext(s),requiredHere:true}),null);
});
test('active physical speech holds human scene eligibility, but pending remote speech does not',()=>{
  const s=humanFixture('luca');
  s.conversations.push(createConversation({id:'test:physical',channel:'in_person',topic:'chat',participants:['milo','luca'],owner:'milo'}));
  assert.equal(dispatchStorylet(s,morningContext(s)),null);
  s.conversations=[];
  s.conversations.push(createConversation({id:'test:remote',channel:'sms',topic:'chat',participants:['milo','roxy'],owner:'roxy'}));
  assert.equal(dispatchStorylet(s,morningContext(s)).id,'luca-coffee-break');
});

const witnessedId='ambient:mira-lumi:1';
function kitchenFixture(){
  const s=morningFixture();
  assert.equal(dispatchStorylet(s,morningContext(s)).id,'morning-sounds');
  assert.equal(finishStorylet(s,'storylet_morning_sounds'),true);
  return s;
}

test('a witnessed morning group turn pauses and resumes after reload with exact ownership and bilingual lines',()=>{
  let s=kitchenFixture();
  const start=()=>chooseAmbientContinuation(s,nextStoryBeat(s),witnessedId,'ambient.compare','lumi');
  const view=()=>readAmbientContinuation(s,witnessedId);
  assert.equal(start(),true);
  const before=view();
  assert.equal(before.owner,'milo');
  assert.deepEqual(before.history.map(t=>t.actor),['milo','mira','lumi']);
  assert.ok(before.history.every(t=>t.en.trim()&&t.ar.trim()));
  assert.equal(start(),false);
  assert.equal(suspendAmbientContinuation(s),true);
  s=migrateState(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(view().history,before.history);
  assert.deepEqual(ambientContinuationOptions(s,nextStoryBeat(s),witnessedId),[]);
  assert.equal(resumeAmbientContinuation(s,nextStoryBeat(s),witnessedId,'mira'),true);
  assert.equal(chooseAmbientContinuation(s,nextStoryBeat(s),witnessedId,'ambient.finish'),true);
  assert.equal(view().owner,null);
  assert.equal(view().history.length,4);
  assert.equal(s.socialMemory.events.filter(e=>e.id==='followup:'+witnessedId+':heard').length,1);
  assert.ok(selectMemory(s.socialMemory,'luca').events.every(e=>e.id!=='followup:'+witnessedId+':heard'));
});

test('group continuation requires original witness and live audience and expires without invented Milo speech',()=>{
  const offscreen=morningFixture(false);
  assert.equal(chooseAmbientContinuation(offscreen,nextStoryBeat(offscreen),witnessedId,'ambient.compare'),false);
  let s=kitchenFixture();
  assert.equal(chooseAmbientContinuation(s,nextStoryBeat(s),witnessedId,'ambient.compare'),true);
  assert.equal(suspendAmbientContinuation(s),true);
  s.world.room='cafe';
  assert.equal(resumeAmbientContinuation(s,nextStoryBeat(s),witnessedId,'mira'),false);
  s.world.room='apartment_living';
  s.clock.minutes=12*60;
  assert.equal(expireAmbientContinuations(s,nextStoryBeat(s)),true);
  s=migrateState(JSON.parse(JSON.stringify(s)));
  const conversation=readAmbientContinuation(s,witnessedId);
  assert.equal(conversation.closure.reason,'idle');
  assert.equal(conversation.history.length,3);
  assert.equal(conversation.history.filter(t=>t.actor==='milo').length,1);
  assert.equal(resumeAmbientContinuation(s,nextStoryBeat(s),witnessedId,'mira'),false);
});

test('kettle callback requires closed group, exact Light evidence and actual availability and plays once',()=>{
  let s=kitchenFixture();
  assert.equal(chooseAmbientContinuation(s,nextStoryBeat(s),witnessedId,'ambient.compare'),true);
  assert.equal(dispatchStorylet(s,morningContext(s)),null);
  assert.equal(chooseAmbientContinuation(s,nextStoryBeat(s),witnessedId,'ambient.leave'),true);
  assert.equal(readAmbientContinuation(s,witnessedId).history.length,3);
  assert.equal(dispatchStorylet(s,morningContext(s)),null);
  s.clock.minutes+=30;
  for(const change of [
    copy=>{copy.socialMemory.events.find(e=>e.id==='followup:'+witnessedId+':heard').witnesses=['milo','lumi'];},
    copy=>{copy.lumi.state='fire';},
    copy=>{copy.npcNeeds.mira.energy=1;},
    copy=>{copy.world.activePov='mira';},
    copy=>{copy.clock.minutes+=61;},
  ]){
    const copy=structuredClone(s);change(copy);
    assert.equal(dispatchStorylet(copy,morningContext(copy)),null);
  }
  const token=dispatchStorylet(s,morningContext(s));
  assert.equal(token.id,'shared-kettle');
  s=migrateState(JSON.parse(JSON.stringify(s)));
  assert.equal(validStoryletCheckpoint(s,token.knot),true);
  assert.equal(finishStorylet(s,token.knot),true);
  assert.equal(dispatchStorylet(s,morningContext(s)),null);
});
