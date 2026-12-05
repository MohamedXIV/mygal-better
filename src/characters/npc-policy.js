import { readCharacterActivity } from './presence.js';
import { readLumiActivityPlan } from './activity-planner.js';
import { nextStoryBeat } from '../narrative/story-sequence.js';

// Canonical needs advance with world time, independent of rendering.
// Rates are net points per world hour. Coarse routines are not witnessed events.
const clampNeed = value => Math.max(0, Math.min(100, value));
const BASE = Object.freeze({energy:-4,hunger:-4,social:-2.5,curiosity:-2});
const RATES = Object.freeze({
  sleep:{energy:12,hunger:-2,social:-1,curiosity:0},
  rest:{energy:12,hunger:-2,social:-1,curiosity:0},
  breakfast:{energy:2,hunger:40,curiosity:0},
  meal:{energy:2,hunger:40,curiosity:0},
  computer:{energy:-3,curiosity:1},
  engaged:{energy:-5,curiosity:-1},
  out:{energy:-5,curiosity:3},
  unwind:{energy:5,curiosity:1},
  visit:{energy:-2,curiosity:1},
  photography:{energy:-4,curiosity:7},
  coffee:{energy:1,curiosity:1},
  study:{energy:-5,curiosity:4},
  'review-notes':{energy:-4,curiosity:8},
  explore:{energy:-3,curiosity:3},
});
const MINUTES_PER_HOUR=60, MINUTES_PER_DAY=1440;
// Abstract self-care windows keep hunger sustainable for schedules without meal rows.
// They imply no scene, location change, witnessed event, or message.
const MEAL_HOURS=new Set([8,12,18]);
const MEAL_RECOVERY_PER_HOUR=28;

// Preserve legacy policy and random draw ordering; inject RNG for tests.
export function wantsInitiative(state, agent, beat, roomId, globalCooldown, rng = Math.random) {
  const ag = agent;
  const needs = state.npcNeeds[ag.id] || { energy: 75, hunger: 75, social: 75, curiosity: 75 };
  const hasStoryHere = beat && beat.room === roomId && beat.triggerNpc === ag.id;

  // 1. Check Character-Driven Initiative toward Milo! (respecting cooldowns & story markers)
  const wantsInit = !hasStoryHere && globalCooldown <= 0 && ag.initCooldown <= 0 && (
    needs.social < 62 ||
    (ag.id === 'lumi' && state.lumi.stability < 60) ||
    (ag.id === 'roxy' && (state.relationships.roxy.suspicion > 35 || state.needs.mood < 50)) ||
    (ag.id === 'mira' && rng() < 0.45) ||
    (ag.id === 'luca' && (state.needs.mood < 50 || state.clock.day >= state.economy.rentDueDay))
  );

  return Boolean(wantsInit);
}

export function selectSmartObject(state, ag, objs, rng = Math.random) {
  if (!objs.length) return null;
  const needs = state.npcNeeds[ag.id] || { energy: 75, hunger: 75, social: 75, curiosity: 75 };
  if (state.npcNeeds[ag.id]) {
    const activity=readCharacterActivity(state,ag.id)?.activity;
    const need=activity==='meal'?'hunger':activity==='rest'?'energy':null;
    if (need) {
      const preferred=objs.filter(o=>o.advertises===need);
      if (preferred.length) objs=preferred;
    }
  }
  let best = objs[0], bestScore = -1;
  for (const o of objs) {
    const deficit = 100 - (needs[o.advertises] ?? 70);
    let bias = rng() * 18;
    if (ag.id === 'lumi' && (o.id === 'kitchen_tea' || o.id === 'window_gaze' || o.id.startsWith('sofa'))) bias += 14;
    if (ag.id === 'mira' && (o.id === 'kitchen_tea' || o.id === 'tv_watch')) bias += 15;
    if (ag.id === 'roxy' && (o.id.startsWith('sofa') || o.id === 'cafe_t1')) bias += 14;
    if (ag.id === 'luca' && (o.id.startsWith('cafe_') || o.id.startsWith('camp_'))) bias += 14;
    const score = deficit + bias;
    if (score > bestScore) { bestScore = score; best = o; }
  }

  return best;
}

