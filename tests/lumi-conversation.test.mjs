import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState,migrateState } from '../src/simulation/state.js';
import { STORY_SEQUENCE,nextStoryBeat } from '../src/narrative/story-sequence.js';
import { applyStoryEffect } from '../src/simulation/effects.js';
import { validateIntentCatalog } from '../src/narrative/intent-resolver.js';
import { createConversation } from '../src/narrative/conversation-session.js';
import { selectMemory } from '../src/narrative/social-memory.js';
import { LUMI_PHYSICAL_INTENTS,canOpenLumiPhysical,canInitiateLumiPhysical,openLumiPhysical,initiateLumiPhysical,leaveLumiPhysical,viewLumiPhysical,lumiPhysicalOptions,chooseLumiPhysical,expireLumiPhysical } from '../src/narrative/lumi-conversation.js';
function fixture(){
 const s=createInitialState();s.facts.lumi_sheltered=true;
 for(const b of STORY_SEQUENCE.slice(0,7))applyStoryEffect(s,{unlockedEndings:[]},'complete:'+b.id);
 s.facts.mira_voluntarily_left=true;s.clock.minutes=9*60;
 assert.equal(nextStoryBeat(s).id,'mira_interlude_1');
 return s;
}
test('physical Lumi conversation follows canonical presence, motivation and facet, with no relationship effect',()=>{
 const s=fixture(),b=nextStoryBeat(s);s.npcNeeds.lumi.social=20;s.lumi.state='fire';
 const rel=structuredClone(s.relationships);assert.deepEqual(validateIntentCatalog(LUMI_PHYSICAL_INTENTS),[]);
 assert.equal(canInitiateLumiPhysical(s,b),true);
 const v=initiateLumiPhysical(s,b);assert.equal(v.paused,true);assert.equal(v.topic,'company');assert.equal(v.history[0].contentId,'physical.lumi.company.open.fire');
 assert.equal(s.npcNeeds.lumi.social,20);assert.equal(initiateLumiPhysical(s,b),null);
 assert.equal(openLumiPhysical(s,b).paused,false);assert.equal(chooseLumiPhysical(s,b,'physical.lumi.answer'),true);
 assert.equal(s.npcNeeds.lumi.social,24);assert.equal(chooseLumiPhysical(s,b,'physical.lumi.answer'),false);
 s.lumi.state='light';assert.equal(chooseLumiPhysical(s,b,'physical.lumi.bye'),true);
 assert.equal(viewLumiPhysical(s).history.at(-1).contentId,'physical.lumi.company.end.light');assert.equal(viewLumiPhysical(s).owner,null);
 assert.deepEqual(s.relationships,rel);
 for(const a of ['roxy','mira','luca'])assert.equal(selectMemory(s.socialMemory,a).events.length,0);
 assert.equal(selectMemory(s.socialMemory,'milo').events.length,1);
});
test('pause, reload, natural ending and repeatable unique sessions',()=>{
 let s=fixture(),b=nextStoryBeat(s);const v=openLumiPhysical(s,b);assert.equal(v.history.length,1);
 assert.equal(leaveLumiPhysical(s),true);s=migrateState(JSON.parse(JSON.stringify(s)));
 assert.equal(lumiPhysicalOptions(s,b).length,0);assert.equal(openLumiPhysical(s,b).id,v.id);
 assert.equal(chooseLumiPhysical(s,b,'physical.lumi.bye'),true);assert.equal(canOpenLumiPhysical(s,b),false);
 s.clock.minutes+=60;const next=openLumiPhysical(s,b);assert.notEqual(next.id,v.id);assert.notEqual(next.topic,v.topic);
 assert.equal(s.conversations.length,2);
});
test('never speaks offscreen or with extra audience, urgent self-care, or mandatory scene; expires without speech',()=>{
 let s=fixture(),b=nextStoryBeat(s);s.npcNeeds.lumi.social=20;
 s.world.room='cafe';assert.equal(initiateLumiPhysical(s,b),null);s.world.room='apartment_living';
 s.facts.roxy_returned=true;assert.equal(openLumiPhysical(s,b),null);s.facts.roxy_returned=false;
 s.npcNeeds.lumi.hunger=5;assert.equal(openLumiPhysical(s,b),null);s.npcNeeds.lumi.hunger=80;
 assert.equal(openLumiPhysical(s,{room:'apartment_living'}),null);
 const v=initiateLumiPhysical(s,b);assert.ok(v);s.clock.minutes+=30;assert.equal(expireLumiPhysical(s,b),true);
 assert.equal(viewLumiPhysical(s).history.length,1);assert.equal(viewLumiPhysical(s).closure.reason,'idle');
 s=migrateState(s);assert.equal(viewLumiPhysical(s).owner,null);assert.equal(viewLumiPhysical(s).history.length,1);
 assert.equal(expireLumiPhysical(s,b),false);
});
test('breakfast only in morning; curious Lumi can initiate another topic without digital access',()=>{
 const s=fixture(),b=nextStoryBeat(s);s.npcNeeds.lumi.hunger=40;s.lumi.state='flicker';
 const first=openLumiPhysical(s,b);assert.equal(first.topic,'breakfast');assert.equal(first.channel,'in_person');
 assert.equal(chooseLumiPhysical(s,b,'physical.lumi.bye'),true);s.clock.minutes=13*60;s.npcNeeds.lumi.curiosity=15;
 const next=initiateLumiPhysical(s,b);assert.equal(next.topic,'objects');assert.equal(next.history[0].contentId,'physical.lumi.objects.open.flicker');
});

test('remote pending dialogue does not block a real in-person conversation',()=>{
 const s=fixture(),b=nextStoryBeat(s);
 s.conversations.push(createConversation({id:'remote:test',channel:'sms',topic:'catch-up',participants:['milo','roxy'],owner:'roxy'}));
 assert.ok(openLumiPhysical(s,b));
});
