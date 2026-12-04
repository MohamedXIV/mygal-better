import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState, migrateState } from '../src/simulation/state.js';
import { selectMemory } from '../src/narrative/social-memory.js';
import { sendPhoneInitiative, replyToPhoneMessage, deliverPendingPhoneReplies } from '../src/communication/phone.js';
import { knockRoxyOptions, sendRoxyKnockChoice, deliverPendingKnockReplies, isRoxyAtKnock } from '../src/communication/contextual-knock.js';

const ids=s=>knockRoxyOptions(s).map(c=>c.id);
test('Knock can mention a work claim only after the intended contact actually reads the SMS',()=>{
  const s=createInitialState();
  assert.deepEqual(ids(s),['knock.hello']);
  assert.equal(sendPhoneInitiative(s,new Set()),true);
  assert.equal(replyToPhoneMessage(s,'roxy','r_init1','ri1_b'),true);
  assert.deepEqual(ids(s),['knock.hello']);
  s.clock.minutes+=5;
  assert.equal(deliverPendingPhoneReplies(s),1);
  assert.deepEqual(ids(s),['knock.hello','knock.checkin']);
  for (const actor of ['milo','roxy']) assert.ok(selectMemory(s.socialMemory,actor).beliefs.some(b=>b.key==='milo.said_working_for_rent'&&b.mode==='claim'));
  for (const actor of ['lumi','mira','luca']) assert.equal(selectMemory(s.socialMemory,actor).beliefs.some(b=>b.key==='milo.said_working_for_rent'),false);
  assert.equal(sendRoxyKnockChoice(s,'knock.checkin'),true);
  assert.equal(isRoxyAtKnock(s),false);
  s.clock.minutes=9*60;
  assert.equal(deliverPendingKnockReplies(s),1);
  assert.match(s.maxos.chats.roxy.msgs.at(-1).en,/said you were working/);
  assert.match(s.maxos.chats.roxy.msgs.at(-1).ar,/قلت/);
  assert.equal(s.phone.threads.roxy.some(m=>m.intentId==='knock.roxy.work'),false);
});

test('two Knock rounds persist, wait on world time, reject duplicate clicks and finish',()=>{
  const s=createInitialState();
  assert.equal(sendRoxyKnockChoice(s,'knock.checkin'),false);
  assert.equal(sendRoxyKnockChoice(s,'knock.hello'),true);
  assert.equal(sendRoxyKnockChoice(s,'knock.hello'),false);
  assert.deepEqual(ids(s),[]);
  const resumed=migrateState(JSON.parse(JSON.stringify(s)));
  resumed.clock.minutes=9*60-1;
  assert.equal(deliverPendingKnockReplies(resumed),0);
  resumed.clock.minutes++;
  const unread=resumed.maxos.chats.roxy.unread;
  assert.equal(deliverPendingKnockReplies(resumed),1);
  assert.equal(resumed.maxos.chats.roxy.unread,unread+1);
  assert.deepEqual(ids(resumed),['knock.stay','knock.bye']);
  assert.equal(sendRoxyKnockChoice(resumed,'knock.bye'),true);
  assert.equal( deliverPendingKnockReplies(resumed),0);
  resumed.clock.minutes+=5;
  assert.equal(deliverPendingKnockReplies(resumed),1);
  assert.equal(deliverPendingKnockReplies(migrateState(resumed)),0);
  assert.equal(resumed.conversations[0].owner,null);
  assert.equal(resumed.conversations[0].history.length,4);
  assert.deepEqual(ids(resumed),['knock.hello','knock.day']);
});

test('a pending Knock response survives an entire off-computer activity and a clock jump',()=>{
  const s=createInitialState();s.clock.minutes=11*60+58;
  assert.equal(sendRoxyKnockChoice(s,'knock.hello'),true);
  s.clock.minutes=12*60+10;assert.equal(deliverPendingKnockReplies(s),0);
  const saved=migrateState(JSON.parse(JSON.stringify(s)));
  saved.clock.minutes=16*60+59;assert.equal(deliverPendingKnockReplies(saved),0);
  saved.clock.minutes++;assert.equal(deliverPendingKnockReplies(saved),1);
  assert.equal(deliverPendingKnockReplies(saved),0);
});

test('a fresh session can continue to a third exchange after a previous session ended',()=>{
  let s=createInitialState();s.clock.minutes=9*60;
  const send=id=>{assert.equal(sendRoxyKnockChoice(s,id),true);s.clock.minutes+=5;assert.equal(deliverPendingKnockReplies(s),1);};
  send('knock.hello');send('knock.bye');
  const first=structuredClone(s.conversations[0]);
  assert.ok(ids(s).includes('knock.day'));
  send('knock.hello');
  assert.notEqual(s.conversations[1].id,first.id);
  assert.notEqual(s.conversations[1].history[1].contentId,first.history[1].contentId);
  send('knock.stay');
  assert.deepEqual(ids(s),['knock.more','knock.wrap']);
  assert.equal(sendRoxyKnockChoice(s,'knock.more'),true);
  s=migrateState(JSON.parse(JSON.stringify(s)));s.clock.minutes+=5;
  assert.equal(deliverPendingKnockReplies(s),1);assert.equal(deliverPendingKnockReplies(s),0);
  assert.deepEqual(s.conversations[0],first);
  assert.equal(s.conversations[1].history.length,6);
  assert.equal(s.conversations[1].owner,null);
  const turns=s.conversations.flatMap(c=>c.history.map(t=>t.id));
  assert.equal(new Set(turns).size,turns.length);
  assert.equal(s.maxos.chats.roxy.msgs.filter(m=>turns.includes(m.id)).length,turns.length);
  assert.ok(ids(s).includes('knock.day'));
});
test('the specific read work claim is not offered as a fresh opener over and over',()=>{
  const s=createInitialState();sendPhoneInitiative(s,new Set());
  assert.equal(replyToPhoneMessage(s,'roxy','r_init1','ri1_b'),true);
  s.clock.minutes+=5;assert.equal(deliverPendingPhoneReplies(s),1);
  assert.ok(ids(s).includes('knock.checkin'));
  s.clock.minutes=9*60;
  assert.equal(sendRoxyKnockChoice(s,'knock.checkin'),true);
  s.clock.minutes+=5;assert.equal(deliverPendingKnockReplies(s),1);
  assert.equal(sendRoxyKnockChoice(s,'knock.bye'),true);
  s.clock.minutes+=5;assert.equal(deliverPendingKnockReplies(s),1);
  assert.equal(ids(s).includes('knock.checkin'),false);
  assert.equal(sendRoxyKnockChoice(s,'knock.checkin'),false);
  assert.ok(selectMemory(s.socialMemory,'roxy').beliefs.some(b=>b.key==='milo.said_working_for_rent'));
  assert.equal(selectMemory(s.socialMemory,'lumi').beliefs.length,0);
});
