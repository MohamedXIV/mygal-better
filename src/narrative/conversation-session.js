import { supportsCharacterChannel } from '../characters/mind.js';

const CHANNELS = ['in_person', 'sms', 'knock'];
const stableId = x => typeof x === 'string' && /^[a-z][a-z0-9_.:-]{0,95}$/.test(x);
const textLine = x => typeof x === 'string' && !!x.trim();
const time = x => Number.isSafeInteger(x) && x >= 0;
const sameAudience = (a,b) => Array.isArray(a) && a.length===b.length && b.every(id=>a.includes(id));
const audienceFor = (session, actor) => session.participants.filter(id=>id!==actor);

export function createConversation({id, channel, topic, participants, owner}) {
  if (!stableId(id) || !stableId(topic) || !CHANNELS.includes(channel) ||
      !Array.isArray(participants) || participants.length < 2 || new Set(participants).size !== participants.length ||
      !participants.includes(owner) || !participants.every(actor=>stableId(actor) && supportsCharacterChannel(actor,channel))) return null;
  return {id,channel,topic,participants:[...participants],initialOwner:owner,owner,paused:false,history:[],pending:null};
}

export function appendTurn(session, entry, nextOwner) {
  if (!entry || session.paused || session.owner === null || session.owner !== entry.actor ||
      !stableId(entry.id) || !stableId(entry.contentId) || !textLine(entry.en) || !textLine(entry.ar) ||
      !time(entry.at) || entry.at < (session.history.at(-1)?.at ?? 0) ||
      session.history.some(turn=>turn.id===entry.id) || (nextOwner!==null && !session.participants.includes(nextOwner))) return false;
  const audience = audienceFor(session,entry.actor);
  if ((entry.addressee!==null && !audience.includes(entry.addressee)) ||
      (session.pending && (session.pending.id!==entry.id || entry.at<session.pending.notBefore))) return false;
  const {id,actor,addressee,contentId,en,ar,at} = entry;
  session.history.push({id,actor,addressee,audience,contentId,en,ar,at,nextOwner});
  session.owner=nextOwner;
  session.pending=null;
  return true;
}

export function queueTurn(session, plan) {
  const last = session.history.at(-1);
  if (!plan || !session.owner || session.pending || !last || plan.after!==last.id ||
      !stableId(plan.id) || session.history.some(turn=>turn.id===plan.id) || !time(plan.notBefore) || plan.notBefore<last.at) return false;
  const {id,after,notBefore}=plan;
  session.pending={id,after,notBefore};
  return true;
}

export function readyTurn(session, {at, audience, available}) {
  if (!session.pending || session.paused || available!==true || !time(at) || at<session.pending.notBefore ||
      !sameAudience(audience,audienceFor(session,session.owner)) ||
      !session.participants.every(actor=>supportsCharacterChannel(actor,session.channel))) return null;
  return {...session.pending};
}

export function pauseConversation(session) {
  if (!session.owner || session.paused) return false;
  session.paused=true;
  return true;
}

export function resumeConversation(session) {
  if (!session.paused) return false;
  session.paused=false;
  return true;
}

// End an unanswered turn without fabricating speech or changing the transcript.
// Limited to a waiting player in a supported session, never a queued reply.
export function closeWaitingConversation(session, {at,reason}={}) {
  const last=session.history.at(-1);
  const lumi=/^physical:lumi:[1-9][0-9]*$/.test(session.id)&&sameAudience(session.participants,['milo','lumi'])&&reason==='idle';
  const kettle=/^followup:ambient:mira-lumi:[1-9][0-9]*$/.test(session.id)&&session.topic==='kettle-sound'&&
    sameAudience(session.participants,['milo','mira','lumi']);
  const allowed=['knock','sms'].includes(session.channel)||(session.channel==='in_person'&&(lumi||kettle));
  if (!allowed || session.owner!=='milo' || session.pending || session.paused ||
      !last || last.actor==='milo' || !time(at) || at<last.at ||
      !['idle','player-deferred'].includes(reason)) return false;
  session.closure={at,reason};
  session.owner=null;
  return true;
}

// Callers may only project a transcript to someone in its recorded audience.
export function readConversation(session, observer) {
  if (!session.participants.includes(observer)) return null;
  return {id:session.id,channel:session.channel,topic:session.topic,owner:session.owner,paused:session.paused,
    ...(session.closure ? {closure:{...session.closure}} : {}),
    history:session.history.filter(t=>t.actor===observer || t.audience.includes(observer))
      .map(t=>({...t,audience:[...t.audience]}))};
}

// Rebuild from validated records, never from saved derived owner or witness data.
export function restoreConversations(saved) {
  const sessions=[];
  for (const source of Array.isArray(saved) ? saved : []) {
    if (!source || !Array.isArray(source.history) || sessions.some(s=>s.id===source.id)) continue;
    const session=createConversation({...source,owner:source.initialOwner});
    if (!session) continue;
    const valid=source.history.every(turn=>turn && sameAudience(turn.audience,audienceFor(session,turn.actor)) &&
      appendTurn(session,turn,turn.nextOwner));
    if (!valid) continue;
    if (source.pending) queueTurn(session,source.pending);
    if (source.paused===true) pauseConversation(session);
    if (source.closure && (source.pending || !closeWaitingConversation(session,source.closure))) continue;
    sessions.push(session);
  }
  return sessions;
}
