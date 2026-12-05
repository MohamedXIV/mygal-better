import { isStoryBeatReady, nextStoryBeat } from '../narrative/story-sequence.js';
import { readLumiActivityPlan, readHumanActivityPlan, projectHumanActivity } from './activity-planner.js';

// Coarse, deterministic daily activity. Off-map locations are logical only.
// A single activity owns location and communication reachability.
const CAST=['lumi','mira','roxy','luca'];
const minute=(h,m=0)=>h*60+m;
const row=(until,location,activity,sms='away',knock='away')=>({until,location,activity,sms,knock});
const schedules={
  roxyTravel:[
    row(minute(8),'roxy_trip','sleep','offline','offline'),
    row(minute(9),'roxy_trip','breakfast','available'),
    row(minute(12),'roxy_trip','computer','available','available'),
    row(minute(14),'roxy_trip','engaged','busy','offline'),
    row(minute(17),'roxy_trip','out','available','offline'),
    row(minute(22),'roxy_trip','computer','available','available'),
    row(minute(23),'roxy_trip','unwind','available'),
    row(minute(24),'roxy_trip','sleep','offline','offline'),
  ],
  roxyLocal:[
    row(minute(8),'roxy_home','sleep','offline','offline'),
    row(minute(12),'apartment_living','visit','available','away'),
    row(minute(14),'roxy_home','engaged','busy','offline'),
    row(minute(17),'roxy_home','computer','available','available'),
    row(minute(21),'apartment_living','visit','available','away'),
    row(minute(22),'roxy_home','computer','available','available'),
    row(minute(23),'roxy_home','unwind','available'),
    row(minute(24),'roxy_home','sleep','offline','offline'),
  ],
  miraLocal:[
    row(minute(8),'apartment_mira','rest','offline','offline'),
    row(minute(12),'apartment_living','visit','available'),
    row(minute(16),'park','photography','available','offline'),
    row(minute(23),'apartment_living','visit','available'),
    row(minute(24),'apartment_mira','rest','offline','offline'),
  ],
  miraAway:[
    row(minute(8),'mira_home','sleep','offline','offline'),
    row(minute(10),'mira_home','computer','available','available'),
    row(minute(16),'mira_away','out','available','offline'),
    row(minute(20),'mira_home','computer','available','available'),
    row(minute(23),'mira_home','unwind','available'),
    row(minute(24),'mira_home','sleep','offline','offline'),
  ],
  luca:[
    row(minute(7),'luca_home','sleep','offline','offline'),
    row(minute(11),'cafe','coffee','available','away'),
    row(minute(16),'campus_courtyard','study','busy','offline'),
    row(minute(20),'cafe','coffee','available','away'),
    row(minute(23),'luca_home','computer','available','available'),
    row(minute(24),'luca_home','sleep','offline','offline'),
  ],
};
const STAGED={
  a1_2_lumi_arrival:{lumi:'apartment_hall'},
  a1_3_house_rules:{lumi:'apartment_living'},
  a1_4_private_reveal:{lumi:'apartment_living'},
  a2_1_mira_arrival:{mira:'apartment_living',lumi:'apartment_living'},
  a2_2_mira_lumi_friendship:{mira:'park',lumi:'park'},
  a2_3_luca_visit:{luca:'cafe'},
  a2_4_mira_leaves:{mira:'apartment_living',lumi:'apartment_living'},
  mira_interlude_1:{luca:'cafe'},
  a3_1_roxy_returns:{roxy:'apartment_living',lumi:'apartment_living'},
  a3_2_same_couch:{roxy:'apartment_living',lumi:'apartment_living'},
  a3_3_fire_in_living_room:{roxy:'apartment_living',lumi:'apartment_living'},
  a3_4_conflicting_claims:{roxy:'apartment_living',lumi:'apartment_living'},
  mira_interlude_2:{luca:'park'},
  a3_5_breathing_room:{roxy:'cafe',luca:'cafe',mira:'cafe'},
  a4_1_definitions_of_love:{lumi:'apartment_living'},
  a4_2_decision_about_truth:{roxy:'apartment_living',lumi:'apartment_living'},
};
const point=(x,y)=>({x,y});
const POSITIONS={
  apartment_hall:{lumi:point(440,222)},
  apartment_living:{lumi:point(284,196),mira:point(392,238),roxy:point(224,266),luca:point(378,278)},
  apartment_mira:{lumi:point(250,280),mira:point(392,280)},
  park:{mira:point(204,220),lumi:point(244,222),luca:point(244,222)},
  cafe:{roxy:point(156,238),luca:point(310,238),mira:point(344,238)},
  campus_courtyard:{luca:point(458,292)},
};

