import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState, migrateState } from '../src/simulation/state.js';
import { getCharacterDefinition, getCharacterScale } from '../src/characters/definitions.js';
import { getRoomNPCs, readCharacterActivity, readChannelAvailability } from '../src/characters/presence.js';
import { STORY_SEQUENCE } from '../src/narrative/story-sequence.js';
import { wantsInitiative, selectSmartObject, initiativeResponse, advanceNpcNeeds, rewardNpcSocial } from '../src/characters/npc-policy.js';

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
test('NPC needs depend on elapsed world minutes and scheduled activities, not player room',()=>{
  const a=createInitialState(), b=createInitialState();
  a.clock.minutes=b.clock.minutes=9*60;
  a.world.room='cafe';b.world.room='apartment_living';
  advanceNpcNeeds(a,180);advanceNpcNeeds(b,180);
  assert.deepEqual(a.npcNeeds,b.npcNeeds);
  assert.equal(a.npcNeeds.roxy.social,47.5);
  assert.equal(a.npcNeeds.roxy.energy,61);
  assert.deepEqual(a.npcNeeds.lumi,createInitialState().npcNeeds.lumi);
});
test('a jump integrates old activity and new activity across midnight and save/load',()=>{
  const a=createInitialState();a.clock.minutes=22*60+30;
  a.npcNeeds.roxy.energy=30;
  const b=migrateState(JSON.parse(JSON.stringify(a)));
  advanceNpcNeeds(a,180);
  advanceNpcNeeds(b,90);b.clock.day++;b.clock.minutes=0;
  advanceNpcNeeds(b,90);
  for(const actor of Object.keys(a.npcNeeds)) for(const key of Object.keys(a.npcNeeds[actor]))
    assert.ok(Math.abs(a.npcNeeds[actor][key]-b.npcNeeds[actor][key])<1e-8);
  assert.equal(a.npcNeeds.roxy.energy,62.5);
});
test('fractional progression, bounded recovery and invalid elapsed time preserve canonical needs',()=>{
  const s=createInitialState();s.clock.minutes=0;
  s.npcNeeds.roxy.energy=99;
  advanceNpcNeeds(s,60);assert.equal(s.npcNeeds.roxy.energy,100);
  const n=s.npcNeeds.roxy;const before=n.social;
  rewardNpcSocial(n);assert.equal(n.social,before+30);
  assert.deepEqual(migrateState(JSON.parse(JSON.stringify(s))).npcNeeds,s.npcNeeds);
  const saved=structuredClone(s.npcNeeds);
  for(const delta of [-1,NaN,Infinity,0]) advanceNpcNeeds(s,delta);
  assert.deepEqual(s.npcNeeds,saved);
});
test('Roxy develops a company goal organically during a normal day away',()=>{
  const s=createInitialState();s.clock.minutes=9*60;
  advanceNpcNeeds(s,8*60);
  assert.ok(s.npcNeeds.roxy.social<45);
  assert.ok(s.npcNeeds.roxy.hunger>0);
  assert.equal(readChannelAvailability(s,'lumi','knock'),'unsupported');
});

