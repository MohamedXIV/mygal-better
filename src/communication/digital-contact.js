import { readCharacterMind } from '../characters/mind.js';
import { readDigitalReplyPermission, canInitiateDigitalContact } from './coordination.js';
import { digitalMinute, holdDigitalPending, projectDigitalReply } from './digital-timing.js';
import { rewardNpcSocial } from '../characters/npc-policy.js';
import { readChannelAvailability } from '../characters/presence.js';
import { ensureComputerState } from '../computer/state.js';
import { formatClockTime } from '../simulation/clock.js';
import { appendTurn, createConversation, queueTurn, readyTurn, closeWaitingConversation, pauseConversation, resumeConversation } from '../narrative/conversation-session.js';
import { recordEvent, rememberAssertion } from '../narrative/social-memory.js';
import { buildDialogueContext, resolveIntent } from '../narrative/intent-resolver.js';

// Shared per-contact session lifecycle. Catalog and directional policy are injected.
export function createDigitalContact({
  actor, channel = 'knock', topic = 'catch-up', policy, choices, intents, outreach, boundaries,
  invitationId, laterId, closingChoices, willingness, relationshipReady,
  outreachMotive, choiceAllowed = () => true, replyCandidates = items => items,
}) {
  const SESSION=`${channel}:${actor}:${topic}`;
  const POLICY=policy;
  const outreachIds = new Set(outreach.map(c=>c.id));
  const isSession = s => s.channel===channel && s.topic===topic &&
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
  function getContext(state, session) {
    const history=session?.history??[];
    // Score recent repetition across sessions, while continuity uses only this session.
    const recent=[...sessions(state).filter(s=>s!==session).flatMap(s=>s.history),...history].slice(-24);
    return buildDialogueContext(state,{
      speaker:actor,listeners:['milo'],channel,topic,previousId:history.at(-1)?.contentId,
      turn:recent.length,history:recent.map((turn,i)=>({id:turn.contentId,turn:i})),
    });
  }

  const isAvailable = state => readChannelAvailability(state,actor,channel)==='available';

  const advanceTiming = (state,minutes,held) => holdDigitalPending(state,findSession(state),actor,minutes,held);
  const readReplyStatus = state => projectDigitalReply(state,findSession(state),actor,POLICY);
  const waitMinutes = state => readReplyStatus(state).waitMinutes;
  const hasSession = state => sessions(state).length>0;

  function waitingForPlayer(s) {
    return !!s && s.owner==='milo' && !s.pending && !s.paused && s.history.at(-1)?.actor===actor;
  }
  function idleExpired(s,at) {
    return waitingForPlayer(s) && at-s.history.at(-1).at>=POLICY.idleGap;
  }
  function expireSession(state) {
    const s=findSession(state), at=digitalMinute(state);
    return idleExpired(s,at) && closeWaitingConversation(s,{at,reason:'idle'});
  }
  function deferSession(state) {
    const s=findSession(state);
    return waitingForPlayer(s) && closeWaitingConversation(s,{at:digitalMinute(state),reason:'player-deferred'});
  }
  function setPaused(state, paused) {
    const session=findSession(state);
    if (!session || state.world.activePov!=='milo') return false;
    return paused ? pauseConversation(session) : resumeConversation(session);
  }

  function readPause(state) {
    const session=findSession(state);
    return session ? {paused:session.paused} : null;
  }

  function readClosure(state) {
    const active=findSession(state);
    return {canDefer:waitingForPlayer(active),reason:active?null:sessions(state).at(-1)?.closure?.reason??null};
  }

  function options(state) {
    const session=findSession(state), stage=stageFor(session);
    if (state.world.activePov!=='milo' || !stage || idleExpired(session,digitalMinute(state))) return [];
    const previous=sessions(state);
    const context=getContext(state,session);
    return choices[stage]
      .filter(c=>!c.repeatOnly || previous.some(s=>s.owner===null))
      .filter(c=>choiceAllowed(c,previous))
      .filter(c=>!c.knowledge || !context.knowledgeVerdict(c.knowledge).reason)
      .map(({id,en,ar})=>({id,en,ar}));
  }

  function project(state, turn) {
    const incoming=turn.actor===actor;
    if (channel==='sms') {
      const thread=state.phone.threads[actor];
      if (thread.some(m=>m.id===turn.id)) return;
      thread.push({id:turn.id,from:turn.actor,intentId:turn.contentId,en:turn.en,ar:turn.ar});
      if (incoming) state.phone.unread++;
      return;
    }
    const ch=ensureComputerState(state).chats[actor];
    if (ch.msgs.some(m=>m.id===turn.id)) return;
    ch.msgs.push({id:turn.id,from:incoming?'them':'me',time:formatClockTime(state.clock.minutes,'en'),en:turn.en,ar:turn.ar});
    if (incoming) {
      ch.unread++;
      ch.lastSentDay=state.clock.day;
    }
  }

  function rememberReadClaim(state, turn, assertion) {
    const id=turn.id+':read';
    if (recordEvent(state.socialMemory,{id,kind:channel+'_read',day:state.clock.day,minute:state.clock.minutes,
      location:state.world.room,actor:'milo',participants:['milo',actor],witnesses:['milo',actor],assertion})) {
      for (const witness of ['milo',actor]) rememberAssertion(state.socialMemory,witness,id,100);
    }
  }

  function sendChoice(state, choiceId) {
    const choice=options(state).find(c=>c.id===choiceId);
    if (!choice) return false;
    const existing=findSession(state);
    const s=existing?{...existing,history:[...existing.history]}:createConversation({id:newSessionId(state),channel,topic,participants:['milo',actor],owner:'milo'});
    const at=digitalMinute(state), id=`${s.id}:m${s.history.length}`, responseId=`${s.id}:r${s.history.length+1}`;
    if (!appendTurn(s,{id,actor:'milo',addressee:actor,contentId:choice.id,en:choice.en,ar:choice.ar,at},actor) ||
        !queueTurn(s,{id:responseId,after:id,notBefore:at+POLICY.replyDelay})) return false;
    if (existing) Object.assign(existing,s); else state.conversations.push(s);
    project(state,s.history.at(-1));
    return true;
  }

  function planOutreach(state) {
    if (state.world.activePov!=='milo' || findSession(state) || !isAvailable(state) ||
        !willingness(state).willing || !canInitiateDigitalContact(state,actor) || !relationshipReady(state)) return null;
    const prior=sessions(state).at(-1);
    const last=prior?.history.at(-1), at=digitalMinute(state);
    const history=state.conversations.filter(s=>['sms','knock'].includes(s.channel)&&s.participants.includes(actor));
    const lastText=(channel==='sms'?state.phone.threads[actor]:[]).reduce((time,m)=>Math.max(time,m.at??-Infinity),-Infinity);
    const lastContact=history.reduce((time,s)=>Math.max(time,s.history.at(-1)?.at??-Infinity,s.closure?.at??-Infinity),lastText);
    if (at-lastContact<POLICY.outreachGap) return null;
    const mind=readCharacterMind(state,actor);
    const invitedLater=prior?.history.at(-2)?.contentId===invitationId;
    const wantsCompany=mind.goals.some(g=>g.id==='seek-company');
    let candidates;
    if (outreachMotive) {
      const motive=outreachMotive(state,{prior,invitedLater,wantsCompany});
      candidates=outreach.filter(c=>c.id===motive);
    } else {
      if (!prior || prior.initialOwner!=='milo' || prior.owner!==null || prior.closure || !last) return null;
      candidates=outreach.filter(c=>c.id===laterId ? invitedLater : wantsCompany);
    }
    const {selected}=resolveIntent(candidates,getContext(state,null),`${SESSION}:outreach:${last?.id??state.clock.day}`);
    return selected ? {selected,at} : null;
  }

  function initiate(state) {
    const plan=planOutreach(state);
    if (!plan) return 0;
    const s=createConversation({id:newSessionId(state),channel,topic,participants:['milo',actor],owner:actor});
    if (!s || !appendTurn(s,{id:`${s.id}:r0`,actor:actor,addressee:'milo',contentId:plan.selected.id,...plan.selected.lines,at:plan.at},'milo')) return 0;
    state.conversations.push(s);
    project(state,s.history[0]);
    return 1;
  }

  function deliver(state) {
    const s=findSession(state);
    if (!s || s.owner!==actor || s.channel!==channel || s.topic!==topic) return 0;
    const at=digitalMinute(state);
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
    if (!boundary && choice.assertion) rememberReadClaim(state,last,choice.assertion);
    project(state,s.history.at(-1));
    return 1;
  }

  return Object.freeze({isAvailable,advanceTiming,readReplyStatus,waitMinutes,hasSession,expireSession,deferSession,setPaused,readPause,readClosure,options,sendChoice,planOutreach,initiate,deliver});
}
