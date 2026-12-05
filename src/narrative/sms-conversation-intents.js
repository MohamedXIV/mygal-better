import { RENT_WORK_CLAIM } from './roxy-sms-intents.js';
import { MIRA_MEAL_CLAIM } from './mira-sms-intents.js';

const LUCA_COFFEE_CLAIM = {key:'milo.prefers_quiet_coffee',value:true,mode:'claim'};
export { LUCA_COFFEE_CLAIM };
const TOPIC = 'catch-up';

const scripts = {
  roxy: {
    open: [
      ['Tell me something about your day.', 'احكيلي حاجة عن يومك.', 'I have quite a lot to say about a very disappointing sandwich. Your turn first, though.', 'عندي كلام كتير عن ساندوتش مخيّب للآمال. بس دورك الأول.'],
      ['Got a minute between plans?', 'عندك دقيقة بين المشاوير؟', 'I do. Technically I’m supposed to be picking a playlist, so rescue me.', 'عندي. المفروض إني باختار بلاي ليست، فأنقذني بقى.'],
    ],
    alternate: [
      ['The good part? Five minutes to myself. I’m spending two of them on you.', 'أحلى حاجة؟ خمس دقايق لنفسي. هقضي دقيقتين منهم معاك.'],
      ['One minute, yes. I’m saving the rest for absolutely nothing.', 'دقيقة واحدة، أيوه. هسيب الباقي عشان ما أعملش أي حاجة.'],
    ],
    share: ['I’m picking up work for rent.', 'باخد شغل عشان الإيجار.', 'Okay. Tell me how it goes, and save a little time for yourself too.', 'ماشي. طمني الشغل ماشي إزاي، وسيب لنفسك شوية وقت برضه.'],
    redirect: ['Any song stuck in your head?', 'فيه أغنية مش راضية تطلع من دماغك؟', 'Yes, and I refuse to name it. We don’t both have to suffer.', 'أيوه، ومش هقول اسمها. مش لازم نعاني إحنا الاتنين.'],
    finish: ['One more thing before I go?', 'حاجة أخيرة قبل ما أمشي؟', 'Drink some water. That was the thing. Go on, trouble.', 'اشرب مية. أهي دي الحاجة. يلا يا بتاع المشاكل.'],
    bye: ['Talk when we both have a minute?', 'نتكلم لما نبقى فاضيين إحنا الاتنين؟', 'Deal. I’ll let you get on with it.', 'اتفقنا. هسيبك تشوف اللي وراك.'],
    outreach: {
      later: ['You said we’d catch up. Got a minute now?', 'قلت نتكلم بعدين. عندك دقيقة دلوقتي؟'],
      company: ['Everything finally went quiet here. I’d like to hear your voice, even if it’s just on a screen.', 'الدنيا هديت هنا أخيرًا. نفسي أسمع منك، حتى لو كام كلمة على الشاشة.'],
      plan: ['About that café date. Let’s leave ourselves time to actually talk, okay?', 'بخصوص معاد القهوة. خلينا نسيب لنفسنا وقت نتكلم بجد، ماشي؟'],
    },
    decline: ['I saw your text. I’m taking a little time to myself. We can catch up later.', 'شفت رسالتك. هاخد شوية وقت لنفسي. نبقى نتكلم بعدين.'],
    rest: ['I need to put the phone down for a bit. Talk later, okay?', 'محتاجة أسيب التليفون شوية. نتكلم بعدين، ماشي؟'],
    claim: RENT_WORK_CLAIM,
  },
  mira: {
    open: [
      ['What are you looking at through the camera today?', 'بتبصي على إيه من ورا الكاميرا النهارده؟', 'Reflections! The street looks completely different upside down.', 'الانعكاسات! الشارع شكله مختلف خالص وهو مقلوب.'],
      ['You got a second, sis?', 'عندك ثانية يا أختي؟', 'Two, actually. Spend them wisely!', 'ثانيتين كمان. اصرفهم بحكمة!'],
    ],
    alternate: [
      ['Shadows. I keep trying to find one that looks like a dragon.', 'الضلال. بحاول ألاقي واحد شبه تنين.'],
      ['Yep. Quick, tell me something before I get distracted.', 'أيوه. بسرعة احكيلي حاجة قبل ما أتشتت.'],
    ],
    share: ['I’ve been cooking real meals.', 'بقيت بطبخ أكل بجد.', 'Okay, chef! I’m keeping this text for the next time you try to call toast dinner.', 'ماشي يا شيف! هحتفظ بالرسالة دي للمرة الجاية اللي تحاول تسمي فيها التوست عشا.'],
    redirect: ['What’s the next thing you want to photograph?', 'إيه الحاجة اللي نفسك تصوريها بعد كده؟', 'A shop sign at dusk. Bonus points if a dog walks into the frame.', 'يافطة محل وقت الغروب. وتبقى أحلى لو كلب دخل في الكادر.'],
    finish: ['Anything else before I go?', 'فيه حاجة تانية قبل ما أمشي؟', 'Wait. Almost forgot.\nSave me the last waffle.', 'استنى. كنت هنسى.\nسيب لي آخر وافل.'],
    bye: ['I need to get moving. Talk later?', 'لازم أتحرك. نتكلم بعدين؟', 'Go! I’m trying to catch the good light anyway.', 'روح! أنا كده كده بحاول ألحق النور الحلو.'],
    outreach: {
      later: ['You said later. I’ve decided it’s later!', 'قلت بعدين. قررت إن بعدين جه!'],
      company: ['Taking a break. Tell me one tiny thing that happened today.', 'باخد بريك. احكيلي حاجة صغيرة حصلت النهارده.'],
      plan: ['I keep thinking about the light in the park. Remind me to bring my camera next time.', 'لسه بفكر في النور في الحديقة. فكّرني أجيب الكاميرا المرة الجاية.'],
    },
    decline: ['My head’s elsewhere, big bro. Later?', 'دماغي في حتة تانية يا أخويا الكبير. نتكلم بعدين؟'],
    rest: ['Need a breather.\nI’ll put the phone away for a bit.', 'محتاجة آخد نفسي.\nهسيب التليفون شوية.'],
    claim: MIRA_MEAL_CLAIM,
  },
  luca: {
    open: [
      ['How’s studying going?', 'المذاكرة ماشية إزاي؟', 'Slowly. I finally stopped trying to do everything at once.', 'ببطء. أخيرًا بطّلت أحاول أعمل كل حاجة في نفس الوقت.'],
      ['Time for a coffee break?', 'جه وقت بريك قهوة؟', 'Good idea. Even if it’s just five minutes away from the desk.', 'فكرة كويسة. حتى لو خمس دقايق بس بعيد عن المكتب.'],
    ],
    alternate: [
      ['Better now that I’ve written down what I can leave for tomorrow.', 'أحسن دلوقتي بعد ما كتبت إيه اللي ممكن أسيبه لبكرة.'],
      ['I could use one. I’ll finish this page first.', 'محتاجه فعلًا. هخلّص الصفحة دي الأول.'],
    ],
    share: ['I’d rather have coffee somewhere quiet.', 'أفضل أشرب القهوة في مكان هادي.', 'Yeah. Somewhere we don’t have to talk over the room would be nice.', 'أيوه. مكان ما نضطرش نعلي صوتنا عشان نسمع بعض يبقى حلو.'],
    redirect: ['Anything good on your reading list?', 'فيه حاجة حلوة في ليستة القراءة؟', 'One essay I actually want to finish. I’ll send the name when I’ve read it.', 'فيه مقال واحد عايز أكمّله فعلًا. هبعت لك اسمه لما أقرأه.'],
    finish: ['Any advice before I go?', 'أي نصيحة قبل ما أمشي؟', 'Leave one thing for tomorrow on purpose. It helps.', 'سيب حاجة لبكرة عن قصد. بتفرق.'],
    bye: ['I’ve got to head out. Catch up later?', 'لازم أخرج. نتكلم بعدين؟', 'Of course. Take care of what you need to do.', 'طبعًا. خلّص اللي محتاج تعمله.'],
    outreach: {
      later: ['You mentioned catching up later. I’ve got a proper break now, if you do too.', 'كنت قلت نتكلم بعدين. عندي بريك بجد دلوقتي لو إنت فاضي.'],
      company: ['Taking a break from the desk. Could use a little company if you’re around.', 'واخد بريك بعيد عن المكتب. شوية ونس يبقوا حلوين لو إنت فاضي.'],
      plan: ['I’m at the café for a bit. If you’re nearby and want company, there’s room at my table.', 'أنا في المقهى شوية. لو إنت قريب وحابب تقعد مع حد، فيه مكان على ترابيزتي.'],
    },
    decline: ['I’d rather have a little quiet right now. Let’s pick this up another time.', 'أفضل شوية هدوء دلوقتي. نكمّل الكلام وقت تاني.'],
    rest: ['I need a proper break first. I’m putting my phone away for a while.', 'محتاج أرتاح بجد الأول. هسيب التليفون شوية.'],
    claim: LUCA_COFFEE_CLAIM,
  },
};

