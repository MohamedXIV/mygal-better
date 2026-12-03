import { readChannelAvailability } from '../characters/presence.js';
import { ensureComputerState } from '../computer/state.js';
import { formatClockTime } from '../simulation/clock.js';
import { appendTurn, createConversation, queueTurn, readyTurn } from '../narrative/conversation-session.js';
import { buildDialogueContext, resolveIntent } from '../narrative/intent-resolver.js';
import { ROXY_KNOCK_CHOICES, ROXY_KNOCK_INTENTS } from '../narrative/roxy-knock-intents.js';

import { RENT_WORK_CLAIM } from '../narrative/roxy-sms-intents.js';

const SESSION='knock:roxy:catch-up';
const POLICY=Object.freeze({replyDelay:5});
const findSession = state => state.conversations.find(s=>s.id===SESSION);
const atMinute = state => (state.clock.day-1)*24*60+state.clock.minutes;
const getContext = (state, history) => buildDialogueContext(state,{
  speaker:'roxy',listeners:['milo'],channel:'knock',topic:'catch-up',previousId:history.at(-1)?.contentId,
  turn:history.length,history:history.map((turn,i)=>({id:turn.contentId,turn:i})),
});

export const isRoxyAtKnock = state => readChannelAvailability(state,'roxy','knock')==='available';
export const roxyKnockWaitMinutes = state => findSession(state)?.pending ? POLICY.replyDelay : 0;
export const hasRoxyKnockSession = state => !!findSession(state);

export function knockRoxyOptions(state) {
  const session=findSession(state);
  if (session && (session.owner!=='milo' || session.paused || session.pending)) return [];
  const choices=session ? ROXY_KNOCK_CHOICES.followup : ROXY_KNOCK_CHOICES.opening;
  const context=getContext(state,session?.history??[]);
  return choices.filter(c=>!c.knowledge || !context.knowledgeVerdict(c.knowledge).reason)
    .map(({id,en,ar})=>({id,en,ar}));
}

function project(ch, turn, minute) {
  if (ch.msgs.some(m=>m.id===turn.id)) return;
  ch.msgs.push({id:turn.id,from:turn.actor==='milo' ? 'me' : 'them',time:formatClockTime(minute,'en'),en:turn.en,ar:turn.ar});
}

export function sendRoxyKnockChoice(state, choiceId) {
  const choice=knockRoxyOptions(state).find(c=>c.id===choiceId);
  if (!choice) return false;
  const existing=findSession(state);
  const s=existing??createConversation({id:SESSION,channel:'knock',topic:'catch-up',participants:['milo','roxy'],owner:'milo'});
  const at=atMinute(state), id=`${SESSION}:m${s.history.length}`, responseId=`${SESSION}:r${s.history.length+1}`;
  if (!appendTurn(s,{id,actor:'milo',addressee:'roxy',contentId:choice.id,en:choice.en,ar:choice.ar,at},'roxy')) return false;
  queueTurn(s,{id:responseId,after:id,notBefore:at+POLICY.replyDelay});
  if (!existing) state.conversations.push(s);
  project(ensureComputerState(state).chats.roxy,s.history.at(-1),state.clock.minutes);
  return true;
}

export function deliverPendingKnockReplies(state) {
  const s=findSession(state);
  if (!s || s.owner!=='roxy' || s.channel!=='knock' || s.topic!=='catch-up') return 0;
  const at=atMinute(state);
  const pending=readyTurn(s,{at,audience:['milo'],available:isRoxyAtKnock(state)});
  if (!pending || pending.id!==`${SESSION}:r${s.history.length}`) return 0;
  const last=s.history.at(-1);
  const opening=ROXY_KNOCK_CHOICES.opening.some(c=>c.id===last.contentId);
  if (!(opening ? s.history.length===1 : s.history.length===3)) return 0;
  const context=getContext(state,s.history);
  const known=!context.knowledgeVerdict(RENT_WORK_CLAIM).reason;
  const candidates=ROXY_KNOCK_INTENTS.filter(c=>c.id!=='knock.roxy.checkin' || !known);
  const {selected}=resolveIntent(candidates,context,`${s.id}:${last.id}:${last.at}`);
  if (!selected || !appendTurn(s,{id:pending.id,actor:'roxy',addressee:'milo',contentId:selected.id,...selected.lines,at},opening?'milo':null)) return 0;
  const ch=ensureComputerState(state).chats.roxy;
  project(ch,s.history.at(-1),state.clock.minutes);
  ch.unread++;
  ch.lastSentDay=state.clock.day;
  return 1;
}
