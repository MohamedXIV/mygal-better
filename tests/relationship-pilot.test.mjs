import test from 'node:test';
import assert from 'node:assert/strict';
import {createInitialState,migrateState} from '../src/simulation/state.js';
import {applyStoryEffect} from '../src/simulation/effects.js';
import {STORY_SEQUENCE,nextStoryBeat} from '../src/narrative/story-sequence.js';
import {runAmbientExchange,readWitnessedAmbientExchange,AMBIENT_INTENTS} from '../src/narrative/ambient-conversation.js';
import {readRelationshipPilot,planRelationshipExchange,holdsRelationshipPair,appraiseQuietContact} from '../src/narrative/relationship-pilot.js';
import {readCharacterMind} from '../src/characters/mind.js';
import {selectMemory} from '../src/narrative/social-memory.js';
import {validateIntentCatalog} from '../src/narrative/intent-resolver.js';
import {canOpenApartmentConversation} from '../src/narrative/apartment-conversation.js';
function fixture(){
 const s=createInitialState();
 for(const b of STORY_SEQUENCE.slice(0,STORY_SEQUENCE.findIndex(b=>b.id==='mira_interlude_2')))applyStoryEffect(s,{unlockedEndings:[]},'complete:'+b.id);
 Object.assign(s.facts,{lumi_sheltered:true,roxy_returned:true,mira_visiting:false,mira_voluntarily_left:true});
 s.world.activePov='mira';s.world.room='park';s.clock.minutes=17*60+15;
 assert.equal(nextStoryBeat(s).id,'mira_interlude_2');
 needs(s,80,20,20);return s;
}
function needs(s,energy,roxySocial,lumiSocial){
 Object.assign(s.npcNeeds.roxy,{energy,hunger:80,social:roxySocial});
 Object.assign(s.npcNeeds.lumi,{energy:80,hunger:80,social:lumiSocial});
 s.lumiActivityPlan=null;s.npcActivityPlans={};
}
function later(s,energy,r=20,l=20){s.clock.day++;needs(s,energy,r,l);}
function exchange(s,topic){assert.equal(runAmbientExchange(s,nextStoryBeat(s)),true);assert.equal(s.conversations.at(-1).topic,topic);}
function throughSpace(){const s=fixture();exchange(s,'quiet-company');later(s,35);exchange(s,'n3-space');return s;}
test('authored pair history drives a single directional comfort edge and a persistent boundary',()=>{
 let s=fixture();const legacy=structuredClone(s.relationships);
 assert.deepEqual(validateIntentCatalog(AMBIENT_INTENTS),[]);
 assert.equal(readRelationshipPilot(s).comfort,null);assert.equal(readCharacterMind(s,'roxy').relationships.length,0);
 needs(s,35,20,20);assert.equal(planRelationshipExchange(s,['roxy','lumi']),null);needs(s,80,20,20);exchange(s,'quiet-company');
 later(s,35);const before=structuredClone(s);assert.equal(planRelationshipExchange(s,['roxy','lumi']).reason,'witnessed-quiet-and-fatigue');assert.deepEqual(s,before);
 exchange(s,'n3-space');assert.equal(readRelationshipPilot(s).phase,'space');assert.equal(readRelationshipPilot(s).comfort,53);
 assert.deepEqual(readCharacterMind(s,'roxy').relationships,[{from:'roxy',to:'lumi',dimension:'comfort',value:53}]);assert.deepEqual(readCharacterMind(s,'lumi').relationships,[]);
 assert.deepEqual(s.relationships,legacy);assert.equal(s.npcNeeds.roxy.social,20);assert.equal(s.npcNeeds.lumi.social,20);
 assert.equal(runAmbientExchange(s,nextStoryBeat(s)),false);assert.equal(selectMemory(s.socialMemory,'milo').events.length,0);assert.equal(selectMemory(s.socialMemory,'mira').events.length,0);
 s=migrateState(JSON.parse(JSON.stringify(s)));assert.equal(readRelationshipPilot(s).comfort,53);assert.equal(holdsRelationshipPair(s),true);
 later(s,35);assert.equal(runAmbientExchange(s,nextStoryBeat(s)),false);assert.equal(readRelationshipPilot(s).phase,'space');
 s.world.room='apartment_living';s.world.activePov='milo';assert.equal(canOpenApartmentConversation(s,nextStoryBeat(s)),false);assert.equal(readWitnessedAmbientExchange(s),null);
});
test('only requester recovery releases; explicit offer and later check-in do not increase trust or comfort',()=>{
 let s=throughSpace();later(s,80,80,20);assert.equal(runAmbientExchange(s,nextStoryBeat(s)),false);
 later(s,80);s.lumi.state='flicker';exchange(s,'n3-release');assert.equal(s.conversations.at(-1).history[1].contentId,'n3.lumi.n3-release.flicker');assert.equal(holdsRelationshipPair(s),false);
 later(s,80);exchange(s,'n3-offer');assert.equal(readRelationshipPilot(s).phase,'accepted');
 s=migrateState(JSON.parse(JSON.stringify(s)));later(s,80);exchange(s,'n3-check-in');
 const v=readRelationshipPilot(s);assert.equal(v.phase,'kept');assert.equal(v.comfort,53);assert.equal(v.receipts.length,4);assert.equal(v.receipts.filter(r=>r.before!==r.after).length,1);
 assert.deepEqual(s.promises,[]);assert.deepEqual(s.socialMemory.promises,[]);assert.equal(runAmbientExchange(s,nextStoryBeat(s)),false);
 assert.deepEqual(readRelationshipPilot(migrateState(s)),v);
});
test('Lumi can decline the offer; accepted check-in can be cancelled explicitly',()=>{
 const s=throughSpace();later(s,80);exchange(s,'n3-release');
 const copy=migrateState(s);later(s,80,20,80);exchange(s,'n3-decline');assert.equal(readRelationshipPilot(s).phase,'declined');
 later(copy,80);exchange(copy,'n3-offer');later(copy,80,80,20);exchange(copy,'n3-cancel');assert.equal(readRelationshipPilot(copy).phase,'cancelled');
 assert.equal(readRelationshipPilot(copy).comfort,53);
});
test('bad evidence quarantines instead of reconstructing unearned effects or releasing a boundary',()=>{
 for(const tamper of [s=>s.socialMemory.events.pop(),s=>s.socialMemory.events.at(-1).witnesses=['roxy'],s=>s.conversations.at(-1).history[1].contentId='n3.lumi.n3-release.light',s=>s.conversations.shift()]){
  const s=throughSpace();tamper(s);assert.equal(readRelationshipPilot(s).status,'quarantined');assert.equal(readRelationshipPilot(s).comfort,null);assert.equal(holdsRelationshipPair(s),true);
  later(s,80);assert.equal(runAmbientExchange(s,nextStoryBeat(s)),false);
 }
});
test('story appointment, self-care and wrong audience do not bypass actual ambient permission',()=>{
 const s=throughSpace();later(s,80);assert.equal(planRelationshipExchange(s,['roxy','lumi','mira']),null);
 assert.equal(runAmbientExchange(s,{id:'a3_4_conflicting_claims',room:'apartment_living'}),false);
 s.npcNeeds.lumi.hunger=5;assert.equal(runAmbientExchange(s,nextStoryBeat(s)),false);assert.equal(readRelationshipPilot(s).phase,'space');
});

