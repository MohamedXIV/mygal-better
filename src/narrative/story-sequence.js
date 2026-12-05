const MORNING_START = 8 * 60;

export const STORY_SEQUENCE = [
  { id: 'a1_1_ordinary_day', objKey: 'a1_1', room: 'apartment_living', autoStart: true },
  { id: 'a1_2_lumi_arrival', objKey: 'a1_2', room: 'apartment_hall', triggerNpc: 'lumi' },
  { id: 'a1_3_house_rules', objKey: 'a1_3', room: 'apartment_living', triggerNpc: 'lumi' },
  { id: 'a1_4_private_reveal', objKey: 'a1_4', room: 'apartment_living', triggerNpc: 'lumi',
    ready: state => state.narrative.houseRulesDay > 0 && state.clock.day > state.narrative.houseRulesDay &&
      state.clock.minutes >= MORNING_START },
  { id: 'a2_1_mira_arrival', objKey: 'a2_1', room: 'apartment_living', triggerNpc: 'mira' },
  { id: 'a2_2_mira_lumi_friendship', objKey: 'a2_2', room: 'park', triggerNpc: 'mira' },
  { id: 'a2_3_luca_visit', objKey: 'a2_3', room: 'cafe', triggerNpc: 'luca' },
  { id: 'a2_4_mira_leaves', objKey: 'a2_4', room: 'apartment_living', triggerNpc: 'mira' },
  { id: 'mira_interlude_1', objKey: 'mira_1', pov: 'mira', room: 'cafe', triggerNpc: 'luca' },
  { id: 'a3_1_roxy_returns', objKey: 'a3_1', room: 'apartment_living', triggerNpc: 'roxy' },
  { id: 'a3_2_same_couch', objKey: 'a3_2', room: 'apartment_living', triggerNpc: 'roxy' },
  { id: 'a3_3_fire_in_living_room', objKey: 'a3_3', room: 'apartment_living', triggerNpc: 'lumi' },
  { id: 'a3_4_conflicting_claims', objKey: 'a3_4', room: 'apartment_living', triggerNpc: 'roxy' },
  { id: 'mira_interlude_2', objKey: 'mira_2', pov: 'mira', room: 'park', triggerNpc: 'luca' },
  { id: 'a3_5_breathing_room', objKey: 'a3_5', room: 'cafe', triggerNpc: 'roxy' },
  { id: 'a4_1_definitions_of_love', objKey: 'a4_1', room: 'apartment_living', triggerNpc: 'lumi' },
  { id: 'a4_2_decision_about_truth', objKey: 'a4_2', room: 'apartment_living', triggerNpc: 'roxy' },
];

export function nextStoryBeat(state) {
  if (state.narrative.completedEvents.includes('a4_3_resolution')) return null;
  return STORY_SEQUENCE.find(beat=>!state.narrative.completedEvents.includes(beat.id)) ?? null;
}

export function isStoryBeatReady(state, beat) {
  return Boolean(beat && (beat.ready?.(state) ?? true));
}

export function canStartStoryBeat(state, knotId) {
  const beat = nextStoryBeat(state);
  return beat?.id === knotId && beat.room === state.world.room &&
    (beat.pov ?? 'milo') === state.world.activePov && isStoryBeatReady(state, beat);
}
