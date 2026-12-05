import { holdsRelationshipPair } from './relationship-pilot.js';
import { getRoomNPCs,readCharacterActivity } from '../characters/presence.js';
import { createConversation,appendTurn,readConversation,pauseConversation,resumeConversation,closeWaitingConversation } from './conversation-session.js';
import { buildDialogueContext,resolveIntent } from './intent-resolver.js';
import { recordEvent } from './social-memory.js';
import { planListenerReaction } from './listener-reaction.js';

const ROOM='apartment_living',JOIN_WINDOW=10,CONTINUATION_WINDOW=60;
export const KETTLE_TOPIC='kettle-sound';
const atMinute=s=>(s.clock.day-1)*1440+s.clock.minutes;
const same=(a,b)=>a.length===b.length&&b.every(x=>a.includes(x));
const PAIRS=Object.freeze({'mira-lumi':['mira','lumi'],'roxy-lumi':['roxy','lumi'],'mira-roxy-lumi':['mira','roxy','lumi']});
const TOPICS=Object.freeze({
  'shared-space':{pair:'mira-roxy-lumi'},
  'small-sounds':{pair:'mira-lumi',comment:['I never really paid attention to those sounds.','عمري ما ركزت أوي مع الأصوات دي.'],first:['Exactly! Every room has its own soundtrack.','بالضبط! كل أوضة لها موسيقى خاصة بيها.']},
  'little-details':{pair:'mira-lumi',comment:['There are little details we stop noticing when we live somewhere.','فيه تفاصيل صغيرة بنبطل نلاحظها لما نعيش في مكان.'],first:['That’s why I like looking at familiar things through a camera.','عشان كده بحب أبص للحاجات المألوفة من خلال الكاميرا.']},
  'quiet-company':{pair:'roxy-lumi',comment:['We don’t have to find something to say every minute.','مش لازم نلاقي حاجة نقولها كل دقيقة.'],first:['Exactly. Being comfortable with someone matters more.','بالضبط. إنك تكون مرتاح مع حد أهم.']},
  'ordinary-routines':{pair:'roxy-lumi',comment:['Small choices can make a day feel like your own.','الاختيارات الصغيرة ممكن تخلي اليوم تحس إنه يومك.'],first:['That’s true. We all need a little room for those choices.','صح. كلنا محتاجين مساحة صغيرة للاختيارات دي.']},
});
const idFor=source=>'followup:'+source.id;
const sourceFor=(state,id)=>{
  if(typeof id!=='string'||state.world.room!==ROOM||state.world.activePov!=='milo')return null;
  const match=/^ambient:(mira-lumi|roxy-lumi|mira-roxy-lumi):([1-9][0-9]*)$/.exec(id);
  if(!match)return null;
  const s=state.conversations.find(c=>c.id===id);
  const pair=PAIRS[match[1]],topic=TOPICS[s?.topic];
  const participants=[...pair,'milo'];
  if(!s||s.channel!=='in_person'||s.owner!==null||s.history.length!==pair.length||topic?.pair!==match[1]||
    !same(s.participants,participants)||!pair.every((a,i)=>s.history[i].actor===a))return null;
  const event=state.socialMemory.events.find(e=>e.id===id+':heard');
  if(!event||event.kind!=='ambient_conversation'||event.location!==ROOM||!same(event.witnesses,participants))return null;
  return s;
};
export function readAmbientContinuation(state,id){
  const source=sourceFor(state,id);
  const s=source&&state.conversations.find(c=>c.id===idFor(source)&&c.channel==='in_person'&&same(c.participants,source.participants));
  return s?readConversation(s,'milo'):null;
}
const CHOICES=Object.freeze({
  redirect:{id:'ambient.redirect',en:'What would you both like to do next?',ar:'تحبوا تعملوا إيه بعد كده؟'},
  listen:{id:'ambient.listen',en:'Keep listening / leave them to it',ar:'خليك مستمع وسيبهم يكملوا'},
  compare:{id:'ambient.compare',en:'Ask what the kettle sounds like.',ar:'اسألهم عن صوت الغلّاية.'},
  finish:{id:'ambient.finish',en:'“I’ll listen for it next time.”',ar:'«هركز مع صوتها المرة الجاية.»'},
  leave:{id:'ambient.leave',en:'Let the conversation end here.',ar:'خلّي الحديث ينتهي هنا.'},
});
const kettleSessions=state=>state.conversations.filter(c=>c.channel==='in_person'&&c.topic===KETTLE_TOPIC&&c.id.startsWith('followup:ambient:mira-lumi:'));
const liveKettle=(state,id)=>kettleSessions(state).find(c=>c.id==='followup:'+id&&c.owner==='milo');
const expired=(state,s)=>atMinute(state)-s.history.at(-1).at>CONTINUATION_WINDOW;
export function suspendAmbientContinuation(state) {
  return kettleSessions(state).some(pauseConversation);
}
export function expireAmbientContinuations(state,beat) {
  let changed=false;
  for(const s of kettleSessions(state)) {
    if(s.owner!==null&&(expired(state,s)||beat?.id!=='a2_3_luca_visit')) {
      resumeConversation(s);
      if(closeWaitingConversation(s,{at:atMinute(state),reason:'idle'}))changed=true;
    }
  }
  return changed;
}
export function resumeAmbientContinuation(state,beat,id,actor) {
  expireAmbientContinuations(state,beat);
  const s=liveKettle(state,id);
  if(!s?.paused)return false;
  resumeConversation(s);
  if(ambientContinuationOptions(state,beat,id,actor).length)return true;
  pauseConversation(s);
  return false;
}
export function ambientContinuationOptions(state,beat,id,actor=null){
  const s=sourceFor(state,id);
  if(!s||state.storylets.active||(s.participants.includes('roxy')&&s.participants.includes('lumi')&&holdsRelationshipPair(state))||beat?.room===ROOM||actor&&!s.participants.includes(actor))return [];
  const prior=state.conversations.find(c=>c.id===idFor(s));
  const kettle=prior?.topic===KETTLE_TOPIC&&prior.owner==='milo'&&!prior.paused&&!expired(state,prior)&&beat?.id==='a2_3_luca_visit';
  if(prior&&!kettle)return [];
  const elapsed=atMinute(state)-s.history.at(-1).at;
  if(elapsed<0||(!kettle&&elapsed>JOIN_WINDOW))return [];
  const pair=s.participants.filter(a=>a!=='milo');
  if(!same(getRoomNPCs(state,beat,ROOM).map(n=>n.id),pair)||
    pair.some(a=>['rest','sleep','meal','story-appointment'].includes(readCharacterActivity(state,a,beat)?.activity))||
    state.conversations.some(c=>c!==prior&&c.channel==='in_person'&&c.owner!==null&&!c.paused&&c.participants.some(a=>s.participants.includes(a))))return [];
  if(kettle)return [{...CHOICES.finish},{...CHOICES.leave}];
  if(s.topic==='shared-space')return [...DIRECTED.map(c=>({...c})),{...CHOICES.listen}];
  const [en,ar]=TOPICS[s.topic].comment;
  if(s.topic==='small-sounds'&&beat?.id==='a2_3_luca_visit')return [{...CHOICES.compare},{...CHOICES.redirect},{...CHOICES.listen}];
  return [{id:'ambient.comment',en,ar},{...CHOICES.redirect},{...CHOICES.listen}];
}
const DIRECTED=[
  {id:'ambient.ask.mira',target:'mira',en:'Mira, what would you change about this room?',ar:'يا ميرا، إيه اللي تحبي تغيريه في الأوضة دي؟'},
  {id:'ambient.ask.roxy',target:'roxy',en:'Roxy, what makes a room feel comfortable?',ar:'يا روكسي، إيه اللي بيخلي الأوضة مريحة؟'},
  {id:'ambient.ask.lumi',target:'lumi',en:'Lumi, what do you like about the window?',ar:'يا لومي، إيه اللي بتحبيه في الشباك؟'},
];
const DIRECTED_ANSWERS={
  mira:{en:'More photographs! Little reminders of ordinary days.',ar:'صور أكتر! حاجات صغيرة تفكرنا بالأيام العادية.'},
  roxy:{en:'A place where nobody has to pretend to be busy.',ar:'مكان محدش فيه مضطر يمثل إنه مشغول.'},
  lumi:{
    light:{en:'The light changes without asking anything of me.',ar:'النور بيتغير من غير ما يطلب مني حاجة.'},
    flicker:{en:'I can look outside without having to go anywhere.',ar:'أقدر أبص بره من غير ما أضطر أروح حتة.'},
    fire:{en:'I can look away whenever I choose.',ar:'أقدر أبص بعيد وقت ما أختار.'},
  },
};
function directedReply(state,source,choice){
  const target=choice.target,topic=source.topic;
  const s=createConversation({id:idFor(source),channel:'in_person',topic,participants:source.participants,owner:'milo'});
  if(!s||!appendTurn(s,{id:s.id+':t0',actor:'milo',addressee:target,contentId:choice.id,en:choice.en,ar:choice.ar,at:atMinute(state)},target))return false;
  const base={speakers:[target],channels:['in_person'],act:'answer',weight:1,continuity:{topic,after:choice.id}};
  const catalog=target==='lumi'?Object.entries(DIRECTED_ANSWERS.lumi).map(([facet,lines])=>({...base,id:'ambient.directed.lumi.'+facet,facets:[facet],lines})):
    [{...base,id:'ambient.directed.'+target,lines:DIRECTED_ANSWERS[target]}];
  // Resolve the primary answer first; its actual content and full audience
  // determine which authored reactions can follow. Build a disposable draft
  // rather than reopening a committed historical turn.
  const preview={...s,history:[...s.history]};
  if(!reply(state,preview,catalog,'milo',null))return false;
  const reaction=planListenerReaction(state,preview);
  if(!reaction)return commitFollowup(state,preview);
  const answer=preview.history.at(-1);
  if(!appendTurn(s,answer,reaction.actor))return false;
  if(!reply(state,s,reaction.intents,target,null))return false;
  return commitFollowup(state,s);
}
function commitFollowup(state,s){
  if(!recordEvent(state.socialMemory,{id:s.id+':heard',kind:'ambient_followup',actor:'milo',participants:s.participants,witnesses:s.participants,
    day:state.clock.day,minute:state.clock.minutes,location:ROOM,assertion:null}))return false;
  state.conversations.push(s);
  return true;
}
const facetAnswers={
  comment:{
    light:['I like hearing what both of you notice.','بحب أسمع كل واحد فيكم بيلاحظ إيه.'],
    flicker:['Maybe I notice more when I’m not trying so hard.','يمكن بلاحظ حاجات أكتر لما مببقاش بحاول أوي.'],
    fire:['Good. We can each see it differently.','كويس. كل واحد فينا ممكن يشوفها بشكل مختلف.'],
  },
  redirect:{
    light:['I would like to stay a little longer, if that is alright.','نفسي أفضل هنا شوية كمان، لو مفيش مانع.'],
    flicker:['I think I’d rather stay here for a little while.','أظن إني أفضل أقعد هنا شوية.'],
    fire:['For now? I will decide when I feel like moving.','دلوقتي؟ هقرر لما أبقى عايزة أتحرك.'],
  },
};
function reply(state,s,catalog,addressee,nextOwner){
  const context=buildDialogueContext(state,{speaker:s.owner,listeners:s.participants.filter(a=>a!==s.owner),channel:s.channel,topic:s.topic,
    previousId:s.history.at(-1).contentId,turn:s.history.length,history:s.history.map((t,i)=>({id:t.contentId,turn:i}))});
  const {selected}=resolveIntent(catalog,context,s.id+':'+s.history.length);
  return !!selected&&appendTurn(s,{id:s.id+':t'+s.history.length,actor:s.owner,addressee,contentId:selected.id,...selected.lines,at:atMinute(state)},nextOwner);
}
const kettleReply=(id,actor,en,ar,after,extra={})=>({id,speakers:[actor],channels:['in_person'],act:'answer',weight:1,
  continuity:{topic:KETTLE_TOPIC,after},lines:{en,ar},...extra});
