import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState, migrateState } from '../src/simulation/state.js';
import { readConversation } from '../src/narrative/conversation-session.js';
import { selectMemory } from '../src/narrative/social-memory.js';
import { openApartmentConversation, leaveApartmentConversation, chooseApartmentTurn, apartmentConversationOptions } from '../src/narrative/apartment-conversation.js';
import { sendPhoneInitiative, replyToPhoneMessage, deliverPendingPhoneReplies } from '../src/communication/phone.js';

function setup() {
  const s=createInitialState();
  s.facts.lumi_sheltered=true;
  s.facts.roxy_returned=true;
  return s;
}
test('Roxy and Lumi talk to each other, but group listeners do not get the private SMS',()=>{
  const s=setup();
  sendPhoneInitiative(s,new Set());
  replyToPhoneMessage(s,'roxy','r_init1','ri1_b');
  s.clock.minutes+=5;
  assert.equal(deliverPendingPhoneReplies(s),1);
  const group=openApartmentConversation(s,null);
  assert.deepEqual(group.history.map(x=>[x.actor,x.addressee]),[['roxy','lumi'],['lumi','roxy']]);
  assert.deepEqual(group.history[0].audience,['milo','lumi']);
  assert.equal(readConversation(s.conversations.find(x=>x.id===group.id),'mira'),null);
  assert.equal(selectMemory(s.socialMemory,'lumi').beliefs.some(b=>b.key==='milo.said_working_for_rent'),false);
  assert.ok(selectMemory(s.socialMemory,'lumi').events.some(e=>e.id==='apartment:window-light:interest'));
  assert.deepEqual(apartmentConversationOptions(s,null).map(c=>c.id),['group.help','group.silent']);
  assert.doesNotMatch(group.history.map(t=>t.en).join(' '),/rent|texted|SMS/);
});

test('pause and Continue recheck room, story and all actual listeners before accepting the choice',()=>{
  const s=setup();
  assert.equal(openApartmentConversation(s,{room:'apartment_living',id:'required'}),null);
  const group=openApartmentConversation(s,null);
  assert.equal(leaveApartmentConversation(s),true);
  const resumed=migrateState(JSON.parse(JSON.stringify(s)));
  assert.equal(resumed.conversations[0].paused,true);
  resumed.world.room='campus_courtyard';
  assert.equal(openApartmentConversation(resumed,null),null);
  resumed.world.room='apartment_living';
  resumed.facts.mira_visiting=true;
  assert.equal(openApartmentConversation(resumed,null),null);
  resumed.facts.mira_visiting=false;
  assert.equal(openApartmentConversation(resumed,null).id,group.id);
  assert.equal(chooseApartmentTurn(resumed,null,'group.silent'),true);
  const done=resumed.conversations[0];
  assert.equal(done.owner,null);
  assert.deepEqual(done.history.map(t=>t.contentId),['group.roxy.window','group.lumi.window','group.silent','group.roxy.give-space']);
  assert.equal(chooseApartmentTurn(resumed,null,'group.help'),false);
  assert.deepEqual(migrateState(resumed).conversations,resumed.conversations);
});

test('offering help changes the ending and does not repeat the witnessed memory',()=>{
  const s=setup();
  openApartmentConversation(s,null);
  assert.equal(chooseApartmentTurn(s,null,'group.help'),true);
  assert.equal(s.conversations[0].history.at(-1).contentId,'group.lumi.accept');
  assert.equal(s.socialMemory.events.filter(e=>e.id==='apartment:window-light:interest').length,1);
  assert.equal(openApartmentConversation(s,null),null);
});

test('all three Lumi facets have distinct bilingual opening and follow-up lines without invented memory',()=>{
  const texts=new Set();
  for (const facet of ['light','fire','flicker']) {
    const s=setup();s.lumi.state=facet;
    const g=openApartmentConversation(s,null);
    const suffix=facet==='light'?'':'.'+facet;
    assert.equal(g.history.at(-1).contentId,'group.lumi.window'+suffix);
    assert.ok(g.history.at(-1).ar);
    assert.ok(chooseApartmentTurn(s,null,'group.help'));
    const final=s.conversations[0].history.at(-1);
    assert.equal(final.contentId,'group.lumi.accept'+suffix);
    texts.add(final.en);
    assert.ok(final.ar);
    assert.equal(s.socialMemory.events.filter(e=>e.id==='apartment:window-light:interest').length,1);
  }
  assert.equal(texts.size,3);
});
test('facet change during a paused conversation preserves committed words and selects the live follow-up',()=>{
  const s=setup();const first=openApartmentConversation(s,null);
  leaveApartmentConversation(s);
  const loaded=migrateState(JSON.parse(JSON.stringify(s)));
  loaded.lumi.state='fire';
  const resumed=openApartmentConversation(loaded,null);
  assert.deepEqual(resumed.history,first.history);
  assert.equal(chooseApartmentTurn(loaded,null,'group.help'),true);
  assert.equal(loaded.conversations[0].history.at(-1).contentId,'group.lumi.accept.fire');
});
