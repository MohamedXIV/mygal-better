import { RENT_WORK_CLAIM } from './roxy-sms-intents.js';

// The authored topic graph is bounded; the session service itself is repeatable.
export const ROXY_KNOCK_CHOICES = {
  opening: [
    {id:'knock.hello',en:'Hey, got a minute?',ar:'هاي، عندك دقيقة؟',nextStage:'followup'},
    {id:'knock.checkin',en:'I could use a break from thinking about rent. Free now?',ar:'نفسي أفصل شوية من التفكير في الإيجار. فاضية دلوقتي؟',knowledge:RENT_WORK_CLAIM,nextStage:'followup'},
    {id:'knock.day',en:'How’s your day going?',ar:'يومك عامل إيه؟',repeatOnly:true,nextStage:'followup'},
  ],
  followup: [
    {id:'knock.stay',en:'Yeah, I can stay a bit.',ar:'آه، أقدر أقعد شوية.',nextStage:'continuation',socialFulfillment:5},
    {id:'knock.bye',en:'Not right now. Talk later?',ar:'مش دلوقتي. نتكلم بعدين؟',nextStage:null},
  ],
  continuation: [
    {id:'knock.more',en:'So, what’s been on your mind today?',ar:'طب إيه اللي شاغل بالك النهارده؟',nextStage:null,socialFulfillment:3},
    {id:'knock.wrap',en:'I should get going, actually. It was nice talking.',ar:'أنا لازم أمشي بقى. حلو إننا اتكلمنا.',nextStage:null},
  ],
};

const base={speakers:['roxy'],channels:['knock'],audience:['milo'],weight:1};
const line=(id,after,act,en,ar,knowledge)=>({...base,id,act,continuity:{topic:'catch-up',after},lines:{en,ar},knowledge});
export const ROXY_KNOCK_INTENTS = [
  line('knock.roxy.hello','knock.hello','ask','Hey you. I’ve got a minute now. You sticking around?','يا أهلاً. عندي دقيقة دلوقتي. هتفضل شوية؟'),
  line('knock.roxy.hello.warm','knock.hello','ask','Hi, trouble. I can spare a few minutes. Are you free too?','أهلاً يا بتاع المشاكل. عندي كام دقيقة. إنت فاضي كمان؟'),
  line('knock.roxy.work','knock.checkin','ask','You said you were working for rent. Got time for a breather now?','قلت إنك بتشتغل عشان الإيجار. عندك وقت تاخد نفسك دلوقتي؟',RENT_WORK_CLAIM),
  line('knock.roxy.checkin','knock.checkin','ask','I’m here now. You sticking around?','أنا هنا دلوقتي. هتفضل شوية؟'),
  line('knock.roxy.day','knock.day','ask','Better now that I can put everything else aside for a minute. Got time to chat?','أحسن دلوقتي إني أقدر أسيب كل حاجة دقيقة. عندك وقت نرغي؟'),
  line('knock.roxy.day.alt','knock.day','ask','Not bad. I could use a little company that doesn’t come with a to-do list. You free?','مش بطّال. نفسي في شوية ونس من غير ليستة حاجات لازم أعملها. فاضي؟'),
  line('knock.roxy.stay','knock.stay','answer','Good. I was about to tell the kettle about my day. You’re better company.','كويس. كنت لسه هحكي للغلاية عن يومي. إنت أونس منها بصراحة.'),
  line('knock.roxy.stay.warm','knock.stay','answer','Good. No big news required, by the way. I just like having you here.','كويس. وعلى فكرة مش لازم يكون عندك أخبار مهمة. أنا بس بحب وجودك معايا.'),
  line('knock.roxy.bye','knock.bye','end','Deal. Go do your thing, I’ll catch you later.','اتفقنا. روح خلّص اللي وراك ونبقى نتكلم بعدين.'),
  line('knock.roxy.more','knock.more','end','Honestly? I’d love an afternoon with absolutely nothing on the calendar. Anyway, I should get back to things. Talk soon, okay?','نفسي في يوم بعد الضهر مفيش ورايا فيه ولا حاجة. المهم، لازم أرجع للي ورايا. نتكلم قريب، ماشي؟'),
  line('knock.roxy.more.alt','knock.more','end','I keep thinking about how nice it is when we don’t have to rush through a conversation. Which is funny, because I ought to go in a minute. Catch you later?','بفكر قد إيه حلو لما مانبقاش مستعجلين وإحنا بنتكلم. والمضحك إني لازم أمشي كمان دقيقة. نتكلم بعدين؟'),
  line('knock.roxy.more.song','knock.more','end','I need a title for a song I haven’t written yet. Three Chords and a Very Expensive Sandwich, maybe? Anyway, I’d better go. Talk soon!','محتاجة عنوان لأغنية لسه مكتبتهاش. تلات كوردات وساندوتش غالي جدًا مثلًا؟ المهم لازم أمشي. نتكلم قريب!'),
  line('knock.roxy.more.playlist','knock.more','end','I’m trying to make a playlist for doing absolutely nothing. It’s turning into a surprisingly demanding project. I’ll get back to it. Later!','بحاول أعمل بلاي ليست للقعدة من غير ما أعمل أي حاجة. الموضوع طلع مشروع محتاج مجهود بشكل غريب. هكملها بقى. أشوفك بعدين!'),
  line('knock.roxy.wrap','knock.wrap','end','Same. Go on, then. I’ll be around later.','وأنا كمان. يلا روح، نبقى نتكلم بعدين.'),
];

// NPC-originated openers use the same session graph and CNE selection.
export const ROXY_KNOCK_OUTREACH = [
  {...base,id:'knock.roxy.outreach.later',act:'ask',continuity:{topic:'catch-up'},lines:{en:'Hey, you said we’d talk later. Is now a better time?',ar:'هاي، قلت نتكلم بعدين. الوقت مناسب دلوقتي؟'}},
  {...base,id:'knock.roxy.outreach.company',act:'ask',continuity:{topic:'catch-up'},preferGoal:'seek-company',lines:{en:'Hey, you around? I could use a little company.',ar:'هاي، إنت موجود؟ نفسي في شوية ونس.'}},
];

// These are private, authored boundaries, not an exposed relationship score.
// They can close any pending catch-up turn without claiming hidden facts.
const boundary=(id,en,ar)=>({...base,id,act:'decline',continuity:{topic:'catch-up'},lines:{en,ar}});
export const ROXY_KNOCK_BOUNDARIES={
  space:[
    boundary('knock.roxy.boundary.space','I think I need a little space right now. Let’s leave it there for today.','حاسّة إني محتاجة مساحة لنفسي دلوقتي. خلينا نكتفي بكده النهارده.'),
    boundary('knock.roxy.boundary.space.alt','I saw your message. I’m not really up for talking right now.','شفت رسالتك. مش في مزاج للكلام دلوقتي بصراحة.'),
  ],
  'self-care':[
    boundary('knock.roxy.boundary.rest','I need to take care of myself for a bit. Can we talk another time?','محتاجة أهتم بنفسي شوية. نتكلم وقت تاني؟'),
    boundary('knock.roxy.boundary.rest.alt','I’m going to take a break now. We can catch up some other time.','هاخد راحة دلوقتي. نبقى نتكلم وقت تاني.'),
  ],
};
