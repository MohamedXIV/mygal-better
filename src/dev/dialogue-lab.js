import { createInitialState, migrateState } from '../simulation/state.js';
import { applyStoryEffect } from '../simulation/effects.js';
import { buildDialogueContext, resolveIntent, validateIntentCatalog } from '../narrative/intent-resolver.js';
import { ROXY_SMS_INTENTS } from '../narrative/roxy-sms-intents.js';
import { ROXY_KNOCK_CHOICES, ROXY_KNOCK_INTENTS } from '../narrative/roxy-knock-intents.js';
import { APARTMENT_INTENTS, openApartmentConversation, leaveApartmentConversation, chooseApartmentTurn } from '../narrative/apartment-conversation.js';
import { sendPhoneInitiative, replyToPhoneMessage, deliverPendingPhoneReplies } from '../communication/phone.js';
import { knockRoxyOptions, sendRoxyKnockChoice, deliverPendingKnockReplies } from '../communication/contextual-knock.js';
import { selectMemory } from '../narrative/social-memory.js';
import { STORYLETS, storyletChecks, dispatchStorylet, finishStorylet } from '../narrative/storylet-director.js';
import { parseNarrativeTag, validateAuthoredTags } from '../narrative/tag-contract.js';

const CAST=['milo','roxy','lumi'];
const FACETS=['light','fire','flicker'];
const check=(condition, message)=>{if(!condition)throw new Error('Slice: '+message);};
const roundTrip=state=>migrateState(JSON.parse(JSON.stringify(state)));

function sendWorkSms(state) {
  check(sendPhoneInitiative(state,new Set()),'Roxy initiation');
  check(replyToPhoneMessage(state,'roxy','r_init1','ri1_b'),'player work SMS');
}

export function inspectDialogue({seed='window-light',mode='sms',evidence='read',presence='pair',social=30}={}) {
  const state=createInitialState();
  state.npcNeeds.roxy.social=Number.isFinite(social)?Math.max(0,Math.min(100,social)):30;
  if(evidence==='unread'||evidence==='read')sendWorkSms(state);
  if(evidence==='read'){state.clock.minutes+=5;deliverPendingPhoneReplies(state);}
  const recall=mode==='recall';
  const listeners=['milo',...(['mira','lumi'].includes(presence)?[presence]:[])];
  const context=buildDialogueContext(state,{
    speaker:'roxy',listeners,channel:recall?'knock':'sms',topic:recall?'catch-up':'afternoon',
    previousId:recall?'knock.checkin':'ri1_b',history:[],turn:1,
  });
  const candidates=recall?ROXY_KNOCK_INTENTS.filter(c=>c.id==='knock.roxy.work'):ROXY_SMS_INTENTS;
  return resolveIntent(candidates,context,String(seed).trim()||'window-light');
}

function playInk(ink,state,knot,lang,ending){
  const adapter=ink();
  const lines=[], choices=[], effectTags=[];
  adapter.start(lang,knot,state);
  for(let i=0;i<40;i++){
    const step=adapter.nextStep();
    if(step.done)return {lines,choices,effectTags};
    if(step.text)lines.push(step.text);
    for(const tag of step.tags||[]){
      const {key,value}=parseNarrativeTag(tag);
      if(key==='effect'){effectTags.push(value);applyStoryEffect(state,{},value);}
    }
    if(step.choices?.length){
      choices.push(...step.choices.map(c=>c.text));
      adapter.choose(step.choices[ending]?.index??step.choices[0].index);
    }
  }
  throw new Error('Unterminated storylet in Lab');
}

