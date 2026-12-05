import { canSocializeInRoom,getRoomNPCs } from '../characters/presence.js';
import { readCharacterMind } from '../characters/mind.js';
import { createConversation,appendTurn,readConversation } from './conversation-session.js';
import { buildDialogueContext,resolveIntent } from './intent-resolver.js';
import { recordEvent } from './social-memory.js';
import { rewardNpcSocial } from '../characters/npc-policy.js';
import { RELATIONSHIP_TOPICS, holdsRelationshipPair, planRelationshipExchange } from './relationship-pilot.js';
import { BREAKFAST_DISCLOSURE_INTENTS, DISCLOSURE_TOPIC, canShareBreakfast, commitBreakfastDisclosure } from './breakfast-disclosure.js';

import { SOUND_INTENTS,PHOTO_INTENTS,QUIET_INTENTS,ROUTINE_INTENTS,SHARED_SPACE_INTENTS } from './ambient-intents.js';

const ROOM='apartment_living';
const POLICY=Object.freeze({gap:180,socialReward:4});
const atMinute=s=>(s.clock.day-1)*1440+s.clock.minutes;
const ROUTES=[
  {id:'mira-lumi',pair:['mira','lumi'],eligible:s=>s.facts.mira_visiting&&!s.facts.mira_voluntarily_left&&s.narrative.completedEvents.includes('a2_1_mira_arrival'),
    topics:[{id:'small-sounds',intents:SOUND_INTENTS},{id:'little-details',intents:PHOTO_INTENTS}]},
  {id:'roxy-lumi',pair:['roxy','lumi'],eligible:s=>s.facts.roxy_returned&&s.narrative.completedEvents.includes('a3_1_roxy_returns'),
    topics:[{id:'quiet-company',intents:QUIET_INTENTS},{id:'ordinary-routines',intents:ROUTINE_INTENTS},
      {id:DISCLOSURE_TOPIC,intents:BREAKFAST_DISCLOSURE_INTENTS,special:true},...RELATIONSHIP_TOPICS]},
  {id:'mira-roxy-lumi',pair:['mira','roxy','lumi'],eligible:s=>s.facts.mira_visiting&&!s.facts.mira_voluntarily_left&&s.facts.roxy_returned&&
    ['a2_1_mira_arrival','a3_1_roxy_returns'].every(id=>s.narrative.completedEvents.includes(id)),
    topics:[{id:'shared-space',intents:SHARED_SPACE_INTENTS}]},
];
export const AMBIENT_INTENTS=ROUTES.flatMap(r=>r.topics.flatMap(t=>t.intents));
const prefix=r=>'ambient:'+r.id+':';
const routeFor=c=>c.channel==='in_person'&&ROUTES.find(r=>c.id.startsWith(prefix(r))&&r.topics.some(t=>t.id===c.topic)&&c.participants.filter(a=>a!=='milo').length===r.pair.length&&r.pair.every(a=>c.participants.includes(a)));
const sessions=s=>s.conversations.filter(c=>routeFor(c));
function speak(state,s,intents,nextOwner,addressee) {
  const actor=s.owner,history=s.history;
  const context=buildDialogueContext(state,{speaker:actor,listeners:s.participants.filter(a=>a!==actor),
    channel:'in_person',topic:s.topic,previousId:history.at(-1)?.contentId,turn:history.length,
    history:history.map((t,i)=>({id:t.contentId,turn:i}))});
  const {selected}=resolveIntent(intents,context,s.id+':'+history.length);
  return !!selected&&appendTurn(s,{id:s.id+':t'+history.length,actor,addressee,contentId:selected.id,...selected.lines,at:atMinute(state)},nextOwner);
}
// Sample only at world-time endpoints. No invented player speech or skipped events.
export function runAmbientExchange(state,beat,{attentive=false}={}) {
  if(!state.facts.lumi_sheltered||beat?.room===ROOM) return false;
  const present=getRoomNPCs(state,beat,ROOM).map(n=>n.id);
  const route=ROUTES.find(r=>r.eligible(state)&&present.length===r.pair.length&&r.pair.every(a=>present.includes(a)));
  if(!route) return false;
  const pair=route.pair;
  if (pair.some(actor=>!canSocializeInRoom(state,actor,ROOM,beat))) return false;
  if(state.conversations.some(c=>c.channel==='in_person'&&c.owner!==null&&!c.paused&&c.participants.some(a=>pair.includes(a)))) return false;
  const sharedOuting=route.id==='mira-lumi'&&beat?.id==='a2_3_luca_visit'&&state.clock.minutes>=8*60&&state.clock.minutes<12*60;
  if(!sharedOuting&&!pair.some(a=>readCharacterMind(state,a).goals.some(g=>g.id==='seek-company'))) return false;
  const id=prefix(route)+state.clock.day,prior=sessions(state);
  if(prior.some(c=>c.id===id)||prior.some(c=>pair.some(a=>c.participants.includes(a))&&atMinute(state)-c.history.at(-1)?.at<POLICY.gap)) return false;
  const inRoom=state.world.room===ROOM;
  if(inRoom&&(!attentive||state.world.activePov!=='milo')) return false;
  const participants=inRoom?[...pair,'milo']:[...pair];
  // Topic rotation depends on persisted completed exchanges, not real time or reload.
  const count=prior.filter(c=>routeFor(c)===route&&c.owner===null&&c.history.length===route.pair.length).length;
  const ordinary=route.topics.filter(t=>!t.special&&!t.relationship);
  const reaction=route.id==='roxy-lumi'?planRelationshipExchange(state,participants):null;
  if(reaction?.blocked||(route.id==='mira-roxy-lumi'&&holdsRelationshipPair(state)))return false;
  const special=route.topics.find(t=>t.special&&canShareBreakfast(state,participants));
  const firstWitnessedMorning=sharedOuting&&inRoom&&!prior.some(c=>c.topic==='small-sounds'&&c.participants.includes('milo'));
  const topic=reaction?.topic??special??(firstWitnessedMorning?ordinary[0]:ordinary[count%ordinary.length]);
  const speakingOrder=topic.openingActor==='lumi'?['lumi','roxy']:pair;
  const first=speakingOrder[0];
  const s=createConversation({id,channel:'in_person',topic:topic.id,participants,owner:first});
  if(!s)return false;
  for(let i=0;i<speakingOrder.length;i++){
    const next=speakingOrder[i+1]??null,addressee=next??speakingOrder[i-1];
    if(!speak(state,s,topic.intents,next,addressee))return false;
  }
  if(topic.relationship){
    if(!recordEvent(state.socialMemory,{id:id+':heard',kind:'relationship_exchange',actor:first,day:state.clock.day,minute:state.clock.minutes,location:ROOM,participants,witnesses:participants,assertion:{key:'relationship.pilot.action',value:topic.id,mode:'observation'}}))return false;
  }else if(special){if(!commitBreakfastDisclosure(state,s))return false;}
  else if(!recordEvent(state.socialMemory,{id:id+':heard',kind:'ambient_conversation',actor:first,
    day:state.clock.day,minute:state.clock.minutes,location:ROOM,participants,witnesses:participants,assertion:null})) return false;
  state.conversations.push(s);
  if(!topic.relationship)for(const actor of pair) rewardNpcSocial(state.npcNeeds[actor],POLICY.socialReward);
  return true;
}
export function readWitnessedAmbientExchange(state,actor=null) {
  if(state.world.room!==ROOM||state.world.activePov!=='milo') return null;
  const s=sessions(state).findLast(c=>c.id===prefix(routeFor(c))+state.clock.day&&c.participants.includes('milo')&&(!actor||c.participants.includes(actor)));
  return s?readConversation(s,'milo'):null;
}
