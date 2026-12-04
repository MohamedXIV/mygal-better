import { readCharacterMind } from '../characters/mind.js';

// Bounded voluntary comments: one listener at most, only on an answer
// that listener actually heard. No private claims or invented actions.
const MIN_URGENCY=15;
const LINES={
  'ambient.directed.mira':[
    {actor:'roxy',en:'A few photos would be nice. Just leave a little wall space for the rest of us.',ar:'كام صورة هيبقوا حلوين. بس سيبي شوية حيطان للباقيين.'},
    {actor:'lumi',facet:'light',en:'Then even ordinary days could leave something behind.',ar:'يبقى حتى الأيام العادية ممكن تسيب حاجة وراها.'},
    {actor:'lumi',facet:'flicker',en:'Maybe one or two pictures would be enough for me.',ar:'يمكن صورة أو اتنين يكونوا كفاية بالنسبة لي.'},
    {actor:'lumi',facet:'fire',en:'As long as I get to choose which pictures stay.',ar:'طالما أنا أقدر أختار أنهي صور تفضل.'},
  ],
  'ambient.directed.roxy':[
    {actor:'mira',en:'Exactly. Some of my favorite moments are when nothing is happening.',ar:'بالضبط. من أكتر لحظاتي المفضلة لما مفيش حاجة بتحصل.'},
    {actor:'lumi',facet:'light',en:'I like that idea. Just being there can be enough.',ar:'بحب الفكرة دي. ساعات مجرد إنك موجود بيكفي.'},
    {actor:'lumi',facet:'flicker',en:'Not having to explain what I am doing sounds nice.',ar:'حلو إني مكونش مضطرة أشرح بعمل إيه.'},
    {actor:'lumi',facet:'fire',en:'Yes. Nobody needs a reason to sit down.',ar:'آه. محدش محتاج سبب عشان يقعد.'},
  ],
  'ambient.directed.lumi.light':[
    {actor:'mira',en:'That is such a good way to describe light. I would try to photograph it.',ar:'وصف حلو أوي للنور. ممكن أحاول أصوره.'},
    {actor:'roxy',en:'I can see why you like it. There is no hurry to do anything.',ar:'فهمت ليه بتحبيه. مفيش استعجال عشان تعملي أي حاجة.'},
  ],
  'ambient.directed.lumi.flicker':[
    {actor:'mira',en:'Sometimes the view is enough. You do not have to go out to enjoy it.',ar:'ساعات المنظر لوحده بيكفي. مش لازم تخرجي عشان تستمتعي بيه.'},
    {actor:'roxy',en:'Fair enough. You can enjoy the view at your own pace.',ar:'عندك حق. اتفرجي على المنظر براحتك.'},
  ],
  'ambient.directed.lumi.fire':[
    {actor:'mira',en:'That is fair. A window is not homework!',ar:'عندك حق. الشباك مش واجب مدرسي!'},
    {actor:'roxy',en:'Of course. Nobody is asking you to keep looking.',ar:'طبعًا. محدش طالب منك تفضلي تبصي.'},
  ],
};
export function planListenerReaction(state,session){
  if(session.channel!=='in_person'||session.topic!=='shared-space'||session.owner!==null||session.history.length!==2)return null;
  const [question,answer]=session.history;
  if(question.actor!=='milo'||question.addressee!==answer.actor||answer.addressee!=='milo')return null;
  const candidates=[];
  for(const entry of LINES[answer.contentId]??[]){
    if(!session.participants.includes(entry.actor)||!answer.audience.includes(entry.actor)||!question.audience.includes(entry.actor)||
      entry.actor===answer.actor||entry.actor==='milo')continue;
    const mind=readCharacterMind(state,entry.actor);
    if(!mind||(entry.facet&&mind.facet!==entry.facet))continue;
    const urgency=Math.max(0,...mind.goals.filter(g=>g.id==='seek-company'||g.id==='explore').map(g=>g.urgency));
    const selfCare=Math.max(0,...mind.goals.filter(g=>g.id==='rest'||g.id==='eat').map(g=>g.urgency));
    if(urgency<MIN_URGENCY||selfCare>=urgency)continue;
    candidates.push({entry,urgency});
  }
  // Stable tie-break avoids reload-dependent speaker selection.
  candidates.sort((a,b)=>b.urgency-a.urgency||(a.entry.actor<b.entry.actor?-1:a.entry.actor>b.entry.actor?1:0));
  const winner=candidates[0]?.entry;
  if(!winner)return null;
  const {actor,facet,en,ar}=winner;
  return {actor,intents:[{id:'ambient.reaction.'+actor+'.'+answer.actor+(facet?'.'+facet:'')+
      (answer.actor==='lumi'?'.'+answer.contentId.split('.').at(-1):''),
    speakers:[actor],channels:['in_person'],act:'answer',weight:1,
    continuity:{topic:session.topic,after:answer.contentId},lines:{en,ar},...(facet?{facets:[facet]}:{})}]};
}
