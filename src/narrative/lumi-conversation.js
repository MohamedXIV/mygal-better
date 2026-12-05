import { getRoomNPCs, readCharacterActivity } from '../characters/presence.js';
import { rewardNpcSocial } from '../characters/npc-policy.js';
import { readCharacterMind } from '../characters/mind.js';
import { appendTurn, createConversation, pauseConversation, resumeConversation, readConversation, closeWaitingConversation } from './conversation-session.js';
import { buildDialogueContext, resolveIntent } from './intent-resolver.js';
import { recordEvent, rememberAssertion } from './social-memory.js';
import { EXPLANATIONS, RECALL_TOPICS, LEARNED_TOPICS } from './lumi-memory-intents.js';

const ROOM='apartment_living', PREFIX='physical:lumi:', CAST=['milo','lumi'];
const POLICY=Object.freeze({gap:60,initiativeGap:180,expiry:30,urgentNeed:20,socialReward:4});
const now=s=>(s.clock.day-1)*1440+s.clock.minutes;
const TOPICS={
  company:{goal:'seek-company',open:[['light','Would you sit with me for a little while?','ممكن تقعد معايا شوية؟'],['flicker','Are you busy? I think I would like some company.','إنت مشغول؟ أظن إني محتاجة حد جنبي.'],['fire','You can sit here if you want. I could use a conversation.','ممكن تقعد هنا لو حابب. نفسي أتكلم شوية.']],reply:[['light','I like not having to fill every moment with words.','بحب إننا مش مضطرين نتكلم كل لحظة.'],['flicker','That helps. We can just be here, right?','ده بيريحني. ممكن نقعد بس، صح؟'],['fire','Good. No need to make a big occasion of it.','كويس. مش لازم نعمل منها مناسبة كبيرة.']]},
  breakfast:{goal:'eat',open:[['light','Why do you call the first meal breakfast?','ليه بتسموا أول وجبة فطار؟'],['flicker','Is there a particular time I am supposed to eat?','فيه وقت معين المفروض آكل فيه؟'],['fire','Why does food have a timetable here?','ليه الأكل عندكم له جدول مواعيد؟']],reply:[['light','So it is a name for a routine, not a rule. Interesting.','يعني ده اسم لعادة، مش قانون. غريبة ولطيفة.'],['flicker','Then I can eat when I need to? That is reassuring.','يعني ممكن آكل لما أحتاج؟ ده مطمن.'],['fire','Good. I prefer deciding when I am hungry myself.','كويس. أنا أفضل أحدد بنفسي إمتى أكون جعانة.']]},
  objects:{goal:'explore',open:[['light','Why do people keep cups with different pictures on them?','ليه الناس بتحتفظ بمجّات عليها رسومات مختلفة؟'],['flicker','Does every cup here have a particular owner?','هو كل مج هنا له صاحب معين؟'],['fire','All those cups do the same thing. Why so many?','كل المجّات دي بتعمل نفس الحاجة. ليه العدد ده؟']],reply:[['light','Little things can have stories too. I like that.','حتى الحاجات الصغيرة ممكن يكون لها حكايات. بحب ده.'],['flicker','I think I understand. They can mean something different to each person.','أظن فهمت. ممكن يبقى لها معنى مختلف لكل واحد.'],['fire','So the difference matters to the person using it. Fair enough.','يعني الاختلاف مهم للي بيستخدمه. ماشي.']]},
};
const END=[['light','Thanks for talking with me. See you in a bit.','شكرًا إنك اتكلمت معايا. أشوفك بعدين.'],['flicker','All right. We can talk another time.','ماشي. ممكن نتكلم وقت تاني.'],['fire','That is enough talking for now. Go do your thing.','كفاية كلام دلوقتي. روح اعمل اللي وراك.']];
const lines=(topic,part,rows)=>rows.map(([facet,en,ar])=>({id:`physical.lumi.${topic}.${part}.${facet}`,speakers:['lumi'],channels:['in_person'],audience:['milo'],facets:[facet],act:part==='open'?'ask':part==='end'?'end':'answer',weight:1,continuity:{topic},lines:{en,ar}}));
export const LUMI_PHYSICAL_INTENTS=Object.entries(TOPICS).flatMap(([topic,t])=>[...lines(topic,'open',t.open),...lines(topic,'reply',t.reply),...lines(topic,'end',END),
  ...lines(topic,'recall-open',RECALL_TOPICS[topic].open).map(i=>({...i,act:'ask',knowledge:EXPLANATIONS[topic]})),
  ...lines(topic,'recall-reply',RECALL_TOPICS[topic].reply),
  ...lines(topic,'learned-open',LEARNED_TOPICS[topic].open).map(i=>({...i,act:'ask',knowledge:EXPLANATIONS[topic]})),
  ...lines(topic,'learned-reply',LEARNED_TOPICS[topic].reply)]);