export function smsScript(actor) {
  const s = scripts[actor];
  const prefix = 'sms.'+actor+'.';
  const intent = (id, act, [en,ar], after) => ({
    id:prefix+id,act,lines:{en,ar},speakers:[actor],channels:['sms'],audience:['milo'],weight:1,
    continuity:{topic:TOPIC,...(after?{after}:{})},
  });
  const row = (id,[en,ar],nextStage,assertion) => ({id:prefix+id,en,ar,nextStage,...(assertion?{assertion}:{})});
  const choiceData = [
    ['opening','day',s.open[0],'followup'], ['opening','break',s.open[1],'followup'],
    ['followup','share',s.share,'continuation',s.claim], ['followup','redirect',s.redirect,'continuation'],
    ['followup','later',s.bye,null], ['continuation','one-more',s.finish,null], ['continuation','later',s.bye,null],
  ];
  const choices = {opening:[],followup:[],continuation:[]};
  const intents = [];
  for (const [stage,id,lines,next,claim] of choiceData) {
    choices[stage].push(row(id,lines,next,claim));
    if (intents.some(entry=>entry.id===prefix+id+'.reply')) continue;
    intents.push(intent(id+'.reply',next?'answer':'end',lines.slice(2),prefix+id));
  }
  for (const [index,id] of ['day','break'].entries()) {
    intents.push(intent(id+'.alternate','answer',s.alternate[index],prefix+id));
  }
  const outreach = Object.entries(s.outreach).map(([id,lines])=>intent('outreach.'+id,'ask',lines));
  const boundaries = {
    space:[intent('decline','decline',s.decline)],
    'self-care':[intent('rest','decline',s.rest)],
  };
  return {topic:TOPIC,choices,intents,outreach,boundaries,invitationId:prefix+'later',closingChoices:[prefix+'later']};
}
