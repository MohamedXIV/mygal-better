import { createInitialState,migrateState } from '../simulation/state.js';
import { applyStoryEffect } from '../simulation/effects.js';
import { STORY_SEQUENCE,nextStoryBeat } from '../narrative/story-sequence.js';
import { runAmbientExchange } from '../narrative/ambient-conversation.js';
import { readRelationshipPilot,holdsRelationshipPair,planRelationshipExchange } from '../narrative/relationship-pilot.js';
import { readCharacterMind } from '../characters/mind.js';
import { readConversation } from '../narrative/conversation-session.js';

const CAST=['roxy','lumi','milo','mira'];
const PAIR=['roxy','lumi'];
const OUTCOMES=['kept','declined','cancelled','held','quarantined','reciprocal','recall','recall-declined'];
const FACETS=['light','flicker','fire'];
const roundTrip=s=>migrateState(JSON.parse(JSON.stringify(s)));
const requireResult=(ok,label)=>{if(!ok)throw new Error('Relationship Lab: '+label);};

// A developer-only synthetic story-gap fixture; real ambient scheduling and
// committed dialogue supply evidence. No save repository or game storage access.
export function runRelationshipSlice({outcome='kept',facet='light',observer='roxy'}={}) {
  outcome=OUTCOMES.includes(outcome)?outcome:'kept';
  observer=CAST.includes(observer)?observer:'roxy';
  let s=createInitialState();
  for(const beat of STORY_SEQUENCE.slice(0,STORY_SEQUENCE.findIndex(b=>b.id==='mira_interlude_2')))applyStoryEffect(s,{},'complete:'+beat.id);
  Object.assign(s.facts,{lumi_sheltered:true,roxy_returned:true,roxy_away:false,mira_visiting:false,mira_voluntarily_left:true});
  s.world.activePov='mira';s.world.room='park';s.clock.minutes=17*60+15;
  s.lumi.state=FACETS.includes(facet)?facet:'light';
  const beat=nextStoryBeat(s);
  requireResult(beat?.id==='mira_interlude_2','fixture story gap');
  const trace=[];
  function sample(label,expected,energy=80,roxySocial=20,lumiSocial=20,lumiEnergy=80){
    s.clock.day++;
    Object.assign(s.npcNeeds.roxy,{energy,hunger:80,social:roxySocial});
    Object.assign(s.npcNeeds.lumi,{energy:lumiEnergy,hunger:80,social:lumiSocial});
    s.lumiActivityPlan=null;s.npcActivityPlans={};
    // This is a policy preview, not a replacement for the scheduler's gates.
    const candidate=planRelationshipExchange(s,PAIR);
    const delivered=runAmbientExchange(s,beat);
    const session=delivered?s.conversations.at(-1):null;
    requireResult((session?.topic??null)===expected,label);
    const view=readRelationshipPilot(s);
    const visible=session?readConversation(session,observer):null;
    const receipt=visible?view.receipts.find(r=>r.eventId===session.id+':heard'&&r.from===observer):null;
    // Planner trace is explicitly developer-only; actor-scoped output below
    // never includes another character's transcript or private edge.
    trace.push({label,day:s.clock.day,minute:s.clock.minutes,policy:candidate?.reason??'ordinary-or-none',
      delivered,topic:session?.topic??null,phase:view.phase,status:view.status,
      held:holdsRelationshipPair(s),receipt:receipt?{...receipt}:null,turns:visible?.history??[]});
    const restored=roundTrip(s);
    requireResult(JSON.stringify(readRelationshipPilot(restored))===JSON.stringify(view),label+' reload');
    s=restored;
  }
  sample('Prior shared conversation','quiet-company');
  sample('Request and acknowledgment','n3-space',35);
  if(outcome==='quarantined'){
    // Deliberately remove the matching event, not fabricate a valid exchange.
    s.socialMemory.events=s.socialMemory.events.filter(e=>e.kind!=='relationship_exchange');
    sample('Missing evidence',null);
  }else{
    sample('Still needs quiet',null,35);
    if(outcome!=='held'){
      sample('Requester reopens contact','n3-release');
      sample('Offer and response',outcome==='declined'?'n3-decline':'n3-offer',80,20,outcome==='declined'?80:20);
      if(['kept','reciprocal','recall','recall-declined'].includes(outcome))sample('Later check-in','n3-check-in');
      if(['recall','recall-declined'].includes(outcome))sample('Recall and optional invitation',outcome==='recall'?'n3-quiet-recall':'n3-quiet-recall-decline',80,20,outcome==='recall'?20:80);
      if(outcome==='reciprocal'){
        sample('Lumi requests quiet','n3-lumi-space',80,20,20,35);
        sample('Lumi still needs quiet',null,80,20,20,35);
        sample('Lumi reopens contact','n3-lumi-release');
      }
      if(outcome==='cancelled')sample('Cancel optional plan','n3-cancel',80,80,20);
    }
  }
  const mind=readCharacterMind(s,observer),view=readRelationshipPilot(s);
  requireResult(outcome==='reciprocal'?view.phase==='kept'&&view.reversePhase==='released':outcome==='held'?view.phase==='space':outcome==='quarantined'?view.status==='quarantined':view.phase===(['recall','recall-declined'].includes(outcome)?'kept':outcome),'final outcome');
  return {fixture:true,observer,trace,phase:view.phase,status:view.status,held:holdsRelationshipPair(s),
    reversePhase:view.reversePhase,relationships:mind.relationships,events:mind.memory.events.map(e=>({id:e.id,kind:e.kind,actor:e.actor,assertion:e.assertion}))};
}
