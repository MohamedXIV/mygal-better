import { holdsRelationshipPair } from './relationship-pilot.js';
import { WINDOW_INTEREST_KEY } from './apartment-conversation.js';
import { selectMemory } from './social-memory.js';
import { canSocializeInRoom, readCharacterActivity } from '../characters/presence.js';
import { nextStoryBeat } from './story-sequence.js';
import { KETTLE_TOPIC } from './ambient-continuation.js';

const MINUTES_PER_DAY=24*60;
const MINUTES_BETWEEN_SCENES=30;
const now=state=>(state.clock.day-1)*MINUTES_PER_DAY+state.clock.minutes;
const isTime=t=>Number.isSafeInteger(t)&&t>=0;
const matches=(actual, expected)=>Array.isArray(actual)&&actual.length===expected.length&&expected.every(id=>actual.includes(id));
const cast=Object.freeze(['milo','roxy','lumi']);
const eventId='apartment:window-light:interest';

function witnessedInterest(state) {
  if (holdsRelationshipPair(state)||state.lumi.state!=='light') return false; // This authored Ink scene speaks in Light’s voice.
  const group=state.conversations.find(s=>s.id==='apartment:window-light');
  if (group?.owner!==null || group.paused || !matches(group.participants,cast) || group.history.length!==4) return false;
  return cast.every(actor=>{
    const knowledge=selectMemory(state.socialMemory,actor);
    const event=knowledge.events.find(e=>e.id===eventId);
    return event?.actor==='lumi' && event.location==='apartment_living' &&
      (event.day-1)*MINUTES_PER_DAY+event.minute<=now(state) &&
      knowledge.beliefs.some(b=>b.eventId===eventId&&b.key===WINDOW_INTEREST_KEY&&b.mode==='claim'&&b.value===true);
  });
}

const morningCast=Object.freeze(['milo','mira','lumi']);
const SOUND_RECALL_MINUTES=90;
function witnessedMorningSounds(state) {
  const beat=nextStoryBeat(state);
  if (beat?.id!=='a2_3_luca_visit'||!state.facts.mira_visiting||state.facts.mira_voluntarily_left||
      !state.facts.lumi_sheltered||state.lumi.state!=='light') return false;
  if (morningCast.slice(1).some(actor=>{
    const a=readCharacterActivity(state,actor,beat);
    return a?.location!=='apartment_living'||['sleep','rest','meal','story-appointment'].includes(a.activity);
  })) return false;
  const id='ambient:mira-lumi:'+state.clock.day;
  const s=state.conversations.find(c=>c.id===id&&c.channel==='in_person'&&c.topic==='small-sounds');
  if (!s||s.owner!==null||s.paused||!matches(s.participants,morningCast)||s.history.length!==2||
      s.history[0].contentId!=='ambient.mira.sounds'||s.history[1].contentId!=='ambient.lumi.sounds.light') return false;
  const elapsed=now(state)-s.history[1].at;
  if (elapsed<0||elapsed>SOUND_RECALL_MINUTES) return false;
  return morningCast.every(actor=>selectMemory(state.socialMemory,actor).events.some(e=>
    e.id===id+':heard'&&e.kind==='ambient_conversation'&&e.actor==='mira'&&e.location==='apartment_living'&&
    matches(e.participants,morningCast)&&(e.day-1)*MINUTES_PER_DAY+e.minute===s.history[1].at));
}