function throughCheckIn(){
 const s=throughSpace();later(s,80);exchange(s,'n3-release');later(s,80);exchange(s,'n3-offer');later(s,80);exchange(s,'n3-check-in');return s;
}
test('a remembered check-in and own comfort motivate one later invitation, not a reward',()=>{
 for(const willing of [true,false]){
  let s=throughCheckIn();later(s,80,20,willing?20:80);
  const before=structuredClone(s),a=appraiseQuietContact(s,'roxy');
  assert.equal(a.comfort,53);assert.ok(a.checkInEventId);assert.equal(appraiseQuietContact(s,'lumi').comfort,null);
  assert.equal(appraiseQuietContact(s,'lumi').checkInEventId,null);
  const expected=willing?'n3-quiet-recall':'n3-quiet-recall-decline';
  assert.equal(planRelationshipExchange(s,['roxy','lumi']).topic.id,expected);assert.deepEqual(s,before);
  exchange(s,expected);assert.equal(readRelationshipPilot(s).phase,'kept');assert.equal(readRelationshipPilot(s).comfort,53);
  assert.equal(readRelationshipPilot(s).receipts.at(-1).before,53);assert.equal(readRelationshipPilot(s).receipts.at(-1).after,53);
  assert.deepEqual(s.relationships,before.relationships);assert.deepEqual(s.npcNeeds,before.npcNeeds);
  assert.equal(selectMemory(s.socialMemory,'milo').events.length,0);
  s=migrateState(JSON.parse(JSON.stringify(s)));later(s,80);assert.equal(planRelationshipExchange(s,['roxy','lumi']),null);
 }
});
test('recall cannot precede check-in, bypass a boundary, or survive missing source evidence',()=>{
 const early=throughSpace();later(early,80);assert.equal(planRelationshipExchange(early,['roxy','lumi']).topic.id,'n3-release');
 const s=throughCheckIn();later(s,80);s.npcNeeds.lumi.energy=35;assert.equal(planRelationshipExchange(s,['roxy','lumi']).topic.id,'n3-lumi-space');
 exchange(s,'n3-lumi-space');later(s,80);s.npcNeeds.lumi.energy=35;assert.equal(planRelationshipExchange(s,['roxy','lumi']).blocked,true);
 const bad=throughCheckIn();later(bad,80);bad.socialMemory.events=bad.socialMemory.events.filter(e=>e.assertion?.value!=='n3-check-in');
 assert.equal(planRelationshipExchange(bad,['roxy','lumi']).reason,'quarantined');assert.equal(appraiseQuietContact(bad,'roxy').checkInEventId,null);
});

test('evening fatigue within the normal schedule still requires evidence and ends after recovery',()=>{
 let s=fixture();
 s.clock.minutes=19*60;
 needs(s,68,20,20);
 assert.equal(planRelationshipExchange(s,['roxy','lumi']),null);
 exchange(s,'quiet-company');
 later(s,68);exchange(s,'n3-space');
 s=migrateState(s);
 later(s,68);
 assert.equal(planRelationshipExchange(s,['roxy','lumi']).reason,'active-boundary');
 assert.equal(runAmbientExchange(s,nextStoryBeat(s)),false);
 s.clock.minutes=9*60;
 assert.equal(planRelationshipExchange(s,['roxy','lumi']).topic.id,'n3-release');
});
