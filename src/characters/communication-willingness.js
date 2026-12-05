// Directional boundaries shared by the two contextual digital channels.
// Reachability belongs to presence.js; motivation belongs to mind.js.
// Reasons are internal policy outcomes, not public presence labels.
const ROXY_MILO_KNOCK=Object.freeze({minimumTrust:30,minimumAffection:30,maximumSuspicion:65,urgentNeed:20});
export function readRoxyKnockWillingness(state) {
  const relationship=state.relationships.roxy;
  const needs=state.npcNeeds.roxy;
  const p=ROXY_MILO_KNOCK;
  if (relationship.trust<p.minimumTrust || relationship.affection<p.minimumAffection || relationship.suspicion>=p.maximumSuspicion)
    return {willing:false,reason:'space'};
  if (needs.energy<p.urgentNeed || needs.hunger<p.urgentNeed)
    return {willing:false,reason:'self-care'};
  return {willing:true,reason:null};
}

const MIRA_MILO_KNOCK=Object.freeze({minimumTrust:25,minimumCloseness:25,urgentNeed:20});
export function readMiraKnockWillingness(state) {
  const {trust,closeness}=state.relationships.mira;
  const {energy,hunger}=state.npcNeeds.mira;
  const p=MIRA_MILO_KNOCK;
  if(trust<p.minimumTrust || closeness<p.minimumCloseness) return {willing:false,reason:'space'};
  if(energy<p.urgentNeed || hunger<p.urgentNeed) return {willing:false,reason:'self-care'};
  return {willing:true,reason:null};
}

const LUCA_MILO_KNOCK=Object.freeze({minimumTrust:30,minimumLoyalty:30,urgentNeed:25});
export function readLucaKnockWillingness(state) {
  const {trust,loyalty}=state.relationships.luca;
  const {energy,hunger}=state.npcNeeds.luca;
  const p=LUCA_MILO_KNOCK;
  if(trust<p.minimumTrust || loyalty<p.minimumLoyalty) return {willing:false,reason:'space'};
  if(energy<p.urgentNeed || hunger<p.urgentNeed) return {willing:false,reason:'self-care'};
  return {willing:true,reason:null};
}
