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
    const a=h.dialogue.composeMain('lumi','casual').text;
    const b=h.dialogue.composeMain('lumi','casual').text;
    assert.notEqual(a,b);
    assert.equal(h.state.relationships.lumi.affection,46);
    assert.equal(h.state.relationships.lumi.comfort,51);
    assert.deepEqual(h.advances,[[10,{skipClosingCheck:true}],[10,{skipClosingCheck:true}]]);
    const next=createInitialState(); next.lumi.state='fire';h.load(next);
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
  assert.equal(getTodayWeather(s).id,'sunny');
  assert.match(getTodayNewspaper(s).titleEn,/Caramel/);
  assert.equal(getFeaturedTvChannel(s).ch,2);
  s.clock.day=2;s.clock.period='evening';
  assert.equal(getTodayWeather(s).id,'cloudy');
  assert.equal(getFeaturedTvChannel(s).ch,2);
});
