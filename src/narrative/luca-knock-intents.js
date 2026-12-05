import { LUCA_COFFEE_CLAIM } from './sms-conversation-intents.js';

// Deliberate, grounded friend-to-friend conversation. No claims about secret
// crushes, rent status, or events outside the recorded audience.
export const LUCA_KNOCK_CHOICES={
  opening:[
    {id:'knock.luca.hello',en:'Hey, man. Got some time?',ar:'إيه الأخبار يا صاحبي؟ عندك وقت؟',nextStage:'followup'},
    {id:'knock.luca.quiet-coffee',en:'Still up for somewhere quiet for coffee?',ar:'لسه تحب نشرب قهوة في مكان هادي؟',knowledge:LUCA_COFFEE_CLAIM,nextStage:'followup'},
    {id:'knock.luca.study',en:'How’s the studying going?',ar:'المذاكرة ماشية إزاي؟',nextStage:'followup'},
  ],
  followup:[
    {id:'knock.luca.stay',en:'I’ve got a few minutes. What’s on your mind?',ar:'عندي كام دقيقة. إيه اللي شاغل بالك؟',nextStage:'continuation',socialFulfillment:5},
    {id:'knock.luca.bye',en:'Have to go. Catch up later?',ar:'لازم أمشي. نتكلم بعدين؟',nextStage:null},
  ],
  continuation:[
    {id:'knock.luca.more',en:'What helps you switch off after a long day?',ar:'إيه اللي بيساعدك تفصل بعد يوم طويل؟',nextStage:null,socialFulfillment:4},
    {id:'knock.luca.wrap',en:'Thanks for the chat, man.',ar:'اتبسطت بالكلام معاك يا صاحبي.',nextStage:null},
  ],
};
const base={speakers:['luca'],channels:['knock'],audience:['milo'],weight:1,preferVoice:'measured'};
const line=(id,after,act,en,ar)=>({...base,id,act,continuity:{topic:'catch-up',...(after?{after}:{})},lines:{en,ar}});
export const LUCA_KNOCK_INTENTS=[
  line('knock.luca.hello.reply','knock.luca.hello','ask','Hey. Sure. How are you holding up?','أهلاً. أكيد. إنت عامل إيه؟'),
  line('knock.luca.hello.alt','knock.luca.hello','ask','I can spare a bit of time. Everything alright with you?','عندي شوية وقت. كل حاجة تمام معاك؟'),
  {...line('knock.luca.quiet-coffee.reply','knock.luca.quiet-coffee','ask','You said you’d rather go somewhere quiet. Good call. We can pick a place when we both have time.','كنت قلت إنك تفضّل مكان هادي. اختيار كويس. نبقى نختار مكان لما نفضى إحنا الاتنين.'),knowledge:LUCA_COFFEE_CLAIM},
  line('knock.luca.quiet-coffee.generic','knock.luca.quiet-coffee','answer','Could be nice. Is there somewhere you have in mind?','ممكن تبقى قعدة حلوة. فيه مكان في بالك؟'),
  line('knock.luca.study.reply','knock.luca.study','ask','One thing at a time. That’s the plan, anyway. Got a minute to talk?','حاجة واحدة في كل مرة. دي الخطة على الأقل. عندك دقيقة نتكلم؟'),
  line('knock.luca.stay.reply','knock.luca.stay','answer','Sometimes the best part of the day is a conversation where nothing needs fixing.','أوقات أحلى حاجة في اليوم إنك تتكلم مع حد من غير ما تحتاج تصلح أي حاجة.'),
  line('knock.luca.stay.alt','knock.luca.stay','answer','I’m trying to get better at leaving some time for myself. Easier said than done.','بحاول أتعلم أسيب وقت لنفسي. الكلام أسهل من الفعل.'),
  line('knock.luca.bye.reply','knock.luca.bye','end','Of course. Take care, man.','طبعًا. خلي بالك من نفسك يا صاحبي.'),
  line('knock.luca.more.reply','knock.luca.more','end','A quiet coffee, usually. Nothing complicated. Anyway, I should get going too.','قهوة في هدوء غالبًا. مفيش حاجة معقدة. المهم، أنا كمان لازم أمشي.'),
  line('knock.luca.wrap.reply','knock.luca.wrap','end','Likewise. We’ll talk again.','وأنا كمان. نبقى نتكلم تاني.'),
];
export const LUCA_KNOCK_OUTREACH=[
  line('knock.luca.outreach.later',null,'ask','You mentioned catching up later. Are you free now?','كنت قلت نتكلم بعدين. فاضي دلوقتي؟'),
  {...line('knock.luca.outreach.company',null,'ask','Hey, man. Could use a bit of company. You around?','إيه الأخبار يا صاحبي؟ محتاج شوية ونس. إنت موجود؟'),preferGoal:'seek-company'},
];
export const LUCA_KNOCK_BOUNDARIES={
  space:[line('knock.luca.boundary.space',null,'decline','I’d rather have some time to myself right now. Let’s leave it for another day.','أفضل أقعد مع نفسي شوية دلوقتي. نخليها يوم تاني.')],
  'self-care':[line('knock.luca.boundary.rest',null,'decline','I need a proper break first. We can catch up another time.','محتاج أرتاح شوية الأول. نبقى نتكلم وقت تاني.')],
};