function witnessedKettle(state) {
  const beat=nextStoryBeat(state);
  if(beat?.id!=='a2_3_luca_visit'||!state.facts.mira_visiting||state.facts.mira_voluntarily_left||state.lumi.state!=='light'||
    !state.storylets.history.some(scene=>scene.id==='morning-sounds')||
    !morningCast.slice(1).every(actor=>canSocializeInRoom(state,actor,'apartment_living',beat)))return false;
  const id='followup:ambient:mira-lumi:'+state.clock.day;
  const s=state.conversations.find(c=>c.id===id&&c.channel==='in_person'&&c.topic===KETTLE_TOPIC);
  if(!s||s.owner!==null||s.paused||!matches(s.participants,morningCast)||s.history[1]?.contentId!=='ambient.kettle.mira'||
    s.history[2]?.contentId!=='ambient.kettle.lumi.light')return false;
  const heardAt=s.history[2].at;
  if(now(state)<heardAt||now(state)-heardAt>SOUND_RECALL_MINUTES)return false;
  return morningCast.every(actor=>selectMemory(state.socialMemory,actor).events.some(e=>
    e.id===id+':heard'&&e.kind==='ambient_followup'&&e.location==='apartment_living'&&matches(e.participants,morningCast)&&
    (e.day-1)*MINUTES_PER_DAY+e.minute===heardAt));
}

// Everyday human moments use the same canonical activity as world presence.
// No story appointments, extra listeners, or interruptions of active physical speech.
function ordinaryEncounter(state,actor,room,activity,introduction) {
  const beat=nextStoryBeat(state);
  if (!beat||beat.room===room||!state.narrative.completedEvents.includes(introduction)) return false;
  const current=readCharacterActivity(state,actor,beat);
  if (current?.location!==room||current.activity!==activity) return false;
  return !state.conversations.some(c=>c.channel==='in_person'&&c.owner!==null&&!c.paused&&
    c.participants.some(a=>a==='milo'||a===actor));
}

export const STORYLETS=Object.freeze([Object.freeze({
  id:'dusk-window',knot:'storylet_dusk_window',room:'apartment_living',audience:cast,
  window:Object.freeze([17*60,19*60]),salience:5,urgency:3,exclusive:'apartment-evening',
  requires:witnessedInterest,
}),Object.freeze({
  id:'morning-sounds',knot:'storylet_morning_sounds',room:'apartment_living',audience:morningCast,
  window:Object.freeze([8*60,12*60]),salience:4,urgency:2,exclusive:'apartment-morning',
  requires:witnessedMorningSounds,
}),Object.freeze({
  id:'shared-kettle',knot:'storylet_shared_kettle',room:'apartment_living',audience:morningCast,
  window:Object.freeze([8*60,12*60]),salience:4,urgency:2,
  requires:witnessedKettle,
}),Object.freeze({
  id:'luca-coffee-break',knot:'storylet_luca_coffee_break',room:'cafe',audience:Object.freeze(['milo','luca']),
  window:Object.freeze([16*60,20*60]),salience:3,urgency:1,exclusive:'cafe-afternoon',
  requires:s=>ordinaryEncounter(s,'luca','cafe','coffee','a2_3_luca_visit'),
}),Object.freeze({
  id:'mira-photo-walk',knot:'storylet_mira_photo_walk',room:'park',audience:Object.freeze(['milo','mira']),
  window:Object.freeze([12*60,16*60]),salience:3,urgency:1,exclusive:'park-afternoon',
  requires:s=>ordinaryEncounter(s,'mira','park','photography','a2_2_mira_lumi_friendship'),
})]);

export const createStoryletState=()=>({queue:[],active:null,history:[]});

