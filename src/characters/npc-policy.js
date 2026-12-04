// NPC needs retain fractional precision; only presentation should round.
const clampNeed = value => Math.max(0, Math.min(100, value));
const validDelta = dt => Number.isFinite(dt) && dt >= 0;
const DECAY_PER_SECOND = Object.freeze({ energy: 0.45, hunger: 0.55, social: 0.75, curiosity: 0.6 });
const SATISFACTION_PER_SECOND = 5;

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

export function decayNpcNeeds(n, dt) {
  if (!n || !validDelta(dt)) return;
  for (const [key, rate] of Object.entries(DECAY_PER_SECOND)) {
    n[key] = clampNeed(n[key] - dt * rate);
  }
}

export function satisfyNpcNeed(n, object, dt) {
  if (!n || !object || !validDelta(dt) || !Object.hasOwn(DECAY_PER_SECOND, object.advertises)) return;
  const key = object.advertises;
  n[key] = clampNeed((n[key] ?? 70) + dt * SATISFACTION_PER_SECOND);
}

export function rewardNpcSocial(n, amount=30) {
  if (Number.isFinite(n?.social) && Number.isFinite(amount) && amount>0) {
    n.social = clampNeed(n.social + amount);
  }
}
