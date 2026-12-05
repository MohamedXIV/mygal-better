import { createDigitalContact } from './digital-contact.js';
import { readRoxyKnockWillingness, readMiraKnockWillingness, readLucaKnockWillingness } from '../characters/communication-willingness.js';
import { ROXY_KNOCK_CHOICES, ROXY_KNOCK_INTENTS, ROXY_KNOCK_OUTREACH, ROXY_KNOCK_BOUNDARIES } from '../narrative/roxy-knock-intents.js';
import { MIRA_KNOCK_CHOICES, MIRA_KNOCK_INTENTS, MIRA_KNOCK_OUTREACH, MIRA_KNOCK_BOUNDARIES } from '../narrative/mira-knock-intents.js';
import { LUCA_KNOCK_CHOICES, LUCA_KNOCK_INTENTS, LUCA_KNOCK_OUTREACH, LUCA_KNOCK_BOUNDARIES } from '../narrative/luca-knock-intents.js';
import { RENT_WORK_CLAIM } from '../narrative/roxy-sms-intents.js';
import { planRoxyBreakfastCallback } from '../narrative/roxy-knowledge-reaction.js';

const roxy=createDigitalContact({
  actor:'roxy',policy:Object.freeze({replyDelay:5,idleGap:120,outreachGap:120}),
  choices:ROXY_KNOCK_CHOICES,intents:ROXY_KNOCK_INTENTS,outreach:ROXY_KNOCK_OUTREACH,boundaries:ROXY_KNOCK_BOUNDARIES,
  invitationId:'knock.bye',laterId:'knock.roxy.outreach.later',closingChoices:['knock.bye','knock.wrap'],
  willingness:readRoxyKnockWillingness,
  relationshipReady:state=>state.relationships.roxy.trust>=40 && state.relationships.roxy.affection>=40,
  choiceAllowed:(choice,previous)=>choice.id!=='knock.checkin' || !previous.some(s=>s.history.some(t=>t.contentId==='knock.checkin')),
  replyCandidates:(items,context,state)=>planRoxyBreakfastCallback(state,context)??items.filter(c=>c.id!=='knock.roxy.checkin' || !!context.knowledgeVerdict(RENT_WORK_CLAIM).reason),
});
const preferSharedRecall=(items,context)=>{
  const authorized=items.some(item=>item.knowledge && item.continuity?.after===context.previousId && !context.knowledgeVerdict(item.knowledge).reason);
  return authorized ? items.filter(item=>item.knowledge && item.continuity?.after===context.previousId) : items;
};
const mira=createDigitalContact({
  actor:'mira',policy:Object.freeze({replyDelay:3,idleGap:90,outreachGap:180}),
  choices:MIRA_KNOCK_CHOICES,intents:MIRA_KNOCK_INTENTS,outreach:MIRA_KNOCK_OUTREACH,boundaries:MIRA_KNOCK_BOUNDARIES,
  invitationId:'knock.mira.bye',laterId:'knock.mira.outreach.later',closingChoices:['knock.mira.bye','knock.mira.wrap'],
  willingness:readMiraKnockWillingness,replyCandidates:preferSharedRecall,
  relationshipReady:state=>state.relationships.mira.trust>=40 && state.relationships.mira.closeness>=40,
});
const luca=createDigitalContact({
  actor:'luca',policy:Object.freeze({replyDelay:7,idleGap:180,outreachGap:240}),
  choices:LUCA_KNOCK_CHOICES,intents:LUCA_KNOCK_INTENTS,outreach:LUCA_KNOCK_OUTREACH,boundaries:LUCA_KNOCK_BOUNDARIES,
  invitationId:'knock.luca.bye',laterId:'knock.luca.outreach.later',closingChoices:['knock.luca.bye','knock.luca.wrap'],
  willingness:readLucaKnockWillingness,replyCandidates:preferSharedRecall,
  relationshipReady:state=>state.relationships.luca.trust>=45 && state.relationships.luca.loyalty>=45,
});
const contacts=Object.freeze({roxy,mira,luca});
export const getContextualKnock=actor=>Object.hasOwn(contacts,actor)?contacts[actor]:null;
// Keep established Roxy entry points for tests and legacy rollover.
export const isRoxyAtKnock=roxy.isAvailable,advanceRoxyKnockTiming=roxy.advanceTiming,
  readRoxyKnockReplyStatus=roxy.readReplyStatus,roxyKnockWaitMinutes=roxy.waitMinutes,hasRoxyKnockSession=roxy.hasSession,
  expireRoxyKnockSession=roxy.expireSession,deferRoxyKnockSession=roxy.deferSession,readRoxyKnockClosure=roxy.readClosure,
  knockRoxyOptions=roxy.options,sendRoxyKnockChoice=roxy.sendChoice,planRoxyKnockOutreach=roxy.planOutreach,
  initiateRoxyKnock=roxy.initiate,deliverPendingKnockReplies=roxy.deliver;
// Visit every contact even when one of them changes.
export const advanceKnockTiming=(state,minutes,held)=>Object.values(contacts).map(c=>c.advanceTiming(state,minutes,held)).some(Boolean);
export const expireKnockSessions=state=>Object.values(contacts).map(c=>c.expireSession(state)).some(Boolean);
export const deliverKnockContacts=state=>Object.values(contacts).reduce((count,c)=>count+c.deliver(state),0);
export const syncKnockContacts=state=>Object.values(contacts).reduce((count,c)=>count+c.deliver(state)+c.initiate(state),0);
