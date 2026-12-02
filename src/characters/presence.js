export function getRoomNPCs(state, beat, roomId) {
  const npcs = [], lumiSprite = state.lumi.state === 'fire' ? 'lumi_fire' : 'lumi_light';
  if (roomId === 'apartment_living') {
    if (state.facts.lumi_sheltered) npcs.push({ id: 'lumi', sprite: lumiSprite, x: 284, y: 196, casualKnot: 'talk_lumi_casual' });
    if ((beat && beat.id === 'a2_1_mira_arrival') || (state.facts.mira_visiting && !state.facts.mira_voluntarily_left)) npcs.push({ id: 'mira', sprite: 'mira', x: 392, y: 238, casualKnot: 'talk_mira_casual' });
    if ((beat && beat.id === 'a3_1_roxy_returns') || state.facts.roxy_returned) npcs.push({ id: 'roxy', sprite: 'roxy', x: 224, y: 266, casualKnot: 'talk_roxy_casual' });
  } else if (roomId === 'park') {
    if (beat && beat.id === 'mira_interlude_2') { npcs.push({ id: 'luca', sprite: 'luca', x: 244, y: 222, casualKnot: 'talk_luca_casual' }); }
    else if (beat && beat.id === 'a2_2_mira_lumi_friendship') {
      npcs.push({ id: 'mira', sprite: 'mira', x: 204, y: 220, casualKnot: 'talk_mira_casual' });
      npcs.push({ id: 'lumi', sprite: lumiSprite, x: 244, y: 222, casualKnot: 'talk_lumi_casual' });
    }
  } else if (roomId === 'cafe') {
    if (beat && beat.id === 'a2_3_luca_visit') npcs.push({ id: 'luca', sprite: 'luca', x: 310, y: 238, casualKnot: 'talk_luca_casual' });
    else if (beat && beat.id === 'a3_5_breathing_room') {
      npcs.push({ id: 'roxy', sprite: 'roxy', x: 156, y: 238, casualKnot: 'talk_roxy_casual' });
      npcs.push({ id: 'luca', sprite: 'luca', x: 310, y: 238, casualKnot: 'talk_luca_casual' });
      npcs.push({ id: 'mira', sprite: 'mira', x: 344, y: 238, casualKnot: 'talk_mira_casual' });
    } else npcs.push({ id: 'luca', sprite: 'luca', x: 310, y: 238, casualKnot: 'talk_luca_casual' });
  } else if (roomId === 'campus_courtyard') {
    if (!beat || beat.id !== 'a2_3_luca_visit') npcs.push({ id: 'luca', sprite: 'luca', x: 458, y: 292, casualKnot: 'talk_luca_casual' });
  }
  return npcs;
}

