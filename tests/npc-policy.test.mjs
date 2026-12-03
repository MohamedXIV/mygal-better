import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState, migrateState } from '../src/simulation/state.js';
import { getCharacterDefinition, getCharacterScale } from '../src/characters/definitions.js';
import { getRoomNPCs, readCharacterActivity, readChannelAvailability } from '../src/characters/presence.js';
import { STORY_SEQUENCE } from '../src/narrative/story-sequence.js';
import { wantsInitiative, selectSmartObject, initiativeResponse, decayNpcNeeds, satisfyNpcNeed, rewardNpcSocial } from '../src/characters/npc-policy.js';

test('character identity and projection preserve Light/Flicker/Fire and canon scale', () => {
  const s = createInitialState();
  assert.equal(getCharacterDefinition(s,'lumi').id,'lumi_light');
  s.lumi.state='flicker'; assert.equal(getCharacterDefinition(s,'lumi').id,'lumi_light');
  s.lumi.state='fire'; assert.equal(getCharacterDefinition(s,'lumi').id,'lumi_fire');
  assert.equal(getCharacterScale(s,'milo').heightPx,188*0.4872);
  assert.equal(getCharacterDefinition(s,'unknown').id,'milo');
});
test('story-gated presence preserves initial world, arrival and departure', () => {
  const s=createInitialState(), ids=(room,beat=null)=>getRoomNPCs(s,beat,room).map(n=>n.id);
  assert.deepEqual(ids('apartment_living'),[]);
  s.facts.lumi_sheltered=true;
  assert.deepEqual(ids('apartment_living',{id:'a2_1_mira_arrival'}),['lumi','mira']);
  s.facts.mira_visiting=true; s.facts.mira_voluntarily_left=true;
  assert.deepEqual(ids('apartment_living',{id:'a3_1_roxy_returns'}),['lumi','roxy']);
  assert.deepEqual(ids('park',{id:'a2_2_mira_lumi_friendship'}),['mira','lumi']);
  assert.deepEqual(ids('cafe',{id:'a3_5_breathing_room'}),['roxy','luca','mira']);
  assert.deepEqual(ids('campus_courtyard',{id:'a2_3_luca_visit'}),[]);
});
test('initiative respects story markers and cooldowns before random decisions', () => {
  const s=createInitialState(), ag={id:'mira',initCooldown:0};
  let calls=0;const rng=()=>{calls++;return .1};
  assert.equal(wantsInitiative(s,ag,{room:'park',triggerNpc:'mira'},'park',0,rng),false);
  assert.equal(wantsInitiative(s,ag,null,'park',1,rng),false);
  assert.equal(calls,0);
  s.npcNeeds.mira.social=80;
  assert.equal(wantsInitiative(s,ag,null,'park',0,rng),true);
  assert.equal(calls,1);
  s.npcNeeds.luca.social=80;s.clock.day=s.economy.rentDueDay;
  assert.equal(wantsInitiative(s,{id:'luca',initCooldown:0},null,'cafe',0,rng),true);
});
test('smart object utility uses need deficit, preferences and injected RNG', () => {
  const s=createInitialState(), ag={id:'lumi'};
  const objs=[{id:'kitchen_tea',advertises:'hunger'},{id:'tv_watch',advertises:'curiosity'}];
  s.npcNeeds.lumi.hunger=30;s.npcNeeds.lumi.curiosity=30;
  assert.equal(selectSmartObject(s,ag,objs,()=>0).id,'kitchen_tea');
  assert.equal(selectSmartObject(s,ag,[],()=>0),null);
  s.npcNeeds.lumi.curiosity=0;
  assert.equal(selectSmartObject(s,ag,objs,()=>0).id,'tv_watch');
});
test('initiative response keeps individual styles and private Luca knowledge', () => {
  const s=createInitialState();
  assert.equal(initiativeResponse(s,'lumi').immediate,false);
  s.lumi.state='fire';assert.equal(initiativeResponse(s,'lumi').knot,'init_lumi_fire');
  assert.equal(initiativeResponse(s,'roxy').immediate,true);
  assert.equal(initiativeResponse(s,'luca').immediate,false);
  s.beliefs.roxy.knows_alien=true;
  assert.equal(initiativeResponse(s,'luca').immediate,false);
  s.beliefs.luca.knows_alien=true;
  assert.equal(initiativeResponse(s,'luca').immediate,true);
  assert.equal(initiativeResponse(s,'mira',()=>.1).immediate,true);
  assert.equal(initiativeResponse(s,'mira',()=>.9).immediate,false);
});
test('NPC needs decay preserves fractional rates and clamps', () => {
  const n={energy:80,hunger:80,social:80,curiosity:80};
  decayNpcNeeds(n,10);
  assert.deepEqual(n,{energy:75.5,hunger:74.5,social:72.5,curiosity:74});
  satisfyNpcNeed(n,{advertises:'energy'},10);
  assert.equal(n.energy,100);
  decayNpcNeeds(n,1000);
  assert.deepEqual(n,{energy:0,hunger:0,social:0,curiosity:0});
});

