// Legacy authored effect semantics: explicit state mutation, no browser or I/O.
// Return a requested runtime follow-up; the caller owns its orchestration.
export function clampStat(v) { return Math.max(0, Math.min(100, Math.round(v))); }
export function addNeed(state, key, delta) { state.needs[key] = clampStat((state.needs[key] || 0) + delta); }
export function addMemory(state, tag) { if (!state.memories.includes(tag)) state.memories.push(tag); }

export function applyStoryEffect(state, meta, raw) {
  const parts = raw.split(':'), cmd = parts[0];
  if (cmd === 'rel') {
    const [, who, axis, deltaStr] = parts, delta = parseInt(deltaStr, 10) || 0;
    if (state.relationships[who] && typeof state.relationships[who][axis] === 'number') {
      state.relationships[who][axis] = clampStat(state.relationships[who][axis] + delta);
    }
    if (delta > 0) addNeed(state, 'mood', 3);
  } else if (cmd === 'fact') {
    const [, key, val] = parts;
    if (key === 'lumi_species' || key === 'lumi_relation_to_milo') return;
    state.facts[key] = val === 'true' ? true : val === 'false' ? false : val;
  } else if (cmd === 'set_belief') {
    const [, holder, key, val] = parts;
    if (state.beliefs[holder]) state.beliefs[holder][key] = val === 'true' ? true : val === 'false' ? false : val;
  } else if (cmd === 'lumi_stability') {
    state.lumi.stability = clampStat(state.lumi.stability + (parseInt(parts[1], 10) || 0));
  } else if (cmd === 'set_pov') {
    state.world.activePov = parts[1] === 'mira' ? 'mira' : 'milo';
    if (state.world.activePov === 'mira') return 'resolve_pov';
  } else if (cmd === 'lumi_state') {
    if (['light', 'flicker', 'fire'].includes(parts[1])) state.lumi.state = parts[1];
  } else if (cmd === 'set_act') {
    state.clock.act = Math.max(state.clock.act, parseInt(parts[1], 10) || 1);
  } else if (cmd === 'complete') {
    const evId = parts[1];
    if (state.narrative.completedEvents.includes(evId)) return 'sync_and_save';
    state.narrative.completedEvents.push(evId);
    if (evId === 'a1_2_lumi_arrival') state.narrative.lumiArrivalDay = state.clock.day;
    if (evId === 'a1_3_house_rules') state.narrative.houseRulesDay = state.clock.day;
    if (evId === 'a2_1_mira_arrival') state.facts.mira_visiting = true;
    if (evId === 'a3_5_breathing_room') {
      const date = state.promises.find(p => p.id === 'roxy_cafe_date' && p.status === 'active');
      if (date) date.status = state.facts.roxy_date_kept ? 'kept' : 'missed';
    }
    return 'sync_and_save';
  } else if (cmd === 'promise') {
    const pid = parts[1];
    if (pid === 'roxy_cafe_date' && !state.promises.find((x) => x.id === pid)) {
      state.promises.push({ id: pid, withChar: 'roxy', en: 'Coffee date with Roxy at the Neighborhood Café', ar: 'موعد قهوة مع روكسي في مقهى الحي', status: 'active' });
    }
  } else if (cmd === 'advance_time') {
    return 'advance_time';
  } else if (cmd === 'unlock_ending') {
    if (!meta.unlockedEndings.includes(parts[1])) { meta.unlockedEndings.push(parts[1]); return 'save_meta'; }
  }
}
