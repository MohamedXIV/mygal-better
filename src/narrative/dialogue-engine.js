import { clampStat, addNeed } from '../simulation/effects.js';
import { ensureClockMinutes } from '../simulation/clock.js';
import { SHOPKEEPERS, ensureClerkState, getClerkTier } from '../characters/clerk-social.js';
import { getTodayWeather, getTodayNewspaper, getFeaturedTvChannel } from '../world/town-context.js';

export function createDialogueEngine({ getState, getLanguage, advanceMinutes, minsUntilClose, rng = Math.random }) {
return {
  moodLabel(m, ar) {
    const map = {
      bright: ar ? 'متفائل' : 'Upbeat',
      relaxed: ar ? 'هادئ' : 'Relaxed',
      busy: ar ? 'مشغول' : 'Busy',
      sleepy: ar ? 'نعسان' : 'Sleepy',
    };
    return map[m] || (ar ? 'هادئ' : 'Calm');
  },
  pickNoRepeat(cs, key, pool) {
    if (!pool || !pool.length) return '';
    const last = cs.lastLineIdx[key];
    let idx = Math.floor(rng() * pool.length);
    if (pool.length > 1 && idx === last) idx = (idx + 1) % pool.length;
    cs.lastLineIdx[key] = idx;
    return pool[idx];
  },
  compose(cid, topic) {
    const state = getState();
    const cl = SHOPKEEPERS[cid];
    const cs = ensureClerkState(state, cid);
    const ar = getLanguage() === 'ar';
    const mins = ensureClockMinutes(state);
    const period = state.clock.period;
    const tier = getClerkTier(cs.affinity, getLanguage());

    // 1. Dynamic Context Opener (Time + Relationship Tier)
    const openers = {
      nadia: {
        ar: tier.id === 'stranger'
          ? ['أهلاً بك في المقهى! الجو لطيف النهارده.', 'نورت المقهى — تحب تبدأ بقهوة ولا دردشة سريعة؟']
          : ['أهلاً يا Milo! كنت حاسة إنك هتعدّي في الوقت ده.', 'يا أهلاً بصاحبنا الدائم! ريحة القهوة المطحونة ظبطت اليوم.'],
        en: tier.id === 'stranger'
          ? ['Welcome in! Quiet breeze outside today.', 'Hey there — stopping by for coffee or just catching your breath?']
          : ['Hey Milo! Somehow I knew you’d drop by around now.', 'Always good to see a regular face — fresh roast just finished.'],
      },
      marco: {
        ar: tier.id === 'stranger'
          ? ['أهلاً يا بطل! الجريل سخن والموسيقى شغالة!', 'منور المطعم! إيه اللي نفسك فيه النهارده؟']
          : ['Milo وصل! يا أهلاً بأجدع زبون في الشارع!', 'كنت لسه بشغّل أغنية قديمة على الجوك بوكس — جيت في وقتك!'],
        en: tier.id === 'stranger'
          ? ['Hey pal! Grill’s hot and the jukebox is warmed up!', 'Welcome to the Diner! Grab a stool anytime.']
          : ['Milo’s here! Best regular on Main Street!', 'Just queued up a classic track on the jukebox — perfect timing!'],
      },
      hana: {
        ar: tier.id === 'stranger'
          ? ['صباح النشاط! البقالة لسه متنظمة والفاكهة طازجة.', 'أهلاً بك! لو بتدور على أي حاجة سريعة أنا هنا.']
          : ['أهلاً يا Milo! يومك شكله مليان شغل النهارده.', 'نورت البقالة يا Milo! لسه راصة دفعة عصاير جديدة.'],
        en: tier.id === 'stranger'
          ? ['Good day! Just finished stocking the fresh fruit crates.', 'Welcome in! Let me know if you need anything quick.']
          : ['Hey Milo! Looking busy today as usual.', 'Good to see you, Milo! Just restocked the cold drinks.'],
      },
      sam: {
        ar: tier.id === 'stranger'
          ? ['أهلاً... الوردية الليلية هادية كالعادة. اتفضل.', 'منور في نص الليل. سخان الفطاير لسه دافي.']
          : ['أهلاً يا Milo... فريق السهرانين اتجمع تاني.', 'يا أهلاً. كنت لسه بقرأ فصل مانجا قبل ما الباب يرن.'],
        en: tier.id === 'stranger'
          ? ['Hey... quiet night shift as usual. Take your time.', 'Welcome to the midnight club. Steamer buns are still warm.']
          : ['Hey Milo... the late-night crew is back.', 'Yo. I was right at a cliffhanger in my manga before the door chimed.'],
      },
    };

    // 2. Context-Scored Core Pool (Needs + Story Public Facts + Topic + Time)
    const cores = [];
    if (state.needs.rest <= 35) {
      cores.push(ar
        ? 'شكلك تعبان شوية النهارده — حاول تاخد قسط راحة قبل ما اليوم يطول عليك.'
        : 'You look a little wiped out today — make sure you grab some rest before pushing harder.');
    } else if (state.needs.hunger <= 35) {
      cores.push(ar
        ? 'باين عليك ما أكلتش كويس من الصبح! الأكل السخن بيفرق جدًا في التركيز.'
        : 'Looks like you skipped a meal! Something warm will bring your energy right back.');
    }

    if (topic === 'neighborhood') {
      if (state.facts.mira_voluntarily_left) {
        cores.push(ar
          ? 'أختك Mira كانت دايمًا بتملى الشارع حيوية بالكاميرا بتاعتها — أكيد واحشاك، بس طمّنا عليها دايمًا!'
          : 'Your sister Mira always lit up the street with her camera — must feel quieter without her around!');
      }
      if (state.facts.roxy_returned) {
        cores.push(ar
          ? 'لاحظت إن الابتسامة رجعت لك اليومين دول! الحي كله بيبقى ألطف لما الصحاب يتجمعوا تاني.'
          : 'Noticed you’ve been smiling more these last couple days! The neighborhood feels livelier when old friends are back.');
      }
      cores.push(...(ar ? [
        'ساحة الجامعة كانت زحمة الصبح، بس المقهى والمطعم هنا دايمًا أهدى مكان تصفّي فيه ذهنك.',
        'سمعت إن الحديقة وقت الغروب بيبقى منظرها تحفة اليومين دول، خصوصًا حوالين البحيرة.',
        'الجيران هنا كلهم يعرفوا بعض بالاسم — عشان كده بحب الشغل في الشارع ده.',
      ] : [
        'Campus was buzzing earlier, though Main Street stays the coziest spot to unwind.',
        'Heard University Park looks amazing around sunset lately, especially by the pond.',
        'Everyone on this block knows each other by name — honestly my favorite thing about working here.',
      ]));
    } else if (topic === 'advice') {
      const left = minsUntilClose(cl.room, mins);
      if (Number.isFinite(left) && left <= 90) {
        cores.push(ar
          ? `نصيحة سريعة: إحنا هنقفل بعد حوالي ${left} دقيقة، فلو محتاج حاجة تانية بالليل بقالة الحي شغالة 24 ساعة.`
          : `Heads up: we close in about ${left} minutes, so if you need anything late, the Corner Mini-Mart is open 24/7.`);
      }
      cores.push(...(ar ? [
        'لو مزاجك عالي قبل ما تنام، هتصحى بدري ونشيط من غير ما المنبّه يغلبك.',
        'جرب دايمًا توازن بين شغلك على الكمبيوتر والتمشية مع أصحابك — المود بيفرق في كل حاجة.',
        'كل ما تزورنا وتتكلم معانا أكتر، هتلاقي خصومات الزبون الدائم وضيافة خاصة مستنياك!',
      ] : [
        'Going to bed in a good mood helps you wake up right on time without oversleeping.',
        'Balance your freelance desk work with hanging out around town — mood affects everything.',
        'Keep dropping by to chat and you’ll unlock regulars’ discounts and daily house treats!',
      ]));
    } else if (topic === 'compliment') {
      cores.push(...(ar ? [
        'يا سلام! كلامك الحلو ده فرّحني جدًا وظبط مزاجي لبقية الوردية.',
        'شكرًا بجد يا Milo! نادر تلاقي حد يلاحظ التفاصيل الصغيرة ويقول كلمة طيبة كده.',
      ] : [
        'Aw, thanks Milo! That genuinely brightened up my whole shift.',
        'Appreciate that a ton — it’s rare someone notices the little details around here.',
      ]));
    } else {
      // smalltalk tailored per shopkeeper personality
      const stPools = {
        nadia: ar
          ? ['بحب أراقب تغيّر نور الشمس من الشباك الكبير ده من الصبح لحد الغروب.', 'النهارده جرّبت تحميصة جديدة فيها لمسة كراميل خفيفة — ريحتها ملت المقهى كله.']
          : ['I love watching the light shift through that big front window from morning to dusk.', 'Tried a new medium roast with a hint of caramel today — the whole café smells incredible.'],
        marco: ar
          ? ['الجوك بوكس ده عمره أكبر مني بس صوته لسه يدّي طاقة رهيبة للمكان!', 'سر البرجر الحلو مش في الجريل بس، في إنك تقلّبه في الثانية الصح بالظبط.']
          : ['That jukebox is older than me, yet it still gives this whole room its soul!', 'Secret to a great diner burger isn’t just the grill — it’s the exact second you flip it.'],
        hana: ar
          ? ['رتبت أرفف النودلز والسناكس بالألوان النهارده — بحس براحة نفسية لما كل رف يبقى مظبوط!', 'الفاكهة وصلت طازجة الساعة 6 الصبح، والتفاح النهارده طعمه ممتاز.']
          : ['Color-coded the ramen and snack aisles this morning — nothing beats a tidy shelf!', 'Produce crate arrived fresh at 6 AM — the apples are super crisp today.'],
        sam: ar
          ? ['أحلى حاجة في الوردية الليلية إن ثلاجات المشروبات بتنور المحل كله بنور هادي كده.', 'لو جعت الساعة 11 بالليل، فطيرة سخنة من السخان بتحل نص مشاكل الحياة.']
          : ['Best part of the night shift is how the beverage coolers light up the whole floor.', 'If hunger hits at 11 PM, a hot bun from the steamer solves half of life’s problems.'],
      };
      if(cid==='marco'&&topic==='smalltalk'){
        const remaining=minsUntilClose(cl.room,mins);
        const closing=Number.isFinite(remaining)&&remaining<=90&&remaining>0;
        const hired=state.jobs?.hired?.[cl.room]===true;
        const workLine=closing
          ? (ar?'آخر الوردية أصعب قرار فيها: أبدأ أنضف الجريل ولا أستنى آخر زبون؟':'The hardest decision at closing time: clean the grill now, or wait for the last customer?')
          : hired
            ? (ar?'نصيحة للشغل هنا: خلي الطلبات بسيطة في دماغك، طلب واحد كل مرة.':'A tip for working here: keep the orders simple in your head, one ticket at a time.')
            : (ar?'وقت الزحمة الواحد بيحس إن كل الساعات بتجري، وبعدها الدقيقة بتبقى طويلة جدًا.':'During the rush, every hour flies by. Then one quiet minute feels like forever.');
        cores.push(workLine);
      }
      cores.push(...(stPools[cid] || stPools.nadia));
    }

    const openLine = this.pickNoRepeat(cs, `open_${topic}`, openers[cid][ar ? 'ar' : 'en']);
    const coreLine = this.pickNoRepeat(cs, `core_${topic}`, cores);

    // Update affinity & mood organically
    const gain = cs.chatsToday < 3 ? (topic === 'compliment' ? 7 : 5) : 2;
    cs.affinity = clampStat(cs.affinity + gain);
    cs.chatsToday += 1;
    if (topic === 'compliment') cs.mood = 'bright';
    addNeed(state, 'mood', 3);
    advanceMinutes(10, { skipClosingCheck: true });

    const newTier = getClerkTier(cs.affinity, getLanguage());
    const hook = (newTier.id !== tier.id)
      ? (ar ? ` 🌟 (ترقّت علاقتكما إلى: ${newTier.label}!)` : ` 🌟 (Bond grew to: ${newTier.label}!)`)
      : '';

    return { text: `${openLine} ${coreLine}${hook}`, gain, cs, tier: newTier };
  },
  composeMain(charId, topic) {
    const state = getState();
    const ar = getLanguage() === 'ar';
    if (charId === 'lumi' && !lumiMainTopics(state).includes(topic)) return null;
    if (charId === 'lumi' && !state.beliefs.milo.knows_alien) {
      advanceMinutes(10, { skipClosingCheck: true });
      return { text: ar ? 'شكرًا على المكان الجاف. هل ينفع أسيب معطفي هنا لينشف؟' : 'Thanks for the dry spot. Is it all right if I leave my coat here to dry?' };
    }
    const isFire = charId === 'lumi' && state.lumi.state === 'fire';
    const key = charId === 'lumi' ? (isFire ? 'lumi_fire' : 'lumi_light') : charId;
    const w = getTodayWeather(state);
    const news = getTodayNewspaper(state);
    const tv = getFeaturedTvChannel(state);
    const rel = state.relationships[charId] || {};
    const bel = state.beliefs[charId] || {};
    const cs = ensureClerkState(state, `main_${charId}`);

    const pools = {
      lumi_light: {
        casual: ar ? [
          'Lumi بتحس إن البيت ده دافي جدًا... ريحة القهوة والخشب بتطمنني.',
          'كنت ببص من الشباك على الناس اللي ماشية في Alderbrook — البشر دايمًا مستعجلين بس شكلهم لطيف!',
          'شكرًا إنك بتخصّص وقت تتكلم معايا يا Milo... ده بيخلي اليوم أسهل بكتير.',
        ] : [
          'Lumi thinks this apartment feels really warm... the smell of coffee and wood is calming.',
          'I was watching people walk through Alderbrook from the window — humans always look busy, yet cozy.',
          'Thanks for taking time to talk with me, Milo... it makes everything feel lighter.',
        ],
        world: ar ? [
          `الجو النهارده (${w.ar})! Lumi بتحب تراقب السما لما تتغير كده.`,
          `قرأت عنوان جريدة Alderbrook: «${news.titleAr}» — أخبار الأرض كلها تفاصيل صغيرة لطيفة!`,
        ] : [
          `The weather today is ${w.en}! Lumi loves watching how Earth skies change.`,
          `I saw the Alderbrook Chronicle headline: "${news.titleEn}" — Earth news has so many charming little details!`,
        ],
        tv: ar ? [
          `كنت بتفرج على ${tv.ar} على التلفاز — لسه بحاول أفهم ليه الناس بتضحك في نص الجملة!`,
          'التلفاز عندكم غريب بس ممتع... خصوصًا لما نقعد نتفرج سوا على الكنبة.',
        ] : [
          `I was watching ${tv.en} on TV — still trying to figure out why everyone laughs mid-sentence!`,
          'Human television is strange, yet weirdly cozy when we watch from the couch.',
        ],
        heart: ar ? [
          'أحيانًا بخاف إن الجانب التاني مني يضايقك... بس لما بتبقى صريح معايا، Lumi بتحس بالأمان.',
          'لو طلبت منك نتمشّى شوية في الحديقة وقت الغروب بعدين، هتيجي معايا يا Milo؟',
        ] : [
          'Sometimes I worry my other side might overwhelm you... but when you’re honest with me, Lumi feels safe.',
          'If I asked you to take a slow walk through the park around sunset later, would you come with me, Milo?',
        ],
      },
      lumi_fire: {
        casual: ar ? [
          'أخيرًا قررت تديني شوية من انتباهك يا Milo؟ كنت هبدأ أزهق.',
          'لا تقلق، مش هكسر حاجة في الشقة... على الأقل مش النهارده.',
        ] : [
          'Finally decided to give me some of your attention, Milo? I was starting to get bored.',
          'Relax, I’m not going to break anything in your apartment... at least not today.',
        ],
        world: ar ? [
          `جو ${w.ar} بره... مثالي نخرج نعمل شوية دوشة بدل ما إحنا محبوسين هنا.`,
          `قرأت «${news.titleAr}» في جريدة Alderbrook — البشر بيتحمسوا لحاجات بسيطة بشكل يضحّك.`,
        ] : [
          `${w.en} outside... feels like a waste staying cooped up indoors.`,
          `Saw "${news.titleEn}" in the Alderbrook Chronicle — humans get excited over the cutest little things.`,
        ],
        tv: ar ? [
          `بجد بتتفرج على ${tv.ar}؟ استنى أوريك إزاي تكتشف نهاية الحلقة في أول دقيقتين.`,
          'قنوات التلفاز هنا مسلّية... بس أنا لسه أمتع منها بكتير، اعترف.',
        ] : [
          `You really watch ${tv.en}? Give me two minutes and I’ll spoil the whole plot twist.`,
          'Earth TV is entertaining enough... though admit it, I’m still better company.',
        ],
        heart: ar ? [
          'بتبص لي بنظرة مترددة تاني... بطّل تفكر زيادة يا Milo وقول اللي في بالك بصراحة.',
          'يمكن مش بتكلم بنعومة Light دايمًا، بس لو حد ضايقك... صدقني مش هسكت له.',
        ] : [
          'You’re doing that overthinking look again, Milo. Just say what’s actually on your mind.',
          'I might not talk as softly as Light, sure — but if anyone messes with you, I’ve got your back.',
        ],
      },
      roxy: {
        casual: ar ? [
          (rel.suspicion || 0) >= 45
            ? 'حاسّة إنك مشغول زيادة عن اللزوم اليومين دول يا Milo... يا ترى إيه اللي شاغل بالك؟'
            : 'أهلاً يا وسيم! كنت لسه بفكر نخرج نشرب قهوة في المقهى سوا النهارده.',
          'بالمناسبة، شعري النهارده مظبوط ولا محتاج لمسة تانية؟ قول الصراحة!',
        ] : [
          (rel.suspicion || 0) >= 45
            ? 'You’ve been weirdly distracted lately, Milo... want to tell me what’s actually going on?'
            : 'Hey handsome! Was just thinking we should grab coffee at the café together.',
          'Be honest — does my hair look sharp today, or does it need another touch-up?',
        ],
        world: ar ? [
          `جو ${w.ar} النهارده حلو للتصوير والتمشية في Alderbrook.`,
          `شفت عنوان الجريدة «${news.titleAr}» — البلدة دي صغيرة بس دايمًا فيها حاجة بتحصل.`,
        ] : [
          `${w.en} weather today — honestly perfect for walking around Alderbrook.`,
          `Saw "${news.titleEn}" in the paper — small town, yet somehow there’s always gossip.`,
        ],
        tv: ar ? [
          `سهرت امبارح على ${tv.ar} لأني ما عرفتش أنام بدري كالعادة.`,
          'لما نفضى بالليل نختار فيلم عدل سوا — وممنوع تنام في نصه يا Milo!',
        ] : [
          `Stayed up watching ${tv.en} last night — insomnia won again.`,
          'Next free night we’re picking a real movie together — and no falling asleep halfway, Milo!',
        ],
        heart: ar ? [
          'يمكن أبان قوية ومسيطرة قدام الناس في الجامعة... بس معاك أنت بس برتاح على طبيعتي.',
          'اوعدني يا Milo لو فيه أي حاجة مضايقاك أو مخبيها... تقولي بدل ما تهرب.',
        ] : [
          'I know I act tough around campus... but with you is the only place I actually drop my guard.',
          'Promise me one thing, Milo — if something’s ever wrong, tell me straight instead of dodging it.',
        ],
      },
      mira: {
        casual: ar ? [
          'يا Milo! كنت لسه بصوّر لقطات رهيبة في الشارع، لازم تشوفها بعدين!',
          'بقولك إيه، لو هتروح مطعم الوجبات السريعة هاتلي معاك بطاطس وميلك شيك!',
        ] : [
          'Milo! I just snapped the coolest street photos around town — you have to see them later!',
          'Hey, if you head to the Fast-Food Diner, grab me fries and a milkshake too!',
        ],
        world: ar ? [
          `الجو ${w.ar}! الإضاءة بره تحفة للتصوير النهارده.`,
          `قريت «${news.titleAr}» في جريدة Alderbrook؟ تحس إن البلدة دي فيها روح فيلم كوميدي لطيف!`,
        ] : [
          `It’s ${w.en} out! The lighting for photos is unreal today.`,
          `Did you see "${news.titleEn}" in the Alderbrook Chronicle? This town feels like a cozy rom-com!`,
        ],
        tv: ar ? [
          `كنت بموت من الضحك على ${tv.ar} امبارح!`,
          'لازم نعمل سهرة تلفاز وفشار قريب قبل ما أرجع عند ماما.',
        ] : [
          `I was crying laughing at ${tv.en} last night!`,
          'We seriously need a popcorn TV night soon before I head back to Mom’s.',
        ],
        heart: ar ? [
          'بصراحة... Luca لطيف جدًا ومضحك أكتر ما كنت فاكرة، بس لسه بشوف إحساسي ناحيته رايح فين!',
          'مهما هزرت معاك يا Milo، أنت أحسن أخ كبير في الدنيا... بس بطّل تأجّل حاجاتك لآخر لحظة!',
        ] : [
          'Honestly... Luca is way sweeter and funnier than I remembered, though I’m still figuring out how I feel!',
          'Jokes aside, Milo, you’re the best older brother — just stop procrastinating on the big stuff!',
        ],
      },
      luca: {
        casual: ar ? [
          bel.knows_alien
            ? 'ها يا صاحبي، الأمور ماشية تمام في الشقة؟ لو احتجت أي مساعدة أنا موجود.'
            : 'إيه الأخبار يا Milo؟ شكلك الأيام دي عندك ألف حاجة في دماغك.',
          'شغلك الجديد في الحي فكرة ممتازة — الفلوس الإضافية هتريحك من همّ الإيجار.',
        ] : [
          bel.knows_alien
            ? 'Hey man, everything holding steady at the apartment? You know I’ve got your back.'
            : 'What’s up, Milo? You’ve looked like you’ve got a hundred tabs open in your brain lately.',
          'Picking up part-time shifts around town is smart — takes the pressure off rent.',
        ],
        world: ar ? [
          `جو ${w.ar} النهارده يشجّع على القعدة في ساحة الجامعة أو المقهى.`,
          `قريت «${news.titleAr}» في جريدة Alderbrook الصبح مع القهوة.`,
        ] : [
          `${w.en} weather like this makes campus courtyard or the café unbeatable.`,
          `Read "${news.titleEn}" in the Alderbrook Chronicle over coffee this morning.`,
        ],
        tv: ar ? [
          `لقطت شوية من ${tv.ar} امبارح بالليل — كلاسيكيات مبتقدمش.`,
          'لو خلصت شغلك بدري، نعدّي على المطعم نسمع الجوك بوكس شوية.',
        ] : [
          `Caught a bit of ${tv.en} last night — honestly holds up better than expected.`,
          'If you wrap up early, let’s hit the diner and spin a track on the jukebox.',
        ],
        heart: ar ? [
          'اسمعني يا Milo... أنا مقدّر جدًا إن Mira أختك الصغيرة، وعشان كده يهمني دايمًا أكون صريح معاك في أي خطوة.',
          'بالمناسبة، لو شايل همّ كبير لوحدك... الصاحب الحقيقي موجود عشان تشاركه مش تخبّي عنه.',
        ] : [
          'Listen Milo... I really respect that Mira’s your sister, which is why I’ll always be straight with you.',
          'And hey — if you’re carrying something heavy solo, that’s literally what a best friend is for.',
        ],
      },
    };

    const pool = (pools[key] && pools[key][topic]) || pools.lumi_light.casual;
    const line = this.pickNoRepeat(cs, `main_${key}_${topic}`, pool);

    // Lumi's relationship changes are authored effects of shared experiences.
    if (charId === 'roxy') {
      state.relationships.roxy.affection = clampStat((state.relationships.roxy.affection || 0) + (topic === 'heart' ? 5 : 3));
      state.relationships.roxy.trust = clampStat((state.relationships.roxy.trust || 0) + 3);
      if (topic === 'heart') state.relationships.roxy.suspicion = clampStat((state.relationships.roxy.suspicion || 0) - 4);
    } else if (charId === 'mira') {
      state.relationships.mira.closeness = clampStat((state.relationships.mira.closeness || 0) + (topic === 'heart' ? 5 : 3));
      state.relationships.mira.trust = clampStat((state.relationships.mira.trust || 0) + 2);
    } else if (charId === 'luca') {
      state.relationships.luca.loyalty = clampStat((state.relationships.luca.loyalty || 0) + 3);
      state.relationships.luca.trust = clampStat((state.relationships.luca.trust || 0) + (topic === 'heart' ? 5 : 2));
      if (topic === 'heart') state.relationships.luca.mira_courage = clampStat((state.relationships.luca.mira_courage || 0) + 4);
    }
    addNeed(state, 'mood', 4);
    advanceMinutes(10, { skipClosingCheck: true });
    return { text: line };
  },
};

}

export function lumiMainTopics(state) {
  if (!state.facts.lumi_sheltered) return [];
  if (!state.beliefs.milo.knows_alien) return ['casual'];
  return state.narrative.completedEvents.includes('a4_1_definitions_of_love')
    ? ['casual', 'world', 'tv', 'heart']
    : ['casual', 'world', 'tv'];
}
