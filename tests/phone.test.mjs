import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState, migrateState, periodFromMinutes } from '../src/simulation/state.js';
import { syncStoryPhoneMessages, sendPhoneInitiative, replyToPhoneMessage, deliverPendingPhoneReplies } from '../src/communication/phone.js';

test('story phone messages are gated, deduplicated and do not rewrite historical variant',()=>{
  const s=createInitialState();
  assert.equal(syncStoryPhoneMessages(s),0);
  s.narrative.completedEvents.push('a1_2_lumi_arrival','a2_4_mira_leaves');
  assert.equal(syncStoryPhoneMessages(s),2);
  assert.equal(Object.hasOwn(s.phone.threads,'lumi'),false);
  const initial=structuredClone(s.phone);
  s.beliefs.mira.knows_alien=true;
  assert.equal(syncStoryPhoneMessages(s),0);
  assert.deepEqual(s.phone,initial);
  const known=createInitialState();
  known.beliefs.mira.knows_alien=true;known.narrative.completedEvents.push('a2_4_mira_leaves');
  syncStoryPhoneMessages(known);
  assert.ok(known.phone.threads.mira.some(m=>m.id==='m2_alien'));
  assert.ok(!known.phone.threads.mira.some(m=>m.id==='m2_norm'));
});
test('phone initiative respects presence, departure flags, and one message per tick',()=>{
  const s=createInitialState();
  assert.equal(sendPhoneInitiative(s,new Set(['roxy'])),false);
  s.facts.mira_voluntarily_left=true;
  assert.equal(sendPhoneInitiative(s,new Set()),true);
  assert.equal(s.phone.threads.roxy.at(-1).id,'r_init1');
  assert.equal(sendPhoneInitiative(s,new Set()),true);
  assert.equal(s.phone.threads.mira.at(-1).id,'m_init1');
  assert.equal(sendPhoneInitiative(s,new Set()),false);
  assert.equal(s.phone.unread,4);
});
test('phone reply effects and bilingual transcript are applied exactly once even after save/load',()=>{
  const s=createInitialState();sendPhoneInitiative(s,new Set());
  assert.equal(replyToPhoneMessage(s,'roxy','r_init1','ri1_a'),true);
  assert.equal(s.relationships.roxy.affection,71);assert.equal(s.needs.mood,81);
  s.clock.minutes+=5; assert.equal(deliverPendingPhoneReplies(s),1);
  assert.equal(s.phone.threads.roxy.at(-2).from,'milo');
  assert.equal(s.phone.threads.roxy.at(-1).from,'roxy');
  assert.ok(s.phone.threads.roxy.at(-1).ar);
  const loaded=migrateState(JSON.parse(JSON.stringify(s)));
  const before=structuredClone(loaded);
  assert.equal(replyToPhoneMessage(loaded,'roxy','r_init1','ri1_a'),false);
  assert.equal(replyToPhoneMessage(loaded,'roxy','r_init1','ri1_b'),false);
  assert.deepEqual(loaded,before);
});
test('invalid phone reply does not mutate world or transcript',()=>{
  const s=createInitialState(),before=structuredClone(s);
  for(const args of [['missing','x','y'],['constructor','x','y'],['luca','l1','missing'],['roxy','l1','l1_a']]) assert.equal(replyToPhoneMessage(s,...args),false);
  assert.deepEqual(s,before);
});

test('Lumi has no mobile contact even after arrival or loading malformed current state',()=>{
  const s=createInitialState();s.narrative.completedEvents.push('a1_2_lumi_arrival');
  assert.equal(syncStoryPhoneMessages(s),0);
  assert.equal(Object.hasOwn(s.phone.threads,'lumi'),false);
  s.phone.threads.lumi=[{id:'fake',replies:[{id:'x'}]}];
  assert.equal(replyToPhoneMessage(s,'lumi','fake','x'),false);
  assert.equal(Object.hasOwn(migrateState(s).phone.threads,'lumi'),false);
});