export function readCharacterActivity(state,actor,beat=nextStoryBeat(state)) {
  if (!CAST.includes(actor)) return null;
  const m=state.clock.minutes;
  let result, activityPlan;
  const supportsDisclosure = actor==='luca' && beat?.id==='a3_4_conflicting_claims' && state.beliefs.luca.knows_alien;
  const appointment = isStoryBeatReady(state,beat) ? STAGED[beat.id]?.[actor] : null;
  const override = supportsDisclosure ? 'apartment_living' : appointment;
  if (actor==='lumi') result={location:state.facts.lumi_sheltered?'apartment_living':'unknown',activity:readLumiActivityPlan(state)?.activity??'unintroduced',sms:'unsupported',knock:'unsupported'};
  else {
    const key=actor==='roxy'?(state.facts.roxy_returned?'roxyLocal':'roxyTravel'):
      actor==='mira'?(state.facts.mira_visiting&&!state.facts.mira_voluntarily_left?'miraLocal':'miraAway'):'luca';
    const {until,...current}=schedules[key].find(s=>m<s.until)??schedules[key].at(-1);
    activityPlan=override?null:readHumanActivityPlan(state,actor,key,current.activity);
    result=projectHumanActivity(current,activityPlan,state);
  }
  if (actor==='lumi'&&state.facts.lumi_guest_room_offered&&state.facts.lumi_sheltered&&result.activity==='rest') result={...result,location:'apartment_mira'};
  if (actor==='mira' && state.facts.lumi_guest_room_offered && state.facts.mira_visiting && !state.facts.mira_voluntarily_left && result.activity==='rest') {
    result={...result,location:'apartment_living'};
  }
  if (override) result={...result,location:override,activity:'story-appointment',
    sms:actor==='lumi'?'unsupported':'busy',knock:actor==='lumi'?'unsupported':'away'};
  return {actor,...result,...(activityPlan?{activityPlan}: {})};
}

export function readChannelAvailability(state,actor,channel,beat=nextStoryBeat(state)) {
  if (!['sms','knock'].includes(channel)) return 'unsupported';
  return readCharacterActivity(state,actor,beat)?.[channel]??'unsupported';
}

// Shared public-conversation eligibility. A projection in a room is not
// permission to interrupt rest, a private routine, or a story appointment.
const SOCIAL_ACTIVITIES = new Set(['coffee','explore','photography','visit']);
export function canSocializeInRoom(state,actor,room,beat) {
  const current=readCharacterActivity(state,actor,beat);
  return current?.location===room&&SOCIAL_ACTIVITIES.has(current.activity);
}

export function getRoomNPCs(state,beat,roomId) {
  const npcs=[];
  // Preserve the original authored café cast order.
  const cast=beat?.id==='a3_5_breathing_room'?['roxy','luca','mira','lumi']:CAST;
  for (const id of cast) {
    const activity=readCharacterActivity(state,id,beat);
    const pos=POSITIONS[roomId]?.[id];
    if (activity.location!==roomId || !pos) continue;
    npcs.push({id,sprite:id==='lumi'?(state.lumi.state==='fire'?'lumi_fire':'lumi_light'):id,...pos,casualKnot:'talk_'+id+'_casual'});
  }
  // Original friendship scene order, for stable presentation.
  if (beat?.id==='a2_2_mira_lumi_friendship' && roomId==='park') npcs.sort((a,b)=>a.id==='mira'?-1:b.id==='mira'?1:0);
  return npcs;
}
