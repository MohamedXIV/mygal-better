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

// Flexible activities only: hard commitments and existing visits stay intact.
// Each contact may retreat to their own logical home, never another's room.
const HUMAN_POLICY=Object.freeze({
  roxy:{hunger:12,energy:12},mira:{hunger:12,energy:12},luca:{hunger:12,energy:12},
});
const HOME=Object.freeze({roxyTravel:'roxy_trip',roxyLocal:'roxy_home',miraLocal:'apartment_living',miraAway:'mira_home',luca:'luca_home'});
const KEYS=Object.freeze({roxy:['roxyTravel','roxyLocal'],mira:['miraLocal','miraAway'],luca:['luca']});
const FLEXIBLE=new Set(['computer','coffee','unwind']);
const HUMAN_ACTIVITIES=new Set(['routine','meal','rest']);
function validHumanPlan(plan,actor,clock) {
  return !!plan&&Number.isSafeInteger(plan.hour)&&plan.hour>=0&&plan.hour<=hourOf({clock})&&
    KEYS[actor].includes(plan.schedule)&&FLEXIBLE.has(plan.baseActivity)&&HUMAN_ACTIVITIES.has(plan.activity);
}
export function restoreHumanActivityPlans(saved,clock) {
  const result={};
  for(const actor of Object.keys(HUMAN_POLICY)){
    const plan=saved?.[actor];
    if(validHumanPlan(plan,actor,clock)){
      const {hour,schedule,baseActivity,activity}=plan;
      result[actor]={hour,schedule,baseActivity,activity};
    }
  }
  return result;
}
export function readHumanActivityPlan(state,actor,schedule,baseActivity) {
  if(!Object.hasOwn(HUMAN_POLICY,actor)||!KEYS[actor].includes(schedule)||!FLEXIBLE.has(baseActivity)) return null;
  const hour=hourOf(state),prior=state.npcActivityPlans?.[actor];
  if(validHumanPlan(prior,actor,state.clock)&&prior.hour===hour&&prior.schedule===schedule&&prior.baseActivity===baseActivity) return {...prior};
  const p=HUMAN_POLICY[actor],n=state.npcNeeds[actor];
  const hunger=p.hunger-n.hunger,energy=p.energy-n.energy;
  const activity=hunger>0&&hunger>=energy?'meal':energy>0?'rest':'routine';
  return {hour,schedule,baseActivity,activity};
}
export function projectHumanActivity(base,plan) {
  if(!plan||plan.activity==='routine') return base;
  return {location:HOME[plan.schedule],activity:plan.activity,
    sms:plan.activity==='rest'?'offline':'busy',knock:'offline'};
}
