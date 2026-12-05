import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState,migrateState } from '../src/simulation/state.js';
import { advanceClock } from '../src/simulation/clock.js';
import { advanceSmsTiming,deliverRepeatableSms,expireRepeatableSms,getRepeatableSms } from '../src/communication/repeatable-sms.js';
import { syncPhoneOutreach } from '../src/communication/phone.js';
import { getContextualKnock } from '../src/communication/contextual-knock.js';
import { readConversation } from '../src/narrative/conversation-session.js';
import { recordEvent,rememberAssertion,selectMemory } from '../src/narrative/social-memory.js';
import { LUCA_COFFEE_CLAIM,smsScript } from '../src/narrative/sms-conversation-intents.js';
import { validateIntentCatalog } from '../src/narrative/intent-resolver.js';

function elapse(state,minutes,held=false) {
  advanceSmsTiming(state,minutes,held);
  advanceClock(state,minutes);
  return held ? 0 : deliverRepeatableSms(state);
}

test('all contacts share a repeatable authored SMS lifecycle with unique IDs and no affinity farming',()=>{
  for (const [actor,delay] of [['roxy',5],['mira',3],['luca',7]]) {
    let state=createInitialState();
    state.clock.minutes=9*60;
    const contact=getRepeatableSms(actor), prefix='sms.'+actor+'.';
    const script=smsScript(actor);
    assert.deepEqual(validateIntentCatalog([...script.intents,...script.outreach,...Object.values(script.boundaries).flat()]),[]);
    const before=structuredClone(state.relationships);
    for (const route of ['day','break']) {
      for (const choice of [route,'redirect','one-more']) {
        assert.equal(contact.sendChoice(state,prefix+choice),true);
        assert.equal(contact.sendChoice(state,prefix+choice),false);
        assert.equal(elapse(state,delay-1),0);
        assert.equal(contact.readReplyStatus(state).phase,'composing');
        state=migrateState(JSON.parse(JSON.stringify(state)));
        assert.equal(elapse(state,1),1);
        assert.equal(deliverRepeatableSms(state),0);
      }
      assert.equal(state.conversations.at(-1).owner,null);
    }
    assert.deepEqual(state.relationships,before);
    const ids=state.phone.threads[actor].map(m=>m.id);
    assert.equal(new Set(ids).size,ids.length);
    assert.equal(state.conversations.length,2);
    assert.notEqual(state.conversations[0].id,state.conversations[1].id);
    assert.equal(readConversation(state.conversations[0],actor==='luca'?'roxy':'luca'),null);
    if(actor==='mira'){
      const batch=state.phone.threads[actor].find(m=>m.intentId===prefix+'one-more.reply');
      assert.equal(batch.en.split('\n').length,2);
      assert.equal(batch.ar.split('\n').length,2);
    }
  }
  assert.equal(getRepeatableSms('lumi'),null);
});

test('busy Luca reopens a persistent pending turn after pause, story hold, and independent phone access',()=>{
  let state=createInitialState();
  state.clock.minutes=11*60;
  const luca=getRepeatableSms('luca');
  assert.equal(luca.sendChoice(state,'sms.luca.day'),true);
  assert.equal(luca.readReplyStatus(state).phase,'waiting');
  assert.equal(elapse(state,5*60),0);
  assert.equal(luca.readReplyStatus(state).phase,'queued');
  assert.equal(luca.setPaused(state,true),true);
  assert.equal(elapse(state,10),0);
  state=migrateState(state);
  assert.deepEqual(luca.readPause(state),{paused:true});
  assert.equal(luca.setPaused(state,false),true);
  assert.equal(elapse(state,7,true),0);
  assert.equal(luca.readReplyStatus(state).waitMinutes,7);
  assert.equal(elapse(state,4),0);
  assert.equal(luca.readReplyStatus(state).phase,'composing');
  state.world.activePov='mira';
  assert.equal(elapse(state,3,true),0);
  assert.deepEqual(luca.options(state),[]);
  state.world.activePov='milo';
  const unread=state.phone.unread;
  assert.equal(elapse(state,3),1);
  assert.equal(state.phone.unread,unread+1);
  assert.equal(deliverRepeatableSms(state),0);
  assert.equal(luca.deferSession(state),true);
  state=migrateState(state);
  assert.equal(luca.readClosure(state).reason,'player-deferred');
});

function lucaClaim(state) {
  const luca=getRepeatableSms('luca');
  for (const id of ['day','share','later']) {
    assert.equal(luca.sendChoice(state,'sms.luca.'+id),true);
    if (id==='share') assert.equal(selectMemory(state.socialMemory,'luca').beliefs.length,0);
    assert.equal(elapse(state,7),1);
  }
}

