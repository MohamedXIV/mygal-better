import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState,migrateState } from '../src/simulation/state.js';
import { runAmbientExchange } from '../src/narrative/ambient-conversation.js';
import { ambientContinuationOptions,chooseAmbientContinuation,readAmbientContinuation } from '../src/narrative/ambient-continuation.js';
import { selectMemory } from '../src/narrative/social-memory.js';
function fixture(witness=true){
  const s=createInitialState();Object.assign(s.facts,{lumi_sheltered:true,mira_visiting:true,mira_voluntarily_left:false});
  s.narrative.completedEvents.push('a2_1_mira_arrival');s.clock.minutes=9*60;s.npcNeeds.mira.social=30;
  if(!witness)s.world.room='cafe';
  assert.equal(runAmbientExchange(s,null,{attentive:true}),true);
  s.world.room='apartment_living';return s;
}
test('witnessed ambient continuation preserves original conversation and records only explicit player speech',()=>{
  let s=fixture();const id=s.conversations[0].id,original=structuredClone(s.conversations[0]),needs=structuredClone(s.npcNeeds);
  assert.deepEqual(ambientContinuationOptions(s,null,id,'mira').map(c=>c.id),['ambient.comment','ambient.redirect','ambient.listen']);
  assert.equal(chooseAmbientContinuation(s,null,id,'ambient.listen'),false);
  assert.equal(s.conversations.length,1);
  assert.equal(chooseAmbientContinuation(s,null,id,'ambient.comment','mira'),true);
  assert.deepEqual(s.conversations[0],original);
  assert.deepEqual(readAmbientContinuation(s,id).history.map(t=>t.actor),['milo','mira','lumi']);
  assert.deepEqual(s.npcNeeds,needs);
  s=migrateState(JSON.parse(JSON.stringify(s)));
  assert.equal(chooseAmbientContinuation(s,null,id,'ambient.comment'),false);
  assert.equal(readAmbientContinuation(s,id).history.length,3);
  for(const a of ['roxy','luca'])assert.equal(selectMemory(s.socialMemory,a).events.length,0);
});
test('redirect is a new topic with two NPC responses and facet-sensitive speech',()=>{
  const s=fixture(),id=s.conversations[0].id;s.lumi.state='fire';
  assert.equal(chooseAmbientContinuation(s,null,id,'ambient.redirect'),true);
  const c=readAmbientContinuation(s,id);
  assert.equal(c.topic,'next-activity');
  assert.equal(c.history[2].contentId,'ambient.followup.lumi.redirect.fire');
  assert.equal(c.history[2].addressee,'mira');
  assert.equal(c.owner,null);
});
test('offscreen speech, stale opportunities, extra audience and mandatory story never become joinable',()=>{
  const hidden=fixture(false),hiddenId=hidden.conversations[0].id;
  assert.deepEqual(ambientContinuationOptions(hidden,null,hiddenId),[]);
  assert.equal(chooseAmbientContinuation(hidden,null,hiddenId,'ambient.comment'),false);
  assert.equal(readAmbientContinuation(hidden,hiddenId),null);
  const s=fixture(),id=s.conversations[0].id;
  assert.deepEqual(ambientContinuationOptions(s,null,id,'roxy'),[]);
  assert.deepEqual(ambientContinuationOptions(s,{id:'a2_4_mira_leaves',room:'apartment_living'},id),[]);
  s.facts.roxy_returned=true;assert.deepEqual(ambientContinuationOptions(s,null,id),[]);
  s.facts.roxy_returned=false;s.clock.minutes+=11;
  assert.equal(chooseAmbientContinuation(s,null,id,'ambient.redirect'),false);
  assert.equal(s.conversations.length,1);
});

