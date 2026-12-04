import { readCharacterMind } from '../characters/mind.js';
import { selectMemory, recordEvent, rememberAssertion } from './social-memory.js';

// A deliberately small allowlist. Shared-memory recall remains governed by
// the normal resolver; only this authored speech can introduce this new claim.
const KEY='milo.explained_breakfast_routine', ROOM='apartment_living';
export const DISCLOSURE_TOPIC='breakfast-routine';
const sourceCast=['milo','lumi'];
const same=(a,b)=>a.length===b.length&&b.every(x=>a.includes(x));
export const BREAKFAST_DISCLOSURE_INTENTS=[
  {id:'ambient.roxy.breakfast',speakers:['roxy'],channels:['in_person'],act:'ask',weight:1,continuity:{topic:DISCLOSURE_TOPIC},lines:{en:'Have you worked out what people mean by breakfast yet?',ar:'فهمتي الناس يقصدوا إيه بالفطار ولا لسه؟'}},
  ...[
    ['light','Milo told me it is a routine, not a rule. I like that distinction.','ميلو قال لي إنها عادة مش قانون. عجبني الفرق ده.'],
    ['fire','Milo said it was a routine, not a rule. I can work with that.','ميلو قال إنها عادة مش قانون. ده كلام ينفع معايا.'],
  ].map(([facet,en,ar])=>({id:'ambient.lumi.disclose.breakfast.'+facet,speakers:['lumi'],channels:['in_person'],audience:['roxy','milo'],act:'disclose',weight:1,facets:[facet],continuity:{topic:DISCLOSURE_TOPIC,after:'ambient.roxy.breakfast'},lines:{en,ar}})),
];
export function canShareBreakfast(state,participants){
  if(!same(participants,['roxy','lumi'])&&!same(participants,['roxy','lumi','milo']))return false;
  if(!['light','fire'].includes(state.lumi.state)||!readCharacterMind(state,'lumi').goals.some(g=>g.id==='seek-company'))return false;
  if(selectMemory(state.socialMemory,'roxy').beliefs.some(b=>b.key===KEY&&b.value===true))return false;
  if(state.conversations.some(c=>c.channel==='in_person'&&c.topic===DISCLOSURE_TOPIC&&c.id.startsWith('ambient:roxy-lumi:')))return false;
  const at=(state.clock.day-1)*1440+state.clock.minutes;
  const memory=selectMemory(state.socialMemory,'lumi');
  return state.conversations.some(c=>{
    if(!/^physical:lumi:[1-9][0-9]*$/.test(c.id)||c.channel!=='in_person'||c.topic!=='breakfast'||c.owner!==null||!same(c.participants,sourceCast))return false;
    const answer=c.history[1],reply=c.history[2];
    if(answer?.actor!=='milo'||answer.contentId!=='physical.lumi.answer'||answer.addressee!=='lumi'||!same(answer.audience,['lumi'])||reply?.actor!=='lumi'||!reply.contentId.startsWith('physical.lumi.breakfast.reply.')||reply.at>at)return false;
    const event=state.socialMemory.events.find(e=>e.id===c.id+':answer');
    return !!event&&event.kind==='physical_explanation'&&event.actor==='milo'&&event.location===ROOM&&same(event.participants,sourceCast)&&same(event.witnesses,sourceCast)&&
      (event.day-1)*1440+event.minute===answer.at&&event.assertion?.key===KEY&&event.assertion.value===true&&event.assertion.mode==='observation'&&
      memory.beliefs.some(b=>b.eventId===event.id&&b.key===KEY&&b.value===true&&b.mode==='observation'&&b.source==='milo');
  });
}
// Only commit after the complete authored exchange has been resolved. The
// recipient learns a new, attributed claim, never the private source event.
export function commitBreakfastDisclosure(state,session){
  if(session.topic!==DISCLOSURE_TOPIC||session.channel!=='in_person'||session.owner!==null||session.history.length!==2||!canShareBreakfast(state,session.participants))return false;
  const [question,answer]=session.history;
  if(question.actor!=='roxy'||question.contentId!=='ambient.roxy.breakfast'||answer.actor!=='lumi'||answer.addressee!=='roxy'||answer.contentId!=='ambient.lumi.disclose.breakfast.'+state.lumi.state||!same(answer.audience,session.participants.filter(a=>a!=='lumi')))return false;
  const id=session.id+':heard';
  if(!recordEvent(state.socialMemory,{id,kind:'ambient_conversation',actor:'lumi',location:ROOM,day:state.clock.day,minute:state.clock.minutes,participants:session.participants,witnesses:session.participants,assertion:{key:KEY,value:true,mode:'claim'}}))return false;
  for(const actor of answer.audience)rememberAssertion(state.socialMemory,actor,id,70);
  return true;
}