export function runDialogueSlice({ink,seed='window-light',groupChoice='group.help',ending=0,facet='light',groupFacet='light',dusk=1020,bystander=false}={}) {
  let s=createInitialState();
  const timeline=[];
  const note=(id,detail)=>timeline.push({id,detail,day:s.clock.day,minute:s.clock.minutes});
  sendWorkSms(s);note('sms.queued','Milo sends a work claim; nobody else has read it.');
  s=roundTrip(s);s.clock.minutes+=5;
  check(deliverPendingPhoneReplies(s)===1,'SMS delivered after round-trip');
  note('sms.delivered','Roxy replies. Milo and Roxy can recall the claim; Lumi cannot.');
  check(knockRoxyOptions(s).some(c=>c.id==='knock.checkin')&&sendRoxyKnockChoice(s,'knock.checkin'),'Knock callback');
  s.clock.minutes=540;
  check(deliverPendingKnockReplies(s)===1,'first Knock reply');note('knock.first','Roxy checks on the claim in a separate private thread.');
  check(sendRoxyKnockChoice(s,'knock.bye'),'second player choice');s.clock.minutes+=5;
  check(deliverPendingKnockReplies(s)===1&&deliverPendingKnockReplies(s)===0,'final Knock reply, once');
  note('knock.complete','Second round ends without replay.');
  Object.assign(s.facts,{roxy_returned:true,roxy_away:false,lumi_sheltered:true,mira_visiting:false});
  s.lumi.state=FACETS.includes(groupFacet)?groupFacet:'light';
  check(openApartmentConversation(s,null),'apartment conversation');note('group.open','Roxy asks Lumi; Lumi says she wants to see the dusk light.');
  check(leaveApartmentConversation(s),'group pause');s=roundTrip(s);note('group.paused','Close and reload while Milo’s choice is pending.');
  check(openApartmentConversation(s,null)&&chooseApartmentTurn(s,null,groupChoice),'group resume');
  note('group.complete',groupChoice==='group.silent'?'Milo stays silent.':'Milo offers company.');
  s.clock.minutes=Number.isInteger(dusk)&&dusk>=0&&dusk<1440?dusk:1020;
  s.lumi.state=FACETS.includes(facet)?facet:'light';
  const env={audience:bystander?[...CAST,'mira']:CAST,requiredHere:false,activityLocked:true};
  check(!dispatchStorylet(s,env),'do not interrupt an activity');
  const context={...env,activityLocked:false};
  const storylet=dispatchStorylet(s,context);
  const checks=storyletChecks(s,context);
  let localized=null, comfortChange=0;
  if(storylet){
    note('storylet.started','The same audience is present at dusk.');
    const before=s.relationships.lumi.comfort, arState=structuredClone(s);
    localized={en:playInk(ink,s,storylet.knot,'en',ending),ar:playInk(ink,arState,storylet.knot,'ar',ending)};
    comfortChange=s.relationships.lumi.comfort-before;
    check(finishStorylet(s,storylet.knot)&&!dispatchStorylet(s,context),'storylet cannot dispatch twice');
    note('storylet.complete','Act completed; the optional effect is committed once.');
  } else note('storylet.blocked',checks.find(c=>c.id==='dusk-window').reasons.join(', '));
  const memories=Object.fromEntries([...CAST,'mira'].map(actor=>[actor,selectMemory(s.socialMemory,actor)]));
  return {timeline,turns:s.conversations.flatMap(c=>c.history.map(t=>({...t,channel:c.channel}))),ink:localized,
    preview:inspectDialogue({seed}),checks,memories,comfortChange,
    lumiSawPrivateClaim:memories.lumi.beliefs.some(b=>b.key==='milo.said_working_for_rent')};
}

export function validateLabContent(sources) {
  const all=[...ROXY_SMS_INTENTS,...ROXY_KNOCK_INTENTS,...APARTMENT_INTENTS];
  const errors=validateIntentCatalog(all).map(e=>e.id+': '+e.code);
  const origins=new Set(['ri1_a','ri1_b','group.help','group.silent',...all.map(c=>c.id),
    ...Object.values(ROXY_KNOCK_CHOICES).flat().map(c=>c.id)]);
  for(const c of all)if(c.continuity?.after&&!origins.has(c.continuity.after))errors.push(c.id+': unknown predecessor');
  const tags={};
  for(const lang of ['en','ar']){
    const source=sources[lang];
    const knots=new Set(Array.from(source.matchAll(/^===\s*(\w+)\s*===/gm), m=>m[1]));
    for(const story of STORYLETS)if(!knots.has(story.knot))errors.push(lang+': missing '+story.knot);
    try{tags[lang]=validateAuthoredTags(source);}catch(e){errors.push(lang+': '+e.message);}
  }
  if(tags.en&&tags.ar&&JSON.stringify(tags.en)!==JSON.stringify(tags.ar))errors.push('Ink ordered effect tags differ by language');
  return errors;
}
