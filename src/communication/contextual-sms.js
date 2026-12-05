import { readRoxyKnockWillingness, readMiraKnockWillingness, readLucaKnockWillingness } from '../characters/communication-willingness.js';
import { smsScript } from '../narrative/sms-conversation-intents.js';
import { readChannelAvailability } from '../characters/presence.js';
import { readDigitalReplyPermission } from './coordination.js';
import { digitalMinute, holdDigitalPending, projectDigitalReply } from './digital-timing.js';
import { buildDialogueContext, resolveIntent } from '../narrative/intent-resolver.js';
import { ROXY_SMS_INTENTS, RENT_WORK_CLAIM } from '../narrative/roxy-sms-intents.js';
import { LUCA_SMS_INTENTS } from '../narrative/luca-sms-intents.js';
import { MIRA_SMS_INTENTS, MIRA_WELCOME_SMS_INTENTS, MIRA_MEAL_CLAIM } from '../narrative/mira-sms-intents.js';
import { appendTurn, createConversation, queueTurn, readyTurn } from '../narrative/conversation-session.js';
import { recordEvent, rememberAssertion } from '../narrative/social-memory.js';

const willingness={roxy:readRoxyKnockWillingness,mira:readMiraKnockWillingness,luca:readLucaKnockWillingness};
const boundaries=Object.fromEntries(Object.keys(willingness).map(actor=>[actor,smsScript(actor).boundaries]));
const exchanges=Object.freeze([
  {actor:'roxy',topic:'afternoon',sessionId:'sms:roxy:afternoon',initiative:'r_init1',player:'r_init1_m',response:'r_init1_r',
    delay:5,replyIds:new Set(['ri1_a','ri1_b']),intents:ROXY_SMS_INTENTS,claims:{ri1_b:{id:'sms:roxy:read:work',assertion:RENT_WORK_CLAIM}}},
  {actor:'mira',topic:'home-food',sessionId:'sms:mira:home-food',initiative:'m_init1',player:'m_init1_m',response:'m_init1_r',
    delay:3,replyIds:new Set(['mi1_a','mi1_b']),intents:MIRA_SMS_INTENTS,claims:{mi1_a:{id:'sms:mira:read:meals',assertion:MIRA_MEAL_CLAIM}}},
  {actor:'mira',topic:'welcome-visit',sessionId:'sms:mira:welcome-visit',initiative:'m1',player:'m1_m',response:'m1_r',
    delay:3,replyIds:new Set(['m1_a','m1_b']),intents:MIRA_WELCOME_SMS_INTENTS,claims:{}},
  {actor:'luca',topic:'coffee-plans',sessionId:'sms:luca:coffee-plans',initiative:'l1',player:'l1_m',response:'l1_r',
    delay:7,replyIds:new Set(['l1_a','l1_b']),intents:LUCA_SMS_INTENTS,claims:{}},
]);
const exchangeFor=(actor,id)=>exchanges.find(e=>e.actor===actor&&e.initiative===id);


export function isContextualSms(contact, messageId) {
  return !!exchangeFor(contact,messageId);
}

export function startContextualSms(state, original, choice) {
  const e=exchangeFor(original.from,original.id);
  if (!e || !e.replyIds.has(choice.id) || state.conversations.some(s=>s.id===e.sessionId)) return false;
  const {actor,topic}=e;
  const s=createConversation({id:e.sessionId,channel:'sms',topic,participants:['milo',actor],owner:actor});
  const at=digitalMinute(state);
  if (!appendTurn(s,{id:e.initiative,actor:actor,addressee:'milo',contentId:e.initiative,en:original.en,ar:original.ar,at},'milo') ||
      !appendTurn(s,{id:e.player,actor:'milo',addressee:actor,contentId:choice.id,en:choice.en,ar:choice.ar,at},actor) ||
      !queueTurn(s,{id:e.response,after:e.player,notBefore:at+e.delay})) return false;
  state.conversations.push(s);
  return true;
}

// A world-clock command; no UI, real-time timer, or captured character state.
// The activity projection is shared with Knock and physical presence.
function deliverExchange(state,e) {
  const {actor,topic,replyIds,intents,claims}=e;
  const s=state.conversations.find(s=>s.id===e.sessionId);
  const at=digitalMinute(state);
  const minute=state.clock.minutes;
  const thread=state.phone.threads[actor];
  if (!s || s.owner!==actor || s.channel!=='sms' || s.topic!==topic || !Array.isArray(thread)) return 0;
  const pending=readyTurn(s,{at,audience:['milo'],available:readChannelAvailability(state,actor,'sms')==='available'});
  const previous=s.history.at(-1);
  if (pending?.id!==e.response || previous?.id!==e.player ||
      !replyIds.has(previous.contentId) || state.phone.replied[e.initiative]!==previous.contentId ||
      thread.some(m=>m.id===e.response)) return 0;

  if (!readDigitalReplyPermission(state,s,actor).allowed) return 0;
  const context=buildDialogueContext(state,{speaker:s.owner,listeners:previous.audience.includes(actor) ? ['milo'] : [],
    channel:s.channel,topic:s.topic,previousId:previous.contentId,turn:s.history.length,
    history:s.history.map((t,turn)=>({id:t.contentId,turn})),
  });
  const verdict=willingness[actor](state);
  const pool=verdict.willing ? intents : boundaries[actor][verdict.reason].map(line=>({...line,continuity:{topic}}));
  const {selected}=resolveIntent(pool,context,`${s.id}:${previous.contentId}:${previous.at}`);
  if (!selected || !appendTurn(s,{id:pending.id,actor:actor,addressee:'milo',contentId:selected.id,...selected.lines,at},null)) return 0;
  thread.push({id:pending.id,from:actor,intentId:selected.id,...selected.lines});
  state.phone.unread++;
  recordEvent(state.socialMemory,{id:`phone-delivery:${pending.id}`,kind:'sms_delivery',day:state.clock.day,minute,
    location:state.world.room,actor:actor,participants:['milo',actor],witnesses:[actor],assertion:null});
  // A reply is evidence of reading the claim, not proof that it is true.
  const claim=verdict.willing && claims[previous.contentId];
  if (claim && recordEvent(state.socialMemory,{id:claim.id,kind:'sms_read',day:state.clock.day,minute,location:state.world.room,
    actor:'milo',participants:['milo',actor],witnesses:['milo',actor],assertion:claim.assertion})) {
    for (const witness of ['milo',actor]) rememberAssertion(state.socialMemory,witness,claim.id,100);
  }
  return 1;
}

// A blocked contact cannot stall other contacts.
export function deliverPendingPhoneReplies(state) {
  return exchanges.reduce((count,e)=>count+deliverExchange(state,e),0);
}

export function advanceContextualSmsTiming(state,minutes,held) {
  return exchanges.map(e=>holdDigitalPending(state,state.conversations.find(c=>c.id===e.sessionId),e.actor,minutes,held)).some(Boolean);
}

export function readContextualSmsStatus(state,actor) {
  const pending=exchanges.filter(e=>e.actor===actor)
    .map(e=>({exchange:e,session:state.conversations.find(c=>c.id===e.sessionId&&c.pending)}))
    .filter(row=>row.session)
    .sort((a,b)=>a.session.history.at(-1).at-b.session.history.at(-1).at)[0];
  return pending ? projectDigitalReply(state,pending.session,actor,{replyDelay:pending.exchange.delay}) : null;
}
