import { RENT_WORK_CLAIM } from './roxy-sms-intents.js';
export const ROXY_KNOCK_CHOICES = {
  opening: [
    {id:'knock.hello',en:'Hey, got a minute?',ar:'هاي، عندك دقيقة؟'},
    {id:'knock.checkin',en:'We didn’t finish our chat earlier. Free now?',ar:'ماكملناش كلامنا من شوية. فاضية دلوقتي؟',knowledge:RENT_WORK_CLAIM},
  ],
  followup: [
    {id:'knock.stay',en:'Yeah, I can stay a bit.',ar:'آه، أقدر أقعد شوية.'},
    {id:'knock.bye',en:'Not right now. Talk later?',ar:'مش دلوقتي. نتكلم بعدين؟'},
  ],
};

const base={speakers:['roxy'],channels:['knock'],audience:['milo'],weight:1};
const line=(id,after,act,en,ar,knowledge)=>({...base,id,act,continuity:{topic:'catch-up',after},lines:{en,ar},knowledge});
export const ROXY_KNOCK_INTENTS = [
  line('knock.roxy.hello','knock.hello','ask','Hey you. I’ve got a minute now. You sticking around?','يا أهلاً. عندي دقيقة دلوقتي. هتفضل شوية؟'),
  line('knock.roxy.work','knock.checkin','ask','You said you were working for rent. Got time for a breather now?','قلت إنك بتشتغل عشان الإيجار. عندك وقت تاخد نفسك دلوقتي؟',RENT_WORK_CLAIM),
  line('knock.roxy.checkin','knock.checkin','ask','I’m here now. You sticking around?','أنا هنا دلوقتي. هتفضل شوية؟'),
  line('knock.roxy.stay','knock.stay','answer','Good. I was about to tell the kettle about my day. You’re better company.','كويس. كنت لسه هحكي للغلاية عن يومي. إنت ونيس أحسن منها.'),
  line('knock.roxy.bye','knock.bye','end','Deal. Go do your thing, I’ll catch you later.','اتفقنا. روح خلّص اللي وراك ونبقى نتكلم بعدين.'),
];