test('a read SMS claim enables scoped Knock recall, without copying its transcript, and delivery rechecks it',()=>{
  const state=createInitialState(),knock=getContextualKnock('luca');
  state.clock.minutes=20*60;
  assert.equal(knock.options(state).some(row=>row.id==='knock.luca.quiet-coffee'),false);
  lucaClaim(state);
  assert.ok(selectMemory(state.socialMemory,'luca').beliefs.some(b=>b.key===LUCA_COFFEE_CLAIM.key));
  assert.ok(!selectMemory(state.socialMemory,'mira').beliefs.some(b=>b.key===LUCA_COFFEE_CLAIM.key));
  assert.ok(!state.maxos?.chats.luca.msgs.some(m=>m.id.startsWith('sms:')));
  assert.equal(knock.sendChoice(state,'knock.luca.quiet-coffee'),true);
  const revoked=migrateState(state);
  const contradicted={...LUCA_COFFEE_CLAIM,value:false};
  recordEvent(revoked.socialMemory,{id:'retracted:coffee',kind:'sms_read',day:revoked.clock.day,minute:revoked.clock.minutes,
    location:revoked.world.room,actor:'milo',participants:['milo','luca'],witnesses:['milo','luca'],assertion:contradicted});
  for (const actor of ['milo','luca']) rememberAssertion(revoked.socialMemory,actor,'retracted:coffee',100);
  for (const [game,suffix] of [[state,'reply'],[revoked,'generic']]) {
    advanceClock(game,7);
    assert.equal(knock.deliver(game),1);
    assert.equal(knock.deliver(game),0);
    assert.equal(game.conversations.at(-1).history.at(-1).contentId,'knock.luca.quiet-coffee.'+suffix);
  }
});

test('delivery-time willingness can decline and expiry or decline cannot trigger an unsolicited nudge',()=>{
  const state=createInitialState(),roxy=getRepeatableSms('roxy');
  state.clock.minutes=9*60;
  assert.equal(roxy.sendChoice(state,'sms.roxy.day'),true);
  assert.equal(elapse(state,5),1);
  assert.equal(roxy.sendChoice(state,'sms.roxy.share'),true);
  state.relationships.roxy.suspicion=70;
  assert.equal(elapse(state,5),1);
  assert.equal(state.conversations.at(-1).owner,null);
  assert.equal(state.phone.threads.roxy.at(-1).intentId,'sms.roxy.decline');
  assert.equal(selectMemory(state.socialMemory,'roxy').beliefs.length,0);
  state.relationships.roxy.suspicion=15;
  state.npcNeeds.roxy.social=15;
  advanceClock(state,24*60);
  assert.equal(roxy.planOutreach(state),null);
  assert.equal(expireRepeatableSms(state),false);
});

test('autonomous SMS is contextual and deterministic for all contacts and does not spam',()=>{
  for (const [actor,minute,event,motive] of [
    ['roxy',15*60,'a1_1_ordinary_day','plan'],
    ['mira',13*60,'a2_2_mira_lumi_friendship','plan'],
    ['luca',16*60,'a1_1_ordinary_day','plan'],
  ]) {
    const state=createInitialState(),contact=getRepeatableSms(actor);
    state.clock.minutes=minute;
    assert.equal(contact.planOutreach(state),null);
    state.narrative.completedEvents.push(event);
    if (actor==='roxy') {
      state.facts.roxy_returned=true;state.facts.roxy_away=false;
      state.promises.push({id:'roxy_cafe_date',status:'active'});
    }
    if (actor==='mira') state.facts.mira_visiting=true;
    const first=contact.planOutreach(state);
    assert.equal(first?.selected.id,'sms.'+actor+'.outreach.'+motive);
    assert.deepEqual(contact.planOutreach(migrateState(state)),first);
    const unread=state.phone.unread;
    assert.equal(contact.initiate(state),1);
    assert.equal(state.phone.unread,unread+1);
    assert.equal(contact.initiate(state),0);
    const restored=migrateState(state);
    assert.equal(contact.initiate(restored),0);
    assert.equal(restored.phone.threads[actor].filter(m=>m.id===state.conversations.at(-1).history[0].id).length,1);
    assert.equal(contact.options(restored).some(o=>o.id==='sms.'+actor+'.share'),true);
    assert.equal(contact.deferSession(restored),true);
    advanceClock(restored,24*60);
    assert.equal(contact.initiate(restored),0);
  }
  const asleep=createInitialState();
  asleep.clock.minutes=1*60;
  asleep.narrative.completedEvents.push('a1_1_ordinary_day');
  assert.equal(syncPhoneOutreach(asleep),0);
  asleep.clock.minutes=8*60+30;
  assert.equal(syncPhoneOutreach(asleep),1);
  assert.equal(asleep.phone.threads.roxy.at(-1).id,'r_init1');
  assert.equal(syncPhoneOutreach(asleep),0);
});

test('partitioned busy intervals produce the same deadline and deterministic reply after reload',()=>{
  const start=createInitialState();
  start.clock.minutes=11*60+58;
  assert.equal(getRepeatableSms('roxy').sendChoice(start,'sms.roxy.day'),true);
  const whole=migrateState(start), partitioned=migrateState(start);
  const until=14*60-start.clock.minutes;
  elapse(whole,until);
  for (let i=0;i<until;i++) elapse(partitioned,1);
  assert.deepEqual(whole.conversations,partitioned.conversations);
  const roundTrip=migrateState(JSON.parse(JSON.stringify(partitioned)));
  assert.equal(elapse(whole,3),1);
  assert.equal(elapse(roundTrip,3),1);
  assert.deepEqual(whole.phone.threads.roxy,roundTrip.phone.threads.roxy);
  assert.equal(deliverRepeatableSms(roundTrip),0);
});
