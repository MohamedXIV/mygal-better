// The simulation remains authoritative; this adapter owns only Ink sessions.
export const INK_LANGUAGES = Object.freeze(['en', 'ar']);

export function syncVarsToStory(story, state) {
  const v = story.variablesState;
  v['act'] = state.clock.act; v['day'] = state.clock.day; v['lumi_state'] = state.lumi.state;
  v['milo_knows_alien'] = state.beliefs.milo.knows_alien;
  v['lumi_familiar'] = state.narrative.completedEvents.includes('a2_2_mira_lumi_friendship');
  v['mira_knows_alien'] = state.beliefs.mira.knows_alien; v['mira_gf_corrected'] = state.beliefs.mira.girlfriend_corrected;
  v['roxy_believes_cousin'] = state.beliefs.roxy.lumi_relation === 'overseas_cousin'; v['roxy_cousin_challenged'] = state.beliefs.roxy.cousin_challenged;
  v['roxy_knows_alien'] = state.beliefs.roxy.knows_alien; v['luca_knows_alien'] = state.beliefs.luca.knows_alien;
  v['luca_disclosed_crush'] = state.beliefs.luca.disclosed_crush_to_milo; v['mira_luca_dating'] = state.facts.mira_luca_dating;
  v['roxy_date_promised'] = state.promises.some(p => p.id==='roxy_cafe_date' && p.status==='active');
  v['roxy_date_kept'] = state.facts.roxy_date_kept; v['roxy_affection'] = state.relationships.roxy.affection;
  v['roxy_trust'] = state.relationships.roxy.trust; v['lumi_affection'] = state.relationships.lumi.affection;
  v['lumi_trust'] = state.relationships.lumi.trust; v['lumi_comfort'] = state.relationships.lumi.comfort; v['roxy_lumi_rapport'] = state.relationships.roxy_lumi.rapport;
  v['lumi_stability'] = state.lumi.stability; v['mood'] = state.needs.mood; v['hunger'] = state.needs.hunger; v['rest'] = state.needs.rest;
  v['lumi_sheltered'] = Boolean(state.facts.lumi_sheltered); v['lumi_house_rules_done'] = Boolean(state.facts.lumi_house_rules_done);
  v['mira_visited'] = Boolean(state.facts.mira_visited); v['roxy_returned'] = Boolean(state.facts.roxy_returned);
  v['fire_escalated_luca'] = Boolean(state.facts.fire_escalated_luca); v['fire_escalated_roxy'] = Boolean(state.facts.fire_escalated_roxy);
  v['fire_escalated_mira'] = Boolean(state.facts.fire_escalated_mira); v['over_appeased_lumi'] = Boolean(state.facts.over_appeased_lumi);
  for (const mKey of ['mem_overslept','mem_overslept_roxy_date','mem_gave_sweater_lumi','mem_gave_hairpin_roxy','mem_gave_coffee_luca','mem_gave_comic_mira','mem_cooked_home','mem_worked_diner','mem_freelance_great']) {
    v[mKey] = state.memories.includes(mKey);
  }
}

export function createInkAdapter({ Story, payload }) {
  if (typeof Story !== 'function' || payload?.version !== 1) throw new Error('Missing compiled Ink runtime or payload');
  const stories = {};
  for (const lang of INK_LANGUAGES) {
    const entry = payload.stories?.[lang];
    if (!entry?.revision || !entry.story) throw new Error('Missing compiled Ink story: ' + lang);
    stories[lang] = new Story(JSON.stringify(entry.story));
  }
  let active = null;
  return {
    start(lang, knotId, state) {
      if (!INK_LANGUAGES.includes(lang)) throw new Error('Unsupported Ink language: ' + lang);
      const story = stories[lang];
      syncVarsToStory(story, state);
      story.ChoosePathString(knotId);
      active = { lang, knotId, story };
    },
    nextStep() {
      if (!active) return { done: true };
      const story = active.story;
      while (story.canContinue) {
        const text = (story.Continue() || '').trim();
        const tags = story.currentTags || [];
        if (text || tags.length) return { done: false, text, tags, choices: [] };
      }
      if (story.currentChoices?.length) return { done: false, text: null, tags: [], choices: story.currentChoices.map((c, i) => ({ index: i, text: c.text })) };
      return { done: true };
    },
    choose(index) { if (active) active.story.ChooseChoiceIndex(index); },
    snapshot() {
      if (!active) return null;
      return { version: 1, lang: active.lang, knotId: active.knotId,
        revision: payload.stories[active.lang].revision, inkState: active.story.state.ToJson() };
    },
    restore(saved, expectedChoices) {
      if (!saved || saved.version !== 1 || !INK_LANGUAGES.includes(saved.lang) ||
          saved.revision !== payload.stories[saved.lang].revision ||
          typeof saved.knotId !== 'string' || typeof saved.inkState !== 'string') throw new Error('Incompatible Ink session snapshot');
      const story = new Story(JSON.stringify(payload.stories[saved.lang].story));
      story.state.LoadJson(saved.inkState);
      if (expectedChoices && JSON.stringify(story.currentChoices.map((c,i) => ({index:i,text:c.text}))) !== JSON.stringify(expectedChoices)) throw new Error('Incompatible Ink checkpoint choices');
      stories[saved.lang] = story;
      active = { lang: saved.lang, knotId: saved.knotId, story };
    },
    close() { active = null; },
  };
}
