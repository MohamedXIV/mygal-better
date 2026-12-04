// A directional policy for the first supported contextual relationship.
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
