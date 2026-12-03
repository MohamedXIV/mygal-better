// N1 memory foundation. The world owns events; a character sees only
// events whose author explicitly recorded them as a witness.
const CAST = new Set(['milo', 'lumi', 'roxy', 'mira', 'luca', 'marco']);
const DIMENSIONS = new Set(['trust', 'affection', 'suspicion', 'rivalry', 'jealousy', 'comfort', 'loyalty', 'rapport', 'closeness']);
const MODES = new Set(['observation', 'claim']);
const actorId = value => CAST.has(value);
const id = value => typeof value === 'string' && /^[a-z][a-z0-9_:.-]{0,95}$/.test(value);
const numberBetween = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;
const audience = list => Array.isArray(list) && list.every(actorId);
const assertionValue = value => typeof value === 'boolean' || (typeof value === 'number' && Number.isFinite(value)) ||
  (typeof value === 'string' && value.length <= 160);
const asList = value => Array.isArray(value) ? value : [];

/** @typedef {{key:string,value:string|boolean|number,mode:'observation'|'claim'}} Assertion */
/** @typedef {{id:string,kind:string,day:number,minute:number,location:string,actor:string,participants:string[],witnesses:string[],assertion:Assertion|null}} SocialEvent */
/** @typedef {{observer:string,eventId:string,key:string,value:string|boolean|number,mode:'observation'|'claim',source:string,confidence:number}} Belief */
/** @typedef {{from:string,to:string,dimension:string,value:number}} Relation */
/** @typedef {{id:string,eventId:string,from:string,to:string,topic:string}} PromiseRecord */
/** @typedef {{events:SocialEvent[],beliefs:Belief[],relations:Relation[],promises:PromiseRecord[]}} SocialMemory */

/** @returns {SocialMemory} */
export function createSocialMemory() {
  return { events: [], beliefs: [], relations: [], promises: [] };
}

export function recordEvent(memory, input) {
  if (!input || !id(input.id) || !id(input.kind) || !id(input.location) || !actorId(input.actor) ||
      !audience(input.participants) || !input.participants.includes(input.actor) || !audience(input.witnesses) ||
      !numberBetween(input.day, 1, Number.MAX_SAFE_INTEGER) || !numberBetween(input.minute, 0, 1439) ||
      memory.events.some(event => event.id === input.id)) return false;
  const { assertion } = input;
  if (assertion != null && (!id(assertion.key) || !assertionValue(assertion.value) || !MODES.has(assertion.mode))) return false;
  memory.events.push({
    id: input.id, kind: input.kind, day: input.day, minute: input.minute, location: input.location, actor: input.actor,
    participants: [...new Set(input.participants)], witnesses: [...new Set(input.witnesses)],
    assertion: assertion == null ? null : { key: assertion.key, value: assertion.value, mode: assertion.mode },
  });
  return true;
}

export function rememberAssertion(memory, observer, eventId, confidence) {
  const event = memory.events.find(item => item.id === eventId);
  if (!actorId(observer) || !event?.assertion || !event.witnesses.includes(observer) || !numberBetween(confidence, 0, 100) ||
      memory.beliefs.some(item => item.observer === observer && item.eventId === eventId)) return false;
  // A claim is retained as a claim, never promoted to an objective fact.
  memory.beliefs.push({ observer, eventId, ...event.assertion, source: event.actor, confidence });
  return true;
}

export function selectMemory(memory, observer) {
  const events = memory.events.filter(event => event.witnesses.includes(observer));
  const visible = new Set(events.map(event => event.id));
  return {
    events: events.map(event => ({
      ...event,
      participants: [...event.participants],
      witnesses: [observer],
      assertion: event.assertion && { ...event.assertion },
    })),
    beliefs: memory.beliefs.filter(belief => belief.observer === observer && visible.has(belief.eventId)).map(item => ({ ...item })),
  };
}

export function setRelation(memory, from, to, dimension, value) {
  if (!actorId(from) || !actorId(to) || from === to || !DIMENSIONS.has(dimension) || !numberBetween(value, 0, 100)) return false;
  const previous = memory.relations.find(item => item.from === from && item.to === to && item.dimension === dimension);
  if (previous) previous.value = value;
  else memory.relations.push({ from, to, dimension, value });
  return true;
}

export function getRelation(memory, from, to, dimension) {
  return memory.relations.find(item => item.from === from && item.to === to && item.dimension === dimension)?.value ?? null;
}

export function recordPromise(memory, input) {
  if (!input || !id(input.id) || !id(input.topic) || input.from === input.to ||
      memory.promises.some(item => item.id === input.id)) return false;
  const event = memory.events.find(item => item.id === input.eventId);
  if (!event || event.actor !== input.from || !event.participants.includes(input.to) || !event.witnesses.includes(input.to)) return false;
  const { id: promiseId, eventId, from, to, topic } = input;
  memory.promises.push({ id: promiseId, eventId, from, to, topic });
  return true;
}

export function getPromises(memory, actor) {
  return memory.promises.filter(promise => promise.from === actor || promise.to === actor).map(item => ({ ...item }));
}

/** Reconstruct only validated records; derive beliefs from referenced evidence. */
export function restoreSocialMemory(saved) {
  const memory = createSocialMemory();
  for (const event of asList(saved?.events)) recordEvent(memory, event);
  for (const belief of asList(saved?.beliefs)) if (belief) rememberAssertion(memory, belief.observer, belief.eventId, belief.confidence);
  for (const relation of asList(saved?.relations)) if (relation) setRelation(memory, relation.from, relation.to, relation.dimension, relation.value);
  for (const promise of asList(saved?.promises)) recordPromise(memory, promise);
  return memory;
}