test('Roxy work follow-up uses the contextual bilingual pool and saves the selected line once',()=>{
  const s=createInitialState();
  assert.equal(sendPhoneInitiative(s,new Set()),true);
  const saved=s.phone.threads.roxy.at(-1);
  // Current v3 saves can still contain a legacy preselected response.
  const stale=saved.replies.find(r=>r.id==='ri1_b');
  stale.replyEn='Legacy stub'; stale.replyAr='نص قديم';
  const twin=migrateState(JSON.parse(JSON.stringify(s)));
  assert.equal(replyToPhoneMessage(s,'roxy','r_init1','ri1_b'),true);
  assert.equal(replyToPhoneMessage(twin,'roxy','r_init1','ri1_b'),true);
  for (const game of [s,twin]) { game.clock.minutes+=5; assert.equal(deliverPendingPhoneReplies(game),1); }
  const response=s.phone.threads.roxy.at(-1);
  assert.match(response.intentId,/^roxy\.work\./);
  for (const field of ['en','ar']) assert.notEqual(response[field],stale[field==='en'?'replyEn':'replyAr']);
  assert.match(response.ar,/[\u0600-\u06ff]/u);
  assert.deepEqual(response,twin.phone.threads.roxy.at(-1));
  const resumed=migrateState(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(resumed.phone.threads.roxy.at(-1),response);
  assert.equal(replyToPhoneMessage(resumed,'roxy','r_init1','ri1_b'),false);
  assert.deepEqual(resumed.phone.threads.roxy.at(-1),response);
});

test('Roxy reply stays pending across save while she is asleep, then delivers exactly once',()=>{
  const s=createInitialState();
  s.clock.minutes=23*60;
  assert.equal(sendPhoneInitiative(s,new Set()),true);
  const unread=s.phone.unread;
  const trust=s.relationships.roxy.trust;
  assert.equal(replyToPhoneMessage(s,'roxy','r_init1','ri1_b'),true);
  assert.equal(s.relationships.roxy.trust,trust+6);
  assert.equal(s.phone.threads.roxy.at(-1).id,'r_init1_m');
  assert.equal(s.phone.unread,unread);
  assert.equal(s.conversations[0].pending.id,'r_init1_r');
  // Deliberately retain an overdue pending turn while the contact is asleep.
  const reloaded=migrateState(JSON.parse(JSON.stringify(s)));
  reloaded.clock.minutes+=30;
  assert.equal(deliverPendingPhoneReplies(reloaded),0);
  reloaded.clock.day++;
  reloaded.clock.minutes=8*60;
  reloaded.clock.period=periodFromMinutes(reloaded.clock.minutes);
  assert.equal(deliverPendingPhoneReplies(reloaded),1);
  assert.equal(reloaded.phone.unread,unread+1);
  assert.equal(reloaded.conversations[0].pending,null);
  assert.equal(reloaded.conversations[0].history[2].id,'r_init1_r');
  const sends=reloaded.socialMemory.events.filter(e=>e.id==='phone-reply:r_init1' || e.id==='phone-delivery:r_init1_r');
  assert.deepEqual(sends.map(e=>e.witnesses),[['milo'],['roxy']]);
  const resumed=migrateState(JSON.parse(JSON.stringify(reloaded)));
  assert.equal(deliverPendingPhoneReplies(resumed),0);
  assert.equal(replyToPhoneMessage(resumed,'roxy','r_init1','ri1_b'),false);
  assert.equal(resumed.relationships.roxy.trust,trust+6);
  assert.deepEqual(resumed,reloaded);
});

test('Roxy SMS defers during a busy activity, then delivers when the phone becomes reachable',()=>{
  const s=createInitialState();s.clock.minutes=11*60+58;
  sendPhoneInitiative(s,new Set());assert.equal(replyToPhoneMessage(s,'roxy','r_init1','ri1_b'),true);
  s.clock.minutes=12*60+10;assert.equal(deliverPendingPhoneReplies(s),0);
  const loaded=migrateState(JSON.parse(JSON.stringify(s)));
  loaded.clock.minutes=14*60;assert.equal(deliverPendingPhoneReplies(loaded),1);
  assert.equal(deliverPendingPhoneReplies(loaded),0);
});

test('Mira departure SMS preserves a pending reply and records a private claim only on delivery',()=>{
  let s=createInitialState();s.facts.mira_voluntarily_left=true;s.clock.minutes=23*60;
  assert.equal(sendPhoneInitiative(s,new Set(['roxy'])),true);
  const initial=s.phone.threads.mira.at(-1);
  assert.equal(initial.id,'m_init1');
  initial.replies[0].replyEn='stale';initial.replies[0].replyAr='قديم';
  const close=s.relationships.mira.closeness;
  assert.equal(replyToPhoneMessage(s,'mira','m_init1','mi1_a'),true);
  assert.equal(s.relationships.mira.closeness,close+6);
  assert.equal(s.conversations[0].pending.id,'m_init1_r');
  assert.equal(s.phone.threads.mira.some(m=>m.id==='m_init1_r'),false);
  assert.equal(s.socialMemory.events.some(e=>e.id==='sms:mira:read:meals'),false);
  s=migrateState(JSON.parse(JSON.stringify(s)));
  s.clock.minutes+=10;assert.equal(deliverPendingPhoneReplies(s),0);
  s.clock.day++;s.clock.minutes=8*60;
  assert.equal(deliverPendingPhoneReplies(s),1);
  const response=s.phone.threads.mira.at(-1);
  assert.ok(response.intentId.startsWith('mira.meals.'));
  assert.notEqual(response.en,'stale');assert.notEqual(response.ar,'قديم');
  const memory=s.socialMemory.events.find(e=>e.id==='sms:mira:read:meals');
  assert.deepEqual(memory.witnesses,['milo','mira']);assert.equal(memory.assertion.mode,'claim');
  s=migrateState(s);
  assert.equal(deliverPendingPhoneReplies(s),0);
  assert.equal(replyToPhoneMessage(s,'mira','m_init1','mi1_a'),false);
  assert.equal(s.relationships.mira.closeness,close+6);
  assert.equal(s.phone.threads.mira.filter(m=>m.id==='m_init1_r').length,1);
});
test('Mira and Roxy SMS deliveries have independent eligibility and delay',()=>{
  const s=createInitialState();s.clock.minutes=9*60;s.facts.mira_voluntarily_left=true;
  assert.equal(sendPhoneInitiative(s,new Set()),true);
  assert.equal(sendPhoneInitiative(s,new Set()),true);
  assert.equal(replyToPhoneMessage(s,'roxy','r_init1','ri1_b'),true);
  assert.equal(replyToPhoneMessage(s,'mira','m_init1','mi1_b'),true);
  s.clock.minutes+=2;assert.equal(deliverPendingPhoneReplies(s),0);
  s.clock.minutes++;assert.equal(deliverPendingPhoneReplies(s),1);
  assert.ok(s.phone.threads.mira.at(-1).intentId.startsWith('mira.food.'));
  s.clock.minutes+=2;assert.equal(deliverPendingPhoneReplies(s),1);
  assert.ok(s.phone.threads.roxy.at(-1).intentId.startsWith('roxy.work.'));
  assert.equal(deliverPendingPhoneReplies(s),0);
  assert.equal(s.socialMemory.events.some(e=>e.id==='sms:mira:read:meals'),false);
});
test('already answered legacy Mira message is not replayed or retroactively remembered',()=>{
  const s=createInitialState();s.facts.mira_voluntarily_left=true;
  assert.equal(sendPhoneInitiative(s,new Set(['roxy'])),true);
  s.phone.replied.m_init1='mi1_a';
  s.phone.threads.mira.push({id:'m_init1_m',from:'milo',en:'old sent',ar:'قديم'},
    {id:'m_init1_r',from:'mira',en:'old reply',ar:'قديم'});
  const loaded=migrateState(s),before=structuredClone(loaded);
  assert.equal(deliverPendingPhoneReplies(loaded),0);
  assert.equal(replyToPhoneMessage(loaded,'mira','m_init1','mi1_a'),false);
  assert.deepEqual(loaded,before);
});

test('initial Mira and Luca texts become independent contextual exchanges from day one',()=>{
  let s=createInitialState();s.clock.minutes=8*60+30;
  const loyalty=s.relationships.luca.loyalty,closeness=s.relationships.mira.closeness;
  assert.equal(replyToPhoneMessage(s,'mira','m1','m1_a'),true);
  assert.equal(replyToPhoneMessage(s,'luca','l1','l1_a'),true);
  assert.equal(s.relationships.mira.closeness,closeness+6);
  assert.equal(s.relationships.luca.loyalty,loyalty+6);
  assert.equal(s.phone.threads.mira.some(m=>m.id==='m1_r'),false);
  assert.equal(s.phone.threads.luca.some(m=>m.id==='l1_r'),false);
  s=migrateState(JSON.parse(JSON.stringify(s)));
  s.clock.minutes+=3;assert.equal(deliverPendingPhoneReplies(s),1);
  assert.ok(s.phone.threads.mira.at(-1).intentId.startsWith('mira.welcome.'));
  s.clock.minutes+=4;assert.equal(deliverPendingPhoneReplies(s),1);
  assert.ok(s.phone.threads.luca.at(-1).intentId.startsWith('luca.coffee.'));
  assert.equal(deliverPendingPhoneReplies(s),0);
  for(const [actor,id] of [['mira','m1'],['luca','l1']]){
    const event=s.socialMemory.events.find(e=>e.id==='phone-reply:'+id);
    assert.equal(event.kind,'sms_sent');assert.deepEqual(event.witnesses,['milo']);
    const delivery=s.socialMemory.events.find(e=>e.id==='phone-delivery:'+id+'_r');
    assert.deepEqual(delivery.witnesses,[actor]);
  }
  assert.equal(s.promises.length,0);
});
test('initial Luca reply waits through class and survives reload without claiming a meeting',()=>{
  let s=createInitialState();s.clock.minutes=11*60;
  assert.equal(replyToPhoneMessage(s,'luca','l1','l1_b'),true);
  s.clock.minutes+=7;assert.equal(deliverPendingPhoneReplies(s),0);
  s=migrateState(s);s.clock.minutes=16*60;
  assert.equal(deliverPendingPhoneReplies(s),1);
  assert.ok(s.phone.threads.luca.at(-1).intentId.startsWith('luca.coffee.'));
  assert.equal(s.promises.length,0);
  assert.equal(deliverPendingPhoneReplies(s),0);
});
test('two Mira SMS exchanges queue independently but share her per-minute reply budget',()=>{
  const s=createInitialState();s.clock.minutes=9*60;s.facts.mira_voluntarily_left=true;
  assert.equal(sendPhoneInitiative(s,new Set(['roxy'])),true);
  assert.equal(replyToPhoneMessage(s,'mira','m1','m1_b'),true);
  assert.equal(replyToPhoneMessage(s,'mira','m_init1','mi1_b'),true);
  s.clock.minutes+=3;
  // Stable session ID tie-break, not exchange definition order.
  assert.equal(deliverPendingPhoneReplies(s),1);
  assert.equal(s.phone.threads.mira.at(-1).id,'m_init1_r');
  assert.equal(deliverPendingPhoneReplies(s),0);
  s.clock.minutes++;assert.equal(deliverPendingPhoneReplies(s),1);
  assert.equal(s.phone.threads.mira.at(-1).id,'m1_r');
});
test('completed legacy initial replies remain exactly as saved',()=>{
  const s=createInitialState();
  s.phone.replied.l1='l1_a';s.phone.replied.m1='m1_b';
  for(const [actor,id] of [['mira','m1'],['luca','l1']])
    s.phone.threads[actor].push({id:id+'_m',from:'milo',en:'legacy sent',ar:'قديم'},{id:id+'_r',from:actor,en:'legacy answer',ar:'قديم'});
  const loaded=migrateState(s),before=structuredClone(loaded);
  assert.equal(deliverPendingPhoneReplies(loaded),0);
  assert.equal(replyToPhoneMessage(loaded,'luca','l1','l1_a'),false);
  assert.equal(replyToPhoneMessage(loaded,'mira','m1','m1_b'),false);
  assert.deepEqual(loaded,before);
});
