import { readCharacterMind } from '../characters/mind.js';

export const SPEECH_ACTS = Object.freeze([
  'greet', 'ask', 'answer', 'tease', 'comfort', 'apologize', 'confront', 'express_doubt',
  'redirect', 'disclose', 'promise', 'recall', 'invite', 'decline', 'end',
]);
const CHANNELS = ['in_person', 'sms', 'knock'];
const LOCALES = ['en', 'ar'];
const LUMI_FACETS = ['light','flicker','fire'];
const CLAIM_ACTS = ['ask', 'express_doubt'];
const RANK = Object.freeze({ context: 3, addressed: 1, voice: 1, urgency: 2, memory: 1, novelty: 1, repetition: 2, nearTop: 2, goalScale: 45, confidenceScale: 100 });
const slotPattern = /\{([a-z][a-z0-9_]*)\}/g;
const validId = value => typeof value === 'string' && /^[a-z][a-z0-9_.:-]{0,95}$/.test(value);
const idList = list => Array.isArray(list) && list.length > 0 && list.every(validId) && new Set(list).size === list.length;
const nat = n => Number.isSafeInteger(n) && n >= 0;
const textLine = value => typeof value === 'string' && value.trim().length > 0;
const record = value => value != null && typeof value === 'object' && !Array.isArray(value);
const exactKeys = (value, names) => record(value) && names.every(k => Object.hasOwn(value,k)) && Object.keys(value).length === names.length;
const sameKeys = (a,b) => a.length === b.length && a.every(x=>b.includes(x));
const timeOrder = (a,b) => a.day - b.day || a.minute - b.minute;

export function validateIntentCatalog(candidates) {
  const errors = [], ids = new Set();
  for (const c of candidates) {
    const fail = code => errors.push({id:c?.id ?? null, code});
    if (!validId(c?.id)) { fail('invalid-id'); continue; }
    if (ids.has(c.id)) fail('duplicate-id');
    ids.add(c.id);
    if (!SPEECH_ACTS.includes(c.act) || !idList(c.speakers) || !idList(c.channels) || !c.channels.every(ch=>CHANNELS.includes(ch)) ||
        !Number.isFinite(c.weight) || c.weight <= 0 || c.weight > 1000 ||
        (c.audience !== undefined && !idList(c.audience)) ||
        (c.cooldown !== undefined && !nat(c.cooldown)) ||
        (c.preferGoal !== undefined && !validId(c.preferGoal)) || (c.preferVoice !== undefined && !validId(c.preferVoice))) fail('intent-metadata');
    if (c.facets !== undefined && (!idList(c.facets) || !c.facets.every(f=>LUMI_FACETS.includes(f)) ||
        c.speakers?.length!==1 || c.speakers[0]!=='lumi')) fail('facet-metadata');
    if (c.continuity !== undefined && (!record(c.continuity) || !Object.keys(c.continuity).length ||
        Object.entries(c.continuity).some(([k,v]) => !['topic','after'].includes(k) || !validId(v)))) fail('continuity-metadata');
    if (c.knowledge !== undefined && (!exactKeys(c.knowledge,['key','value','mode']) || !validId(c.knowledge.key) ||
        !(typeof c.knowledge.value === 'boolean' || Number.isFinite(c.knowledge.value) || textLine(c.knowledge.value)) ||
        !(c.knowledge.mode === 'observation' || (c.knowledge.mode === 'claim' && CLAIM_ACTS.includes(c.act))))) fail('knowledge-metadata');
    if (!exactKeys(c.lines,LOCALES) || !LOCALES.every(l=>textLine(c.lines[l]))) { fail('locale-line'); continue; }
    const slots = c.slots ?? {};
    if (!record(slots) || Object.entries(slots).some(([k,v])=>!/^[a-z][a-z0-9_]*$/.test(k) ||
        !exactKeys(v,LOCALES) || !LOCALES.every(l=>textLine(v[l]) && !/[{}]/.test(v[l])))) { fail('slot-values'); continue; }
    for (const l of LOCALES) {
      const line = c.lines[l], used = [...new Set(Array.from(line.matchAll(slotPattern), m=>m[1]))];
      if (!sameKeys(used,Object.keys(slots)) || /[{}]/.test(line.replace(slotPattern,''))) { fail('locale-slots'); break; }
    }
  }
  return errors;
}

