const line=(id,speaker,act,en,ar,extra={})=>({id,speakers:[speaker],channels:['in_person'],
  act,weight:1,continuity:{topic:'small-sounds'},lines:{en,ar},...extra});
export const SOUND_INTENTS=[
  line('ambient.mira.sounds','mira','ask','Ever notice how the fridge hums louder when the room goes quiet?','خدتي بالك إن صوت التلاجة بيبان أكتر لما الأوضة تسكت؟'),
  ...[
    ['light','I like that. Even when nobody speaks, this place has a little voice.','بحب ده. حتى لما محدش بيتكلم، المكان هنا له صوت صغير.'],
    ['flicker','I thought it was something outside. It’s just the fridge? That’s... nice to know.','كنت فاكراه حاجة بره. دي التلاجة بس؟ ده... حلو إني عرفت.'],
    ['fire','Of course I noticed. It never gets tired of making that noise, does it?','طبعًا خدت بالي. هي مبتزهقش من الصوت ده أبدًا؟'],
  ].map(([facet,en,ar])=>line('ambient.lumi.sounds.'+facet,'lumi','answer',en,ar,{
    facets:[facet],continuity:{topic:'small-sounds',after:'ambient.mira.sounds'}})),
];

function facetTopic(topic,opener,questionEn,questionAr,answers) {
  const [speaker]=opener.split('.').slice(1,2);
  return [
    {...line(opener,speaker,'ask',questionEn,questionAr),continuity:{topic}},
    ...answers.map(([facet,en,ar])=>line(opener+'.'+facet,'lumi','answer',en,ar,{
      facets:[facet],continuity:{topic,after:opener}})),
  ];
}
export const PHOTO_INTENTS=facetTopic('little-details','ambient.mira.details',
  'What’s one thing in this room you’d take a picture of? Not the obvious stuff!',
  'إيه حاجة في الأوضة دي تحبي تصوريها؟ حاجة مش واضحة لأي حد!',
  [
    ['light','The little scratches on the table. I wonder how each one got there.','الخدوش الصغيرة اللي على الترابيزة. يا ترى كل واحد جه إزاي.'],
    ['flicker','Maybe the edge of the curtain. The light looks different there.','يمكن طرف الستارة. النور شكله مختلف هناك.'],
    ['fire','The empty mug. Everybody looks at the things inside it, never at the mug itself.','المج الفاضي. كله بيبص على اللي جواه، مش على المج نفسه.'],
  ]);
export const QUIET_INTENTS=facetTopic('quiet-company','ambient.roxy.quiet',
  'Do you like having someone around even when you’re not talking?',
  'بتحبي يكون فيه حد جنبك حتى لو مش بتتكلموا؟',
  [
    ['light','Yes. Sometimes it is enough just to know someone is there.','آه. ساعات بيكفي إني أعرف إن فيه حد موجود.'],
    ['flicker','Sometimes. If I know I don’t have to say anything.','ساعات. لو عارفة إني مش مضطرة أقول حاجة.'],
    ['fire','If they know how to be quiet, sure. Silence is quite useful.','لو بيعرفوا يسكتوا، أكيد. السكوت مفيد جدًا.'],
  ]);
export const ROUTINE_INTENTS=facetTopic('ordinary-routines','ambient.roxy.routine',
  'Is there one little thing you like doing every day?',
  'فيه حاجة صغيرة بتحبي تعمليها كل يوم؟',
  [
    ['light','Opening the curtains. The room never looks exactly the same twice.','فتح الستارة. الأوضة عمرها ما بتبقى بنفس الشكل مرتين.'],
    ['flicker','Looking out the window for a little while. No particular reason.','أبص من الشباك شوية. من غير سبب معين.'],
    ['fire','Choosing where to sit. A very small decision, but it is mine.','أختار أقعد فين. قرار صغير جدًا، بس قراري أنا.'],
  ]);

export const SHARED_SPACE_INTENTS=[
  line('ambient.mira.space','mira','ask','Roxy, do you have a favorite corner of this room?','يا روكسي، فيه ركن مفضل ليكي في الأوضة دي؟',{continuity:{topic:'shared-space'}}),
  line('ambient.roxy.space','roxy','answer','The sofa, probably. Lumi, what about you?','الكنبة غالبًا. وإنتِ يا لومي؟',{continuity:{topic:'shared-space',after:'ambient.mira.space'}}),
  ...[
    ['light','The window. There is always something different to look at.','الشباك. دايمًا فيه حاجة مختلفة أبص عليها.'],
    ['flicker','Near the window, I think. It feels a little less closed in.','جنب الشباك، أظن. بحس المكان مش مقفول أوي.'],
    ['fire','Whichever seat I choose. I am not reserving a corner forever.','أي مكان أختاره. مش هحجز ركن للأبد.'],
  ].map(([facet,en,ar])=>line('ambient.lumi.space.'+facet,'lumi','answer',en,ar,{facets:[facet],continuity:{topic:'shared-space',after:'ambient.roxy.space'}})),
];