const choices={company:['Of course. We can just sit.','طبعًا. ممكن نقعد بس.'],breakfast:['It is a routine, not a rule. Eat when you need to.','دي عادة مش قانون. كلي لما تحتاجي.'],objects:['People choose things that mean something to them.','الناس بتختار حاجات لها معنى عندهم.']};
const sessions=s=>s.conversations.filter(c=>/^physical:lumi:[1-9][0-9]*$/.test(c.id)&&c.history.length>0&&c.channel==='in_person'&&Object.hasOwn(TOPICS,c.topic)&&c.participants.length===2&&CAST.every(a=>c.participants.includes(a)));
const latest=s=>sessions(s).at(-1);
function present(s,beat){
  if(!s.beliefs.milo.knows_alien||!s.facts.lumi_sheltered||s.world.room!==ROOM||s.world.activePov!=='milo'||beat?.room===ROOM||s.storylets.active)return false;
  const cast=getRoomNPCs(s,beat,ROOM);
  const a=readCharacterActivity(s,'lumi',beat);
  return cast.length===1&&cast[0].id==='lumi'&&a?.activity==='explore'&&s.npcNeeds.lumi.energy>=POLICY.urgentNeed&&s.npcNeeds.lumi.hunger>=POLICY.urgentNeed;
}
function available(s,beat){return present(s,beat)&&!s.conversations.some(c=>c.channel==='in_person'&&c.owner!==null&&!c.paused&&!c.id.startsWith(PREFIX)&&c.participants.some(a=>CAST.includes(a)));}
const waiting=c=>c?.owner==='milo'&&!c.pending;
export function expireLumiPhysical(s,beat){
  const c=latest(s);
  if(!waiting(c)||now(s)<c.history.at(-1).at||present(s,beat)&&now(s)-c.history.at(-1).at<POLICY.expiry)return false;
  if(c.paused)resumeConversation(c);
  return closeWaitingConversation(c,{at:now(s),reason:'idle'});
}
export function canOpenLumiPhysical(s,beat){
  if(!available(s,beat))return false;
  const c=latest(s);
  return !c||waiting(c)&&now(s)>=c.history.at(-1).at&&now(s)-c.history.at(-1).at<POLICY.expiry||c.owner===null&&now(s)-(c.closure?.at??c.history.at(-1).at)>=POLICY.gap;
}
function isRecall(c){return c.history[0]?.contentId.startsWith(`physical.lumi.${c.topic}.recall-open.`);}
function isLearned(c){return c.history[0]?.contentId.startsWith(`physical.lumi.${c.topic}.learned-open.`);}
function explanationReady(s,topic,prior){
  // A callback is unlocked only by a delivered substantive answer and its
  // matching witnessed observation; a greeting or unanswered question is not evidence.
  const source=prior.findLast(c=>c.topic===topic&&c.history[1]?.contentId==='physical.lumi.answer'&&c.history[2]?.contentId.startsWith(`physical.lumi.${topic}.reply.`));
  if(!source)return false;
  const e=s.socialMemory.events.find(e=>e.id===source.id+':answer');
  return !!e&&e.actor==='milo'&&e.kind==='physical_explanation'&&e.location===ROOM&&
    e.participants.length===CAST.length&&e.witnesses.length===CAST.length&&CAST.every(a=>e.participants.includes(a)&&e.witnesses.includes(a))&&
    (e.day-1)*1440+e.minute===source.history[1].at&&e.assertion?.key===EXPLANATIONS[topic].key&&e.assertion.value===true&&e.assertion.mode==='observation';
}
function speak(s,c,part,nextOwner){
  const ctx=buildDialogueContext(s,{speaker:'lumi',listeners:['milo'],channel:'in_person',topic:c.topic,previousId:c.history.at(-1)?.contentId,turn:c.history.length,history:c.history.map((t,i)=>({id:t.contentId,turn:i}))});
  const {selected}=resolveIntent(LUMI_PHYSICAL_INTENTS.filter(x=>x.id.startsWith(`physical.lumi.${c.topic}.${part}.`)),ctx,c.id+':'+c.history.length);
  return !!selected&&appendTurn(c,{id:c.id+':t'+c.history.length,actor:'lumi',addressee:'milo',contentId:selected.id,...selected.lines,at:now(s)},nextOwner);
}
// The breakfast topic is about understanding a routine, not eating a meal now.
// It must remain discussable when Mira's photography outing leaves Lumi alone.
const allowedTopics=s=>Object.keys(TOPICS).filter(t=>t!=='company'||s.narrative.completedEvents.includes('a2_2_mira_lumi_friendship'));
function motivatedTopic(s){
  const allowed=allowedTopics(s);
  return readCharacterMind(s,'lumi').goals.map(g=>allowed.find(t=>TOPICS[t].goal===g.id)).find(Boolean);
}
export function canInitiateLumiPhysical(s,beat){
  const c=latest(s);
  return canOpenLumiPhysical(s,beat)&&!waiting(c)&&!!motivatedTopic(s)&&(!c||now(s)-c.history.at(-1).at>=POLICY.initiativeGap);
}
function start(s,beat,initiative){
  if(initiative?!canInitiateLumiPhysical(s,beat):!canOpenLumiPhysical(s,beat))return null;
  const prior=sessions(s),c=prior.at(-1);
  if(waiting(c)){resumeConversation(c);return c;}
  const allowed=allowedTopics(s);
  const topic=motivatedTopic(s)??allowed[(allowed.indexOf(c?.topic)+1)%allowed.length];
  let ordinal=prior.length+1;
  while(s.conversations.some(c=>c.id===PREFIX+ordinal))ordinal++;
  const id=PREFIX+ordinal;
  const draft=createConversation({id,channel:'in_person',topic,participants:CAST,owner:'lumi'});
  if(!draft)return null;
  const callbackPart=prior.some(c=>c.topic===topic&&isRecall(c))?'learned-open':'recall-open';
  if(!(explanationReady(s,topic,prior)&&speak(s,draft,callbackPart,'milo'))&&!speak(s,draft,'open','milo'))return null;
  if(!recordEvent(s.socialMemory,{id:id+':open',kind:'physical_conversation',actor:'lumi',location:ROOM,day:s.clock.day,minute:s.clock.minutes,participants:CAST,witnesses:CAST,assertion:null}))return null;
  if(initiative)pauseConversation(draft);
  s.conversations.push(draft);
  return draft;
}
export function openLumiPhysical(s,beat){const c=start(s,beat,false);return c?readConversation(c,'milo'):null;}
export function initiateLumiPhysical(s,beat){const c=start(s,beat,true);return c?readConversation(c,'milo'):null;}
export function leaveLumiPhysical(s){const c=latest(s);return !!c&&pauseConversation(c);}
export function viewLumiPhysical(s){const c=latest(s);return s.world.room===ROOM&&s.world.activePov==='milo'&&c?readConversation(c,'milo'):null;}
export function lumiPhysicalOptions(s,beat){
  const c=latest(s);
  if(!waiting(c)||c.paused||!canOpenLumiPhysical(s,beat))return [];
  const options=[{id:'physical.lumi.bye',en:'I need to get going.',ar:'لازم أمشي دلوقتي.'}];
  if(c.history.length===1){
    const mode=isLearned(c)?'learned':isRecall(c)?'recall':null;
    const [en,ar]=mode==='learned'?LEARNED_TOPICS[c.topic].answer:mode==='recall'?RECALL_TOPICS[c.topic].answer:choices[c.topic];
    options.unshift({id:mode?'physical.lumi.'+mode+'.answer':'physical.lumi.answer',en,ar});
  }
  return options;
}
export function chooseLumiPhysical(s,beat,id){
  const choice=lumiPhysicalOptions(s,beat).find(o=>o.id===id);if(!choice)return false;
  const c=latest(s),draft={...c,history:[...c.history]},end=id==='physical.lumi.bye';
  if(!appendTurn(draft,{id:c.id+':t'+c.history.length,actor:'milo',addressee:'lumi',contentId:id,en:choice.en,ar:choice.ar,at:now(s)},'lumi')||!speak(s,draft,end?'end':isLearned(c)?'learned-reply':isRecall(c)?'recall-reply':'reply',end?null:'milo'))return false;
  if(!end&&!isRecall(c)&&!isLearned(c)){
    const eventId=c.id+':answer';
    if(!recordEvent(s.socialMemory,{id:eventId,kind:'physical_explanation',actor:'milo',location:ROOM,day:s.clock.day,minute:s.clock.minutes,participants:CAST,witnesses:CAST,assertion:EXPLANATIONS[c.topic]}))return false;
    for(const actor of CAST)rememberAssertion(s.socialMemory,actor,eventId,100);
  }
  Object.assign(c,draft);
  if(!end&&c.topic==='company')rewardNpcSocial(s.npcNeeds.lumi,POLICY.socialReward);
  return true;
}
