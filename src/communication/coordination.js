import { readChannelAvailability } from '../characters/presence.js';
import { readyTurn } from '../narrative/conversation-session.js';

const atMinute=state=>(state.clock.day-1)*1440+state.clock.minutes;
const digital=s=>s.channel==='sms'||s.channel==='knock';
const active=s=>s.owner!==null&&!s.paused;
const forActor=(s,actor)=>s.participants.includes(actor);
const physicalActive=(state,actor)=>state.conversations.some(s=>s.channel==='in_person'&&active(s)&&forActor(s,actor));

// The initial legacy SMS is reconstructed when Milo answers, not sent then.
// Exclude that historical opener from the canonical digital commit budget.
function alreadySent(state,actor) {
  const at=atMinute(state);
  if (state.phone.threads[actor]?.some(m=>m.from===actor&&m.at===at)) return true;
  return state.conversations.some(s=>digital(s)&&forActor(s,actor)&&
    s.history.some((t,i)=>t.actor===actor&&t.at===at&&(s.channel==='knock'||i>0||t.id.startsWith(s.id+':'))));
}
function eligibleReply(state,s,actor) {
  return digital(s)&&s.owner===actor&&forActor(s,actor)&&
    !!readyTurn(s,{at:atMinute(state),audience:s.participants.filter(a=>a!==actor),
      available:readChannelAvailability(state,actor,s.channel)==='available'});
}
// Pure per-actor arbitration. An unavailable older message cannot block a
// reachable younger one. Equal send times favor SMS, then stable session ID.
export function readDigitalReplyPermission(state,session,actor) {
  if (state.world.activePov!=='milo') return {allowed:false,reason:'pov'};
  if (physicalActive(state,actor)) return {allowed:false,reason:'physical'};
  if (alreadySent(state,actor)) return {allowed:false,reason:'recent-send'};
  const ready=state.conversations.filter(s=>eligibleReply(state,s,actor))
    .sort((a,b)=>a.history.at(-1).at-b.history.at(-1).at||
      (a.channel===b.channel?0:a.channel==='sms'?-1:1)||
      (a.id<b.id?-1:a.id>b.id?1:0));
  return ready[0]?.id===session.id ? {allowed:true,reason:null} : {allowed:false,reason:'other-reply'};
}
// Optional outreach does not interrupt an active contextual conversation;
// authored story notifications retain their separate existing semantics.
export function canInitiateDigitalContact(state,actor) {
  return state.world.activePov==='milo'&&!physicalActive(state,actor)&&!alreadySent(state,actor)&&
    !state.conversations.some(s=>digital(s)&&s.owner!==null&&forActor(s,actor));
}