// Build a snapshot. Evidence stays in the closure, not in traces or preview text.
// Listeners are the complete audience (including bystanders if they can hear).
export function buildDialogueContext(state, {speaker, listeners, channel, topic, previousId, turn, history}) {
  const mind = validId(speaker) ? readCharacterMind(state,speaker) : null;
  const validAudience = idList(listeners) && !listeners.includes(speaker);
  const audience = validAudience ? listeners.map(id=>readCharacterMind(state,id)) : [];
  const validTurn = nat(turn) && Array.isArray(history) &&
    history.every(h=>validId(h?.id) && nat(h.turn) && h.turn < turn);
  const shared = audience.map(listener=>new Set(listener?.memory.events.map(e=>e.id)));
  const now = {day:state.clock?.day, minute:state.clock?.minutes};
  const events = new Map(mind?.memory.events.filter(e=>timeOrder(e,now)<=0).map(e=>[e.id,e]));
  const beliefs = mind?.memory.beliefs ?? [];
  return Object.freeze({
    speaker, listeners:Object.freeze(validAudience ? [...listeners] : []), channel, topic, previousId, turn,
    voice:mind?.profile.voice, facet:mind?.facet ?? null, goals:Object.freeze((mind?.goals ?? []).map(g=>Object.freeze({...g}))),
    validParticipants:!!mind && !!audience.length && audience.every(Boolean),
    validChannel:CHANNELS.includes(channel) && !!mind?.profile.channels.includes(channel) &&
      audience.every(listener=>listener?.profile.channels.includes(channel)),
    validTurn, history:Object.freeze(validTurn ? history.map(h=>Object.freeze({id:h.id,turn:h.turn})) : []),
    knowledgeVerdict(requirement) {
      const relevant = beliefs.filter(b=>b.key===requirement.key && b.mode===requirement.mode)
        .map(b=>({b,event:events.get(b.eventId)})).filter(x=>x.event).sort((a,b)=>timeOrder(b.event,a.event));
      if (!relevant.length) return {reason:'knowledge'};
      const latest = relevant.filter(x=>timeOrder(x.event,relevant[0].event)===0);
      if (latest.some(x=>!Object.is(x.b.value,requirement.value))) return {reason:'knowledge'};
      const common = latest.filter(x=>shared.every(seen=>seen.has(x.event.id)));
      if (!common.length) return {reason:'privacy'};
      return {confidence:Math.max(...common.map(x=>x.b.confidence))};
    },
  });
}

function seedRoll(seed) {
  // Hash the stable seed, then avalanche so nearby seeds do not cluster.
  let n = 2166136261;
  for (let i=0; i<seed.length; i++) n=Math.imul(n ^ seed.charCodeAt(i),16777619);
  n=Math.imul(n ^ (n>>>16),0x7feb352d);
  n=Math.imul(n ^ (n>>>15),0x846ca68b);
  return ((n ^ (n>>>16))>>>0) / 2**32;
}

function render(c) {
  return Object.fromEntries(LOCALES.map(l=>[l,c.lines[l].replace(slotPattern,(_,k)=>c.slots[k][l])]));
}

// Pure: no state write, clock advance, random source, or effects.
export function resolveIntent(candidates, context, seed) {
  const invalid = validateIntentCatalog(candidates);
  if (invalid.length) return {selected:null, trace:invalid.map(e=>({id:e.id,reasons:[e.code]}))};
  if (typeof seed !== 'string' || !seed.length) return {selected:null, trace:[{id:null,reasons:['seed']}]};
  const trace = [], eligible = [];
  for (const c of [...candidates].sort((a,b)=>a.id<b.id ? -1 : a.id>b.id ? 1 : 0)) {
    const reasons = [];
    if (!context.validParticipants || !c.speakers.includes(context.speaker)) reasons.push('participants');
    if (!context.validChannel || !c.channels.includes(context.channel)) reasons.push('channel');
    if (c.facets && !c.facets.includes(context.facet)) reasons.push('facet');
    if (c.audience && context.listeners.some(id=>!c.audience.includes(id))) reasons.push('audience');
    if (!context.validTurn || (c.continuity?.topic && c.continuity.topic!==context.topic) ||
        (c.continuity?.after && c.continuity.after!==context.previousId)) reasons.push('continuity');
    const repeats = context.history.filter(h=>h.id===c.id);
    if (repeats.some(h=>context.turn-h.turn < (c.cooldown ?? 0))) reasons.push('cooldown');
    const verdict = !reasons.length && c.knowledge ? context.knowledgeVerdict(c.knowledge) : {};
    if (verdict.reason) reasons.push(verdict.reason);
    if (reasons.length) { trace.push({id:c.id,reasons}); continue; }
    const urgency = context.goals.find(g=>g.id===c.preferGoal)?.urgency ?? 0;
    const components = {
      relevance: c.continuity?.topic ? RANK.context : 0,
      continuity: c.continuity?.after ? RANK.addressed : 0,
      voice: c.preferVoice === context.voice ? RANK.voice : 0,
      urgency: RANK.urgency * Math.min(urgency / RANK.goalScale,1),
      memory: RANK.memory * (verdict.confidence ?? 0) / RANK.confidenceScale,
      novelty: repeats.length === 0 ? RANK.novelty : 0,
      repetition: -RANK.repetition * repeats.length,
    };
    const entry = {id:c.id, components, score:Object.values(components).reduce((a,b)=>a+b,0), chance:0};
    trace.push(entry);
    eligible.push({c,entry});
  }
  if (!eligible.length) return {selected:null, trace};
  const top = eligible.reduce((best,x)=>Math.max(best,x.entry.score),-Infinity);
  const shortlist = eligible.filter(x=>top - x.entry.score <= RANK.nearTop);
  const weights = shortlist.map(x=>x.c.weight * (1 + RANK.nearTop - (top-x.entry.score)));
  const sum = weights.reduce((a,b)=>a+b,0);
  for (const [i,item] of shortlist.entries()) item.entry.chance = weights[i]/sum;
  let draw = seedRoll(seed);
  const winner = shortlist.find(item=>(draw -= item.entry.chance) < 0) ?? shortlist.at(-1);
  return {selected:{id:winner.c.id, act:winner.c.act, lines:render(winner.c)}, trace};
}
