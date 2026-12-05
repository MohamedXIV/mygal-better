// N3 pilot: directional Roxy/Lumi comfort and explicit quiet/check-in lifecycle.
// The committed conversation + witnessed event are the journal; no duplicate saved scores.
const ROOM='apartment_living';
const PAIR=['roxy','lumi'];
const POLICY=Object.freeze({baseline:50,ackDelta:3,tired:40,selfCare:20,recovered:60,company:45});
const EVENING_QUIET=Object.freeze({from:17*60,until:21*60,roxy:70,lumi:65});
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
 make('n3-quiet-recall',['invite','I appreciated being able to ask for quiet the other day. Want to sit together for a bit? We don’t have to talk.','كان مريح إني قدرت أطلب شوية هدوء من كام يوم. تحبي نقعد سوا شوية؟ مش لازم نتكلم.'],[
  ['light','answer','Yes. A little quiet company sounds nice.','آه. القعدة الهادية سوا شكلها حلو.'],['flicker','answer','Okay. We can just sit.','ماشي. ممكن نقعد بس.'],['fire','answer','Sounds good. No need to fill the silence.','فكرة حلوة. مش لازم نملأ السكوت بالكلام.']]),
 make('n3-quiet-recall-decline',['invite','I appreciated being able to ask for quiet the other day. Want to sit together for a bit? We don’t have to talk.','كان مريح إني قدرت أطلب شوية هدوء من كام يوم. تحبي نقعد سوا شوية؟ مش لازم نتكلم.'],[
  ['light','decline','Not right now, but thank you for asking.','مش دلوقتي، بس شكرًا إنك سألتي.'],['flicker','decline','I think I will do something else for now.','أظن هعمل حاجة تانية دلوقتي.'],['fire','decline','Not today, thanks.','مش النهارده، شكرًا.']]),
 make('n3-cancel',['ask','Could we leave our catch-up for another time, with no plan for now?','ممكن نسيب كلامنا لوقت تاني من غير ما نحدد معاد دلوقتي؟'],[
  ['light','answer','Of course. No plan needed.','طبعًا. مش لازم نحدد معاد.'],['flicker','answer','Okay. No appointment, then.','ماشي. يبقى مفيش معاد.'],['fire','answer','Fine by me.','تمام بالنسبة لي.']]),
];
// Lumi may initiate her own request. Facets affect her words, not her boundary.
function lumiTopic(topic,openings,reply){
 const responseId='n3.roxy.'+topic;
 return {id:topic,relationship:true,openingActor:'lumi',intents:[
  ...openings.map(([facet,act,en,ar])=>({id:'n3.lumi.'+topic+'.'+facet,speakers:['lumi'],channels:['in_person'],act,facets:[facet],weight:1,continuity:{topic},lines:{en,ar}})),
  ...openings.map(([facet])=>({id:responseId+'.'+facet,speakers:['roxy'],channels:['in_person'],act:'answer',weight:1,continuity:{topic,after:'n3.lumi.'+topic+'.'+facet},lines:{en:reply[0],ar:reply[1]}}))
 ]};
}
RELATIONSHIP_TOPICS.push(
 lumiTopic('n3-lumi-space',[
  ['light','ask','Could I sit somewhere quiet for a while?','ممكن أقعد في مكان هادي شوية؟'],
  ['flicker','ask','Everything feels a bit loud. I need some quiet.','كل حاجة صوتها عالي شوية. محتاجة هدوء.'],
  ['fire','ask','I need a moment to myself. Nothing personal.','محتاجة لحظة لوحدي. الموضوع مش شخصي.']],
  ['Sure. Take your time.','طبعًا. خدي وقتك.']),
 lumiTopic('n3-lumi-release',[
  ['light','invite','I feel rested now. Would you like to talk?','حاسّة إني ارتحت دلوقتي. تحبي نتكلم؟'],
  ['flicker','invite','It is easier to listen now. We can talk.','دلوقتي أسهل عليّا أسمع. ممكن نتكلم.'],
  ['fire','invite','I have had my quiet. Fancy a chat?','خدت وقتي في الهدوء. تحبي ندردش؟']],
  ['If you feel up to it, sure.','لو حابة، أكيد.'])
);
const topics=new Map(RELATIONSHIP_TOPICS.map(t=>[t.id,t]));
const isRecall=topic=>topic==='n3-quiet-recall'||topic==='n3-quiet-recall-decline';
const invalid=()=>({status:'quarantined',phase:'unknown',comfort:null,reversePhase:'unknown',reverseComfort:null,receipts:[]});
function validatedExchange(state,c,kind,first='roxy'){
 const second=first==='roxy'?'lumi':'roxy';
 const match=/^ambient:roxy-lumi:([1-9][0-9]*)$/.exec(c?.id??'');
 if(!match||c.channel!=='in_person'||c.initialOwner!==first||c.owner!==null||c.paused||c.pending||!exactCast(c.participants)||c.history?.length!==2)return null;
 const [a,b]=c.history, e=state.socialMemory.events.find(e=>e.id===c.id+':heard');
 if(!e||e.kind!==kind||e.actor!==first||e.location!==ROOM||!same(e.participants,c.participants)||!same(e.witnesses,c.participants)||e.day!==Number(match[1])||eventAt(e)>at(state))return null;
 if(a.actor!==first||a.addressee!==second||a.nextOwner!==second||b.actor!==second||b.addressee!==first||b.nextOwner!==null||!same(a.audience,c.participants.filter(x=>x!==first))||!same(b.audience,c.participants.filter(x=>x!==second))||a.at!==eventAt(e)||b.at!==a.at)return null;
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
  const topic=topics.get(c.topic),first=topic?.openingActor??'roxy',v=validatedExchange(state,c,'relationship_exchange',first);
  if(!topic||!v||v.e.assertion?.key!=='relationship.pilot.action'||v.e.assertion.value!==c.topic||v.e.assertion.mode!=='observation'||!topic.intents.some(i=>i.id===v.a.contentId&&i.speakers.includes(first))||!topic.intents.some(i=>i.id===v.b.contentId&&i.speakers.includes(v.b.actor)&&i.continuity.after===v.a.contentId))return invalid();
  ordered.push({topic:c.topic,eventId:v.e.id,at:eventAt(v.e),from:first,to:v.b.actor});
 }
 ordered.sort((a,b)=>a.at-b.at);
 let phase='unknown',comfort=null,reversePhase='unknown',reverseComfort=null,last=-1;const receipts=[];
 for(const r of ordered){
  if(r.at<=last)return invalid();last=r.at;
  const reverse=r.from==='lumi',before=reverse?reverseComfort:comfort;
  if(r.topic==='n3-lumi-space'&&reversePhase==='unknown'&&['unknown','kept','declined','cancelled'].includes(phase)&&priorQuiet(state,r.at)){reversePhase='space';reverseComfort=POLICY.baseline+POLICY.ackDelta;}
  else if(r.topic==='n3-lumi-release'&&reversePhase==='space')reversePhase='released';
  else if(r.topic==='n3-space'&&reversePhase!=='space'&&phase==='unknown'&&priorQuiet(state,r.at)){phase='space';comfort=POLICY.baseline+POLICY.ackDelta;}
  else if(r.topic==='n3-release'&&phase==='space')phase='released';
  else if(r.topic==='n3-offer'&&phase==='released')phase='accepted';
  else if(r.topic==='n3-decline'&&phase==='released')phase='declined';
  else if(r.topic==='n3-check-in'&&phase==='accepted')phase='kept';
  else if(r.topic==='n3-cancel'&&phase==='accepted')phase='cancelled';
  else if(isRecall(r.topic)&&phase==='kept'&&reversePhase!=='space'&&comfort>=POLICY.baseline+POLICY.ackDelta&&!receipts.some(x=>isRecall(x.topic))) { /* invitation only; no relationship change */ }
  else return invalid();
  receipts.push({...r,before,after:reverse?reverseComfort:comfort});
 }
 return {status:'ok',phase,comfort,reversePhase,reverseComfort,receipts};
}
export function holdsRelationshipPair(state){
 const v=readRelationshipPilot(state);return v.status!=='ok'||v.phase==='space'||v.reversePhase==='space';
}
export function readPilotRelations(state,actor){
 if(!PAIR.includes(actor))return [];
 const v=readRelationshipPilot(state),value=actor==='roxy'?v.comfort:v.reverseComfort;
 return v.status==='ok'&&value!==null?[{from:actor,to:actor==='roxy'?'lumi':'roxy',dimension:'comfort',value}]:[];
}
// Only evidence of shared quiet, not a guessed feeling or private knowledge.
export function appraiseQuietContact(state,actor,view=readRelationshipPilot(state)){
 if(!PAIR.includes(actor))return null;
 const n=state.npcNeeds[actor];
 if(!n||!Number.isFinite(n.energy)||!Number.isFinite(n.hunger)||!Number.isFinite(n.social))return null;
 const comfort=view.status==='ok'?(actor==='roxy'?view.comfort:view.reverseComfort):null;
 const checkIn=actor==='roxy'&&view.status==='ok'?view.receipts.find(r=>r.topic==='n3-check-in'):null;
 const minute=state.clock.minutes;
 // Evening visits follow Roxy's work and Lumi's household activities. Their
 // normal schedules recover overnight before either hits general exhaustion.
 const needsQuiet=n.energy<=POLICY.tired||(minute>=EVENING_QUIET.from&&minute<EVENING_QUIET.until&&n.energy<=EVENING_QUIET[actor]);
 return {familiarQuiet:priorQuiet(state,at(state)),comfort,checkInEventId:checkIn?.eventId??null,ready:n.energy>=POLICY.selfCare&&n.hunger>=POLICY.selfCare,
  needsQuiet,recovered:n.energy>=POLICY.recovered&&!needsQuiet,company:n.social<POLICY.company};
}
// Called only after ambient route's canonical cast, story, activity and cooldown checks.
// An interpretation is a candidate, not knowledge or a stat change.
export function planRelationshipExchange(state,participants){
 if(!exactCast(participants))return null;
 const v=readRelationshipPilot(state),r=appraiseQuietContact(state,'roxy',v),l=appraiseQuietContact(state,'lumi',v);
 if(!r||!l)return null;
 const ready=r.ready&&l.ready;
 const choose=(id,reason)=>({topic:topics.get(id),reason});
 if(v.status!=='ok')return {blocked:true,reason:'quarantined'};
 if(v.phase==='space')return ready&&r.recovered&&r.company?choose('n3-release','requester-recovered'):{blocked:true,reason:'active-boundary'};
 if(v.reversePhase==='space')return ready&&l.recovered&&l.company?choose('n3-lumi-release','lumi-requester-recovered'):{blocked:true,reason:'active-boundary'};
 if(!ready)return null;
 if(v.phase==='unknown'&&r.needsQuiet&&r.familiarQuiet)return choose('n3-space','witnessed-quiet-and-fatigue');
 if(v.reversePhase==='unknown'&&['unknown','kept','declined','cancelled'].includes(v.phase)&&l.needsQuiet&&l.familiarQuiet)return choose('n3-lumi-space','lumi-witnessed-quiet-and-fatigue');
 if(v.phase==='released'&&r.company)return l.company?choose('n3-offer','mutual-company'):choose('n3-decline','lumi-not-seeking-company');
 if(v.phase==='accepted'){
  if(r.company&&l.company)return choose('n3-check-in','mutual-availability');
  if(!r.company&&l.company)return choose('n3-cancel','roxy-prefers-no-plan');
 }
 // One later invitation, based on Roxy's own validated check-in and comfort.
 // A response is authored explicitly; neither an edge nor a motive is agreement.
 if(v.phase==='kept'&&r.checkInEventId&&r.comfort>=POLICY.baseline+POLICY.ackDelta&&r.recovered&&l.recovered&&r.company&&!v.receipts.some(x=>isRecall(x.topic)))
  return l.company?choose('n3-quiet-recall','remembered-check-in-and-comfort'):choose('n3-quiet-recall-decline','remembered-check-in-but-lumi-prefers-other-activity');
 return null;
}
