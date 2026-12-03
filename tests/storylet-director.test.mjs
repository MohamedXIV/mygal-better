import test from 'node:test';
import assert from 'node:assert/strict';
import { getRoomNPCs } from '../src/characters/presence.js';
import { STORY_SEQUENCE, nextStoryBeat } from '../src/narrative/story-sequence.js';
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
  s.narrative.completedEvents=STORY_SEQUENCE.slice(0,12).map(b=>b.id);
  const beat=nextStoryBeat(s);
  assert.equal(beat.id,'mira_interlude_2');
  const ctx=()=>({...present,audience:['milo',...getRoomNPCs(s,beat,s.world.room).map(n=>n.id)]});
  s.clock.minutes=16*60+59;
  assert.equal(dispatchStorylet(s,ctx()),null);
  s.clock.minutes=17*60;
  assert.deepEqual(new Set(ctx().audience),new Set(present.audience));
  assert.equal(dispatchStorylet(s,ctx()).knot,'storylet_dusk_window');
});