const KETTLE_MIRA=kettleReply('ambient.kettle.mira','mira','Listen. There’s the click! That means the water’s ready.',
  'اسمعوا. أهي التكّة! كده الميّه جاهزة.','ambient.compare');
const KETTLE_LUMI=[
  ['light','That little sound means we can make tea? I like that it tells us when it’s done.','الصوت الصغير ده معناه إننا نقدر نعمل شاي؟ حلو إنها بتقول لنا لما تخلص.'],
  ['flicker','Oh, that was it? I’m glad I know what it is now.','آه، هي دي؟ كويس إني عرفت هي إيه دلوقتي.'],
  ['fire','I heard the click. So that one means the water’s ready.','سمعت التكّة. يبقى دي معناها إن الميّه جاهزة.'],
].map(([facet,en,ar])=>kettleReply('ambient.kettle.lumi.'+facet,'lumi',en,ar,KETTLE_MIRA.id,{facets:[facet]}));

function startKettle(state,source,choice) {
  const s=createConversation({id:idFor(source),channel:'in_person',topic:KETTLE_TOPIC,participants:source.participants,owner:'milo'});
  if(!s||!appendTurn(s,{id:s.id+':t0',actor:'milo',addressee:null,contentId:choice.id,en:choice.en,ar:choice.ar,at:atMinute(state)},'mira')||
    !reply(state,s,[KETTLE_MIRA],null,'lumi')||!reply(state,s,KETTLE_LUMI,null,'milo'))return false;
  return commitFollowup(state,s);
}
// A new bounded continuation, never a mutation or reopening of historical speech.
// No response to "listen" is recorded, and no additional stat reward is granted.
export function chooseAmbientContinuation(state,beat,id,choiceId,actor=null){
  const choice=ambientContinuationOptions(state,beat,id,actor).find(c=>c.id===choiceId);
  if(!choice||choice.id==='ambient.listen')return false;
  const source=sourceFor(state,id);
  if(choiceId==='ambient.compare')return startKettle(state,source,choice);
  const ongoing=liveKettle(state,id);
  if(choiceId==='ambient.leave')return closeWaitingConversation(ongoing,{at:atMinute(state),reason:'player-deferred'});
  if(choiceId==='ambient.finish')return appendTurn(ongoing,{id:ongoing.id+':t3',actor:'milo',addressee:null,
    contentId:choice.id,en:choice.en,ar:choice.ar,at:atMinute(state)},null);
  if(choice.target)return directedReply(state,source,choice);
  const first=source.history[0].actor,redirect=choiceId==='ambient.redirect';
  const mode=redirect?'redirect':'comment',topic=redirect?'next-activity':source.topic;
  const s=createConversation({id:idFor(source),channel:'in_person',topic,participants:source.participants,owner:'milo'});
  if(!s||!appendTurn(s,{id:s.id+':t0',actor:'milo',addressee:null,contentId:choice.id,en:choice.en,ar:choice.ar,at:atMinute(state)},first))return false;
  const [en,ar]=redirect?(first==='mira'?['I might take a few pictures later. No hurry, though.','ممكن أصور كام حاجة بعدين. بس مفيش استعجال.']:['I’m in no rush to go anywhere. What about you, Lumi?','أنا مش مستعجلة أروح أي حتة. وإنتِ يا لومي؟']):TOPICS[source.topic].first;
  const firstId='ambient.followup.'+first+'.'+mode;
  const firstIntent={id:firstId,speakers:[first],channels:['in_person'],act:'answer',weight:1,continuity:{topic,after:choice.id},lines:{en,ar}};
  const lumiIntents=Object.entries(facetAnswers[mode]).map(([facet,[en,ar]])=>({
    id:'ambient.followup.lumi.'+mode+'.'+facet,speakers:['lumi'],channels:['in_person'],act:'answer',weight:1,facets:[facet],continuity:{topic,after:firstId},lines:{en,ar},
  }));
  if(!reply(state,s,[firstIntent],'milo','lumi')||!reply(state,s,lumiIntents,first,null))return false;
  return commitFollowup(state,s);
}