test('canonical activity gives each NPC one location, across every story appointment and time',()=>{
  const s=createInitialState(); Object.assign(s.facts,{lumi_sheltered:true,mira_visiting:true,roxy_returned:true});
  const rooms=['apartment_living','apartment_hall','apartment_mira','park','cafe','campus_courtyard'];
  s.narrative.houseRulesDay=1;s.clock.day=2;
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

test('sheltered Lumi chooses meal, then rest, while staying physical-only and respecting story',()=>{
  const s=createInitialState();s.facts.lumi_sheltered=true;s.clock.minutes=9*60;
  s.npcNeeds.lumi.hunger=15;s.npcNeeds.lumi.energy=15;
  assert.equal(readCharacterActivity(s,'lumi',null).activity,'meal');
  assert.equal(readCharacterActivity(s,'lumi',null).location,'apartment_living');
  assert.equal(readChannelAvailability(s,'lumi','sms',null),'unsupported');
  assert.equal(readCharacterActivity(s,'lumi',{id:'a2_2_mira_lumi_friendship'}).activity,'story-appointment');
  // A neutral next beat leaves local activity free.
  advanceNpcNeeds(s,60);s.clock.minutes+=60;
  assert.equal(s.npcNeeds.lumi.hunger,55);
  assert.equal(readCharacterActivity(s,'lumi',null).activity,'rest');
  advanceNpcNeeds(s,60);s.clock.minutes+=60;
  assert.equal(s.npcNeeds.lumi.energy,29);
  assert.equal(readCharacterActivity(s,'lumi',null).activity,'explore');
});
test('Lumi hourly commitment persists across mid-hour recovery, reload and partitioned advances',()=>{
  const a=createInitialState();a.facts.lumi_sheltered=true;a.clock.minutes=9*60;
  a.npcNeeds.lumi.hunger=29;a.npcNeeds.lumi.energy=70;
  let b=migrateState(a);
  advanceNpcNeeds(a,60);a.clock.minutes+=60;
  advanceNpcNeeds(b,10);b.clock.minutes+=10;
  assert.equal(b.lumiActivityPlan.activity,'meal');
  b=migrateState(JSON.parse(JSON.stringify(b)));
  assert.equal(readCharacterActivity(b,'lumi',null).activity,'meal');
  advanceNpcNeeds(b,50);b.clock.minutes+=50;
  for(const actor of Object.keys(a.npcNeeds)) for(const key of Object.keys(a.npcNeeds[actor]))
    assert.ok(Math.abs(a.npcNeeds[actor][key]-b.npcNeeds[actor][key])<1e-8);
  assert.deepEqual(a.lumiActivityPlan,b.lumiActivityPlan);
});
test('Lumi planner prefers reachable self-care objects and rejects malformed saved plans',()=>{
  const s=createInitialState();s.facts.lumi_sheltered=true;s.clock.minutes=9*60;
  s.npcNeeds.lumi.energy=10;s.npcNeeds.lumi.curiosity=0;
  const objs=[{id:'sofa_c',advertises:'energy'},{id:'window_gaze',advertises:'curiosity'}];
  assert.equal(selectSmartObject(s,{id:'lumi'},objs,()=>0).id,'sofa_c');
  assert.equal(selectSmartObject(s,{id:'lumi'},[objs[1]],()=>0).id,'window_gaze');
  s.lumiActivityPlan={hour:99999,activity:'rest'};
  assert.equal(migrateState(s).lumiActivityPlan,null);
  s.lumiActivityPlan={hour:9,activity:'teleport'};
  assert.equal(migrateState(s).lumiActivityPlan,null);
});

test('flexible human activity respects urgent self-care, home location and story priority',()=>{
  const s=createInitialState();s.clock.minutes=9*60;
  s.npcNeeds.luca.energy=9;
  assert.equal(readCharacterActivity(s,'luca',null).activity,'rest');
  assert.equal(readCharacterActivity(s,'luca',null).location,'luca_home');
  assert.equal(readChannelAvailability(s,'luca','sms',null),'offline');
  assert.equal(getRoomNPCs(s,null,'cafe').some(n=>n.id==='luca'),false);
  assert.equal(readCharacterActivity(s,'luca',{id:'a2_3_luca_visit'}).location,'cafe');
  s.clock.minutes=11*60;
  assert.equal(readCharacterActivity(s,'luca',null).activity,'study');
  s.npcNeeds.mira.hunger=5;s.clock.minutes=9*60;
  assert.equal(readCharacterActivity(s,'mira',null).activity,'meal');
  assert.equal(readChannelAvailability(s,'mira','sms',null),'busy');
  assert.equal(readChannelAvailability(s,'mira','knock',null),'offline');
});
test('human activity commitment persists across fractional recovery and reload',()=>{
  let s=createInitialState();s.clock.minutes=9*60;s.npcNeeds.luca.energy=10;
  advanceNpcNeeds(s,30);s.clock.minutes+=30;
  assert.equal(s.npcActivityPlans.luca.activity,'rest');
  assert.equal(s.npcNeeds.luca.energy,16);
  s=migrateState(JSON.parse(JSON.stringify(s)));
  assert.equal(readCharacterActivity(s,'luca',null).activity,'rest');
  advanceNpcNeeds(s,30);s.clock.minutes+=30;
  assert.equal(readCharacterActivity(s,'luca',null).activity,'coffee');
  s.npcActivityPlans.luca={hour:99999,schedule:'luca',baseActivity:'coffee',activity:'rest'};
  assert.equal(migrateState(s).npcActivityPlans.luca,undefined);
});

test('Mira postpones photography to rest in her own room or on the couch if Lumi is using it',()=>{
  const s=createInitialState();
  s.clock.minutes=13*60;
  Object.assign(s.facts,{mira_visiting:true,lumi_sheltered:true});
  s.npcNeeds.mira.energy=8;
  const activity=()=>readCharacterActivity(s,'mira',null);
  assert.equal(activity().location,'apartment_mira');
  assert.equal(activity().activity,'rest');
  s.facts.lumi_guest_room_offered=true;
  assert.equal(activity().location,'apartment_living');
  assert.equal(activity().sms,'offline');
  assert.equal(readCharacterActivity(s,'mira',{id:'a2_2_mira_lumi_friendship'}).activity,'story-appointment');
});

test('Luca rests or reviews notes according to needs only after the mandatory café introduction',()=>{
  const s=createInitialState();
  s.clock.minutes=17*60;
  s.world.room='apartment_living';
  s.npcNeeds.luca.curiosity=12;
  assert.equal(readCharacterActivity(s,'luca',null).activity,'coffee');
  s.narrative.completedEvents.push('a2_3_luca_visit');
  assert.equal(readCharacterActivity(s,'luca',{id:'a2_3_luca_visit'}).activity,'story-appointment');
  const activity=readCharacterActivity(s,'luca',null);
  assert.equal(activity.location,'cafe');
  assert.equal(activity.activity,'review-notes');
  assert.equal(activity.sms,'busy');
  assert.equal(activity.knock,'away');
  s.npcNeeds.luca.energy=7;
  assert.equal(readCharacterActivity(s,'luca',null).activity,'rest');
});

test('an overnight story appointment preserves recovery and remains staged and unavailable',()=>{
  const s=createInitialState();
  s.narrative.completedEvents=STORY_SEQUENCE.slice(0,STORY_SEQUENCE.findIndex(b=>b.id==='mira_interlude_2')).map(b=>b.id);
  s.world.activePov='mira';
  s.clock.minutes=0;
  s.npcNeeds.luca.energy=0;
  s.npcNeeds.luca.social=60;
  advanceNpcNeeds(s,7*60);
  assert.equal(s.npcNeeds.luca.energy,84);
  s.clock.minutes=7*60;
  const activity=readCharacterActivity(s,'luca');
  assert.equal(activity.activity,'story-appointment');
  assert.equal(activity.location,'park');
  assert.equal(activity.sms,'busy');
});