export function initiativeResponse(state, id, rng = Math.random) {
  if (id === 'lumi') return state.lumi.state === 'fire'
    ? { immediate: true, knot: 'init_lumi_fire' }
    : { immediate: false, knot: 'init_lumi_shy', bubble: '...💭', duration: 14 };
  if (id === 'roxy') return { immediate: true, knot: 'init_roxy_direct' };
  if (id === 'luca') {
    const urgent = state.needs.mood < 50 || state.clock.day >= state.economy.rentDueDay || state.beliefs.luca.knows_alien;
    return urgent ? { immediate: true, knot: 'init_luca_serious' }
      : { immediate: false, knot: 'init_luca_serious', bubble: '☕💬', duration: 14 };
  }
  if (id === 'mira') return rng() < 0.5 ? { immediate: true, knot: 'init_mira_spark' }
    : { immediate: false, knot: 'init_mira_spark', bubble: '✨💬', duration: 13 };
  return null;
}

// Call before advancing the canonical clock. All current schedule boundaries
// are whole hours. Integrate each interval, including sleep and skipped days,
// rather than applying the destination activity to the whole elapsed period.
export function advanceNpcNeeds(state, deltaMinutes, advanceCommunication, digital=null) {
  if (!Number.isFinite(deltaMinutes) || deltaMinutes<=0) return;
  let remaining=Math.round(deltaMinutes), minute=state.clock.minutes;
  if (!Number.isSafeInteger(remaining) || !Number.isInteger(minute) || minute<0 || minute>=MINUTES_PER_DAY) return;
  state.npcActivityPlans??={};
  const snapshot={...state,clock:{...state.clock}};
  let timingChanged=false;
  while (remaining>0) {
    snapshot.clock.minutes=minute;
    const beat=nextStoryBeat(snapshot);
    const spanToHour=MINUTES_PER_HOUR-minute%MINUTES_PER_HOUR;
    const hour=Math.floor(minute/MINUTES_PER_HOUR);
    // Commit all interval decisions before advancing either communication or needs.
    const activities=new Map();
    for (const actor of Object.keys(state.npcNeeds)) {
      const projected=readCharacterActivity(snapshot,actor,beat);
      if (!projected || projected.activity==='unintroduced') continue;
      let activity=projected.activity;
      if (activity==='story-appointment') {
        // A staged encounter reserves access to the scene. It cannot keep
        // its cast awake on every night spent waiting for the player.
        const routine=readCharacterActivity(snapshot,actor,null)?.activity;
        if (routine==='sleep'||routine==='rest') activity=routine;
      }
      activities.set(actor,activity);
      if (actor==='lumi' && projected.activity!=='story-appointment') {
        const plan=readLumiActivityPlan(snapshot);
        state.lumiActivityPlan=plan;
        snapshot.lumiActivityPlan=plan;
      } else if (projected.activityPlan) state.npcActivityPlans[actor]=projected.activityPlan;
    }
    if (digital?.deliver(snapshot)) timingChanged=true;
    const span=Math.min(remaining,spanToHour,digital?.untilNext(snapshot)??Infinity);
    if (advanceCommunication?.(snapshot,span)) timingChanged=true;
    for (const [actor,needs] of Object.entries(state.npcNeeds)) {
      const activity=activities.get(actor);
      if (!activity) continue;
      const rates={...BASE,...RATES[activity]};
      if (MEAL_HOURS.has(hour) && !['sleep','rest','breakfast','meal'].includes(activity)) rates.hunger=MEAL_RECOVERY_PER_HOUR;
      for (const [key,rate] of Object.entries(rates)) {
        if (Number.isFinite(needs[key])) needs[key]=clampNeed(needs[key]+rate*span/MINUTES_PER_HOUR);
      }
    }
    remaining-=span;
    minute=(minute+span)%MINUTES_PER_DAY;
    if (minute===0) snapshot.clock.day++;
  }
  return timingChanged;
}

export function rewardNpcSocial(n, amount=30) {
  if (Number.isFinite(n?.social) && Number.isFinite(amount) && amount>0) {
    n.social = clampNeed(n.social + amount);
  }
}