test('NPC needs accumulate equally over 30 FPS, 60 FPS and one large step', () => {
  const simulate=(steps) => {
    const n={energy:60,hunger:60,social:60,curiosity:60};
    for(let i=0;i<steps;i++) { decayNpcNeeds(n,10/steps); satisfyNpcNeed(n,{advertises:'energy'},10/steps); }
    return n;
  };
  const expected={energy:100,hunger:54.5,social:52.5,curiosity:54};
  for(const steps of [1,300,600]) for(const [key,val] of Object.entries(simulate(steps))) assert.ok(Math.abs(val-expected[key])<1e-8,key+': '+val);
});
test('fractional social rewards and old integer saves keep precision', () => {
  const s=createInitialState(); const n=s.npcNeeds.luca;
  decayNpcNeeds(n,1/60);const before=n.social;
  rewardNpcSocial(n);assert.equal(n.social,before+30);
  const saved=JSON.parse(JSON.stringify(s));assert.deepEqual(migrateState(saved).npcNeeds,s.npcNeeds);
  const snapshot=structuredClone(n);
  decayNpcNeeds(n,-1);decayNpcNeeds(n,NaN);satisfyNpcNeed(n,{advertises:'energy'},Infinity);
  assert.deepEqual(n,snapshot);
});

test('canonical activity gives each NPC one location, across every story appointment and time',()=>{
  const s=createInitialState(); Object.assign(s.facts,{lumi_sheltered:true,mira_visiting:true,roxy_returned:true});
  const rooms=['apartment_living','park','cafe','campus_courtyard'];
  for (const beat of [null,...STORY_SEQUENCE]) for(const m of [0,479,480,510,660,720,840,960,1020,1259,1380,1439]){
    s.clock.minutes=m;
    const ids=rooms.flatMap(room=>getRoomNPCs(s,beat,room).map(n=>n.id));
    assert.equal(ids.length,new Set(ids).size);
    if(beat?.triggerNpc) assert.ok(getRoomNPCs(s,beat,beat.room).some(n=>n.id===beat.triggerNpc),beat.id);
  }
});
test('activities follow time and canon, not the player room or save/reload',()=>{
  const s=createInitialState();
  assert.equal(readCharacterActivity(s,'luca',null).location,'cafe');
  s.clock.minutes=11*60;
  assert.equal(readCharacterActivity(s,'luca',null).location,'campus_courtyard');
  assert.equal(getRoomNPCs(s,null,'cafe').some(n=>n.id==='luca'),false);
  assert.equal(getRoomNPCs(s,null,'campus_courtyard').some(n=>n.id==='luca'),true);
  s.world.room='park';
  assert.deepEqual(readCharacterActivity(migrateState(s),'luca',null),readCharacterActivity(s,'luca',null));
  s.facts.mira_visiting=true;s.clock.minutes=13*60;
  assert.equal(readCharacterActivity(s,'mira',null).location,'park');
  s.facts.mira_voluntarily_left=true;
  assert.equal(readCharacterActivity(s,'mira',null).location,'mira_away');
  s.facts.roxy_returned=true;s.clock.minutes=17*60;
  assert.equal(readCharacterActivity(s,'roxy',null).location,'apartment_living');
  assert.equal(readChannelAvailability(s,'roxy','knock',null),'away');
});
test('device reachability distinguishes sleep, busy, away and unsupported Lumi channels',()=>{
  const s=createInitialState();
  for(const [m,sms,knock] of [[479,'offline','offline'],[480,'available','away'],[540,'available','available'],[720,'busy','offline'],[840,'available','offline'],[1020,'available','available'],[1320,'available','away'],[1380,'offline','offline']]){
    s.clock.minutes=m;
    assert.equal(readChannelAvailability(s,'roxy','sms'),sms);
    assert.equal(readChannelAvailability(s,'roxy','knock'),knock);
    assert.equal(readChannelAvailability(s,'lumi','sms'),'unsupported');
    assert.equal(readChannelAvailability(s,'lumi','knock'),'unsupported');
  }
  s.clock.minutes=17*60;
  const staged={id:'a3_5_breathing_room'};
  assert.equal(readChannelAvailability(s,'roxy','sms',staged),'busy');
  assert.equal(readCharacterActivity(s,'roxy',staged).location,'cafe');
});
