import { readCharacterMind } from '../characters/mind.js';
import { readDigitalReplyPermission, canInitiateDigitalContact } from './coordination.js';
import { rewardNpcSocial } from '../characters/npc-policy.js';
import { readChannelAvailability } from '../characters/presence.js';
import { ensureComputerState } from '../computer/state.js';
import { formatClockTime } from '../simulation/clock.js';
import { appendTurn, createConversation, queueTurn, readyTurn, closeWaitingConversation } from '../narrative/conversation-session.js';
import { buildDialogueContext, resolveIntent } from '../narrative/intent-resolver.js';



// Shared per-contact session lifecycle. Catalog and directional policy are injected.
export function createKnockContact({actor,policy,choices,intents,outreach,boundaries,invitationId,laterId,closingChoices,willingness,relationshipReady,choiceAllowed=()=>true,replyCandidates=items=>items}) {
  const SESSION=`knock:${actor}:catch-up`;
  const POLICY=policy;
  const outreachIds = new Set(outreach.map(c=>c.id));
  const isSession = s => s.channel==='knock' && s.topic==='catch-up' &&
    s.participants.length===2 && s.participants.includes('milo') && s.participants.includes(actor) &&
    (s.id===SESSION || (s.id.startsWith(SESSION+':') && /^[1-9][0-9]*$/.test(s.id.slice(SESSION.length+1))));
  const sessions = state => state.conversations.filter(isSession);
  const findSession = state => sessions(state).findLast(s=>s.owner!==null);
  const choicesById = new Map(Object.values(choices).flat().map(c=>[c.id,c]));
  function newSessionId(state) {
    let ordinal=1,id=SESSION;
    const used=new Set(state.conversations.map(s=>s.id));
    while (used.has(id)) id=SESSION+':'+(++ordinal);
    return id;
  }
  function stageFor(session) {
    if (!session) return 'opening';
    if (session.owner!=='milo' || session.paused || session.pending || session.history.at(-1)?.actor!==actor) return null;
    if (session.history.length===1 && outreachIds.has(session.history[0].contentId)) return 'followup';
    return choicesById.get(session.history.at(-2)?.contentId)?.nextStage ?? null;
  }
  const atMinute = state => (state.clock.day-1)*24*60+state.clock.minutes;
  function getContext(state, session) {
    const history=session?.history??[];
    // Score recent repetition across sessions, while continuity uses only this session.
    const recent=[...sessions(state).filter(s=>s!==session).flatMap(s=>s.history),...history].slice(-24);
    return buildDialogueContext(state,{
      speaker:actor,listeners:['milo'],channel:'knock',topic:'catch-up',previousId:history.at(-1)?.contentId,
      turn:recent.length,history:recent.map((turn,i)=>({id:turn.contentId,turn:i})),
    });
  }

  const isAvailable = state => readChannelAvailability(state,actor,'knock')==='available';

  // Before a canonical clock advance, extend an unfinished reply's due time
  // by intervals in which the contact cannot compose. Current schedules have hourly
  // boundaries. A completed draft stays ready, but delivery still needs access.
  // Persist the shifted notBefore in the existing canonical pending record.
  function advanceTiming(state, deltaMinutes) {
    const s=findSession(state);
    if (!s?.pending || s.owner!==actor || !Number.isFinite(deltaMinutes)) return false;
    let spanLeft=Math.round(deltaMinutes);
    const start=atMinute(state);
    if (!Number.isSafeInteger(spanLeft) || spanLeft<=0 || !Number.isSafeInteger(start) ||
        !Number.isSafeInteger(start+spanLeft+POLICY.replyDelay)) return false;
    let remaining=s.pending.notBefore-start;
    if (remaining<=0) return false;
    let cursor=start, deferred=0;
    const snapshot={...state,clock:{...state.clock}};
    while (spanLeft>0 && remaining>0) {
      const minute=cursor%(24*60);
      snapshot.clock.minutes=minute;
      snapshot.clock.day=Math.floor(cursor/(24*60))+1;
      const span=Math.min(spanLeft,60-minute%60);
      if (s.paused || !isAvailable(snapshot)) deferred+=span;
      else remaining-=span;
      cursor+=span;
      spanLeft-=span;
    }
    if (!deferred) return false;
    s.pending.notBefore+=deferred;
    return true;
  }
  // A read-only projection of the canonical pending turn and live activity.
  // This is a coarse composing window, not a wall-clock typing timer.
  function readReplyStatus(state) {
    const s=findSession(state);
    if (!s?.pending || s.owner!==actor) return {phase:'idle',waitMinutes:0};
    if (s.paused) return {phase:'paused',waitMinutes:0};
    if (!isAvailable(state)) return {phase:'waiting',waitMinutes:POLICY.replyDelay};
    const remaining=s.pending.notBefore-atMinute(state);
    if (remaining<=0) return {phase:readDigitalReplyPermission(state,s,actor).allowed?'ready':'deferred',waitMinutes:1};
    return {phase:'composing',waitMinutes:Math.min(POLICY.replyDelay,remaining)};
  }
  const waitMinutes = state => readReplyStatus(state).waitMinutes;
  const hasSession = state => sessions(state).length>0;

  function waitingForPlayer(s) {
    return !!s && s.owner==='milo' && !s.pending && !s.paused && s.history.at(-1)?.actor===actor;
  }
  function idleExpired(s,at) {
    return waitingForPlayer(s) && at-s.history.at(-1).at>=POLICY.idleGap;
  }
  function expireSession(state) {
    const s=findSession(state), at=atMinute(state);
    return idleExpired(s,at) && closeWaitingConversation(s,{at,reason:'idle'});
  }
  function deferSession(state) {
    const s=findSession(state);
    return waitingForPlayer(s) && closeWaitingConversation(s,{at:atMinute(state),reason:'player-deferred'});
  }
  function readClosure(state) {
    const active=findSession(state);
    return {canDefer:waitingForPlayer(active),reason:active?null:sessions(state).at(-1)?.closure?.reason??null};
  }

  function options(state) {
    const session=findSession(state), stage=stageFor(session);
    if (!stage || idleExpired(session,atMinute(state))) return [];
    const previous=sessions(state);
    const context=getContext(state,session);
    return choices[stage]
      .filter(c=>!c.repeatOnly || previous.some(s=>s.owner===null))
      .filter(c=>choiceAllowed(c,previous))
      .filter(c=>!c.knowledge || !context.knowledgeVerdict(c.knowledge).reason)
      .map(({id,en,ar})=>({id,en,ar}));
  }

  function project(ch, turn, minute) {
    if (ch.msgs.some(m=>m.id===turn.id)) return;
    ch.msgs.push({id:turn.id,from:turn.actor==='milo' ? 'me' : 'them',time:formatClockTime(minute,'en'),en:turn.en,ar:turn.ar});
  }

  function sendChoice(state, choiceId) {
    const choice=options(state).find(c=>c.id===choiceId);
    if (!choice) return false;
    const existing=findSession(state);
    const s=existing?{...existing,history:[...existing.history]}:createConversation({id:newSessionId(state),channel:'knock',topic:'catch-up',participants:['milo',actor],owner:'milo'});
    const at=atMinute(state), id=`${s.id}:m${s.history.length}`, responseId=`${s.id}:r${s.history.length+1}`;
    if (!appendTurn(s,{id,actor:'milo',addressee:actor,contentId:choice.id,en:choice.en,ar:choice.ar,at},actor) ||
        !queueTurn(s,{id:responseId,after:id,notBefore:at+POLICY.replyDelay})) return false;
    if (existing) Object.assign(existing,s); else state.conversations.push(s);
    project(ensureComputerState(state).chats[actor],s.history.at(-1),state.clock.minutes);
    return true;
  }

  // Only a real prior exchange can anchor this first outreach slice. A gap is
  // a throttle, never a motive. Do not chase an unanswered/finished NPC opener.
  function planOutreach(state) {
    if (findSession(state) || !isAvailable(state) || !willingness(state).willing || !canInitiateDigitalContact(state,actor)) return null;
    const prior=sessions(state).at(-1);
    if (!prior || prior.initialOwner!=='milo' || prior.owner!==null || prior.closure || !prior.history.length) return null;
    const last=prior.history.at(-1), at=atMinute(state);
    if (at-last.at<POLICY.outreachGap) return null;
    if (!relationshipReady(state)) return null;
    const mind=readCharacterMind(state,actor);
    const invitedLater=prior.history.at(-2)?.contentId===invitationId;
    const wantsCompany=mind.goals.some(g=>g.id==='seek-company');
    if (!invitedLater && !wantsCompany) return null;
    const candidates=outreach.filter(c=>c.id===laterId ? invitedLater : wantsCompany);
    const {selected}=resolveIntent(candidates,getContext(state,null),`${prior.id}:outreach:${last.id}`);
    return selected ? {selected,at} : null;
  }

  function initiate(state) {
    const plan=planOutreach(state);
    if (!plan) return 0;
    const s=createConversation({id:newSessionId(state),channel:'knock',topic:'catch-up',participants:['milo',actor],owner:actor});
    if (!s || !appendTurn(s,{id:`${s.id}:r0`,actor:actor,addressee:'milo',contentId:plan.selected.id,...plan.selected.lines,at:plan.at},'milo')) return 0;
    state.conversations.push(s);
    const ch=ensureComputerState(state).chats[actor];
    project(ch,s.history[0],state.clock.minutes);
    ch.unread++;
    ch.lastSentDay=state.clock.day;
    return 1;
  }

  function deliver(state) {
    const s=findSession(state);
    if (!s || s.owner!==actor || s.channel!=='knock' || s.topic!=='catch-up') return 0;
    const at=atMinute(state);
    const pending=readyTurn(s,{at,audience:['milo'],available:isAvailable(state)});
    if (!pending || pending.id!==`${s.id}:r${s.history.length}`) return 0;
    const last=s.history.at(-1), choice=choicesById.get(last?.contentId);
    if (!choice || last.actor!=='milo' || pending.after!==last.id) return 0;
    if (!readDigitalReplyPermission(state,s,actor).allowed) return 0;
    const context=getContext(state,s);
    const verdict=willingness(state);
    // Respect a player's own goodbye; otherwise an available character can
    // decline at delivery time rather than promising company she does not want.
    const boundary=Boolean(!closingChoices.includes(choice.id) && !verdict.willing);
    const candidates=boundary ? boundaries[verdict.reason] : replyCandidates(intents,context,state);
    const {selected}=resolveIntent(candidates,context,`${s.id}:${last.id}:${last.at}`);
    if (!selected || !appendTurn(s,{id:pending.id,actor:actor,addressee:'milo',contentId:selected.id,...selected.lines,at},!boundary&&choice.nextStage?'milo':null)) return 0;
    // Only a committed reciprocal exchange can fulfill the need. Pending turns
    // and restored history do not reapply effects; the authored beat owns its value.
    if (!boundary && choice.socialFulfillment) rewardNpcSocial(state.npcNeeds[actor],choice.socialFulfillment);
    const ch=ensureComputerState(state).chats[actor];
    project(ch,s.history.at(-1),state.clock.minutes);
    ch.unread++;
    ch.lastSentDay=state.clock.day;
    return 1;
  }

  return Object.freeze({isAvailable,advanceTiming,readReplyStatus,waitMinutes,hasSession,expireSession,deferSession,readClosure,options,sendChoice,planOutreach,initiate,deliver});
}
