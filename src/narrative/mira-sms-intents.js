// Short sibling messages. No fabricated delivery of food or hidden knowledge.
export const MIRA_MEAL_CLAIM=Object.freeze({key:'milo.said_cooking_real_meals',value:true,mode:'claim'});
const base={speakers:['mira'],channels:['sms'],audience:['milo'],weight:1,preferVoice:'short-bursts'};
const line=(id,after,act,en,ar,extra={})=>({...base,id,act,continuity:{topic:'home-food',after},lines:{en,ar},...extra});
export const MIRA_SMS_INTENTS=[
  line('mira.meals.photo','mi1_a','tease','Pics or it didn’t happen!! 😂','صور وإلا مش هصدق!! 😂'),
  line('mira.meals.check','mi1_a','tease','Chef Milo?! Okay. Toast with cheese still counts as toast, by the way.','الشيف ميلو؟! ماشي. التوست بالجبنة لسه توست على فكرة.'),
  line('mira.food.save','mi1_b','answer','I’ll ask Mom to save some! No promises I won’t steal a bite.','هقول لماما تسيب لك شوية! بس مش هضمن إني ماخطفش لقمة.'),
  line('mira.food.company','mi1_b','comfort','Home food misses you too! Well, I miss you. The pasta hasn’t said anything.','أكل البيت كمان وحشه وجودك! يعني أنا اللي وحشتني. المكرونة لسه ماقالتش حاجة.',{preferGoal:'seek-company'}),
];

const welcome=(id,after,act,en,ar)=>({...line(id,after,act,en,ar),continuity:{topic:'welcome-visit',after}});
export const MIRA_WELCOME_SMS_INTENTS=[
  welcome('mira.welcome.congrats','m1_a','answer','YESS! Best big bro!! I’m already making a snack list.','أيووووه! أحسن أخ كبير!! بعمل ليستة للسناكس من دلوقتي.'),
  welcome('mira.welcome.fridge','m1_a','tease','Thank you!! And by stocked fridge I mean actual food, not three lonely ketchup packets.','ميرسي!! وثلاجة مليانة يعني أكل بجد، مش تلات أكياس كاتشب وحيدين.'),
  welcome('mira.welcome.lasagna','m1_b','tease','Haha, no promises. I might eat it on the way!','هاها، مش بوعدك. ممكن آكلها في السكة!'),
  welcome('mira.welcome.trade','m1_b','answer','I can ask Mom! But I reserve the right to a very generous tasting portion.','ممكن أطلب من ماما! بس من حقي أدوق حتة كبيرة أوي.'),
];
