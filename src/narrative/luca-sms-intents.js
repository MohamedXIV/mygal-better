// An invitation is not a scheduled appointment or evidence Milo arrived.
const base={speakers:['luca'],channels:['sms'],audience:['milo'],weight:1,preferVoice:'measured'};
const line=(id,after,act,en,ar,extra={})=>({...base,id,act,continuity:{topic:'coffee-plans',after},lines:{en,ar},...extra});
export const LUCA_SMS_INTENTS=[
  line('luca.coffee.accept','l1_a','answer','Sounds good. Let me know when you’re nearby; we can figure out where to sit.','تمام. قولي لما تقرب ونشوف هنقعد فين.'),
  line('luca.coffee.company','l1_a','answer','Good. Could use a quiet coffee and a bit of company. Text me when you’re close.', 'كويس. نفسي في قهوة هادية وشوية ونس. ابعتلي لما تقرب.',{preferGoal:'seek-company'}),
  line('luca.coffee.later','l1_b','answer','No rush. Text me when you’re done and we’ll see if our schedules line up.','براحتك. ابعتلي لما تخلص ونشوف لو وقتنا مناسب.'),
  line('luca.coffee.errands','l1_b','comfort','Fair enough. Don’t squeeze another thing into your day just for me.','ماشي يا صاحبي. متزودش حاجة على يومك عشاني.'),
];
