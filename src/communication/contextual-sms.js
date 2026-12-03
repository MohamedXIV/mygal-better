import { buildDialogueContext, resolveIntent } from '../narrative/intent-resolver.js';
import { ROXY_SMS_INTENTS } from '../narrative/roxy-sms-intents.js';
import { appendTurn, createConversation, queueTurn, readyTurn } from '../narrative/conversation-session.js';
import { recordEvent } from '../narrative/social-memory.js';

const MINUTES_PER_DAY=24*60;
const RoxySms=Object.freeze({
  sessionId:'sms:roxy:afternoon', initiative:'r_init1', player:'r_init1_m', response:'r_init1_r',
  delay:5, awakeFrom:8*60, awakeUntil:23*60,
});
const replyIds=new Set(['ri1_a','ri1_b']);
const worldMinute=({clock:{day,minutes}})=>(day-1)*MINUTES_PER_DAY+minutes;

export function isContextualSms(contact, messageId) {
  return contact==='roxy' && messageId===RoxySms.initiative;
}

export function startContextualSms(state, original, choice) {
  if (!replyIds.has(choice.id) || state.conversations.some(s=>s.id===RoxySms.sessionId)) return false;
  const s=createConversation({id:RoxySms.sessionId,channel:'sms',topic:'afternoon',participants:['milo','roxy'],owner:'roxy'});
  const at=worldMinute(state);
  if (!appendTurn(s,{id:RoxySms.initiative,actor:'roxy',addressee:'milo',contentId:RoxySms.initiative,en:original.en,ar:original.ar,at},'milo') ||
      !appendTurn(s,{id:RoxySms.player,actor:'milo',addressee:'roxy',contentId:choice.id,en:choice.en,ar:choice.ar,at},'roxy') ||
      !queueTurn(s,{id:RoxySms.response,after:RoxySms.player,notBefore:at+RoxySms.delay})) return false;
  state.conversations.push(s);
  return true;
}

// A world-clock command; no UI, real-time timer, or captured character state.
// The availability policy is local to this first Roxy SMS route, not a universal NPC presence rule.
export function deliverPendingPhoneReplies(state) {
  const s=state.conversations.find(s=>s.id===RoxySms.sessionId);
  const at=worldMinute(state);
  const minute=state.clock.minutes;
  const thread=state.phone.threads.roxy;
  if (!s || s.owner!=='roxy' || s.channel!=='sms' || s.topic!=='afternoon' || !Array.isArray(thread)) return 0;
  const pending=readyTurn(s,{at,audience:['milo'],available:minute>=RoxySms.awakeFrom && minute<RoxySms.awakeUntil});
  const previous=s.history.at(-1);
  if (pending?.id!==RoxySms.response || previous?.id!==RoxySms.player ||
      !replyIds.has(previous.contentId) || state.phone.replied[RoxySms.initiative]!==previous.contentId ||
      thread.some(m=>m.id===RoxySms.response)) return 0;

  const context=buildDialogueContext(state,{speaker:s.owner,listeners:previous.audience.includes('roxy') ? ['milo'] : [],
    channel:s.channel,topic:s.topic,previousId:previous.contentId,turn:s.history.length,
    history:s.history.map((t,turn)=>({id:t.contentId,turn})),
  });
  const {selected}=resolveIntent(ROXY_SMS_INTENTS,context,`${s.id}:${previous.contentId}:${previous.at}`);
  if (!selected || !appendTurn(s,{id:pending.id,actor:'roxy',addressee:'milo',contentId:selected.id,...selected.lines,at},null)) return 0;
  thread.push({id:pending.id,from:'roxy',intentId:selected.id,...selected.lines});
  state.phone.unread++;
  recordEvent(state.socialMemory,{id:`phone-delivery:${pending.id}`,kind:'sms_delivery',day:state.clock.day,minute,
    location:state.world.room,actor:'roxy',participants:['milo','roxy'],witnesses:['milo','roxy'],assertion:null});
  return 1;
}
