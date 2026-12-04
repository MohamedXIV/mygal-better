import { readCharacterActivity,getRoomNPCs } from '../characters/presence.js';
import { readCharacterMind } from '../characters/mind.js';
import { createConversation,appendTurn,readConversation } from './conversation-session.js';
import { buildDialogueContext,resolveIntent } from './intent-resolver.js';
import { recordEvent } from './social-memory.js';
import { rewardNpcSocial } from '../characters/npc-policy.js';

const ROOM='apartment_living',TOPIC='small-sounds',PREFIX='ambient:mira-lumi:';
const PAIR=['mira','lumi'];
const POLICY=Object.freeze({gap:180,socialReward:4});
const atMinute=s=>(s.clock.day-1)*1440+s.clock.minutes;
const line=(id,speaker,act,en,ar,extra={})=>({id,speakers:[speaker],channels:['in_person'],
  act,weight:1,continuity:{topic:TOPIC},lines:{en,ar},...extra});
export const AMBIENT_INTENTS=[
  line('ambient.mira.sounds','mira','ask','Ever notice how the fridge hums louder when the room goes quiet?','خدتي بالك إن صوت التلاجة بيبان أكتر لما الأوضة تسكت؟'),
  ...[
    ['light','I like that. Even when nobody speaks, this place has a little voice.','بحب ده. حتى لما محدش بيتكلم، المكان هنا له صوت صغير.'],
    ['flicker','I thought it was something outside. It’s just the fridge? That’s... nice to know.','كنت فاكراه حاجة بره. دي التلاجة بس؟ ده... حلو إني عرفت.'],
    ['fire','Of course I noticed. It never gets tired of making that noise, does it?','طبعًا خدت بالي. هي مبتزهقش من الصوت ده أبدًا؟'],
  ].map(([facet,en,ar])=>line('ambient.lumi.sounds.'+facet,'lumi','answer',en,ar,{
    facets:[facet],continuity:{topic:TOPIC,after:'ambient.mira.sounds'}})),
];
const sessions=s=>s.conversations.filter(c=>c.channel==='in_person'&&c.topic===TOPIC&&c.id.startsWith(PREFIX));
function speak(state,s,nextOwner,addressee) {
  const actor=s.owner,history=s.history;
  const context=buildDialogueContext(state,{speaker:actor,listeners:s.participants.filter(a=>a!==actor),
    channel:'in_person',topic:TOPIC,previousId:history.at(-1)?.contentId,turn:history.length,
    history:history.map((t,i)=>({id:t.contentId,turn:i}))});
  const {selected}=resolveIntent(AMBIENT_INTENTS,context,s.id+':'+history.length);
  return !!selected&&appendTurn(s,{id:s.id+':t'+history.length,actor,addressee,contentId:selected.id,...selected.lines,at:atMinute(state)},nextOwner);
}
// Sample at the end of a world-time advance, not at every frame and not
// retroactively during a skipped interval. No synthesized player turn.
export function runAmbientExchange(state,beat,{attentive=false}={}) {
  if(!state.facts.lumi_sheltered||!state.facts.mira_visiting||state.facts.mira_voluntarily_left||
    !state.narrative.completedEvents.includes('a2_1_mira_arrival')||beat?.room===ROOM) return false;
  const present=getRoomNPCs(state,beat,ROOM).map(n=>n.id);
  if(present.length!==PAIR.length||!PAIR.every(a=>present.includes(a))) return false;
  if(PAIR.some(a=>['sleep','rest','meal','story-appointment'].includes(readCharacterActivity(state,a,beat)?.activity))) return false;
  if(state.conversations.some(c=>c.owner!==null&&!c.paused&&c.participants.some(a=>PAIR.includes(a)))) return false;
  if(!PAIR.some(a=>readCharacterMind(state,a).goals.some(g=>g.id==='seek-company'))) return false;
  const id=PREFIX+state.clock.day,prior=sessions(state);
  if(prior.some(c=>c.id===id)||prior.some(c=>atMinute(state)-c.history.at(-1)?.at<POLICY.gap)) return false;
  // If the player's room is the apartment but attention is elsewhere, defer:
  // don't pretend either presence or absence of a witness.
  const inRoom=state.world.room===ROOM;
  if(inRoom&&(!attentive||state.world.activePov!=='milo')) return false;
  const participants=inRoom?[...PAIR,'milo']:[...PAIR];
  const s=createConversation({id,channel:'in_person',topic:TOPIC,participants,owner:'mira'});
  if(!s||!speak(state,s,'lumi','lumi')||!speak(state,s,null,'mira')) return false;
  if(!recordEvent(state.socialMemory,{id:id+':heard',kind:'ambient_conversation',actor:'mira',
    day:state.clock.day,minute:state.clock.minutes,location:ROOM,participants,witnesses:participants,assertion:null})) return false;
  state.conversations.push(s);
  for(const actor of PAIR) rewardNpcSocial(state.npcNeeds[actor],POLICY.socialReward);
  return true;
}
// No retroactive knowledge: a player who enters later cannot read an offscreen exchange.
export function readWitnessedAmbientExchange(state) {
  if(state.world.room!==ROOM||state.world.activePov!=='milo') return null;
  const s=sessions(state).findLast(c=>c.id===PREFIX+state.clock.day&&c.participants.includes('milo'));
  return s?readConversation(s,'milo'):null;
}
