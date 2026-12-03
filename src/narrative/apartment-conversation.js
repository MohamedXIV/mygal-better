import { getRoomNPCs } from '../characters/presence.js';
import { appendTurn, createConversation, pauseConversation, readConversation, resumeConversation } from './conversation-session.js';
import { buildDialogueContext, resolveIntent } from './intent-resolver.js';
import { recordEvent, rememberAssertion } from './social-memory.js';

const GROUP_ID='apartment:window-light';
const ROOM='apartment_living';
const PARTICIPANTS=['milo','roxy','lumi'];
export const WINDOW_INTEREST_KEY='lumi.wants_to_watch_dusk';
const OPTIONS=[
  {id:'group.help',en:'We can watch it together if you like.',ar:'لو تحبي، ممكن نتفرّج عليه سوا.'},
  {id:'group.silent',en:'Stay quiet and listen.',ar:'اسكت واسمع.'},
];
const line=(id,speaker,after,act,en,ar)=>({
  id,speakers:[speaker],channels:['in_person'],act,weight:1,
  continuity:after ? {topic:'window-light',after} : {topic:'window-light'},
  lines:{en,ar},
});
export const APARTMENT_INTENTS=[
  line('group.roxy.window','roxy',null,'ask','Lumi, you’ve been watching that patch of light. What are you looking for?','يا لومي، إنتِ بتبصي على حتّة النور دي من زمان. بتدوري على إيه؟'),
  line('group.lumi.window','lumi','group.roxy.window','answer','It moves when nobody is looking. I want to see where it goes at dusk.','بيتحرّك لما محدش بيبصّ له. نفسي أشوف بيروح فين وقت الغروب.'),
  line('group.lumi.accept','lumi','group.help','answer','Together sounds good. We can start before the room goes dark.','سوا أحسن. ممكن نبدأ قبل ما الأوضة تِضلم.'),
  line('group.roxy.give-space','roxy','group.silent','comfort','We can just sit for a minute. We don’t have to fill the quiet.','ممكن نقعد دقيقة بس. مش لازم نملا السكوت كلام.'),
];
const getSession=state=>state.conversations.find(s=>s.id===GROUP_ID);
const atMinute=state=>(state.clock.day-1)*24*60+state.clock.minutes;
const sameCast=(a,b)=>a.length===b.length&&b.every(id=>a.includes(id));

export function canOpenApartmentConversation(state, nextBeat) {
  if (state.world.room!==ROOM || state.world.activePov!=='milo' || nextBeat?.room===ROOM) return false;
  const present=['milo',...getRoomNPCs(state,nextBeat,ROOM).map(npc=>npc.id)];
  const session=getSession(state);
  return sameCast(present,PARTICIPANTS) && (!session || (session.owner!==null &&
    session.channel==='in_person' && session.topic==='window-light' && sameCast(session.participants,present)));
}

function speak(state,s,id,addressee,nextOwner) {
  const actor=s.owner;
  const context=buildDialogueContext(state,{
    speaker:actor, listeners:s.participants.filter(person=>person!==actor), channel:s.channel, topic:s.topic,
    previousId:s.history.at(-1)?.contentId, turn:s.history.length,
    history:s.history.map((turn,i)=>({id:turn.contentId,turn:i})),
  });
  const {selected}=resolveIntent(APARTMENT_INTENTS.filter(c=>c.id===id),context,`${s.id}:${s.history.length}`);
  return !!selected && appendTurn(s,{id:`${s.id}:t${s.history.length}`,actor,addressee,contentId:selected.id,...selected.lines,at:atMinute(state)},nextOwner);
}

export function openApartmentConversation(state,nextBeat) {
  if (!canOpenApartmentConversation(state,nextBeat)) return null;
  let session=getSession(state);
  if (session) { resumeConversation(session); return readConversation(session,'milo'); }
  session=createConversation({id:GROUP_ID,channel:'in_person',topic:'window-light',participants:PARTICIPANTS,owner:'roxy'});
  // One bounded exchange between NPCs. No player speech is synthesized.
  if (!speak(state,session,'group.roxy.window','lumi','lumi') ||
      !speak(state,session,'group.lumi.window','roxy','milo')) return null;
  state.conversations.push(session);
  const eventId=`${GROUP_ID}:interest`;
  if (recordEvent(state.socialMemory,{id:eventId,kind:'heard_group_conversation',location:ROOM,actor:'lumi',
    day:state.clock.day,minute:state.clock.minutes,participants:PARTICIPANTS,witnesses:PARTICIPANTS,
    assertion:{key:WINDOW_INTEREST_KEY,value:true,mode:'claim'}})) {
    for (const actor of PARTICIPANTS) rememberAssertion(state.socialMemory,actor,eventId,100);
  }
  return readConversation(session,'milo');
}

export function leaveApartmentConversation(state) {
  const session=getSession(state);
  return !!session && pauseConversation(session);
}

export function viewApartmentConversation(state) {
  const session=getSession(state);
  return session ? readConversation(session,'milo') : null;
}

export function apartmentConversationOptions(state,nextBeat) {
  const session=getSession(state);
  return canOpenApartmentConversation(state,nextBeat) && session?.owner==='milo' && !session.paused
    ? OPTIONS.map(choice=>({...choice})) : [];
}

export function chooseApartmentTurn(state,nextBeat,id) {
  const choice=apartmentConversationOptions(state,nextBeat).find(c=>c.id===id);
  if (!choice) return false;
  const active=getSession(state);
  const draft={...active,history:[...active.history]};
  const silence=id==='group.silent';
  const next=silence?'roxy':'lumi';
  // The silence marker is history for continuity, not spoken text or knowledge for a listener.
  if (!appendTurn(draft,{id:`${draft.id}:t${draft.history.length}`,actor:'milo',addressee:silence?null:'lumi',
    contentId:id,en:choice.en,ar:choice.ar,at:atMinute(state)},next) ||
    !speak(state,draft,silence?'group.roxy.give-space':'group.lumi.accept',silence?null:'milo',null)) return false;
  Object.assign(active,draft);
  return true;
}
