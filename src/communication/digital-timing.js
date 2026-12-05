import { readChannelAvailability } from '../characters/presence.js';
import { readDigitalReplyPermission } from './coordination.js';

export const digitalMinute = state => (state.clock.day-1)*1440+state.clock.minutes;

// Shift the due time only while the recipient still has composing time left.
// Availability is sampled at the same hourly boundaries as NPC activities.
export function holdDigitalPending(state, session, actor, deltaMinutes, held=false) {
  if (!session?.pending || session.owner!==actor || !Number.isFinite(deltaMinutes)) return false;
  const start=digitalMinute(state);
  const snapshot={...state,clock:{...state.clock}};
  let spanLeft=Math.round(deltaMinutes);
  let cursor=start, deferred=0, remaining=session.pending.notBefore-start;
  if (!Number.isSafeInteger(start+spanLeft+Math.max(0,remaining)) || spanLeft<=0 || remaining<=0) return false;
  while (spanLeft>0 && remaining>0) {
    const minute=cursor%1440;
    snapshot.clock.minutes=minute;
    snapshot.clock.day=Math.floor(cursor/1440)+1;
    const span=Math.min(spanLeft,60-minute%60);
    if (held || session.paused || readChannelAvailability(snapshot,actor,session.channel)!=='available') deferred+=span;
    else remaining-=span;
    cursor+=span;
    spanLeft-=span;
  }
  if (!deferred) return false;
  session.pending.notBefore+=deferred;
  return true;
}

export function projectDigitalReply(state, session, actor, {replyDelay,typingWindow=replyDelay}) {
  if (!session?.pending || session.owner!==actor) return {phase:'idle',waitMinutes:0};
  if (session.paused) return {phase:'paused',waitMinutes:0};
  if (readChannelAvailability(state,actor,session.channel)!=='available') return {phase:'waiting',waitMinutes:replyDelay};
  const remaining=session.pending.notBefore-digitalMinute(state);
  if (remaining<=0) return {phase:readDigitalReplyPermission(state,session,actor).allowed?'ready':'deferred',waitMinutes:1};
  return {phase:remaining<=typingWindow?'composing':'queued',waitMinutes:Math.min(replyDelay,remaining)};
}


// A ready but interrupted reply is sampled again at the next activity
// boundary. A due turn blocked only by this minute's commit budget can retry
// in the following minute, rather than waiting a whole hour.
export function minutesToDigitalBoundary(state) {
  const at=digitalMinute(state);
  let earliest=Infinity;
  for (const session of state.conversations) {
    const actor=session.owner;
    if (!session.pending || session.paused || !actor || actor==='milo' ||
        !['sms','knock'].includes(session.channel) ||
        readChannelAvailability(state,actor,session.channel)!=='available') continue;
    const remaining=session.pending.notBefore-at;
    if (remaining>0) earliest=Math.min(earliest,remaining);
    else if (readDigitalReplyPermission(state,session,actor).reason==='recent-send') earliest=1;
  }
  return earliest;
}
