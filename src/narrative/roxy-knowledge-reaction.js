import { selectMemory } from './social-memory.js';

// Explicit, harmless callback permission; not a general bypass of shared-knowledge rules.
const KEY='milo.explained_breakfast_routine';
const ID='knock.roxy.more.breakfast';
const INTENT={id:ID,speakers:['roxy'],channels:['knock'],audience:['milo'],act:'end',weight:1,
  continuity:{topic:'catch-up',after:'knock.more'},lines:{
    en:'Oh, Lumi mentioned your breakfast explanation earlier. A routine, not a rule, apparently. That made me smile. Anyway, I should get going. Talk soon?',
    ar:'آه، لومي حكت لي عن شرحك للفطار قبل كده. عادة مش قانون، على كلامها. ضحكتني الفكرة. المهم، لازم أمشي. نتكلم قريب؟',
  }};

export function planRoxyBreakfastCallback(state,context){
  if(context.speaker!=='roxy'||context.channel!=='knock'||context.topic!=='catch-up'||context.previousId!=='knock.more'||
    context.listeners.length!==1||context.listeners[0]!=='milo')return null;
  if(state.conversations.some(c=>c.channel==='knock'&&c.participants.includes('roxy')&&c.history.some(t=>t.actor==='roxy'&&t.contentId===ID)))return null;
  const memory=selectMemory(state.socialMemory,'roxy'),now=(state.clock.day-1)*1440+state.clock.minutes;
  const eventTime=e=>(e.day-1)*1440+e.minute;
  const candidates=memory.beliefs.filter(b=>b.key===KEY).map(b=>({b,e:memory.events.find(e=>e.id===b.eventId)}))
    .filter(x=>x.e&&eventTime(x.e)<=now).sort((a,b)=>eventTime(b.e)-eventTime(a.e));
  const latest=candidates[0];
  if(!latest||candidates.some(x=>eventTime(x.e)===eventTime(latest.e)&&x.b.value!==true))return null;
  const {b,e}=latest;
  if(b.value!==true||b.mode!=='claim'||b.source!=='lumi'||e.actor!=='lumi'||e.kind!=='ambient_conversation'||e.location!=='apartment_living'||
    !e.participants.includes('roxy')||!e.participants.includes('lumi')||!/^ambient:roxy-lumi:[1-9][0-9]*:heard$/.test(e.id))return null;
  // Verify Roxy's own witnessed disclosure, never inspect Milo and Lumi's private transcript.
  const source=state.conversations.find(c=>c.id+':heard'===e.id&&c.channel==='in_person'&&c.topic==='breakfast-routine'&&c.owner===null&&c.participants.includes('roxy'));
  const turn=source?.history[1];
  if(source?.history.length!==2||turn?.actor!=='lumi'||turn.addressee!=='roxy'||!turn.audience.includes('roxy')||
    !/^ambient\.lumi\.disclose\.breakfast\.(light|fire)$/.test(turn.contentId)||turn.at!==eventTime(e))return null;
  return [INTENT];
}
