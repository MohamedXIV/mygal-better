// First bounded activity-planning slice: sheltered Lumi's local self-care.
// An hourly commitment avoids oscillating when a need crosses a threshold.
// Story appointments are resolved by presence.js and always win.
const MINUTES_PER_DAY=1440, MINUTES_PER_HOUR=60;
const POLICY=Object.freeze({hunger:30,energy:25,nightStart:23,nightEnd:8});
const ACTIVITIES=new Set(['explore','meal','rest']);
const hourOf=({clock:{day,minutes}})=>Math.floor(((day-1)*MINUTES_PER_DAY+minutes)/MINUTES_PER_HOUR);
export function restoreLumiActivityPlan(saved,clock) {
  if (!saved || !Number.isSafeInteger(saved.hour) || saved.hour<0 || saved.hour>hourOf({clock}) ||
      !ACTIVITIES.has(saved.activity)) return null;
  return {hour:saved.hour,activity:saved.activity};
}
export function readLumiActivityPlan(state) {
  if (!state.facts.lumi_sheltered) return null;
  const hour=hourOf(state);
  const prior=state.lumiActivityPlan;
  if (prior?.hour===hour && ACTIVITIES.has(prior.activity)) return {...prior};
  const time=Math.floor(state.clock.minutes/MINUTES_PER_HOUR);
  const needs=state.npcNeeds.lumi;
  let activity='explore';
  if (time<POLICY.nightEnd || time>=POLICY.nightStart) activity='rest';
  else {
    const hunger=POLICY.hunger-needs.hunger, energy=POLICY.energy-needs.energy;
    if (hunger>0 && hunger>=energy) activity='meal';
    else if (energy>0) activity='rest';
  }
  return {hour,activity};
}
