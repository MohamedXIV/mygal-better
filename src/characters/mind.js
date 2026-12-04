import { readPilotRelations } from '../narrative/relationship-pilot.js';
import { selectMemory } from '../narrative/social-memory.js';

const FACE = 'in_person';
const REMOTE = [FACE, 'sms', 'knock'];
const PROFILES = {
  milo: { voice: 'player', channels: REMOTE },
  roxy: { voice: 'playful', channels: REMOTE },
  mira: { voice: 'short-bursts', channels: REMOTE },
  luca: { voice: 'measured', channels: REMOTE },
  lumi: { voice: 'facet-sensitive', channels: [FACE] },
  marco: { voice: 'brief-on-shift', channels: [FACE] },
};
const NEED_GOALS = {
  hunger: 'eat', hydration: 'drink', rest: 'rest', energy: 'rest',
  social: 'seek-company', curiosity: 'explore',
};
const NEED_GOAL_TRIGGER = 45;

export function supportsCharacterChannel(actor, channel) {
  return Object.hasOwn(PROFILES, actor) && PROFILES[actor].channels.includes(channel);
}

// The profile lists supported channels, not whether a character is reachable now.
// This view derives goals from live canonical needs instead of storing a second copy.
export function readCharacterMind(state, actor) {
  if (!Object.hasOwn(PROFILES, actor)) return null;
  const profile = PROFILES[actor];
  const needs = { ...(actor === 'milo' ? state.needs : state.npcNeeds[actor]) };
  const goals = Object.entries(NEED_GOALS)
    .filter(([need]) => Number.isFinite(needs[need]) && needs[need] < NEED_GOAL_TRIGGER)
    .map(([need, id]) => ({ id, need, urgency: NEED_GOAL_TRIGGER - needs[need] }))
    .sort((a, b) => b.urgency - a.urgency);
  return {
    id: actor,
    profile: { ...profile, channels: [...profile.channels] },
    facet: actor === 'lumi' ? state.lumi.state : null,
    needs,
    goals,
    memory: selectMemory(state.socialMemory, actor),
    relationships: [...state.socialMemory.relations.filter(edge => edge.from === actor && !(edge.dimension==='comfort'&&((edge.from==='roxy'&&edge.to==='lumi')||(edge.from==='lumi'&&edge.to==='roxy')))).map(edge => ({ ...edge })), ...readPilotRelations(state,actor)],
  };
}