function trioFixture(witness=true){
  const s=createInitialState();
  Object.assign(s.facts,{lumi_sheltered:true,mira_visiting:true,mira_voluntarily_left:false,roxy_returned:true});
  s.narrative.completedEvents.push('a2_1_mira_arrival','a3_1_roxy_returns');s.clock.minutes=9*60;s.npcNeeds.mira.social=30;
  if(!witness)s.world.room='cafe';
  assert.equal(runAmbientExchange(s,null,{attentive:true}),true);
  return s;
}
test('three NPCs address distinct listeners while every actual participant hears',()=>{
  const s=trioFixture(),c=s.conversations[0];
  assert.equal(c.topic,'shared-space');
  assert.deepEqual(c.history.map(t=>[t.actor,t.addressee]),[['mira','roxy'],['roxy','lumi'],['lumi','roxy']]);
  assert.deepEqual(c.history[0].audience,['roxy','lumi','milo']);
  assert.deepEqual(c.history[1].audience,['mira','lumi','milo']);
  assert.equal(selectMemory(s.socialMemory,'luca').events.length,0);
  assert.deepEqual(migrateState(s).conversations[0],c);
});
test('directed participation selects the addressed NPC, not every listener',()=>{
  for(const target of ['mira','roxy','lumi']){
    let s=trioFixture(),id=s.conversations[0].id;s.lumi.state='fire';
    for(const actor of ['mira','roxy','lumi'])Object.assign(s.npcNeeds[actor],{social:80,curiosity:80});
    const original=structuredClone(s.conversations[0]);
    assert.equal(ambientContinuationOptions(s,null,id).length,4);
    assert.equal(chooseAmbientContinuation(s,null,id,'ambient.ask.'+target),true);
    assert.deepEqual(s.conversations[0],original);
    const c=readAmbientContinuation(s,id);
    assert.deepEqual(c.history.map(t=>t.actor),['milo',target]);
    assert.equal(c.history[0].addressee,target);
    assert.deepEqual(c.history[0].audience,['mira','roxy','lumi']);
    if(target==='lumi')assert.equal(c.history[1].contentId,'ambient.directed.lumi.fire');
    s=migrateState(s);assert.equal(chooseAmbientContinuation(s,null,id,'ambient.ask.'+target),false);
    assert.equal(readAmbientContinuation(s,id).history.length,2);
  }
});
test('unwitnessed group and changed cast cannot be joined',()=>{
  const hidden=trioFixture(false),id=hidden.conversations[0].id;
  hidden.world.room='apartment_living';
  assert.equal(ambientContinuationOptions(hidden,null,id).length,0);
  const s=trioFixture(),sid=s.conversations[0].id;
  s.facts.mira_voluntarily_left=true;
  assert.equal(chooseAmbientContinuation(s,null,sid,'ambient.ask.roxy'),false);
  assert.equal(s.conversations.length,1);
});

test('one motivated listener can answer the primary speaker without stealing the addressed reply',()=>{
  let s=trioFixture(),id=s.conversations[0].id;
  s.lumi.state='light';
  Object.assign(s.npcNeeds.mira,{social:10,curiosity:80});
  Object.assign(s.npcNeeds.roxy,{social:25,curiosity:80});
  const needs=structuredClone(s.npcNeeds),original=structuredClone(s.conversations[0]);
  assert.equal(chooseAmbientContinuation(s,null,id,'ambient.ask.lumi'),true);
  const c=readAmbientContinuation(s,id);
  assert.deepEqual(c.history.map(t=>[t.actor,t.addressee]),[['milo','lumi'],['lumi','milo'],['mira','lumi']]);
  assert.deepEqual(c.history[2].audience,['roxy','lumi','milo']);
  assert.equal(c.history[2].contentId,'ambient.reaction.mira.lumi.light');
  assert.deepEqual(s.conversations[0],original);
  assert.deepEqual(s.npcNeeds,needs);
  s=migrateState(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(readAmbientContinuation(s,id),c);
  assert.equal(chooseAmbientContinuation(s,null,id,'ambient.ask.lumi'),false);
});
test('listener urgency is deterministic, self-care can outweigh social motive, and Lumi reactions respect facet',()=>{
  const s=trioFixture(),id=s.conversations[0].id;s.lumi.state='fire';
  Object.assign(s.npcNeeds.roxy,{social:10,energy:10});
  Object.assign(s.npcNeeds.lumi,{social:20,energy:80,curiosity:80});
  assert.equal(chooseAmbientContinuation(s,null,id,'ambient.ask.mira'),true);
  const c=readAmbientContinuation(s,id);
  assert.equal(c.history[2].actor,'lumi');
  assert.equal(c.history[2].contentId,'ambient.reaction.lumi.mira.fire');
  assert.equal(c.history[2].addressee,'mira');
});
