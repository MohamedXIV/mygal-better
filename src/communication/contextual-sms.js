import { readChannelAvailability } from '../characters/presence.js';
import { readDigitalReplyPermission } from './coordination.js';
import { buildDialogueContext, resolveIntent } from '../narrative/intent-resolver.js';
import { ROXY_SMS_INTENTS, RENT_WORK_CLAIM } from '../narrative/roxy-sms-intents.js';
import { appendTurn, createConversation, queueTurn, readyTurn } from '../narrative/conversation-session.js';
import { recordEvent, rememberAssertion } from '../narrative/social-memory.js';

const MINUTES_PER_DAY=24*60;
const ROXY_SMS=Object.freeze({
  sessionId:'sms:roxy:afternoon', initiative:'r_init1', player:'r_init1_m', response:'r_init1_r',
  delay:5,
});
const replyIds=new Set(['ri1_a','ri1_b']);
const worldMinute=({clock:{day,minutes}})=>(day-1)*MINUTES_PER_DAY+minutes;

export function isContextualSms(contact, messageId) {
  return contact==='roxy' && messageId===ROXY_SMS.initiative;
}

export function startContextualSms(state, original, choice) {
  if (!replyIds.has(choice.id) || state.conversations.some(s=>s.id===ROXY_SMS.sessionId)) return false;
  const s=createConversation({id:ROXY_SMS.sessionId,channel:'sms',topic:'afternoon',participants:['milo','roxy'],owner:'roxy'});
  const at=worldMinute(state);
  if (!appendTurn(s,{id:ROXY_SMS.initiative,actor:'roxy',addressee:'milo',contentId:ROXY_SMS.initiative,en:original.en,ar:original.ar,at},'milo') ||
      !appendTurn(s,{id:ROXY_SMS.player,actor:'milo',addressee:'roxy',contentId:choice.id,en:choice.en,ar:choice.ar,at},'roxy') ||
      !queueTurn(s,{id:ROXY_SMS.response,after:ROXY_SMS.player,notBefore:at+ROXY_SMS.delay})) return false;
  state.conversations.push(s);
  return true;
}

// A world-clock command; no UI, real-time timer, or captured character state.
// The activity projection is shared with Knock and physical presence.
export function deliverPendingPhoneReplies(state) {
  const s=state.conversations.find(s=>s.id===ROXY_SMS.sessionId);
  const at=worldMinute(state);
  const minute=state.clock.minutes;
  const thread=state.phone.threads.roxy;
  if (!s || s.owner!=='roxy' || s.channel!=='sms' || s.topic!=='afternoon' || !Array.isArray(thread)) return 0;
  const pending=readyTurn(s,{at,audience:['milo'],available:readChannelAvailability(state,'roxy','sms')==='available'});
  const previous=s.history.at(-1);
  if (pending?.id!==ROXY_SMS.response || previous?.id!==ROXY_SMS.player ||
      !replyIds.has(previous.contentId) || state.phone.replied[ROXY_SMS.initiative]!==previous.contentId ||
      thread.some(m=>m.id===ROXY_SMS.response)) return 0;

  if (!readDigitalReplyPermission(state,s,'roxy').allowed) return 0;
  const context=buildDialogueContext(state,{speaker:s.owner,listeners:previous.audience.includes('roxy') ? ['milo'] : [],
    channel:s.channel,topic:s.topic,previousId:previous.contentId,turn:s.history.length,
    history:s.history.map((t,turn)=>({id:t.contentId,turn})),
  });
  const {selected}=resolveIntent(ROXY_SMS_INTENTS,context,`${s.id}:${previous.contentId}:${previous.at}`);
  if (!selected || !appendTurn(s,{id:pending.id,actor:'roxy',addressee:'milo',contentId:selected.id,...selected.lines,at},null)) return 0;
  thread.push({id:pending.id,from:'roxy',intentId:selected.id,...selected.lines});
  state.phone.unread++;
  recordEvent(state.socialMemory,{id:`phone-delivery:${pending.id}`,kind:'sms_delivery',day:state.clock.day,minute,
    location:state.world.room,actor:'roxy',participants:['milo','roxy'],witnesses:['roxy'],assertion:null});
  // Roxy replying is evidence she read the outgoing SMS, not that its claim is true.
  if (previous.contentId==='ri1_b') {
    const id='sms:roxy:read:work';
    if (recordEvent(state.socialMemory,{id,kind:'sms_read',day:state.clock.day,minute,location:state.world.room,
      actor:'milo',participants:['milo','roxy'],witnesses:['milo','roxy'],assertion:RENT_WORK_CLAIM})) {
      for (const actor of ['milo','roxy']) rememberAssertion(state.socialMemory,actor,id,100);
    }
  }
  return 1;
}
