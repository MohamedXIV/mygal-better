import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState,migrateState } from '../src/simulation/state.js';
import { sendPhoneInitiative,replyToPhoneMessage,deliverPendingPhoneReplies } from '../src/communication/phone.js';
import { getContextualKnock,advanceKnockTiming,syncKnockContacts } from '../src/communication/contextual-knock.js';
import { createConversation,pauseConversation } from '../src/narrative/conversation-session.js';
import { selectMemory } from '../src/narrative/social-memory.js';
const roxy=getContextualKnock('roxy'),mira=getContextualKnock('mira');
const sms=s=>{assert.equal(sendPhoneInitiative(s,new Set()),true);assert.equal(replyToPhoneMessage(s,'roxy','r_init1','ri1_b'),true);};
function advance(s,n){advanceKnockTiming(s,n);s.clock.minutes+=n;}
test('equal-time ready SMS has priority over Knock, survives reload and preserves private evidence',()=>{
  let s=createInitialState();s.clock.minutes=9*60;
  sms(s);assert.equal(roxy.sendChoice(s,'knock.hello'),true);
  advance(s,5);
  assert.equal(roxy.readReplyStatus(s).phase,'deferred');
  assert.equal(syncKnockContacts(s),0);
  assert.equal(deliverPendingPhoneReplies(s),1);
  assert.equal(syncKnockContacts(s),0);
  s=migrateState(JSON.parse(JSON.stringify(s)));
  assert.equal(syncKnockContacts(s),0);
  assert.ok(selectMemory(s.socialMemory,'roxy').beliefs.some(b=>b.key==='milo.said_working_for_rent'));
  assert.ok(!selectMemory(s.socialMemory,'mira').beliefs.some(b=>b.key==='milo.said_working_for_rent'));
  advance(s,1);assert.equal(syncKnockContacts(s),1);
  assert.equal(syncKnockContacts(s),0);assert.equal(deliverPendingPhoneReplies(s),0);
});
test('oldest reachable reply wins even if SMS delivery is called first; other actor is independent',()=>{
  let s=createInitialState();s.clock.minutes=9*60;
  // Capture the legacy initiative before starting Knock so the optional
  // initiative guard does not preempt this deliberate overlap.
  assert.equal(sendPhoneInitiative(s,new Set()),true);
  assert.equal(roxy.sendChoice(s,'knock.hello'),true);
  advance(s,1);assert.equal(replyToPhoneMessage(s,'roxy','r_init1','ri1_b'),true);
  assert.equal(mira.sendChoice(s,'knock.mira.photos'),true);
  advance(s,5);
  assert.equal(deliverPendingPhoneReplies(s),0);
  assert.equal(syncKnockContacts(s),2);
  assert.equal(deliverPendingPhoneReplies(s),0);
  advance(s,1);assert.equal(deliverPendingPhoneReplies(s),1);
});
test('active physical conversation defers optional digital replies and outreach until paused',()=>{
  const s=createInitialState();s.clock.minutes=9*60;
  sms(s);assert.equal(roxy.sendChoice(s,'knock.hello'),true);
  const physical=createConversation({id:'test:physical',channel:'in_person',topic:'test',participants:['milo','roxy'],owner:'milo'});
  s.conversations.push(physical);
  advance(s,5);assert.equal(syncKnockContacts(s),0);assert.equal(deliverPendingPhoneReplies(s),0);
  assert.equal(roxy.readReplyStatus(s).phase,'deferred');
  assert.equal(pauseConversation(physical),true);
  assert.equal(deliverPendingPhoneReplies(s),1);
  advance(s,1);assert.equal(syncKnockContacts(s),1);
});
test('optional legacy phone initiative does not interrupt open contextual Knock',()=>{
  const s=createInitialState();s.clock.minutes=9*60;
  assert.equal(roxy.sendChoice(s,'knock.hello'),true);
  assert.equal(sendPhoneInitiative(s,new Set()),false);
  s.facts.mira_voluntarily_left=true;
  assert.equal(sendPhoneInitiative(s,new Set()),true);
  assert.equal(s.phone.threads.mira.at(-1).id,'m_init1');
});
