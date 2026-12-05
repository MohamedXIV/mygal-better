import { ROXY_KNOCK_INTENTS } from '../src/narrative/roxy-knock-intents.js';
import { validateIntentCatalog } from '../src/narrative/intent-resolver.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState, migrateState } from '../src/simulation/state.js';
import { createDialogueEngine } from '../src/narrative/dialogue-engine.js';
import { ensureClerkState, getClerkTier } from '../src/characters/clerk-social.js';
import { getTodayWeather, getTodayNewspaper, getFeaturedTvChannel } from '../src/world/town-context.js';

function fixture(lang='en') {
  let state=createInitialState();
  const advances=[];
  const dialogue=createDialogueEngine({getState:()=>state,getLanguage:()=>lang,rng:()=>0,minsUntilClose:()=>60,advanceMinutes:(...args)=>advances.push(args)});
  return {dialogue,advances,get state(){return state;},load:(s)=>{state=s;}};
}
test('main dialogue uses injected state, language and deterministic non-repeating selection',()=>{
  for (const lang of ['en','ar']) {
    const h=fixture(lang);
    h.state.facts.lumi_sheltered=true;h.state.beliefs.milo.knows_alien=true;
    const bond=structuredClone(h.state.relationships.lumi);
    const a=h.dialogue.composeMain('lumi','casual').text;
    const b=h.dialogue.composeMain('lumi','casual').text;
    assert.notEqual(a,b);
    assert.deepEqual(h.state.relationships.lumi,bond);
    assert.deepEqual(h.advances,[[10,{skipClosingCheck:true}],[10,{skipClosingCheck:true}]]);
    const next=createInitialState(); next.lumi.state='fire';next.facts.lumi_sheltered=true;next.beliefs.milo.knows_alien=true;h.load(next);
    assert.notEqual(h.dialogue.composeMain('lumi','casual').text,a);
    assert.equal(next.npcSocial.main_lumi.lastLineIdx.main_lumi_fire_casual,0);
  }
});
test('shopkeeper affinity, diminishing returns, tier thresholds and daily reset',()=>{
  const h=fixture();
  const cs=ensureClerkState(h.state,'marco');
  cs.affinity=20;
  const first=h.dialogue.compose('marco','compliment');
  assert.equal(first.gain,7);assert.equal(first.tier.id,'regular');assert.equal(cs.mood,'bright');
  assert.equal(h.dialogue.compose('marco','smalltalk').gain,5);
  assert.equal(h.dialogue.compose('marco','smalltalk').gain,5);
  assert.equal(h.dialogue.compose('marco','smalltalk').gain,2);
  h.state.clock.day++;
  assert.equal(h.dialogue.compose('marco','smalltalk').gain,5);
  assert.equal(getClerkTier(55).freeTreat,true);
  assert.equal(getClerkTier(85).discount,.2);
});
test('neighborhood dialogue uses canonical Mira departure fact in both languages',()=>{
  for (const lang of ['en','ar']) {
    const a=fixture(lang),b=fixture(lang);b.state.facts.mira_voluntarily_left=true;
    assert.notEqual(a.dialogue.compose('nadia','neighborhood').text,b.dialogue.compose('nadia','neighborhood').text);
  }
});
test('legacy partial clerk social saves repair missing counters and preserve affinity',()=>{
  const h=fixture();h.load(migrateState({npcSocial:{nadia:{affinity:29}}}));
  const result=h.dialogue.compose('nadia','smalltalk');
  assert.equal(result.cs.affinity,34);
  assert.equal(result.cs.chatsToday,1);
  assert.equal(result.cs.treatedDay,0);
  assert.ok(result.text.length);
});
test('town context cycles according to day and period without UI',()=>{
  const s=createInitialState();
  assert.equal(getTodayWeather(s).id,'rain');
  s.narrative.lumiArrivalDay=1;
  assert.equal(getTodayWeather(s).id,'rain');
  assert.match(getTodayNewspaper(s).titleEn,/Caramel/);
  assert.equal(getFeaturedTvChannel(s).ch,2);
  s.clock.day=2;s.clock.period='evening';
  assert.equal(getTodayWeather(s).id,'cloudy');
  assert.equal(getFeaturedTvChannel(s).ch,2);
});


test('Marco smalltalk includes shift context and only gives worker advice to hired Milo',()=>{
 for(const lang of ['en','ar']){
  const s=createInitialState();let remaining=60;
  const engine=createDialogueEngine({getState:()=>s,getLanguage:()=>lang,rng:()=>0,minsUntilClose:()=>remaining,advanceMinutes:()=>{}});
  const closing=engine.compose('marco','smalltalk').text;
  assert.match(closing,lang==='en'?/closing time/:/آخر الوردية/);
  remaining=240;ensureClerkState(s,'marco').lastLineIdx={};
  const regular=engine.compose('marco','smalltalk').text;
  assert.match(regular,lang==='en'?/During the rush/:/وقت الزحمة/);
  s.jobs={hired:{fast_food_diner:true}};ensureClerkState(s,'marco').lastLineIdx={};
  const worker=engine.compose('marco','smalltalk').text;
  assert.match(worker,lang==='en'?/one ticket at a time/:/طلب واحد كل مرة/);
  assert.notEqual(engine.compose('marco','smalltalk').text,worker);
 }
});


test('Roxy everyday Knock endings are distinct bilingual valid intents',()=>{
 const ids=['knock.roxy.more.song','knock.roxy.more.playlist'];
 const lines=ROXY_KNOCK_INTENTS.filter(i=>ids.includes(i.id));
 assert.equal(lines.length,2);assert.deepEqual(validateIntentCatalog(ROXY_KNOCK_INTENTS),[]);
 for(const i of lines){assert.equal(i.act,'end');assert.equal(i.continuity.after,'knock.more');assert.ok(i.lines.en&&i.lines.ar);}
});
