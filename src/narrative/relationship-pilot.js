// N3 pilot: a bounded Roxy -> Lumi comfort edge and explicit quiet/check-in lifecycle.
// The committed conversation + witnessed event are the journal; no duplicate saved scores.
const ROOM='apartment_living';
const PAIR=['roxy','lumi'];
const POLICY=Object.freeze({baseline:50,ackDelta:3,tired:40,selfCare:20,recovered:60,company:45});
const same=(a,b)=>Array.isArray(a)&&a.length===b.length&&new Set(a).size===b.length&&b.every(x=>a.includes(x));
const exactCast=a=>same(a,PAIR)||same(a,[...PAIR,'milo']);
const at=s=>(s.clock.day-1)*1440+s.clock.minutes;
const eventAt=e=>(e.day-1)*1440+e.minute;
const make=(topic,opening,replies)=>{
 const id='n3.roxy.'+topic;
 return {id:topic,relationship:true,intents:[
  {id,speakers:['roxy'],channels:['in_person'],act:opening[0],weight:1,continuity:{topic},lines:{en:opening[1],ar:opening[2]}},
  ...replies.map(([facet,act,en,ar])=>({id:'n3.lumi.'+topic+'.'+facet,speakers:['lumi'],channels:['in_person'],act,facets:[facet],weight:1,continuity:{topic,after:id},lines:{en,ar}}))
 ]};
};
export const RELATIONSHIP_TOPICS=[
 make('n3-space',['ask','Would you mind if I had a little quiet for a while?','ممكن آخد شوية وقت في هدوء؟'],[
  ['light','answer','Of course. Let me know when you want to talk.','طبعًا. قولي لي لما تحبي نتكلم.'],
  ['flicker','answer','All right. I will give you some space.','ماشي. هسيب لك شوية مساحة.'],
  ['fire','answer','Sure. You can find me when you are ready.','أكيد. تعالي لي لما تكوني جاهزة.']]),
 make('n3-release',['invite','I feel a little more rested. We can talk again if you like.','حاسة إني ارتحت شوية. ممكن نتكلم تاني لو حابة.'],[
  ['light','answer','I am glad you told me.','مبسوطة إنك قلتي لي.'],['flicker','answer','All right. Thanks for telling me.','ماشي. شكرًا إنك قلتي لي.'],['fire','answer','Good to know. No rush, though.','كويس إني عرفت. بس مفيش استعجال.']]),
 make('n3-offer',['invite','Would you like me to check in next time I visit?','تحبي أطمن عليكي المرة الجاية اللي أزورك فيها؟'],[
  ['light','answer','Yes, I would like that.','آه، أحب كده.'],['flicker','answer','Yes. A little while would be nice.','آه. شوية صغيرين هيبقوا حلوين.'],['fire','answer','Yes, that works for me.','آه، ده يناسبني.']]),
 make('n3-decline',['invite','Would you like me to check in next time I visit?','تحبي أطمن عليكي المرة الجاية اللي أزورك فيها؟'],[
  ['light','decline','Not this time, thanks.','مش المرة دي، شكرًا.'],['flicker','decline','I would rather not make a plan yet.','أفضل منرتبش حاجة دلوقتي.'],['fire','decline','No plan for now, thanks.','من غير ترتيب دلوقتي، شكرًا.']]),
 make('n3-check-in',['ask','I said I would check in. How are you doing today?','قلت لك هطمن عليكي. عاملة إيه النهارده؟'],[
  ['light','answer','I am doing well. I feel like talking a little today.','أنا كويسة. نفسي أتكلم شوية النهارده.'],['flicker','answer','I feel a little more at ease today.','حاسّة إني أهدى شوية النهارده.'],['fire','answer','I am doing fine. Thanks for checking.','أنا كويسة. شكرًا إنك بتطمني عليّا.']]),
 make('n3-cancel',['ask','Could we leave our catch-up for another time, with no plan for now?','ممكن نسيب كلامنا لوقت تاني من غير ما نحدد معاد دلوقتي؟'],[
  ['light','answer','Of course. No plan needed.','طبعًا. مش لازم نحدد معاد.'],['flicker','answer','Okay. No appointment, then.','ماشي. يبقى مفيش معاد.'],['fire','answer','Fine by me.','تمام بالنسبة لي.']]),
];
const topics=new Map(RELATIONSHIP_TOPICS.map(t=>[t.id,t]));
const invalid=()=>({status:'quarantined',phase:'unknown',comfort:null,receipts:[]});
function validatedExchange(state,c,kind){
 const match=/^ambient:roxy-lumi:([1-9][0-9]*)$/.exec(c?.id??'');
 if(!match||c.channel!=='in_person'||c.initialOwner!=='roxy'||c.owner!==null||c.paused||c.pending||!exactCast(c.participants)||c.history?.length!==2)return null;
 const [a,b]=c.history, e=state.socialMemory.events.find(e=>e.id===c.id+':heard');
 if(!e||e.kind!==kind||e.actor!=='roxy'||e.location!==ROOM||!same(e.participants,c.participants)||!same(e.witnesses,c.participants)||e.day!==Number(match[1])||eventAt(e)>at(state))return null;
 if(a.actor!=='roxy'||a.addressee!=='lumi'||a.nextOwner!=='lumi'||b.actor!=='lumi'||b.addressee!=='roxy'||b.nextOwner!==null||!same(a.audience,c.participants.filter(x=>x!=='roxy'))||!same(b.audience,c.participants.filter(x=>x!=='lumi'))||a.at!==eventAt(e)||b.at!==a.at)return null;
 return {a,b,e};
}
function priorQuiet(state,before){
 return state.conversations.some(c=>{
  if(c.topic!=='quiet-company')return false;
  const v=validatedExchange(state,c,'ambient_conversation');
  return !!v&&v.a.contentId==='ambient.roxy.quiet'&&/^ambient\.roxy\.quiet\.(light|flicker|fire)$/.test(v.b.contentId)&&v.e.assertion===null&&eventAt(v.e)<before;
 });
}
// Pure reconstruction; any orphan or malformed pilot evidence holds optional pair contact.
export function readRelationshipPilot(state){
 const rows=(state.conversations??[]).filter(c=>typeof c.topic==='string'&&c.topic.startsWith('n3-'));
 const events=state.socialMemory.events.filter(e=>e.kind==='relationship_exchange');
 if(rows.length!==events.length||new Set(rows.map(c=>c.id)).size!==rows.length)return invalid();
 const ordered=[];
 for(const c of rows){
  const topic=topics.get(c.topic),v=validatedExchange(state,c,'relationship_exchange');
  if(!topic||!v||v.e.assertion?.key!=='relationship.pilot.action'||v.e.assertion.value!==c.topic||v.e.assertion.mode!=='observation'||v.a.contentId!==topic.intents[0].id||!topic.intents.slice(1).some(i=>i.id===v.b.contentId))return invalid();
  ordered.push({topic:c.topic,eventId:v.e.id,at:eventAt(v.e)});
 }
 ordered.sort((a,b)=>a.at-b.at);
 let phase='unknown',comfort=null,last=-1;const receipts=[];
 for(const r of ordered){
  if(r.at<=last)return invalid();last=r.at;
  const before=comfort;
  if(r.topic==='n3-space'&&phase==='unknown'&&priorQuiet(state,r.at)){phase='space';comfort=POLICY.baseline+POLICY.ackDelta;}
  else if(r.topic==='n3-release'&&phase==='space')phase='released';
  else if(r.topic==='n3-offer'&&phase==='released')phase='accepted';
  else if(r.topic==='n3-decline'&&phase==='released')phase='declined';
  else if(r.topic==='n3-check-in'&&phase==='accepted')phase='kept';
  else if(r.topic==='n3-cancel'&&phase==='accepted')phase='cancelled';
  else return invalid();
  receipts.push({...r,before,after:comfort});
 }
 return {status:'ok',phase,comfort,receipts};
}
export function holdsRelationshipPair(state){
 const v=readRelationshipPilot(state);return v.status!=='ok'||v.phase==='space';
}
export function readPilotRelations(state,actor){
 if(actor!=='roxy')return [];
 const v=readRelationshipPilot(state);
 return v.status==='ok'&&v.comfort!==null?[{from:'roxy',to:'lumi',dimension:'comfort',value:v.comfort}]:[];
}
// Called only after ambient route's canonical cast, story, activity and cooldown checks.
// An interpretation is a candidate, not knowledge or a stat change.
export function planRelationshipExchange(state,participants){
 if(!exactCast(participants))return null;
 const v=readRelationshipPilot(state),r=state.npcNeeds.roxy,l=state.npcNeeds.lumi;
 const ready=[r,l].every(n=>n.energy>=POLICY.selfCare&&n.hunger>=POLICY.selfCare);
 const company=n=>n.social<POLICY.company;
 const choose=(id,reason)=>({topic:topics.get(id),reason});
 if(v.status!=='ok')return {blocked:true,reason:'quarantined'};
 if(v.phase==='space')return ready&&r.energy>=POLICY.recovered&&company(r)?choose('n3-release','requester-recovered'):{blocked:true,reason:'active-boundary'};
 if(!ready)return null;
 if(v.phase==='unknown'&&r.energy<=POLICY.tired&&priorQuiet(state,at(state)))return choose('n3-space','witnessed-quiet-and-fatigue');
 if(v.phase==='released'&&company(r))return company(l)?choose('n3-offer','mutual-company'):choose('n3-decline','lumi-not-seeking-company');
 if(v.phase==='accepted'){
  if(company(r)&&company(l))return choose('n3-check-in','mutual-availability');
  if(!company(r)&&company(l))return choose('n3-cancel','roxy-prefers-no-plan');
 }
 return null;
}
