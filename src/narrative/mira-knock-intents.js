import { MIRA_MEAL_CLAIM } from './mira-sms-intents.js';

// Sibling catch-up: short, expressive, and photography-oriented.
// No claims about an event or a secret the speaker has not witnessed.
export const MIRA_KNOCK_CHOICES={
  opening:[
    {id:'knock.mira.hello',en:'Hey, little photographer. Free?',ar:'هاي يا مصورتنا الصغيرة. فاضية؟',nextStage:'followup'},
    {id:'knock.mira.meals',en:'Want to hear what I made for dinner?',ar:'تحبي تعرفي عملت إيه للعشا؟',knowledge:MIRA_MEAL_CLAIM,nextStage:'followup'},
    {id:'knock.mira.photos',en:'Any new photo ideas?',ar:'عندك أفكار صور جديدة؟',nextStage:'followup'},
  ],
  followup:[
    {id:'knock.mira.stay',en:'Tell me more!',ar:'احكيلي أكتر!',nextStage:'continuation',socialFulfillment:4},
    {id:'knock.mira.bye',en:'Got to run. Talk later?',ar:'لازم أمشي. نتكلم بعدين؟',nextStage:null},
  ],
  continuation:[
    {id:'knock.mira.more',en:'What should we photograph next?',ar:'نصور إيه المرة الجاية؟',nextStage:null,socialFulfillment:3},
    {id:'knock.mira.wrap',en:'Catch you later, sis.',ar:'أشوفك بعدين يا أختي.',nextStage:null},
  ],
};
const base={speakers:['mira'],channels:['knock'],audience:['milo'],weight:1};
const line=(id,after,act,en,ar)=>({...base,id,act,continuity:{topic:'catch-up',...(after?{after}:{})},lines:{en,ar}});
export const MIRA_KNOCK_INTENTS=[
  line('knock.mira.hello.reply','knock.mira.hello','ask','MILOOO! Hi! Got a second?','ميلووو! هاي! عندك ثانية؟'),
  line('knock.mira.hello.alt','knock.mira.hello','ask','Look who finally appeared! What’s up?','بص مين ظهر أخيرًا! إيه الأخبار؟'),
  {...line('knock.mira.meals.reply','knock.mira.meals','ask','You did say you were cooking real meals. Okay, tell me what’s on the menu, chef.', 'إنت قلت فعلًا إنك بقيت تطبخ أكل بجد. ماشي يا شيف، إيه على المنيو؟'),knowledge:MIRA_MEAL_CLAIM},
  line('knock.mira.meals.generic','knock.mira.meals','ask','Dinner report? Go on, I’m listening!','تقرير عن العشا؟ كمّل، سامعاك!'),
  line('knock.mira.photos.reply','knock.mira.photos','ask','YES. Shadows! Reflections! Weird little corners. Want to hear my plan?','أيوه! الضلال والانعكاسات والأركان الغريبة. تسمع خطتي؟'),
  line('knock.mira.stay.reply','knock.mira.stay','answer','Okay okay! I want a whole afternoon just looking for tiny details everyone misses.','طيب طيب! نفسي في يوم كامل بعد الضهر أدور فيه على التفاصيل الصغيرة اللي الناس مش بتاخد بالها منها.'),
  line('knock.mira.stay.alt','knock.mira.stay','answer','You have officially subscribed to the Mira rambling channel. No refunds!','إنت اشتركت رسميًا في قناة رغي ميرا. مفيش استرجاع!'),
  line('knock.mira.bye.reply','knock.mira.bye','end','Okayyy, go! Later!','طيببب، روح! نتكلم بعدين!'),
  line('knock.mira.more.reply','knock.mira.more','end','Windows at sunset! Or the tiniest café sign. I’ll think of more. Bye for now!','الشبابيك وقت الغروب! أو أصغر يافطة مقهى. هفكر في حاجات تانية. باي دلوقتي!'),
  line('knock.mira.wrap.reply','knock.mira.wrap','end','Byeee! Don’t forget me!','باااي! متنسانيش!'),
];
export const MIRA_KNOCK_OUTREACH=[
  line('knock.mira.outreach.later',null,'ask','You said later. Is this later yet?','قلت بعدين. هو بعدين جه ولا لسه؟'),
  {...line('knock.mira.outreach.company',null,'ask','Big bro! Bored. Got a minute to chat?','يا أخويا الكبير! زهقانة. عندك دقيقة نرغي؟'),preferGoal:'seek-company'},
];
export const MIRA_KNOCK_BOUNDARIES={
  space:[line('knock.mira.boundary.space',null,'decline','Not really in the mood, Milo. Let’s talk another time.','مش في مزاج للكلام يا ميلو. نتكلم وقت تاني.')],
  'self-care':[line('knock.mira.boundary.rest',null,'decline','Battery low. Mine, not the camera’s! Later?','البطارية قربت تخلص. بتاعتي أنا، مش الكاميرا! بعدين؟')],
};