export function storyletChecks(state, context, catalog=STORYLETS) {
  const out=[], minute=state.clock.minutes, time=now(state), history=state.storylets.history;
  const last=history.reduce((most,h)=>Math.max(most,h.finishedAt),-Infinity);
  for (const scene of catalog) {
    const reasons=[], holds=[];
    const previous=history.find(h=>h.id===scene.id);
    if (state.world.room!==scene.room || state.world.activePov!=='milo') reasons.push('location');
    if (!matches(context.audience,scene.audience)) reasons.push('audience');
    const [first,end]=scene.window;
    if (minute<first||minute>=end) reasons.push('window');
    if (!scene.requires(state)) reasons.push('prerequisite');
    if (previous && !scene.repeatAfter) reasons.push('completed');
    else if (previous && time-previous.finishedAt<scene.repeatAfter) reasons.push('cooldown');
    if (scene.exclusive && history.some(h=>h.id!==scene.id&&catalog.some(c=>c.id===h.id&&c.exclusive===scene.exclusive))) reasons.push('exclusive');
    if (context.requiredHere) holds.push('required-scene');
    if (context.activityLocked) holds.push('activity');
    if (state.conversations.some(c=>c.channel==='in_person'&&c.owner!==null&&!c.paused&&
      c.participants.some(actor=>scene.audience.includes(actor)))) holds.push('conversation');
    if (state.storylets.active) holds.push('active');
    if (time-last<MINUTES_BETWEEN_SCENES) holds.push('pacing');
    const urgency=scene.urgency*Math.max(0,Math.min(1,(minute-first)/(end-first)));
    out.push({id:scene.id,exclusive:scene.exclusive,reasons,holds,priority:scene.salience+urgency});
  }
  return out;
}

export function queueStorylets(state, context, catalog=STORYLETS) {
  const outcomes=storyletChecks(state,context,catalog);
  const eligible=outcomes.filter(c=>c.reasons.length===0)
    .sort((a,b)=>b.priority-a.priority || (a.id<b.id?-1:a.id>b.id?1:0));
  const claims=new Set();
  const next=[];
  for (const c of eligible) {
    if (c.exclusive&&claims.has(c.exclusive)) continue;
    if (c.exclusive) claims.add(c.exclusive);
    if (state.storylets.active?.id!==c.id) next.push(state.storylets.queue.find(q=>q.id===c.id)??{id:c.id,queuedAt:now(state)});
  }
  if (next.length!==state.storylets.queue.length || next.some((q,i)=>q!==state.storylets.queue[i])) state.storylets.queue=next;
  return outcomes;
}

export function dispatchStorylet(state, context, catalog=STORYLETS) {
  const checks=queueStorylets(state,context,catalog);
  const queued=state.storylets.queue.find(q=>checks.some(c=>c.id===q.id&&!c.holds.length));
  if (!queued) return null;
  const {id,knot}=catalog.find(c=>c.id===queued.id);
  state.storylets.active={id,knot,startedAt:now(state)};
  state.storylets.queue=state.storylets.queue.filter(q=>q.id!==id);
  return {...state.storylets.active};
}

export function finishStorylet(state,knot) {
  const active=state.storylets.active;
  if (!active || active.knot!==knot) return false;
  state.storylets.history=state.storylets.history.filter(t=>t.id!==active.id);
  state.storylets.history.push({id:active.id,finishedAt:now(state)});
  state.storylets.active=null;
  return true;
}

export function validStoryletCheckpoint(world,knot) {
  const authored=STORYLETS.find(s=>s.knot===knot);
  return (world.storylets.active?.id??null)===(authored?.id??null);
}

export function restoreStorylets(raw) {
  const state=createStoryletState(), known=id=>STORYLETS.find(c=>c.id===id);
  const sanitize=(items,timeKey)=>Array.isArray(items)?items.reduce((out,item)=>{
    if (known(item?.id) && isTime(item[timeKey]) && !out.some(x=>x.id===item.id)) out.push({id:item.id,[timeKey]:item[timeKey]});
    return out;
  },[]):[];
  state.history=sanitize(raw?.history,'finishedAt');
  state.queue=sanitize(raw?.queue,'queuedAt').filter(q=>!state.history.some(h=>h.id===q.id&&!known(h.id).repeatAfter));
  const active=known(raw?.active?.id);
  if (active && raw.active.knot===active.knot && isTime(raw.active.startedAt) &&
      !state.history.some(h=>h.id===active.id&&!active.repeatAfter)) {
    state.active={id:active.id,knot:active.knot,startedAt:raw.active.startedAt};
    state.queue=state.queue.filter(q=>q.id!==active.id);
  }
  return state;
}
