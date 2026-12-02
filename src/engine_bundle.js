// =========================================================================
// MYGAL v2 (Phase 1) — Core Game Engine
// Phaser 4.2.1 + inkjs 2.2.4 + Web Audio + Bilingual EN/AR RTL
// Phase 1: Needs & Refusal Guards, Mood-Driven Sleep Alarm, Economy/Rent, 9 Locations
// =========================================================================
(function () {
  'use strict';

  const ASSETS = window.MYGAL_ASSETS;
  const INK_SOURCES = window.MYGAL_INK_SOURCES;

  // -----------------------------------------------------------------------
  // 1. LOCALIZATION (EN + AR)
  // -----------------------------------------------------------------------
  const I18N = {
    en: {
      title: 'MYGAL',
      subtitle: 'Different Worlds, Same Couch',
      tagline: 'A cozy retro JRPG & visual-novel romantic comedy',
      newGame: 'New Game',
      continueGame: 'Continue',
      loadGame: 'Load Save',
      endings: 'Endings',
      settings: 'Settings',
      langToggle: 'العربية',
      act: 'Act',
      day: 'Day',
      periods: { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening', night: 'Night' },
      rooms: {
        apartment_living: "Milo's Living Room",
        apartment_bedroom: "Milo's Bedroom",
        apartment_hall: 'Apartment Hallway',
        campus_courtyard: 'Campus Courtyard',
        cafe: 'Neighborhood Café',
        park: 'University Park',
        fast_food_diner: 'Fast-Food Diner',
        corner_mart: 'Corner Mini-Mart',
        gift_shop: 'Gift & Thrift Shop',
      },
      chars: {
        narrator: '',
        milo: 'Milo Moretti',
        roxy: 'Roxy',
        lumi_light: 'Lumi',
        lumi_fire: 'Lumi (Fire)',
        mira: 'Mira Moretti',
        luca: 'Luca Adler',
      },
      hudPhone: 'Phone',
      hudJournal: 'Notes',
      hudTravel: 'Travel',
      hudSave: 'Save',
      hudMenu: 'Menu',
      hudAdvance: 'Wait', giveGiftBtn: 'Gift',
      interactHint: 'Press E / Tap',
      travelTitle: 'Where to go?',
      travelHere: 'Here',
      travelEvent: 'Story Event!',
      close: 'Close',
      backlog: 'Log',
      auto: 'Auto',
      phoneTitle: 'Milo’s Phone',
      phoneMessages: 'Messages',
      phonePromises: 'Promises',
      noPromises: 'No active promises yet.',
      promiseActive: 'Upcoming',
      promiseKept: 'Kept',
      journalTitle: "Milo's Notes, Inventory & Knowledge",
      objectiveLabel: 'Current Intention',
      inventoryLabel: 'Inventory & Rent',
      truthLabel: 'Objective World Truth',
      beliefsLabel: 'Who Believes What',
      memoriesLabel: 'Recent Memories',
      truthAlien: 'Lumi is an adult extraterrestrial shapeshifter (NOT Milo’s cousin, NOT a relative).',
      truthDating: 'Milo & Roxy are dating at the start of the story.',
      beliefLabels: {
        unknown: 'Has not met Lumi yet',
        new_girlfriend: 'Believes Lumi is Milo’s new girlfriend (False cover!)',
        just_guest: 'Knows Lumi is NOT Milo’s girlfriend (Alien truth still secret)',
        alien_friend: 'Knows Lumi is an alien & close friend',
        overseas_cousin: 'Told Lumi is Milo’s “overseas cousin” (False cover!)',
        suspicious_lie: 'Knows the cousin story doesn’t add up',
        known_alien: 'Knows Lumi is an alien',
        suspects_affair: 'Suspects messy relationship drama',
        trusted_guest: 'Trusts Milo that Lumi is a friend in need',
      },
      objectives: {
        a1_1: 'Start your morning in the apartment or check your phone.',
        a1_2: 'Someone is knocking at the apartment living room door this evening — answer it!',
        a1_3: 'Talk to Lumi on the living room sofa to set house rules.',
        a2_1: 'Head to the living room — an energetic visitor is about to arrive!',
        a2_2: 'Meet Mira & Lumi at the University Park for a sunny afternoon outing.',
        a2_3: 'Catch up with Luca at the Neighborhood Café.',
        a2_4: 'Check in with Mira & Lumi back at the apartment living room.',
        mira_1: '[Mira POV] Enjoy the café as Mira and bump into Luca!',
        a3_1: 'Roxy’s flight landed! Head to the apartment living room to welcome her back.',
        a3_2: 'Visit the apartment living room to see how Roxy and Lumi are getting along.',
        a3_3: 'Evening tension in the living room — talk to Roxy and Lumi.',
        a3_4: 'Afternoon in the living room — Mira is calling while Roxy is right there!',
        mira_2: '[Mira POV] Meet Luca in University Park for a pivotal afternoon!',
        a3_5: 'Keep your coffee date with Roxy at the Neighborhood Café!',
        a4_1: 'Talk with Lumi by the living room window tonight.',
        a4_2: 'The honest morning conversation with Roxy & Lumi in the living room.',
        done: 'Story complete! Explore freely, try another route, or view your Ending Gallery.',
      },
      saveTitle: 'Save / Load Game',
      slot: 'Slot',
      autosave: 'Auto-Save',
      emptySlot: 'Empty Slot',
      saveBtn: 'Save',
      loadBtn: 'Load',
      savedToast: 'Game saved!',
      loadedToast: 'Save loaded!',
      settingsTitle: 'Settings',
      musicVol: 'Music Volume',
      sfxVol: 'SFX Volume',
      voiceBlips: 'Character Voice Blips',
      textSpeed: 'Text Speed',
      speeds: { slow: 'Slow', normal: 'Normal', fast: 'Fast', instant: 'Instant' },
      language: 'Language',
      returnTitle: 'Title Screen',
      endingsTitle: 'Ending Gallery',
      lockedEnding: 'Locked — reach this path in Act IV',
      endingMeta: {
        roxy_romance: { title: 'Honest Hearts', sub: 'Roxy Romance — Trust past possessiveness, with Lumi as cherished friend.' },
        lumi_romance: { title: 'Choosing Gravity', sub: 'Lumi Romance — Free, mutual choice and humane closure with Roxy.' },
        chosen_family: { title: 'Different Worlds, Found Family', sub: 'Chosen Family — Lumi belongs without romance pressure.' },
        consensual_triad: { title: 'Different Worlds, Same Couch', sub: 'Consensual Triad — Milo, Roxy & Lumi freely choose each other.' },
        fire_luca: { title: 'The Best Friend Fall', sub: 'Fire Lumi × Luca — Neglecting Light lets Fire sweep Luca away on the night train.' },
        fire_roxy: { title: 'Conquering the Queen', sub: 'Fire Lumi × Roxy — Fire flips Roxy’s jealousy into fascination and steals her away.' },
        fire_mira: { title: 'Wild Summer Escape', sub: 'Fire Lumi × Mira — Fire pulls Mira into a chaotic post-grad road trip.' },
        fire_milo: { title: 'Captive of the Couch', sub: 'Fire Lumi × Milo — Over-appeasing out of fear leaves Milo wrapped around Fire’s finger.' },
      },
      lumiBadge: { light: 'Lumi: Light', flicker: 'Lumi: Flicker', fire: 'Lumi: Fire' },
      engineBadge: (p, i) => `Engine: ${p ? 'Phaser 4' : 'Canvas2D'} • Narrative: ${i ? 'inkjs' : 'Ink-Compat'}`,
      needs: { hunger: 'Food', hydration: 'Drink', rest: 'Rest', mood: 'Mood' },
      refusal: {
        hunger: "I'm way too hungry for that right now—I need to eat at the kitchen, diner, café, or mini-mart first.",
        hydration: "My throat is parched—I should grab water, tea, or a drink before doing anything else.",
        rest: "I'm completely drained—I need to rest at my bed or a quiet park bench first.",
      },
      sleep: {
        title: 'Sleep & Alarm',
        precisionHigh: 'Mood is good — you will wake up right on time.',
        precisionMid: 'Mood is shaky — slight risk of sleeping groggily.',
        precisionLow: 'Mood is low — high risk of oversleeping past Morning!',
        napBtn: 'Short Nap (Next Period, +35 Rest)',
        morningBtn: 'Sleep Until Morning (+78 Rest)',
        wokeOnTime: 'You woke up right on schedule, feeling refreshed!',
        overslept: 'Bad mood gave you a rough night—you overslept straight past Morning into Afternoon!',
      },
      kitchen: {
        title: 'Apartment Kitchen & Fridge',
        cook: 'Cook Home Meal (1 Grocery → +48 Food, +12 Mood)',
        tea: 'Make Tea / Water (Free → +42 Drink, +5 Mood)',
        snack: 'Grab a Snack (1 Snack → +24 Food, +10 Mood)',
        noGroceries: 'Out of groceries! Pick some up at the Corner Mini-Mart.',
        noSnacks: 'Out of snacks! Grab some at the Corner Mini-Mart.',
        cooked: 'Cooked a warm meal at home!',
        drankTea: 'Refreshed with warm tea!',
        ateSnack: 'Quick snack hit the spot!',
      },
      rent: {
        title: 'Mail Slot & Apartment Rent',
        due: (amt, day) => `Weekly Rent: $${amt} • Due Day ${day}`,
        payBtn: (amt) => `Pay Rent ($${amt})`,
        extBtn: 'Ask Landlord for 2-Day Extension (-8 Mood)',
        paidToast: 'Rent paid! Peace of mind restored (+10 Mood).',
        notEnough: 'Not enough cash! Work a shift at the Fast-Food Diner.',
        extToast: 'Landlord granted a 2-day extension.',
        dueBadge: 'Rent Due!',
      },
      shops: {
        dinerTitle: 'Fast-Food Diner Counter',
        martTitle: 'Corner Mini-Mart',
        giftTitle: 'Gift & Thrift Boutique',
        buy: 'Buy',
        noCash: 'Not enough money!',
        bought: 'Purchased!',
        dinerShift: 'Work Quick Diner Shift (+$32, -22 Rest, -18 Drink)',
        shiftDone: 'Shift finished! Earned $32.',
        items: {
          burger: 'Hot Burger Combo ($12 → +52 Food, +28 Drink)',
          soda: 'Chilled Soda ($5 → +40 Drink, +4 Mood)',
          groceries: 'Groceries Pack x2 ($14)',
          drinks: 'Drinks Pack x2 ($8)',
          snacks: 'Favorite Snacks x2 ($10)',
          gift_sweater: 'Cozy Cream Sweater ($32 — Lumi)',
          gift_hairpin: 'Silver Hairpin ($28 — Roxy)',
          gift_coffee: 'Brazilian Coffee Beans ($22 — Luca)',
          gift_comic: 'Retro Comic & Waffle Set ($18 — Mira)',
        },
      },
      phase2: {
        dinerGameTitle: 'Fast-Food Rush (30s)',
        dinerInstr: 'Tap ingredients in exact order to serve customers!',
        served: 'Served',
        timeLeft: 'Time',
        orderLabel: 'Customer Order',
        pcTitle: 'Milo’s Desk PC',
        pcInspect: 'Check Messages & Lecture Notes',
        pcFreelance: 'Start Freelance Gig (Live Quality Meter)',
        pcGameTitle: 'Freelance Deliverable',
        pcInstr: 'Stop the focus needle inside the green/gold zone (4 rounds)!',
        pcStopBtn: 'Lock Quality!',
        pcRound: 'Milestone',
        pcQuality: 'Delivery Quality',
        cafeTitle: 'Neighborhood Café Counter',
        cafeLatte: 'Buy Fresh Latte ($7 → +45 Drink, +10 Mood)',
        cafeCroissant: 'Buy Flaky Croissant ($8 → +32 Food, +8 Mood)',
        cafeShift: 'Work Barista Shift (3-Cup Timing Mini-Game)',
        campusTitle: 'Campus Courtyard & Library',
        campusFlyers: 'Read Campus Flyers',
        campusShift: 'Calm Library Sorting Shift (+$24, -12 Rest, +4 Mood)',
        campusShiftDone: 'Quiet library shift done! Earned $24 (+4 Mood).',
        giveGiftBtn: 'Give Gift',
        giveGiftTitle: 'Give a Gift',
        noGifts: 'You have no gifts yet. Visit the Gift & Thrift Shop!',
        noNpcHere: 'No one is in this room to receive a gift right now.',
        giftTo: 'Give to',
        giftFav: {
          lumi: 'Lumi hugs the cream sweater tightly! "It feels like a warm cloud, Milo!" (+Stability, +Trust)',
          roxy: 'Roxy clips the silver hairpin in, hiding a genuine smile. "Okay... you actually have good taste." (+Affection, -Suspicion)',
          luca: 'Luca grins, smelling the Brazilian roast. "Now this is real coffee, man. Thanks!" (+Loyalty, +Trust)',
          mira: 'Mira gasps with delight! "Waffles AND this comic?! Best big bro ever!" (+Closeness, +Trust)',
        },
        giftNice: 'They loved the thoughtful surprise! (+Affection, +Mood)',
      },
      interactLabels: {
        sofa: 'Sofa',
        tv: 'TV',
        kitchen: 'Kitchen & Fridge',
        window: 'Window',
        bookshelf: 'Bookshelf',
        bed: 'Bed (Sleep & Alarm)',
        pc: 'Desk PC',
        mail_slot: 'Mail & Rent Bill',
        door_bedroom: 'To Bedroom',
        door_living: 'To Living Room',
        door_hall: 'To Hallway',
        door_city: 'City Map / Leave',
        notice_board: 'Notice Board',
        cafe_counter: 'Café Counter',
        park_bench: 'Park Bench (Rest)',
        diner_counter: 'Diner Counter & Shift',
        mart_counter: 'Mini-Mart Checkout',
        gift_counter: 'Gift Shop Counter',
      },
    },
    ar: {
      title: 'MYGAL',
      subtitle: 'عوالم مختلفة، الأريكة نفسها',
      tagline: 'كوميديا رومانسية دافئة بأسلوب JRPG الكلاسيكي والرواية البصرية',
      newGame: 'لعبة جديدة',
      continueGame: 'متابعة اللعب',
      loadGame: 'تحميل حفظ',
      endings: 'النهايات',
      settings: 'الإعدادات',
      langToggle: 'English',
      act: 'الفصل',
      day: 'اليوم',
      periods: { morning: 'الصباح', afternoon: 'العصر', evening: 'المساء', night: 'الليل' },
      rooms: {
        apartment_living: 'غرفة معيشة Milo',
        apartment_bedroom: 'غرفة نوم Milo',
        apartment_hall: 'مدخل الشقة',
        campus_courtyard: 'ساحة الجامعة',
        cafe: 'مقهى الحي',
        park: 'حديقة الجامعة',
        fast_food_diner: 'مطعم الوجبات السريعة',
        corner_mart: 'بقالة الحي',
        gift_shop: 'متجر الهدايا والكتب',
      },
      chars: {
        narrator: '',
        milo: 'Milo Moretti',
        roxy: 'Roxy',
        lumi_light: 'Lumi',
        lumi_fire: 'Lumi (Fire)',
        mira: 'Mira Moretti',
        luca: 'Luca Adler',
      },
      hudPhone: 'الهاتف',
      hudJournal: 'المفكرة',
      hudTravel: 'التنقل',
      hudSave: 'حفظ',
      hudMenu: 'القائمة',
      hudAdvance: 'انتظار', giveGiftBtn: 'هدية',
      interactHint: 'اضغط E / تفاعل',
      travelTitle: 'إلى أين تذهب؟',
      travelHere: 'أنت هنا',
      travelEvent: 'حدث قصة!',
      close: 'إغلاق',
      backlog: 'السجل',
      auto: 'تلقائي',
      phoneTitle: 'هاتف ميلو',
      phoneMessages: 'الرسائل',
      phonePromises: 'الوعود',
      noPromises: 'لا توجد وعود نشطة حاليًا.',
      promiseActive: 'قادم',
      promiseKept: 'تم الوفاء به',
      journalTitle: 'مفكرة ميلو، الحقيبة وسجل المعرفة',
      objectiveLabel: 'الهدف الحالي',
      inventoryLabel: 'المقتنيات والإيجار',
      truthLabel: 'الحقيقة الموضوعية للعالم',
      beliefsLabel: 'من يعتقد ماذا',
      memoriesLabel: 'ذاكرة المواقف الأخيرة',
      truthAlien: 'لومي فضائية بالغة متغيرة الشكل (ليست ابنة عم ميلو ولا قريبته أبدًا).',
      truthDating: 'ميلو وروكسي مرتبطان بالفعل عند بداية القصة.',
      beliefLabels: {
        unknown: 'لم يلتقِ بلومي بعد',
        new_girlfriend: 'تعتقد أن لومي حبيبة ميلو الجديدة (تغطية غير حقيقية!)',
        just_guest: 'تعلم أن لومي ليست حبيبة ميلو (السر الفضائي ما زال مخفيًا)',
        alien_friend: 'تعلم أن لومي فضائية وصديقة مقربة',
        overseas_cousin: 'قيل لها إن لومي «ابنة عم من الخارج» (كذبة تغطية!)',
        suspicious_lie: 'تشك بشدة أن قصة ابنة العم غير حقيقية',
        known_alien: 'تعلم أن لومي فضائية',
        suspects_affair: 'يشك بوجود مشكلة عاطفية معقدة',
        trusted_guest: 'يثق بميلو أن لومي صديقة تحتاج مساعدة',
      },
      objectives: {
        a1_1: 'ابدأ صباحك في الشقة وتفقد هاتفك.',
        a1_2: 'هناك طرق خفيف على باب الشقة هذا المساء — افتح الباب!',
        a1_3: 'تحدث مع لومي على الأريكة لتنظيم قواعد المنزل.',
        a2_1: 'توجه إلى غرفة المعيشة — هناك زائرة نشيطة على وشك الوصول!',
        a2_2: 'التقِ بميرا ولومي في حديقة الجامعة لنزهة بعد الظهر.',
        a2_3: 'قابل لوكا في مقهى الحي.',
        a2_4: 'عد إلى غرفة المعيشة للتحدث مع ميرا ولومي.',
        mira_1: '[اللعب بميرا] استمتع في مقهى الحي بشخصية ميرا وتقابل مع لوكا!',
        a3_1: 'وصلت رحلة روكسي! توجه لغرفة المعيشة للترحيب بها.',
        a3_2: 'تفقد غرفة المعيشة لترى كيف تنسجم روكسي مع لومي.',
        a3_3: 'توتر مسائي في غرفة المعيشة — تحدث مع روكسي ولومي.',
        a3_4: 'ميرا تتصل هاتفيًا بينما روكسي في غرفة المعيشة!',
        mira_2: '[اللعب بميرا] التقي بلوكا في حديقة الجامعة في عصرٍ حاسم!',
        a3_5: 'التزم بموعد القهوة مع روكسي في مقهى الحي!',
        a4_1: 'تحدث مع لومي بجانب نافذة غرفة المعيشة ليلًا.',
        a4_2: 'الحوار الصادق الصباحي مع روكسي ولومي في غرفة المعيشة.',
        done: 'اكتملت القصة! يمكنك التجول بحرية أو إعادة اللعب لفتح نهايات أخرى.',
      },
      saveTitle: 'حفظ وتحميل اللعبة',
      slot: 'خانة',
      autosave: 'حفظ تلقائي',
      emptySlot: 'خانة فارغة',
      saveBtn: 'حفظ',
      loadBtn: 'تحميل',
      savedToast: 'تم حفظ اللعبة!',
      loadedToast: 'تم تحميل الحفظ!',
      settingsTitle: 'الإعدادات',
      musicVol: 'مستوى الموسيقى',
      sfxVol: 'المؤثرات الصوتية',
      voiceBlips: 'نبرات أصوات الشخصيات',
      textSpeed: 'سرعة النص',
      speeds: { slow: 'بطيء', normal: 'عادي', fast: 'سريع', instant: 'فوري' },
      language: 'اللغة',
      returnTitle: 'الشاشة الرئيسية',
      endingsTitle: 'معرض النهايات',
      lockedEnding: 'مغلقة — افتح هذا المسار في الفصل الرابع',
      endingMeta: {
        roxy_romance: { title: 'قلوب صادقة', sub: 'مسار روكسي — ثقة حقيقية تتجاوز التملك، مع بقاء لومي صديقة عزيزة.' },
        lumi_romance: { title: 'اختيار الجاذبية', sub: 'مسار لومي — اختيار حر متبادل ووداع إنساني محترم مع روكسي.' },
        chosen_family: { title: 'عوالم مختلفة، عائلة مختارة', sub: 'نهاية الصداقة — انتماء لومي لعائلة دافئة دون ضغط رومانسي.' },
        consensual_triad: { title: 'عوالم مختلفة، الأريكة نفسها', sub: 'العلاقة الثلاثية التوافقية — اختيار حر ومتبادل بين ميلو وروكسي ولومي.' },
        fire_luca: { title: 'سقوط الصديق', sub: 'فاير لومي × لوكا — إهمال لايت جعل فاير تسحر لوكا وتسافر معه بقطار الليل.' },
        fire_roxy: { title: 'انقلاب الملكة', sub: 'فاير لومي × روكسي — قلبت فاير غيرة روكسي إلى افتتان وسافرت معها.' },
        fire_mira: { title: 'صيف متمرد', sub: 'فاير لومي × ميرا — جذبت فاير ميرا في رحلة صيفية متمردة فوضوية.' },
        fire_milo: { title: 'أسير الأريكة', sub: 'فاير لومي × ميلو — الإفراط في الإرضاء خوفًا من فاير جعلك أسيرها المفضل.' },
      },
      lumiBadge: { light: 'لومي: لايت', flicker: 'لومي: وميض', fire: 'لومي: فاير' },
      engineBadge: (p, i) => `المحرك: ${p ? 'Phaser 4' : 'Canvas2D'} • القصة: ${i ? 'inkjs' : 'Ink-Compat'}`,
      needs: { hunger: 'الأكل', hydration: 'الشرب', rest: 'الراحة', mood: 'المزاج' },
      refusal: {
        hunger: 'أنا جائع جدًا الآن! أحتاج للأكل في المطبخ أو مطعم الوجبات السريعة أو البقالة أولًا.',
        hydration: 'أشعر بعطش شديد—لازم أشرب ماء أو شاي أو مشروب قبل أي نشاط آخر.',
        rest: 'أنا مرهق تمامًا—أحتاج للراحة على السرير أو مقعد الحديقة أولًا.',
      },
      sleep: {
        title: 'النوم ومنبّه الاستيقاظ',
        precisionHigh: 'مزاجك جيد — ستستيقظ في الميعاد المحدد بالضبط.',
        precisionMid: 'مزاجك متقلب — هناك احتمال بسيط للاستيقاظ متأخرًا.',
        precisionLow: 'مزاجك سيئ — خطر كبير أن يفوتك موعد الصباح!',
        napBtn: 'قيلولة قصيرة (الفترة التالية، +35 راحة)',
        morningBtn: 'نوم كامل حتى الصباح (+78 راحة)',
        wokeOnTime: 'استيقظت في الميعاد تمامًا بنشاط وراحة!',
        overslept: 'سوء المزاج سبّب لك أرقًا ونومًا ثقيلًا—فاتك الصباح واستيقظت في العصر!',
      },
      kitchen: {
        title: 'مطبخ وثلاجة الشقة',
        cook: 'طبخ وجبة منزلية (1 بقالة ← +48 أكل، +12 مزاج)',
        tea: 'تحضير شاي / ماء (مجاني ← +42 شرب، +5 مزاج)',
        snack: 'وجبة خفيفة (1 سناك ← +24 أكل، +10 مزاج)',
        noGroceries: 'نفدت البقالة! اشترِ مكونات من بقالة الحي.',
        noSnacks: 'نفدت السناكس! يمكنك شراؤها من بقالة الحي.',
        cooked: 'طبخت وجبة دافئة في البيت!',
        drankTea: 'انتعشت بكوب شاي دافئ!',
        ateSnack: 'وجبة خفيفة لذيذة!',
      },
      rent: {
        title: 'صندوق البريد وإيجار الشقة',
        due: (amt, day) => `الإيجار الأسبوعي: $${amt} • مستحق يوم ${day}`,
        payBtn: (amt) => `دفع الإيجار ($${amt})`,
        extBtn: 'طلب مهلة يومين من المالك (-8 مزاج)',
        paidToast: 'تم دفع الإيجار! راحة بال تامة (+10 مزاج).',
        notEnough: 'الرصيد غير كافٍ! اعمل نوبة في مطعم الوجبات السريعة.',
        extToast: 'وافق المالك على مهلة يومين إضافيين.',
        dueBadge: 'الإيجار مستحق!',
      },
      shops: {
        dinerTitle: 'كاونتر مطعم الوجبات السريعة',
        martTitle: 'بقالة الحي',
        giftTitle: 'متجر الهدايا والكتب',
        buy: 'شراء',
        noCash: 'لا تملك نقودًا كافية!',
        bought: 'تم الشراء!',
        dinerShift: 'نوبة عمل سريعة (+$32، -22 راحة، -18 شرب)',
        shiftDone: 'انتهت النوبة! ربحت $32.',
        items: {
          burger: 'وجبة برجر ساخنة ($12 ← +52 أكل، +28 شرب)',
          soda: 'مشروب بارد ($5 ← +40 شرب، +4 مزاج)',
          groceries: 'مكونات طبخ ×2 ($14)',
          drinks: 'مشروبات ×2 ($8)',
          snacks: 'سناكس مفضلة ×2 ($10)',
          gift_sweater: 'كنزة كريمية دافئة ($32 — للومي)',
          gift_hairpin: 'مشبك شعر فضي ($28 — لروكسي)',
          gift_coffee: 'بن برازيلي فاخر ($22 — للوكا)',
          gift_comic: 'قصة مصورة وقسيمة وافل ($18 — لميرا)',
        },
      },
      phase2: {
        dinerGameTitle: 'نوبة مطعم الوجبات السريعة (30 ثانية)',
        dinerInstr: 'اضغط المكونات بالترتيب الصحيح لتسليم طلبات الزبائن!',
        served: 'الطلبات المنجزة',
        timeLeft: 'الوقت',
        orderLabel: 'طلب الزبون',
        pcTitle: 'حاسوب مكتب ميلو',
        pcInspect: 'تفقّد الملاحظات والمحاضرات',
        pcFreelance: 'ابدأ مهمة عمل حر (مؤشر جودة التسليم)',
        pcGameTitle: 'مشروع العمل الحر',
        pcInstr: 'أوقف المؤشر داخل المنطقة الخضراء/الذهبية (4 مراحل)!',
        pcStopBtn: 'تثبيت الجودة!',
        pcRound: 'المرحلة',
        pcQuality: 'جودة التسليم',
        cafeTitle: 'كاونتر مقهى الحي',
        cafeLatte: 'شراء لاتيه طازج ($7 ← +45 شرب، +10 مزاج)',
        cafeCroissant: 'شراء كرواسون مقرمش ($8 ← +32 أكل، +8 مزاج)',
        cafeShift: 'نوبة باريستا سريعة (ميني-جيم ضبط الصب)',
        campusTitle: 'ساحة الجامعة والمكتبة',
        campusFlyers: 'قراءة إعلانات الجامعة',
        campusShift: 'نوبة ترتيب المكتبة الهادئة (+$24، -12 راحة، +4 مزاج)',
        campusShiftDone: 'انتهت نوبة المكتبة الهادئة! ربحت $24 (+4 مزاج).',
        giveGiftBtn: 'إهداء',
        giveGiftTitle: 'تقديم هدية',
        noGifts: 'لا تملك هدايا بعد. زر متجر الهدايا والكتب!',
        noNpcHere: 'لا يوجد أحد في هذه الغرفة حاليًا لتقديم هدية له.',
        giftTo: 'تقديم إلى',
        giftFav: {
          lumi: 'تحتضن لومي الكنزة الكريمية بسعادة: «ملمسها كالغيمة يا Milo!» (+استقرار، +ثقة)',
          roxy: 'تثبّت روكسي المشبك الفضي وتخفي ابتسامة صادقة: «حسنًا... ذوقك رائع فعلًا.» (+محبة، -شك)',
          luca: 'يبتسم لوكا وهو يشم رائحة البن البرازيلي: «هذه قهوة حقيقية يا صاحبي، شكرًا!» (+ولاء، +ثقة)',
          mira: 'تشهق ميرا بحماس: «وافل وهذه القصة المصورة؟! أفضل أخ كبير!» (+قرب، +ثقة)',
        },
        giftNice: 'أعجبتهم اللفتة اللطيفة جدًا! (+محبة، +مزاج)',
      },
      interactLabels: {
        sofa: 'الأريكة',
        tv: 'التلفاز',
        kitchen: 'المطبخ والثلاجة',
        window: 'النافذة',
        bookshelf: 'مكتبة الكتب',
        bed: 'السرير (النوم والمنبه)',
        pc: 'حاسوب المكتب',
        mail_slot: 'البريد وفاتورة الإيجار',
        door_bedroom: 'إلى غرفة النوم',
        door_living: 'إلى غرفة المعيشة',
        door_hall: 'إلى المدخل',
        door_city: 'خريطة المدينة / خروج',
        notice_board: 'لوحة الإعلانات',
        cafe_counter: 'طاولة القهوة',
        park_bench: 'مقعد الحديقة (راحة)',
        diner_counter: 'كاونتر المطعم والعمل',
        mart_counter: 'كاشير البقالة',
        gift_counter: 'كاونتر الهدايا',
      },
    },
  };

  // -----------------------------------------------------------------------
  // 2. AUTHORITATIVE GAME STATE (v2 with automatic v1 migration)
  // -----------------------------------------------------------------------
  const STORAGE_KEY_PREFIX = 'mygal_save_v1_';
  const META_KEY = 'mygal_meta_v1';

  function loadMeta() {
    try {
      const raw = localStorage.getItem(META_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return {
      unlockedEndings: [],
      settings: { lang: 'en', textSpeed: 'normal', musicVol: 0.45, sfxVol: 0.7, voiceBlips: true },
    };
  }
  function saveMeta() { try { localStorage.setItem(META_KEY, JSON.stringify(meta)); } catch (_) {} }
  let meta = loadMeta();

  function createInitialState() {
    return {
      schema: 'mygal.save.v2',
      clock: { day: 1, period: 'morning', minutes: 510, act: 1 },
      world: { room: 'apartment_living', miloX: 372, miloY: 225, miloFacing: 'down', activePov: 'milo' },
      needs: { hunger: 82, hydration: 84, rest: 88, mood: 75 },
      npcNeeds: { lumi: { energy: 78, hunger: 76, social: 62, curiosity: 74 }, roxy: { energy: 70, hunger: 75, social: 55, curiosity: 68 }, mira: { energy: 90, hunger: 65, social: 52, curiosity: 85 }, luca: { energy: 80, hunger: 74, social: 66, curiosity: 72 } },
      economy: { money: 140, rentDueDay: 4, rentAmount: 90, rentPaidCount: 0 },
      inventory: { groceries: 2, drinks: 2, snacks: 1, gifts: [] },
      memories: [],
      facts: {
        lumi_species: 'alien',
        lumi_relation_to_milo: 'none',
        milo_dating_roxy_at_start: true,
        roxy_away: true,
        lumi_sheltered: false,
        milo_knows_alien: false, lumi_house_rules_done: false, mira_visited: false, fire_escalated_luca: false, fire_escalated_roxy: false, fire_escalated_mira: false, over_appeased_lumi: false,
        mira_visiting: false,
        mira_voluntarily_left: false,
        roxy_returned: false,
        roxy_date_kept: false,
        mira_luca_dating: false,
      },
      beliefs: {
        mira: { lumi_relation: 'unknown', knows_alien: false, girlfriend_corrected: false },
        roxy: { lumi_relation: 'unknown', knows_alien: false, cousin_challenged: false },
        luca: { lumi_relation: 'unknown', knows_alien: false, disclosed_crush_to_milo: false },
      },
      relationships: {
        roxy: { affection: 65, trust: 60, suspicion: 15, jealousy: 30 },
        lumi: { affection: 40, trust: 40, comfort: 45 },
        mira: { closeness: 80, trust: 75 },
        luca: { loyalty: 85, trust: 80, mira_courage: 30 },
        roxy_lumi: { rapport: 20 },
      },
      lumi: { state: 'light', restraint: 80, stability: 72 },
      promises: [],
      phone: {
        unread: 2,
        replied: {},
        threads: {
          roxy: [{ id: 'r1', from: 'roxy', en: "Don't live on cold pizza while I'm away on my trip, okay? Miss you already.", ar: 'لا تعش على البيتزا الباردة أثناء رحلتي، حسنًا؟ اشتقت إليك بالفعل.' }],
          luca: [{ id: 'l1', from: 'luca', en: "Coffee at the café or courtyard later? And yes, I know you haven't started the reading.", ar: 'قهوة في المقهى أم في ساحة الجامعة لاحقًا؟ ونعم، أعرف أنك لم تبدأ القراءة بعد.', replies: [{ id: 'l1_a', en: 'On my way soon—save me a seat!', ar: 'قادم قريبًا—احجز لي مقعدًا!', replyEn: 'Deal. Espresso is on standby.', replyAr: 'اتفقنا. الإسبريسو جاهز.', eff: 'luca_pos' }, { id: 'l1_b', en: 'Swamped with errands, catch you tonight?', ar: 'مشغول بمشاوير، نتقابل مساءً؟', replyEn: 'No worries, text me when you are free.', replyAr: 'لا مشكلة، راسلني حين تفرغ.', eff: 'luca_neu' }] }],
          mira: [{ id: 'm1', from: 'mira', en: 'Graduated!! Might crash at your place this week if your fridge has actual food!', ar: 'تخرجت!! قد أزورك هذا الأسبوع إن كانت ثلاجتك تحتوي طعامًا حقيقيًا!', replies: [{ id: 'm1_a', en: 'Congrats sis! Stocking the fridge for you!', ar: 'مبروك يا أختي! سأملأ الثلاجة لكِ!', replyEn: 'YESS! Best big bro!!', replyAr: 'ياااس! أفضل أخ كبير!!', eff: 'mira_pos' }, { id: 'm1_b', en: 'Only if you bring Mom’s lasagna!', ar: 'فقط لو أحضرتِ لازانيا أمي!', replyEn: 'Haha, no promises, I might eat it on the way!', replyAr: 'هاها، لا أعدك، قد آكلها في الطريق!', eff: 'mira_pos' }] }],
          lumi: [],
        },
      },
      narrative: { completedEvents: [], backlog: [] },
    };
  }

  // Saves are JSON data. Fill known missing or wrong-shaped fields without
  // merging arrays by index or losing newer optional subsystem data.
  function mergeSaveDefaults(defaults, saved) {
    const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
    const safeKey = (key) => !['__proto__', 'constructor', 'prototype'].includes(key);
    function copy(value) {
      if (Array.isArray(value)) return value.map(copy);
      if (isRecord(value)) return Object.fromEntries(Object.entries(value).filter(([key]) => safeKey(key)).map(([key, item]) => [key, copy(item)]));
      return value;
    }
    if (Array.isArray(defaults)) return copy(Array.isArray(saved) ? saved : defaults);
    if (isRecord(defaults)) {
      const incoming = isRecord(saved) ? saved : {};
      const result = copy(incoming);
      for (const [key, value] of Object.entries(defaults)) {
        result[key] = mergeSaveDefaults(value, Object.hasOwn(incoming, key) ? incoming[key] : undefined);
      }
      return result;
    }
    return typeof saved === typeof defaults && (typeof saved !== 'number' || Number.isFinite(saved)) ? saved : defaults;
  }

  function migrateState(loaded) {
    if (!loaded || typeof loaded !== 'object' || Array.isArray(loaded)) throw new TypeError('Invalid save state');
    const base = createInitialState();
    const s = mergeSaveDefaults(base, loaded);
    s.schema = base.schema;
    // Old saves used a day period rather than minutes. Preserve their time of day.
    if (!Number.isFinite(loaded.clock?.minutes)) {
      const minutesByPeriod = { morning: 510, afternoon: 810, evening: 1080, night: 1290 };
      s.clock.minutes = minutesByPeriod[s.clock.period] ?? base.clock.minutes;
    }
    s.clock.minutes = ((Math.round(s.clock.minutes) % 1440) + 1440) % 1440;
    s.clock.period = periodFromMinutes(s.clock.minutes);
    if (!['light', 'flicker', 'fire'].includes(s.lumi.state)) s.lumi.state = base.lumi.state;
    // Objective facts are invariant; character cover stories remain in beliefs.
    s.facts.lumi_species = base.facts.lumi_species;
    s.facts.lumi_relation_to_milo = base.facts.lumi_relation_to_milo;
    return s;
  }

  let state = createInitialState();
  function t(key) { return I18N[meta.settings.lang][key]; }
  function clampStat(v) { return Math.max(0, Math.min(100, Math.round(v))); }
  function addNeed(key, delta) { state.needs[key] = clampStat((state.needs[key] || 0) + delta); }
  function addMemory(tag) { if (!state.memories.includes(tag)) state.memories.push(tag); }

  // Issue #1: Action Refusal Guards (never blocks need-fulfilling actions!)
  function checkNeedGuard(category, destRoom = null) {
    const foodRooms = ['apartment_living', 'fast_food_diner', 'corner_mart', 'cafe', 'apartment_hall'];
    const drinkRooms = ['apartment_living', 'cafe', 'corner_mart', 'fast_food_diner', 'apartment_hall'];
    const restRooms = ['apartment_bedroom', 'apartment_living', 'park', 'apartment_hall'];

    if (state.needs.hunger <= 20 && category !== 'food' && (!destRoom || !foodRooms.includes(destRoom))) {
      UI.toast(t('refusal').hunger);
      return false;
    }
    if (state.needs.hydration <= 20 && category !== 'drink' && (!destRoom || !drinkRooms.includes(destRoom))) {
      UI.toast(t('refusal').hydration);
      return false;
    }
    if (state.needs.rest <= 20 && category !== 'rest' && (!destRoom || !restRooms.includes(destRoom))) {
      UI.toast(t('refusal').rest);
      return false;
    }
    return true;
  }

  // -----------------------------------------------------------------------
  // 3. PROCEDURAL WEB AUDIO ENGINE
  // -----------------------------------------------------------------------
  const AudioEngine = {
    ctx: null, currentMood: null, loopTimer: null, stepIdx: 0, unlocked: false,
    init() {
      if (this.unlocked) return;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        if (this.ctx.state === 'suspended') this.ctx.resume();
        this.unlocked = true;
        if (this.currentMood) this.startMusicLoop(this.currentMood);
      } catch (_) {}
    },
    playTone(freq, dur, type = 'triangle', vol = 0.08, delay = 0) {
      if (!this.ctx || vol <= 0.001) return;
      try {
        const now = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type; osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(vol, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(now); osc.stop(now + dur + 0.03);
      } catch (_) {}
    },
    playSfx(name) {
      const v = meta.settings.sfxVol * 0.14;
      if (!this.ctx || v <= 0.001) return;
      if (name === 'step') this.playTone(120 + Math.random() * 25, 0.05, 'sine', v * 0.35);
      else if (name === 'ui') { this.playTone(540, 0.07, 'triangle', v * 0.6); this.playTone(720, 0.08, 'triangle', v * 0.4, 0.04); }
      else if (name === 'door') { this.playTone(190, 0.09, 'triangle', v * 0.7); this.playTone(145, 0.12, 'sine', v * 0.5, 0.07); }
      else if (name === 'phone') { this.playTone(660, 0.09, 'sine', v * 0.7); this.playTone(880, 0.12, 'sine', v * 0.7, 0.1); }
      else if (name === 'lumi_flicker') [523, 659, 784, 1046].forEach((f, i) => this.playTone(f, 0.22, 'sine', v * 0.55, i * 0.06));
    },
    playBlip(speaker) {
      if (!meta.settings.voiceBlips || !this.ctx) return;
      const v = meta.settings.sfxVol * 0.045;
      if (v <= 0.001) return;
      const base = { milo: 250, roxy: 390, lumi_light: 470, lumi_fire: 330, mira: 440, luca: 215 }[speaker] || 300;
      this.playTone(base + (Math.random() * 28 - 14), 0.045, 'triangle', v);
    },
    setMusic(mood) { if (this.currentMood === mood) return; this.currentMood = mood; if (this.unlocked) this.startMusicLoop(mood); },
    startMusicLoop(mood) {
      if (this.loopTimer) clearInterval(this.loopTimer);
      const motifs = {
        home: [261.6, 329.6, 392.0, 493.9, 293.7, 349.2, 440.0, 523.3],
        cafe: [220.0, 261.6, 329.6, 392.0, 246.9, 293.7, 370.0, 440.0],
        campus: [293.7, 370.0, 440.0, 554.4, 329.6, 392.0, 493.9, 587.3],
        park: [261.6, 329.6, 392.0, 523.3, 349.2, 440.0, 523.3, 659.3],
        roxy: [246.9, 293.7, 370.0, 466.2, 220.0, 277.2, 329.6, 415.3],
        lumi_light: [329.6, 392.0, 493.9, 659.3, 392.0, 493.9, 587.3, 784.0],
        lumi_fire: [220.0, 261.6, 311.1, 392.0, 233.1, 293.7, 349.2, 466.2],
        mira: [293.7, 370.0, 440.0, 587.3, 329.6, 440.0, 493.9, 659.3],
        quiet_night: [196.0, 246.9, 293.7, 392.0, 220.0, 261.6, 329.6, 392.0],
      };
      const notes = motifs[mood] || motifs.home;
      this.stepIdx = 0;
      this.loopTimer = setInterval(() => {
        if (!this.ctx || meta.settings.musicVol <= 0.01) return;
        const n = notes[this.stepIdx % notes.length];
        const v = meta.settings.musicVol * 0.045;
        this.playTone(n, 0.72, 'sine', v);
        if (this.stepIdx % 4 === 0) this.playTone(n / 2, 1.3, 'triangle', v * 0.7);
        this.stepIdx++;
      }, 680);
    },
  };

  // -----------------------------------------------------------------------
  // 4. INK ENGINE BRIDGE (inkjs 2.2.4 + offline fallback)
  // -----------------------------------------------------------------------
  const InkBridge = {
    usingInkjs: false, stories: { en: null, ar: null }, fallbackKnots: { en: null, ar: null }, activeSession: null,
    init() {
      if (typeof window.inkjs !== 'undefined' && window.inkjs.Compiler) {
        try {
          this.stories.en = new window.inkjs.Compiler(INK_SOURCES.en).Compile();
          this.stories.ar = new window.inkjs.Compiler(INK_SOURCES.ar).Compile();
          this.usingInkjs = true;
        } catch (err) { this.usingInkjs = false; }
      }
      if (!this.usingInkjs) {
        this.fallbackKnots.en = this.parseFallbackInk(INK_SOURCES.en);
        this.fallbackKnots.ar = this.parseFallbackInk(INK_SOURCES.ar);
      }
    },
    parseFallbackInk(src) {
      const knots = {}; let current = null;
      for (const raw of src.split('\n')) {
        const line = raw.trim();
        if (!line || line.startsWith('//') || line.startsWith('VAR ') || line.startsWith('->')) continue;
        const m = line.match(/^===\s*(\w+)\s*===$/);
        if (m) { current = m[1]; knots[current] = []; continue; }
        if (current) knots[current].push(raw);
      }
      return knots;
    },
    syncVarsToStory(story) {
      const v = story.variablesState;
      v['act'] = state.clock.act; v['day'] = state.clock.day; v['lumi_state'] = state.lumi.state;
      v['mira_knows_alien'] = state.beliefs.mira.knows_alien; v['mira_gf_corrected'] = state.beliefs.mira.girlfriend_corrected;
      v['roxy_believes_cousin'] = state.beliefs.roxy.lumi_relation === 'overseas_cousin'; v['roxy_cousin_challenged'] = state.beliefs.roxy.cousin_challenged;
      v['roxy_knows_alien'] = state.beliefs.roxy.knows_alien; v['luca_knows_alien'] = state.beliefs.luca.knows_alien;
      v['luca_disclosed_crush'] = state.beliefs.luca.disclosed_crush_to_milo; v['mira_luca_dating'] = state.facts.mira_luca_dating;
      v['roxy_date_kept'] = state.facts.roxy_date_kept; v['roxy_affection'] = state.relationships.roxy.affection;
      v['roxy_trust'] = state.relationships.roxy.trust; v['lumi_affection'] = state.relationships.lumi.affection;
      v['lumi_trust'] = state.relationships.lumi.trust; v['lumi_comfort'] = state.relationships.lumi.comfort; v['roxy_lumi_rapport'] = state.relationships.roxy_lumi.rapport;
      v['lumi_stability'] = state.lumi.stability; v['mood'] = state.needs.mood; v['hunger'] = state.needs.hunger; v['rest'] = state.needs.rest;
      v['lumi_sheltered'] = Boolean(state.facts.lumi_sheltered); v['lumi_house_rules_done'] = Boolean(state.facts.lumi_house_rules_done);
      v['mira_visited'] = Boolean(state.facts.mira_visited); v['roxy_returned'] = Boolean(state.facts.roxy_returned);
      v['fire_escalated_luca'] = Boolean(state.facts.fire_escalated_luca); v['fire_escalated_roxy'] = Boolean(state.facts.fire_escalated_roxy);
      v['fire_escalated_mira'] = Boolean(state.facts.fire_escalated_mira); v['over_appeased_lumi'] = Boolean(state.facts.over_appeased_lumi);
      for (const mKey of ['mem_overslept','mem_overslept_roxy_date','mem_gave_sweater_lumi','mem_gave_hairpin_roxy','mem_gave_coffee_luca','mem_gave_comic_mira','mem_cooked_home','mem_worked_diner','mem_freelance_great']) {
        v[mKey] = state.memories.includes(mKey);
      }
    },
    evalCond(expr) {
      const ctx = {
        act: state.clock.act, day: state.clock.day, lumi_state: state.lumi.state,
        mira_knows_alien: state.beliefs.mira.knows_alien, mira_gf_corrected: state.beliefs.mira.girlfriend_corrected,
        roxy_believes_cousin: state.beliefs.roxy.lumi_relation === 'overseas_cousin', roxy_cousin_challenged: state.beliefs.roxy.cousin_challenged,
        roxy_knows_alien: state.beliefs.roxy.knows_alien, luca_knows_alien: state.beliefs.luca.knows_alien,
        luca_disclosed_crush: state.beliefs.luca.disclosed_crush_to_milo, mira_luca_dating: state.facts.mira_luca_dating,
        roxy_date_kept: state.facts.roxy_date_kept, roxy_affection: state.relationships.roxy.affection,
        roxy_trust: state.relationships.roxy.trust, lumi_affection: state.relationships.lumi.affection,
        lumi_trust: state.relationships.lumi.trust, lumi_comfort: state.relationships.lumi.comfort, roxy_lumi_rapport: state.relationships.roxy_lumi.rapport,
        lumi_stability: state.lumi.stability, mood: state.needs.mood, hunger: state.needs.hunger, rest: state.needs.rest,
        lumi_sheltered: Boolean(state.facts.lumi_sheltered), lumi_house_rules_done: Boolean(state.facts.lumi_house_rules_done),
        mira_visited: Boolean(state.facts.mira_visited), roxy_returned: Boolean(state.facts.roxy_returned),
        fire_escalated_luca: Boolean(state.facts.fire_escalated_luca), fire_escalated_roxy: Boolean(state.facts.fire_escalated_roxy),
        fire_escalated_mira: Boolean(state.facts.fire_escalated_mira), over_appeased_lumi: Boolean(state.facts.over_appeased_lumi),
        mem_overslept: state.memories.includes('mem_overslept'), mem_overslept_roxy_date: state.memories.includes('mem_overslept_roxy_date'),
        mem_gave_sweater_lumi: state.memories.includes('mem_gave_sweater_lumi'), mem_gave_hairpin_roxy: state.memories.includes('mem_gave_hairpin_roxy'),
        mem_gave_coffee_luca: state.memories.includes('mem_gave_coffee_luca'), mem_gave_comic_mira: state.memories.includes('mem_gave_comic_mira'),
        mem_cooked_home: state.memories.includes('mem_cooked_home'), mem_worked_diner: state.memories.includes('mem_worked_diner'),
        mem_freelance_great: state.memories.includes('mem_freelance_great'),
      };
      const jsExpr = expr.replace(/\band\b/g, '&&').replace(/\bor\b/g, '||').replace(/\bnot\s+/g, '!');
      try { return Boolean(Function(...Object.keys(ctx), `return (${jsExpr});`)(...Object.values(ctx))); } catch (_) { return false; }
    },
    startKnot(knotId) {
      const lang = meta.settings.lang;
      if (this.usingInkjs) {
        const story = this.stories[lang]; this.syncVarsToStory(story); story.ChoosePathString(knotId);
        this.activeSession = { mode: 'inkjs', story };
      } else {
        this.activeSession = { mode: 'fallback', lines: (this.fallbackKnots[lang] || {})[knotId] || [], idx: 0, pendingChoices: [], knotId };
      }
    },
    nextStep() {
      if (!this.activeSession) return { done: true };
      if (this.activeSession.mode === 'inkjs') {
        const story = this.activeSession.story;
        while (story.canContinue) {
          const text = (story.Continue() || '').trim();
          const tags = story.currentTags || [];
          if (text || tags.length) return { done: false, text, tags, choices: [] };
        }
        if (story.currentChoices && story.currentChoices.length > 0) {
          return { done: false, text: null, tags: [], choices: story.currentChoices.map((c, i) => ({ index: i, text: c.text })) };
        }
        return { done: true };
      }
      const s = this.activeSession; let pendingTags = [];
      while (s.idx < s.lines.length) {
        const raw = s.lines[s.idx++], trimmed = raw.trim();
        if (!trimmed || trimmed.startsWith('//')) continue;
        if (trimmed === '-> END') return { done: true };
        if (trimmed.startsWith('-> ')) { this.startKnot(trimmed.slice(3).trim()); return this.nextStep(); }
        if (trimmed === '-' || trimmed === '}') continue;
        if (trimmed.startsWith('- else:')) {
          let depth = 1;
          while (s.idx < s.lines.length && depth > 0) {
            const t2 = s.lines[s.idx++].trim();
            if (t2.startsWith('{') && t2.endsWith(':')) depth++; else if (t2 === '}') depth--;
          }
          continue;
        }
        if (trimmed.startsWith('{') && trimmed.endsWith(':')) {
          if (!this.evalCond(trimmed.slice(1, -1).trim())) {
            let depth = 1;
            while (s.idx < s.lines.length && depth > 0) {
              const t2 = s.lines[s.idx++].trim();
              if (t2.startsWith('{') && t2.endsWith(':')) depth++; else if (t2 === '}') depth--; else if (depth === 1 && t2 === '- else:') break;
            }
          }
          continue;
        }
        if (trimmed.startsWith('#')) { trimmed.split('#').forEach((tg) => { const c = tg.trim(); if (c) pendingTags.push(c); }); continue; }
        if (trimmed.startsWith('* ')) {
          s.idx--; const choices = [];
          while (s.idx < s.lines.length) {
            if (!s.lines[s.idx].trim().startsWith('* ')) break;
            const cLine = s.lines[s.idx++], cm = cLine.trim().match(/^\*\s*(?:\{([^}]+)\}\s*)?\[([^\]]+)\]/), body = [];
            while (s.idx < s.lines.length) {
              const pt = s.lines[s.idx].trim();
              if (pt.startsWith('* ') || pt === '-' || pt === '-> END' || pt === '}') break;
              body.push(s.lines[s.idx++]);
            }
            if (cm && (cm[1] ? this.evalCond(cm[1]) : true)) choices.push({ index: choices.length, text: cm[2], body });
          }
          s.pendingChoices = choices;
          return { done: false, text: null, tags: pendingTags, choices };
        }
        let outText = trimmed;
        const shuf = outText.match(/^\{~(.+)\}$/);
        if (shuf) { const opts = shuf[1].split('|'); outText = opts[Math.floor(Math.random() * opts.length)].trim(); }
        return { done: false, text: outText, tags: pendingTags, choices: [] };
      }
      return { done: true };
    },
    choose(index) {
      if (!this.activeSession) return;
      if (this.activeSession.mode === 'inkjs') this.activeSession.story.ChooseChoiceIndex(index);
      else { const s = this.activeSession, chosen = s.pendingChoices[index]; s.pendingChoices = []; if (chosen && chosen.body) s.lines.splice(s.idx, 0, ...chosen.body); }
    },
  };

  // -----------------------------------------------------------------------
  // 5. TIME, NEEDS DECAY & EFFECT DISPATCHER
  // -----------------------------------------------------------------------
  const PERIODS = ['morning', 'afternoon', 'evening', 'night'];

  const VENUE_HOURS = {
    apartment_living:  { open: 0, close: 1440, alwaysOpen: true, home: true },
    apartment_bedroom: { open: 0, close: 1440, alwaysOpen: true, home: true },
    apartment_hall:    { open: 0, close: 1440, alwaysOpen: true, home: true },
    corner_mart:       { open: 0, close: 1440, alwaysOpen: true, is24h: true },
    cafe:              { open: 420, close: 1200 },  // 07:00 AM - 08:00 PM
    fast_food_diner:   { open: 660, close: 1380 },  // 11:00 AM - 11:00 PM
    gift_shop:         { open: 600, close: 1200 },  // 10:00 AM - 08:00 PM
    campus_courtyard:  { open: 360, close: 1320 },  // 06:00 AM - 10:00 PM
    park:              { open: 360, close: 1320 },  // 06:00 AM - 10:00 PM
  };

  const TOWN_NODES = {
    apartment:        { id: 'apartment', room: 'apartment_living', x: 16, y: 26, icon: '🏠', homeRooms: ['apartment_living', 'apartment_bedroom', 'apartment_hall'] },
    cafe:             { id: 'cafe', room: 'cafe', x: 42, y: 28, icon: '☕' },
    corner_mart:      { id: 'corner_mart', room: 'corner_mart', x: 66, y: 24, icon: '🛒' },
    fast_food_diner:  { id: 'fast_food_diner', room: 'fast_food_diner', x: 28, y: 70, icon: '🍔' },
    gift_shop:        { id: 'gift_shop', room: 'gift_shop', x: 54, y: 68, icon: '🎁' },
    campus_courtyard: { id: 'campus_courtyard', room: 'campus_courtyard', x: 84, y: 40, icon: '🎓' },
    park:             { id: 'park', room: 'park', x: 80, y: 78, icon: '🌳' },
  };

  function ensureClockMinutes() {
    if (typeof state.clock.minutes !== 'number' || Number.isNaN(state.clock.minutes)) {
      const defaults = { morning: 510, afternoon: 810, evening: 1080, night: 1290 };
      state.clock.minutes = defaults[state.clock.period] ?? 510;
    }
    state.clock.minutes = ((Math.round(state.clock.minutes) % 1440) + 1440) % 1440;
    return state.clock.minutes;
  }

  function periodFromMinutes(mins) {
    const m = ((mins % 1440) + 1440) % 1440;
    if (m >= 360 && m < 720) return 'morning';
    if (m >= 720 && m < 1020) return 'afternoon';
    if (m >= 1020 && m < 1200) return 'evening';
    return 'night';
  }

  function formatClockTime(mins, lang = meta.settings.lang) {
    const m = ((Math.round(mins) % 1440) + 1440) % 1440;
    const h24 = Math.floor(m / 60);
    const mm = String(m % 60).padStart(2, '0');
    const isPm = h24 >= 12;
    const h12 = (h24 % 12) || 12;
    const suf = lang === 'ar' ? (isPm ? 'م' : 'ص') : (isPm ? 'PM' : 'AM');
    return `${String(h12).padStart(2, '0')}:${mm} ${suf}`;
  }

  function getMartShift(mins, lang = meta.settings.lang) {
    const m = ((mins % 1440) + 1440) % 1440;
    const isDayShift = m >= 420 && m < 1140; // 07:00 AM - 07:00 PM
    if (lang === 'ar') return isDayShift ? 'الوردية الصباحية' : 'الوردية الليلية';
    return isDayShift ? 'Day Shift' : 'Night Shift';
  }

  function isVenueOpenAt(roomId, mins) {
    const h = VENUE_HOURS[roomId];
    if (!h || h.alwaysOpen) return true;
    const m = ((mins % 1440) + 1440) % 1440;
    return m >= h.open && m < h.close;
  }

  function minsUntilClose(roomId, mins) {
    const h = VENUE_HOURS[roomId];
    if (!h || h.alwaysOpen) return Infinity;
    const m = ((mins % 1440) + 1440) % 1440;
    if (m < h.open || m >= h.close) return 0;
    return h.close - m;
  }

  function getVenueStatus(roomId, mins, lang = meta.settings.lang) {
    const h = VENUE_HOURS[roomId] || { alwaysOpen: true };
    const ar = lang === 'ar';
    if (h.home) return { open: true, badge: ar ? 'المنزل' : 'Home', detail: ar ? 'مفتوح دائماً' : 'Always open' };
    if (h.is24h) {
      const sh = getMartShift(mins, lang);
      return { open: true, badge: ar ? '24 ساعة' : '24/7', detail: ar ? `مفتوح 24 ساعة • ${sh}` : `Open 24/7 • ${sh}` };
    }
    const open = isVenueOpenAt(roomId, mins);
    const hrs = `${formatClockTime(h.open, lang)} – ${formatClockTime(h.close, lang)}`;
    if (open) return { open: true, badge: ar ? 'مفتوح' : 'Open', detail: ar ? `مفتوح (${hrs})` : `Open (${hrs})` };
    return { open: false, badge: ar ? 'مغلق' : 'Closed', detail: ar ? `مغلق الآن • يفتح ${formatClockTime(h.open, lang)}` : `Closed • Opens ${formatClockTime(h.open, lang)}` };
  }

  function roomToTownNode(roomId) {
    if (roomId && roomId.startsWith('apartment_')) return TOWN_NODES.apartment;
    return TOWN_NODES[roomId] || TOWN_NODES.apartment;
  }

  function calcTravelMinutes(fromRoom, toRoom) {
    if (fromRoom === toRoom) return 0;
    if (fromRoom.startsWith('apartment_') && toRoom.startsWith('apartment_')) return 1;
    const a = roomToTownNode(fromRoom), b = roomToTownNode(toRoom);
    const dist = Math.hypot(a.x - b.x, a.y - b.y);
    return Math.max(5, Math.min(20, Math.round((dist / 16) * 5 / 5) * 5));
  }

  function checkVenueClosingKickout() {
    const room = state.world.room;
    const mins = ensureClockMinutes();
    if (!isVenueOpenAt(room, mins)) {
      const ar = meta.settings.lang === 'ar';
      const rName = (t('rooms') && t('rooms')[room]) || room;
      UI.toast(ar ? `🔔 ${rName} أغلق أبوابه الآن! اختر وجهتك التالية.` : `🔔 ${rName} is closing now! Pick your next destination.`);
      state.world.room = 'apartment_hall';
      state.world.miloX = 320;
      state.world.miloY = 240;
      if (WorldManager.refreshScene) WorldManager.refreshScene();
      setTimeout(() => { if (!VN.active) UI.openModal('travel-modal'); }, 350);
    }
  }

  function advanceMinutes(deltaMins, opts = {}) {
    const cur = ensureClockMinutes();
    const prevLight = getLightingPeriod();
    const total = cur + Math.max(0, Math.round(deltaMins));
    const daysAdded = Math.floor(total / 1440);
    state.clock.minutes = ((total % 1440) + 1440) % 1440;
    if (daysAdded > 0) { state.clock.day += daysAdded; handleDayRolloverMessages(); }
    state.clock.period = periodFromMinutes(state.clock.minutes);

    if (!opts.skipDecay && deltaMins > 0) {
      const hrs = deltaMins / 60;
      addNeed('hunger', -Math.round(hrs * 4.5));
      addNeed('hydration', -Math.round(hrs * 5.2));
      addNeed('rest', -Math.round(hrs * 4.5));
      if (deltaMins >= 60) {
        const anyLow = state.needs.hunger <= 25 || state.needs.hydration <= 25 || state.needs.rest <= 25;
        addNeed('mood', anyLow ? -Math.round(hrs * 2.5) : -Math.round(hrs * 0.7));
        if (state.facts.lumi_sheltered) state.lumi.stability = clampStat(state.lumi.stability - Math.round(hrs * 1.6));
      }
    }
    syncDynamicMessages();
    const nextLight = getLightingPeriod();
    if (WorldManager.refreshScene && (prevLight !== nextLight || opts.forceRefresh)) WorldManager.refreshScene();
    UI.updateHUD();
    if (!opts.skipClosingCheck) checkVenueClosingKickout();
  }

  function getLightingPeriod() {
    const m = ensureClockMinutes();
    if (m >= 360 && m < 1020) return 'day';
    if (m >= 1020 && m < 1200) return 'dusk';
    return 'night';
  }

  function advanceTime(skipDecay = false) {
    advanceMinutes(180, { skipDecay, forceRefresh: true });
  }

  // =========================================================================
  // Secondary Shopkeeper NPCs + Contextual Local Dialogue Engine (Mini Local LLM)
  // =========================================================================
  // =========================================================================
  // Unified Character Framework (Composition: 3D-Calibrated Canon Heights,
  // Separated World Sprites vs Chat Portraits with Smart Fallback, Shared AI)
  // =========================================================================
  const PX_PER_CM_640 = 0.4872; // Exact 3D Dollhouse camera projection at y=2.3m (188cm -> 91.6px, 155cm -> 75.5px)
  const CHARACTER_DEFS = {
    milo:       { id: 'milo',       name: 'Milo Moretti', tier: 'player',    heightCm: 188, widthScale: 1.00, basePx: 64, worldKey: 'spr_milo',            portraitKey: 'milo' },
    luca:       { id: 'luca',       name: 'Luca Adler',   tier: 'main',      heightCm: 187, widthScale: 1.06, basePx: 64, worldKey: 'spr_luca',            portraitKey: 'luca' },
    marco:      { id: 'marco',      name: 'Marco',        tier: 'secondary', heightCm: 181, widthScale: 1.02, basePx: 72, worldKey: 'mod_prop_clerk_marco', portraitKey: 'portrait_clerk_marco' },
    sam:        { id: 'sam',        name: 'Sam',          tier: 'secondary', heightCm: 179, widthScale: 0.96, basePx: 72, worldKey: 'mod_prop_clerk_sam',   portraitKey: 'portrait_clerk_sam' },
    roxy:       { id: 'roxy',       name: 'Roxy',         tier: 'main',      heightCm: 171, widthScale: 0.98, basePx: 64, worldKey: 'spr_roxy',            portraitKey: 'roxy' },
    nadia:      { id: 'nadia',      name: 'Nadia',        tier: 'secondary', heightCm: 168, widthScale: 0.98, basePx: 72, worldKey: 'mod_prop_clerk_nadia', portraitKey: 'portrait_clerk_nadia' },
    lumi_fire:  { id: 'lumi_fire',  name: 'Lumi (Fire)',  tier: 'main',      heightCm: 168, widthScale: 1.04, basePx: 64, worldKey: 'spr_lumi_fire',       portraitKey: 'lumi_fire' },
    mira:       { id: 'mira',       name: 'Mira Moretti', tier: 'main',      heightCm: 164, widthScale: 0.94, basePx: 64, worldKey: 'spr_mira',            portraitKey: 'mira' },
    hana:       { id: 'hana',       name: 'Hana',         tier: 'secondary', heightCm: 161, widthScale: 0.95, basePx: 72, worldKey: 'mod_prop_clerk_hana',  portraitKey: 'portrait_clerk_hana' },
    lumi_light: { id: 'lumi_light', name: 'Lumi',         tier: 'main',      heightCm: 155, widthScale: 1.03, basePx: 64, worldKey: 'spr_lumi_light',      portraitKey: 'lumi_light' },
  };

  const CharacterSystem = {
    getDef(id) {
      if (id === 'lumi') return state.lumi.state === 'fire' ? CHARACTER_DEFS.lumi_fire : CHARACTER_DEFS.lumi_light;
      return CHARACTER_DEFS[id] || CHARACTER_DEFS.milo;
    },
    getScale(id) {
      const def = this.getDef(id);
      const targetPx = def.heightCm * PX_PER_CM_640;
      const sy = targetPx / (def.basePx || 64);
      const sx = sy * (def.widthScale || 1.0);
      return { sx, sy, heightPx: targetPx };
    },
    resolvePortrait(id, expr = 'neutral') {
      const def = this.getDef(id);
      const p = ASSETS && ASSETS.portraits && ASSETS.portraits[def.portraitKey];
      if (p) return p[expr] || p.neutral || Object.values(p)[0] || '';
      const mp = window.MYGAL_MODULAR && window.MYGAL_MODULAR.props;
      if (mp && mp[def.portraitKey] && mp[def.portraitKey].img) return mp[def.portraitKey].img;
      const fallbackId = def.worldKey.replace('mod_prop_', '');
      if (mp && mp[fallbackId] && mp[fallbackId].img) return mp[fallbackId].img;
      return '';
    },
  };

  const CLERK_ROUTINES = {
    nadia: [
      { x: 468, y: 204, icon: '☕', dur: 4.5 },
      { x: 458, y: 232, icon: '💬', dur: 4.0 },
      { x: 462, y: 256, icon: '🥐', dur: 4.5 },
    ],
    marco: [
      { x: 464, y: 198, icon: '🥤', dur: 3.8 },
      { x: 466, y: 228, icon: '🍔', dur: 4.5 },
      { x: 464, y: 258, icon: '🍟', dur: 3.8 },
    ],
    hana: [
      { x: 508, y: 224, icon: '🛒', dur: 4.2 },
      { x: 500, y: 200, icon: '🥤', dur: 4.0 },
      { x: 514, y: 256, icon: '🥟', dur: 4.2 },
    ],
    sam: [
      { x: 508, y: 224, icon: '📖', dur: 5.5 },
      { x: 514, y: 256, icon: '🥟', dur: 4.0 },
      { x: 500, y: 200, icon: '🌙', dur: 4.2 },
    ],
  };

  const SHOPKEEPERS = {
    nadia: {
      id: 'nadia', room: 'cafe', sprite: 'mod_prop_clerk_nadia', x: 462, y: 234, depth: 271,
      nameEn: 'Nadia', nameAr: 'Nadia', roleEn: 'Café Barista', roleAr: 'باريستا المقهى',
      icon: '☕', trait: 'warm_observant', defaultMood: 'relaxed',
      treatEn: 'House Espresso & Mini Croissant', treatAr: 'إسبريسو خاص وميني كرواسون',
      treatEffects: { hydration: 18, rest: 12, mood: 8 },
    },
    marco: {
      id: 'marco', room: 'fast_food_diner', sprite: 'mod_prop_clerk_marco', x: 462, y: 231, depth: 277,
      nameEn: 'Marco', nameAr: 'Marco', roleEn: 'Diner Cook & Server', roleAr: 'طباخ وكاشير المطعم',
      icon: '🍔', trait: 'upbeat_retro', defaultMood: 'bright',
      treatEn: 'Crispy Fries & Mini Shake', treatAr: 'بطاطس مقرمشة وميني ميلك شيك',
      treatEffects: { hunger: 22, mood: 10 },
    },
    hana: {
      id: 'hana', room: 'corner_mart', shift: 'day', sprite: 'mod_prop_clerk_hana', x: 508, y: 240, depth: 282,
      nameEn: 'Hana', nameAr: 'Hana', roleEn: 'Mini-Mart (Day Shift)', roleAr: 'بقالة الحي (الوردية الصباحية)',
      icon: '🛒', trait: 'bright_organized', defaultMood: 'bright',
      treatEn: 'Fresh Fruit Cup', treatAr: 'كوب فاكهة طازجة',
      treatEffects: { hunger: 14, hydration: 14, mood: 8 },
    },
    sam: {
      id: 'sam', room: 'corner_mart', shift: 'night', sprite: 'mod_prop_clerk_sam', x: 508, y: 240, depth: 282,
      nameEn: 'Sam', nameAr: 'Sam', roleEn: 'Mini-Mart (Night Shift)', roleAr: 'بقالة الحي (الوردية الليلية)',
      icon: '🌙', trait: 'dry_sleepy', defaultMood: 'sleepy',
      treatEn: 'Warm Steamed Bun', treatAr: 'فطيرة ساخنة من السخان',
      treatEffects: { hunger: 20, rest: 8, mood: 8 },
    },
  };

  const JOB_DEFS = {
    cafe: {
      room: 'cafe', durationMins: 180, basePay: 28, bonusPerHit: 3, nightBonus: 0,
      titleEn: 'Barista Assistant', titleAr: 'مساعد باريستا', icon: '☕',
      tasks: [
        { emoji: '☕🥐', qEn: 'Customer: "One warm Oat Latte & a fresh Croissant!"', qAr: 'زبون: «واحد أوت لاتيه دافي مع كرواسون طازج لو سمحت!»',
          opts: [{ en: '☕ Oat Latte + 🥐 Croissant', ar: '☕ أوت لاتيه + 🥐 كرواسون', ok: true }, { en: '🧊 Iced Tea + 🍰 Cake', ar: '🧊 آيس تي + 🍰 كيك', ok: false }, { en: '☕ Black Espresso only', ar: '☕ إسبريسو سادة فقط', ok: false }, { en: '🥛 Warm Milk + 🍪 Cookie', ar: '🥛 حليب دافي + 🍪 كوكيز', ok: false }] },
        { emoji: '🧊☕', qEn: 'Student: "Double Iced Espresso — got an exam in an hour!"', qAr: 'طالب: «دبل آيس إسبريسو — عندي امتحان بعد ساعة!»',
          opts: [{ en: '🧊 Double Iced Espresso', ar: '🧊 دبل آيس إسبريسو', ok: true }, { en: '🍵 Hot Chamomile Tea', ar: '🍵 شاي بابونج ساخن', ok: false }, { en: '🥐 Two Croissants', ar: '🥐 اتنين كرواسون', ok: false }, { en: '🍫 Hot Chocolate', ar: '🍫 هوت شوكليت', ok: false }] },
        { emoji: '🍵✨', qEn: 'Regular: "Creamy Matcha Latte, light sugar please."', qAr: 'زبون دائم: «ماتشا لاتيه كريمي بسكر خفيف.»',
          opts: [{ en: '🍵 Light-Sugar Matcha Latte', ar: '🍵 ماتشا لاتيه بسكر خفيف', ok: true }, { en: '☕ Dark Roast Americano', ar: '☕ أمريكانو تحميصة غامقة', ok: false }, { en: '🍊 Fresh Orange Juice', ar: '🍊 عصير برتقال طازج', ok: false }, { en: '🧋 Caramel Frappe', ar: '🧋 كراميل فرابيه', ok: false }] },
        { emoji: '🍫☕', qEn: 'Couple: "Two Caramel Mochas to share at the window booth!"', qAr: 'ثنائي: «اتنين كراميل موكا على الترابيزة اللي جنب الشباك!»',
          opts: [{ en: '☕☕ Two Caramel Mochas', ar: '☕☕ اتنين كراميل موكا', ok: true }, { en: '🍵 One Green Tea', ar: '🍵 واحد شاي أخضر', ok: false }, { en: '🥐 Basket of Muffins', ar: '🥐 سلة مافن', ok: false }, { en: '🧊 Cold Brew Pitchers', ar: '🧊 كولد برو سادة', ok: false }] },
        { emoji: '🥖☕', qEn: 'Professor: "Quick Cappuccino to go, extra foam!"', qAr: 'أستاذ جامعي: «كابتشينو سريع تيك أواي بفوم زيادة!»',
          opts: [{ en: '☕ Extra-Foam Cappuccino', ar: '☕ كابتشينو بفوم زيادة', ok: true }, { en: '🥤 Berry Smoothie', ar: '🥤 سموذي توت', ok: false }, { en: '🧊 Iced Lemonade', ar: '🧊 ليموناضة مثلجة', ok: false }, { en: '🍰 Cheesecake Slice', ar: '🍰 قطعة تشيز كيك', ok: false }] },
      ],
    },
    fast_food_diner: {
      room: 'fast_food_diner', durationMins: 180, basePay: 32, bonusPerHit: 3, nightBonus: 0,
      titleEn: 'Diner Line & Counter', titleAr: 'مساعد كاونتر وجريل', icon: '🍔',
      tasks: [
        { emoji: '🍔🍟', qEn: 'Booth 1: "Classic Cheeseburger with Crispy Fries!"', qAr: 'طاولة 1: «تشيز برجر كلاسيك مع بطاطس مقرمشة!»',
          opts: [{ en: '🍔 Cheeseburger + 🍟 Fries', ar: '🍔 تشيز برجر + 🍟 بطاطس', ok: true }, { en: '🥗 Garden Salad', ar: '🥗 سلطة خضراء', ok: false }, { en: '🥞 Pancake Stack', ar: '🥞 بان كيك', ok: false }, { en: '☕ Black Coffee', ar: '☕ قهوة سادة', ok: false }] },
        { emoji: '🥤🍓', qEn: 'Counter Stool: "Tall Strawberry Milkshake with a cherry!"', qAr: 'كرسي البار: «ميلك شيك فراولة كبير وعليه كريزة!»',
          opts: [{ en: '🥤 Strawberry Shake + 🍒', ar: '🥤 ميلك شيك فراولة + 🍒', ok: true }, { en: '🍔 Double Bacon Burger', ar: '🍔 دبل برجر', ok: false }, { en: '🌭 Chili Hotdog', ar: '🌭 هوت دوج حار', ok: false }, { en: '💧 Plain Water', ar: '💧 مياه سادة', ok: false }] },
        { emoji: '🌭🥤', qEn: 'Booth 2: "Retro Hotdog combo & a cold Cola!"', qAr: 'طاولة 2: «كومبو هوت دوج كلاسيك مع كولا ساقعة!»',
          opts: [{ en: '🌭 Hotdog + 🥤 Cold Cola', ar: '🌭 هوت دوج + 🥤 كولا ساقعة', ok: true }, { en: '🍦 Vanilla Sundae', ar: '🍦 آيس كريم فانيليا', ok: false }, { en: '🍔 Veggie Wrap', ar: '🍔 راب خضار', ok: false }, { en: '🥧 Apple Pie Slice', ar: '🥧 فطيرة تفاح', ok: false }] },
        { emoji: '🍔🥤', qEn: 'Jukebox Fan: "Double Grill Burger & Onion Rings!"', qAr: 'عاشق الجوك بوكس: «دبل برجر على الجريل وحلقات بصل!»',
          opts: [{ en: '🍔 Double Burger + 🧅 Rings', ar: '🍔 دبل برجر + 🧅 حلقات بصل', ok: true }, { en: '🍟 Small Fries only', ar: '🍟 بطاطس صغيرة فقط', ok: false }, { en: '☕ Decaf Latte', ar: '☕ لاتيه ديكاف', ok: false }, { en: '🍩 Glazed Donut', ar: '🍩 دونات', ok: false }] },
        { emoji: '🍟🍦', qEn: 'Late Crowd: "Loaded Cheese Fries & Vanilla Shake!"', qAr: 'زبائن السهرة: «بطاطس بالجبنة وميلك شيك فانيليا!»',
          opts: [{ en: '🍟 Cheese Fries + 🥤 Vanilla Shake', ar: '🍟 بطاطس بالجبنة + 🥤 شيك فانيليا', ok: true }, { en: '🌭 Mustard Pretzel', ar: '🌭 بريتزل', ok: false }, { en: '🍵 Herbal Tea', ar: '🍵 شاي أعشاب', ok: false }, { en: '🥗 Fruit Bowl', ar: '🥗 طبق فاكهة', ok: false }] },
      ],
    },
    corner_mart: {
      room: 'corner_mart', durationMins: 180, basePay: 26, bonusPerHit: 3, nightBonus: 8,
      titleEn: 'Mini-Mart Shift Clerk', titleAr: 'موظف وردية البقالة', icon: '🛒',
      tasks: [
        { emoji: '🥤❄️', qEn: 'Delivery crate of cold Iced Tea arrived — where does it go?', qAr: 'وصلت شحنة آيس تي بارد — نحطها فين؟',
          opts: [{ en: '❄️ Back Beverage Coolers', ar: '❄️ ثلاجات المشروبات الخلفية', ok: true }, { en: '🔥 Hot-Bun Steamer Case', ar: '🔥 سخان المخبوزات الساخن', ok: false }, { en: '🍎 Fresh Fruit Crates', ar: '🍎 صناديق الفاكهة الطازجة', ok: false }, { en: '🧺 Basket Stack by Door', ar: '🧺 سلال التسوق عند الباب', ok: false }] },
        { emoji: '🥟🔥', qEn: 'Fresh steamed buns are ready — where should you place them?', qAr: 'الفطاير الساخنة جهزت — نحطها فين على الكاشير؟',
          opts: [{ en: '🔥 Warm Steamer Case', ar: '🔥 سخان الفطاير الدافئ', ok: true }, { en: '❄️ Dairy Milk Cooler', ar: '❄️ ثلاجة الألبان الباردة', ok: false }, { en: '🍜 Instant Ramen Aisle', ar: '🍜 ممر النودلز السريعة', ok: false }, { en: '🍬 Candy Impulse Rack', ar: '🍬 رف الحلويات الصغير', ok: false }] },
        { emoji: '🍜📦', qEn: 'Customer asks for Spicy Cup Noodles — point them to:', qAr: 'زبون بيسأل على نودلز الكوبايات الحارة — توجهه لفين؟',
          opts: [{ en: '🍜 Center Gondola Aisle', ar: '🍜 أرفف السناكس والنودلز بالمنتصف', ok: true }, { en: '🍎 Window Produce Bin', ar: '🍎 ركن الفاكهة تحت الشباك', ok: false }, { en: '❄️ Soda Cooler Door', ar: '❄️ ثلاجة المشروبات', ok: false }, { en: '💳 Behind Cash Register', ar: '💳 خلف ماكينة الكاشير', ok: false }] },
        { emoji: '🍎🍊', qEn: 'Morning crate of crisp apples & bananas goes to:', qAr: 'صندوق التفاح والموز الطازج مكانه فين؟',
          opts: [{ en: '🍎 Front-Left Produce Crates', ar: '🍎 ركن الفاكهة تحت الشباك', ok: true }, { en: '🔥 Hot Steamer Case', ar: '🔥 سخان المخبوزات', ok: false }, { en: '❄️ Frozen Drinks Shelf', ar: '❄️ ثلاجة المشروبات', ok: false }, { en: '🍬 Checkout Candy Rack', ar: '🍬 رف الحلويات عند الكاشير', ok: false }] },
        { emoji: '💳🧾', qEn: 'Customer buys a $4 Drink + $3 Snack and hands you $10. Change?', qAr: 'زبون اشترى مشروب بـ $4 وسناك بـ $3 وأعطاك $10. الباقي كام؟',
          opts: [{ en: '💵 $3.00 Change', ar: '💵 الباقي $3.00', ok: true }, { en: '💵 $5.00 Change', ar: '💵 الباقي $5.00', ok: false }, { en: '💵 $2.00 Change', ar: '💵 الباقي $2.00', ok: false }, { en: '💵 $4.00 Change', ar: '💵 الباقي $4.00', ok: false }] },
      ],
    },
  };

  function ensureJobsState() {
    if (!state.jobs) state.jobs = { hired: {}, lastShiftDay: 0, shiftsDone: 0 };
    if (!state.jobs.hired) state.jobs.hired = {};
    return state.jobs;
  }

  function canStartShiftAt(roomId, startMins) {
    const job = JOB_DEFS[roomId];
    const jobs = ensureJobsState();
    const ar = meta.settings.lang === 'ar';
    if (!job) return { ok: false, reason: '' };
    if (!jobs.hired[roomId]) return { ok: false, reason: ar ? 'تحتاج للتقديم على الوظيفة أولاً' : 'Apply at counter first' };
    if (jobs.lastShiftDay === state.clock.day) return { ok: false, reason: ar ? 'أكملت وردية اليوم بالفعل' : 'Already worked a shift today' };
    if (state.needs.rest <= 25) return { ok: false, reason: ar ? 'متعب جداً — استرح أولاً' : 'Too tired — rest first' };
    const left = minsUntilClose(roomId, startMins);
    if (Number.isFinite(left) && left < job.durationMins) {
      return { ok: false, reason: ar ? 'المكان سيغلق قبل انتهاء الوردية' : 'Closes before 3h shift ends' };
    }
    return { ok: true, reason: '' };
  }

  function getActiveClerkForRoom(roomId, mins = ensureClockMinutes()) {
    if (roomId === 'cafe') return SHOPKEEPERS.nadia;
    if (roomId === 'fast_food_diner') return SHOPKEEPERS.marco;
    if (roomId === 'corner_mart') {
      const m = ((mins % 1440) + 1440) % 1440;
      return (m >= 420 && m < 1140) ? SHOPKEEPERS.hana : SHOPKEEPERS.sam;
    }
    return null;
  }

  function ensureClerkState(cid) {
    if (!state.npcSocial) state.npcSocial = {};
    if (!state.npcSocial[cid]) {
      const def = SHOPKEEPERS[cid] || {};
      state.npcSocial[cid] = { affinity: 10, mood: def.defaultMood || 'relaxed', chatsToday: 0, lastChatDay: 0, lastLineIdx: {}, treatedDay: 0 };
    }
    const cs = state.npcSocial[cid];
    if (cs.lastChatDay !== state.clock.day) { cs.chatsToday = 0; cs.lastChatDay = state.clock.day; }
    return cs;
  }

  function getClerkTier(aff, lang = meta.settings.lang) {
    const ar = lang === 'ar';
    if (aff >= 85) return { id: 'confidant', label: ar ? 'صديق مقرب' : 'Confidant', discount: 0.20, freeTreat: true };
    if (aff >= 55) return { id: 'friend', label: ar ? 'صديق' : 'Friend', discount: 0.15, freeTreat: true };
    if (aff >= 25) return { id: 'regular', label: ar ? 'زبون دائم' : 'Regular', discount: 0.15, freeTreat: false };
    return { id: 'stranger', label: ar ? 'معرفة جديدة' : 'New Face', discount: 0, freeTreat: false };
  }

  function getShopPrice(roomId, basePrice) {
    const cl = getActiveClerkForRoom(roomId);
    if (!cl) return basePrice;
    const tier = getClerkTier(ensureClerkState(cl.id).affinity);
    return Math.max(1, Math.round(basePrice * (1 - tier.discount)));
  }

  const DialogueAI = {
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
      let idx = Math.floor(Math.random() * pool.length);
      if (pool.length > 1 && idx === last) idx = (idx + 1) % pool.length;
      cs.lastLineIdx[key] = idx;
      return pool[idx];
    },
    compose(cid, topic) {
      const cl = SHOPKEEPERS[cid];
      const cs = ensureClerkState(cid);
      const ar = meta.settings.lang === 'ar';
      const mins = ensureClockMinutes();
      const period = state.clock.period;
      const tier = getClerkTier(cs.affinity, meta.settings.lang);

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
        if (state.facts.mira_departed) {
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
        cores.push(...(stPools[cid] || stPools.nadia));
      }

      const openLine = this.pickNoRepeat(cs, `open_${topic}`, openers[cid][ar ? 'ar' : 'en']);
      const coreLine = this.pickNoRepeat(cs, `core_${topic}`, cores);

      // Update affinity & mood organically
      const gain = cs.chatsToday < 3 ? (topic === 'compliment' ? 7 : 5) : 2;
      cs.affinity = clampStat(cs.affinity + gain);
      cs.chatsToday += 1;
      if (topic === 'compliment') cs.mood = 'bright';
      addNeed('mood', 3);
      advanceMinutes(10, { skipClosingCheck: true });

      const newTier = getClerkTier(cs.affinity, meta.settings.lang);
      const hook = (newTier.id !== tier.id)
        ? (ar ? ` 🌟 (ترقّت علاقتكما إلى: ${newTier.label}!)` : ` 🌟 (Bond grew to: ${newTier.label}!)`)
        : '';

      return { text: `${openLine} ${coreLine}${hook}`, gain, cs, tier: newTier };
    },
    composeMain(charId, topic) {
      const ar = meta.settings.lang === 'ar';
      const isFire = charId === 'lumi' && state.lumi.state === 'fire';
      const key = charId === 'lumi' ? (isFire ? 'lumi_fire' : 'lumi_light') : charId;
      const w = getTodayWeather();
      const news = getTodayNewspaper();
      const tv = getFeaturedTvChannel();
      const rel = state.relationships[charId] || {};
      const bel = state.beliefs[charId] || {};
      const cs = ensureClerkState(`main_${charId}`);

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

      // Update real relationship meters cleanly!
      if (charId === 'lumi') {
        state.relationships.lumi.affection = clampStat((state.relationships.lumi.affection || 0) + (topic === 'heart' ? 5 : 3));
        state.relationships.lumi.comfort = clampStat((state.relationships.lumi.comfort || 0) + 3);
      } else if (charId === 'roxy') {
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
      addNeed('mood', 4);
      advanceMinutes(10, { skipClosingCheck: true });
      return { text: line };
    },
  };

  // =========================================================================
  // Town World State (Alderbrook): Weather, Local Newspaper, TV Channels & Hybrid Story Director
  // =========================================================================
  const TOWN_NAME = 'Alderbrook';
  const WEATHER_CYCLE = [
    { id: 'sunny',  icon: '☀️', en: 'Sunny & Breezy',       ar: 'مشمس ومنعش' },
    { id: 'cloudy', icon: '⛅', en: 'Partly Cloudy',        ar: 'غائم جزئياً' },
    { id: 'golden', icon: '🌤️', en: 'Warm Golden Skies',    ar: 'دافئ وصافي' },
    { id: 'drizzle',icon: '🌦️', en: 'Light Evening Drizzle',ar: 'رذاذ خفيف مساءً' },
  ];
  const NEWSPAPER_ISSUES = [
    { titleEn: 'Neighborhood Café Debuts Caramel Roast', titleAr: 'مقهى الحي يطلق تحميصة كراميل جديدة', bodyEn: 'Barista Nadia says morning regulars already cleared the first batch.', bodyAr: 'تقول الباريستا Nadia إن زبائن الصباح أنهوا الدفعة الأولى سريعاً.' },
    { titleEn: 'Retro Jukebox Night Returns to Fast-Food Diner', titleAr: 'عودة ليالي الجوك بوكس الكلاسيكية في المطعم', bodyEn: 'Marco dusted off classic vinyl tracks for late-evening burger fans.', bodyAr: 'جهّز Marco مجموعة أغاني كلاسيكية لعشاق البرجر والسهر.' },
    { titleEn: 'Corner Mini-Mart Celebrates 24/7 Community Service', titleAr: 'بقالة الحي تحتفل بخدمة الـ 24 ساعة المتواصلة', bodyEn: 'Day clerk Hana and night-shift legend Sam keep shelves stocked round the clock.', bodyAr: 'تواصل Hana صباحاً وSam ليلاً خدمة أهالي Alderbrook طوال اليوم.' },
    { titleEn: 'Alderbrook University Park Sunset Walks Peak', titleAr: 'إقبال كبير على ممشى حديقة جامعة Alderbrook وقت الغروب', bodyEn: 'Students gather by the pond as golden hour paints the campus skyline.', bodyAr: 'يتجمع الطلاب حول البحيرة للاستمتاع بأجواء الغروب الهادئة.' },
  ];
  const TV_CHANNELS = [
    { ch: 1, en: 'Ch.1 — Alderbrook Local News', ar: 'قناة 1 — أخبار Alderbrook المحلية' },
    { ch: 2, en: 'Ch.2 — Retro Cozy Sitcom Reruns', ar: 'قناة 2 — حلقات كوميدية كلاسيكية' },
    { ch: 3, en: 'Ch.3 — Late-Night Sci-Fi Classics', ar: 'قناة 3 — كلاسيكيات الخيال العلمي' },
  ];

  function getTodayWeather() {
    return WEATHER_CYCLE[(Math.max(1, state.clock.day) - 1) % WEATHER_CYCLE.length];
  }
  function getTodayNewspaper() {
    return NEWSPAPER_ISSUES[(Math.max(1, state.clock.day) - 1) % NEWSPAPER_ISSUES.length];
  }
  function getFeaturedTvChannel() {
    return TV_CHANNELS[(Math.max(1, state.clock.day) + PERIODS.indexOf(state.clock.period)) % TV_CHANNELS.length];
  }

  const StoryDirector = {
    getSummary(lang = meta.settings.lang) {
      const ar = lang === 'ar';
      const lumiAff = (state.relationships.lumi && state.relationships.lumi.affection) || 0;
      const roxyAff = (state.relationships.roxy && state.relationships.roxy.affection) || 0;
      const roxySus = (state.relationships.roxy && state.relationships.roxy.suspicion) || 0;
      const miraC = (state.relationships.luca && state.relationships.luca.mira_courage) || 0;
      const lean = lumiAff > roxyAff + 8
        ? (ar ? 'ميل واضح نحو Lumi ✨' : 'Leaning toward Lumi ✨')
        : (roxyAff > lumiAff + 8 ? (ar ? 'ارتباط أقوى مع Roxy 🎸' : 'Stronger pull toward Roxy 🎸') : (ar ? 'توازن متقارب بين Lumi وRoxy ⚖️' : 'Balanced between Lumi & Roxy ⚖️'));
      const regulars = Object.keys(SHOPKEEPERS).filter((id) => ensureClerkState(id).affinity >= 25).length;
      const shifts = ensureJobsState().shiftsDone || 0;
      return { lean, lumiAff, roxyAff, roxySus, miraC, regulars, shifts };
    },
  };

  // =========================================================================
  // OrionOS Virtual Desktop + AwayMsg Live Chat (Reply Timing) + GigBoard
  // =========================================================================
  function ensureOrionState() {
    if (!state.orion) {
      state.orion = {
        status: 'online', // online | away | busy
        rep: 0,
        gigsDone: 0,
        lastGigDay: 0,
        chats: {
          roxy: {
            unread: 1, lastSentDay: 1,
            awayEn: '✈️ Airport lounge coffee is awful — text me!',
            awayAr: '✈️ قهوة المطار سيئة جدًا — ابعتلي لما تفضى!',
            msgs: [{ from: 'them', time: '08:15', en: 'Hey Milo! Landed safely. Tell me you didn’t sleep through your alarm again 😘', ar: 'أهلاً يا Milo! وصلت بالسلامة. قولي إنك ما راحتش عليك نومة تاني النهارده 😘' }],
          },
          luca: {
            unread: 1, lastSentDay: 1,
            awayEn: '📚 Campus library grind — ping anytime',
            awayAr: '📚 في مكتبة الجامعة — ابعتلي في أي وقت',
            msgs: [{ from: 'them', time: '08:20', en: 'Yo Milo, if rent gets tight check GigBoard on OrionOS or pick up a shift on Main St.', ar: 'يا Milo، لو الإيجار ضاغط عليك شوف بوابة GigBoard على OrionOS أو خد وردية في الشارع الرئيسي.' }],
          },
          mira: {
            unread: 0, lastSentDay: 1,
            awayEn: '📷 Editing Alderbrook street photos!',
            awayAr: '📷 بظبّط صور شوارع Alderbrook!',
            msgs: [{ from: 'them', time: '08:05', en: 'Reminder: best older brother brings home Diner fries!! 🍟', ar: 'تذكير: أحسن أخ كبير بيجيب معاه بطاطس من المطعم!! 🍟' }],
          },
        },
      };
    }
    return state.orion;
  }

  function handleDayRolloverMessages() {
    const or = ensureOrionState();
    const rx = or.chats && or.chats.roxy;
    if (rx && rx.unread > 0 && state.clock.day > (rx.lastSentDay || 1)) {
      // Leaving Roxy unread overnight gently raises suspicion & sends a sharp-playful follow-up!
      state.relationships.roxy.suspicion = clampStat((state.relationships.roxy.suspicion || 0) + 5);
      rx.unread += 1;
      rx.lastSentDay = state.clock.day;
      rx.msgs.push({
        from: 'them', time: formatClockTime(ensureClockMinutes(), 'en'),
        en: 'Left me on read all day, Milo? Cute. Seriously though, is everything okay over there?',
        ar: 'سيبت رسالتي من غير رد اليوم كله يا Milo؟ ماشي... بس بجد كل حاجة تمام عندك؟',
      });
    }
  }

  const GIG_CONTRACTS = [
    { id: 'gig_flyer', reqRep: 0,  mins: 60,  pay: 24, repGain: 8,  icon: '🎨', titleEn: 'Café Seasonal Menu Flyer', titleAr: 'تصميم منيو موسمي لمقهى الحي', clientEn: 'Alderbrook Local Press', clientAr: 'مطبعة Alderbrook' },
    { id: 'gig_css',   reqRep: 15, mins: 90,  pay: 36, repGain: 12, icon: '💻', titleEn: 'Campus Club Website Bugfix', titleAr: 'إصلاح واجهة موقع نادي الجامعة', clientEn: 'University Tech Society', clientAr: 'نادي تقنية الجامعة' },
    { id: 'gig_video', reqRep: 35, mins: 120, pay: 52, repGain: 16, icon: '🎬', titleEn: 'Indie Short Film Cut & Grade', titleAr: 'مونتاج وتلوين فيلم طلابي قصير', clientEn: 'Alderbrook Film Lab', clientAr: 'معمل أفلام Alderbrook' },
  ];

  const AWAY_REPLIES = {
    roxy: [
      { tone: 'warm',    en: 'Missed you too! Sending a warm virtual hug — call me tonight.', ar: 'وحشتيني بجد! كل حاجة تمام — هكلمك بالليل نحكي براحتنا.',
        fx: () => { state.relationships.roxy.affection = clampStat(state.relationships.roxy.affection + 5); state.relationships.roxy.trust = clampStat(state.relationships.roxy.trust + 4); state.relationships.roxy.suspicion = clampStat(state.relationships.roxy.suspicion - 4); },
        backEn: 'Okay fine, that actually made me smile. Don’t stay up too late without me ❤️', backAr: 'خلاص ماشي، ضحكتني فعلاً. ما تسهرش متأخر من غيري ❤️' },
      { tone: 'playful', en: 'Awake before 9 AM! Put it in the Alderbrook Chronicle.', ar: 'صاحي بدري قبل 9! دي لازم تنزل في جريدة Alderbrook.',
        fx: () => { state.relationships.roxy.affection = clampStat(state.relationships.roxy.affection + 3); addNeed('mood', 4); },
        backEn: 'Haha I’ll believe it when I see it, Moretti. Text me later!', backAr: 'ههه هصدّق لما أشوف بعيني يا Moretti. ابعتلي تاني بعدين!' },
      { tone: 'avoid',   en: 'Super busy rn, catch you later.', ar: 'مشغول شوية دلوقتي، هكلمك بعدين.',
        fx: () => { state.relationships.roxy.suspicion = clampStat(state.relationships.roxy.suspicion + 5); },
        backEn: '"Busy"? Right. Sure, Milo. Talk whenever you have time.', backAr: '«مشغول»؟ تمام يا Milo. ابقى كلمني لما تفضى.' },
    ],
    luca: [
      { tone: 'warm',    en: 'Appreciate the tip man — let’s grab coffee or diner food soon.', ar: 'تسلم يا صاحبي — خلينا نتقابل في المقهى أو المطعم قريب.',
        fx: () => { state.relationships.luca.loyalty = clampStat(state.relationships.luca.loyalty + 4); state.relationships.luca.trust = clampStat(state.relationships.luca.trust + 4); },
        backEn: 'Count me in! Marco’s grill burgers never miss.', backAr: 'أكيد! برجر Marco على الجريل ما يتفوّتش.' },
      { tone: 'playful', en: 'Look at you giving financial advice like a responsible adult.', ar: 'إيه النصايح المالية دي يا أستاذ Luca!',
        fx: () => { state.relationships.luca.loyalty = clampStat(state.relationships.luca.loyalty + 3); addNeed('mood', 4); },
        backEn: 'Someone in this friendship has to keep a budget, Milo 😂', backAr: 'لازم واحد فينا يمسك الميزانية يا Milo 😂' },
    ],
    mira: [
      { tone: 'warm',    en: 'Deal! Extra crispy fries next time I stop by the Diner.', ar: 'اتفقنا! بطاطس زيادة المرة الجاية اللي أعدّي فيها على المطعم.',
        fx: () => { state.relationships.mira.closeness = clampStat(state.relationships.mira.closeness + 5); addNeed('mood', 4); },
        backEn: 'YES!! Best brother status officially renewed 🍟✨', backAr: 'أيوة كده!! لقب أحسن أخ كبير اتجدد رسميًا 🍟✨' },
      { tone: 'playful', en: 'Only if you show me those Alderbrook photos first!', ar: 'بشرط توريني صور Alderbrook اللي صورتيها الأول!',
        fx: () => { state.relationships.mira.closeness = clampStat(state.relationships.mira.closeness + 3); state.relationships.mira.trust = clampStat(state.relationships.mira.trust + 3); },
        backEn: 'Fair trade! Wait till you see the sunset park shot!', backAr: 'صفقة عادلة! استنى تشوف لقطة الحديقة وقت الغروب!' },
    ],
  };

  // =========================================================================
  // OrionOS 6.0 — True Full-Screen Diegetic Virtual Computer
  // BIOS POST -> Virtual Kernel (CPU/RAM/Disk/Processes/FS) -> Draggable WM -> 7 Apps
  // =========================================================================
  const ORION_SVGS = {
    files:   `<svg viewBox="0 0 16 16"><rect x="2" y="2" width="12" height="9" fill="#d9d3c3" stroke="#222" stroke-width="1"/><rect x="3" y="3" width="10" height="7" fill="#1d5d73"/><rect x="5" y="11" width="6" height="2" fill="#9c9688" stroke="#222" stroke-width="1"/><rect x="3" y="13" width="10" height="2" fill="#c7c1b0" stroke="#222" stroke-width="1"/></svg>`,
    voyager: `<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" fill="#2b7da3" stroke="#162833" stroke-width="1"/><ellipse cx="8" cy="8" rx="3" ry="6" fill="none" stroke="#9fd8f0" stroke-width="1"/><line x1="2" y1="8" x2="14" y2="8" stroke="#9fd8f0" stroke-width="1"/><polygon points="8,3 10,8 8,13 6,8" fill="#f5c25b" stroke="#222" stroke-width="0.6"/></svg>`,
    pulse:   `<svg viewBox="0 0 16 16"><rect x="2" y="2" width="12" height="9" rx="1" fill="#f6c756" stroke="#222" stroke-width="1"/><polygon points="4,11 4,14 8,11" fill="#f6c756" stroke="#222" stroke-width="1"/><polyline points="4,7 6,7 7,4 9,9 10,7 12,7" fill="none" stroke="#184a63" stroke-width="1.3"/></svg>`,
    mail:    `<svg viewBox="0 0 16 16"><rect x="1" y="3" width="14" height="10" fill="#f7f2e3" stroke="#222" stroke-width="1"/><polyline points="1,3 8,9 15,3" fill="none" stroke="#2b5c78" stroke-width="1.2"/><rect x="7" y="7" width="2" height="2" fill="#c94a38"/></svg>`,
    taskmgr: `<svg viewBox="0 0 16 16"><rect x="1" y="2" width="14" height="12" fill="#0d1f14" stroke="#222" stroke-width="1"/><line x1="1" y1="6" x2="15" y2="6" stroke="#194228" stroke-width="0.7"/><line x1="1" y1="10" x2="15" y2="10" stroke="#194228" stroke-width="0.7"/><polyline points="2,11 5,9 7,10 9,5 11,8 14,4" fill="none" stroke="#4ade80" stroke-width="1.4"/></svg>`,
    notepad: `<svg viewBox="0 0 16 16"><rect x="3" y="2" width="10" height="12" fill="#fcf5d4" stroke="#222" stroke-width="1"/><rect x="3" y="2" width="10" height="2.5" fill="#2b6f8a"/><line x1="5" y1="7" x2="11" y2="7" stroke="#8a7e68" stroke-width="1"/><line x1="5" y1="9.5" x2="11" y2="9.5" stroke="#8a7e68" stroke-width="1"/><line x1="5" y1="12" x2="9" y2="12" stroke="#8a7e68" stroke-width="1"/></svg>`,
    control: `<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="5" fill="#b8b09e" stroke="#222" stroke-width="1.2"/><circle cx="8" cy="8" r="2.2" fill="#2b5c78" stroke="#222" stroke-width="0.8"/><rect x="7" y="1" width="2" height="2" fill="#7c7566"/><rect x="7" y="13" width="2" height="2" fill="#7c7566"/><rect x="1" y="7" width="2" height="2" fill="#7c7566"/><rect x="13" y="7" width="2" height="2" fill="#7c7566"/></svg>`,
  };
  const ORION_APPS = {
    files:   { id: 'files',   proc: 'files.exe',   title: 'My Computer',     icon: ORION_SVGS.files,   ram: 28, cpu: 4,  w: 460, h: 320, menu: 'File  Edit  View  Go  Help' },
    voyager: { id: 'voyager', proc: 'voyager.exe', title: 'Voyager 6.0',     icon: ORION_SVGS.voyager, ram: 96, cpu: 14, w: 560, h: 400, menu: 'File  Edit  View  Bookmarks  Tools' },
    pulse:   { id: 'pulse',   proc: 'pulse.exe',   title: 'Pulse Messenger', icon: ORION_SVGS.pulse,   ram: 48, cpu: 6,  w: 500, h: 360, menu: 'Pulse  Buddies  Status  Help' },
    mail:    { id: 'mail',    proc: 'mail.exe',    title: 'Orion Mail',      icon: ORION_SVGS.mail,    ram: 42, cpu: 5,  w: 490, h: 345, menu: 'File  Message  Folders  Tools' },
    taskmgr: { id: 'taskmgr', proc: 'taskmgr.exe', title: 'Task Manager',    icon: ORION_SVGS.taskmgr, ram: 24, cpu: 8,  w: 450, h: 350, menu: 'File  Options  View  Processes' },
    notepad: { id: 'notepad', proc: 'notepad.exe', title: 'Notepad',         icon: ORION_SVGS.notepad, ram: 18, cpu: 2,  w: 420, h: 315, menu: 'File  Edit  Format  Help' },
    control: { id: 'control', proc: 'control.exe', title: 'Control Panel',   icon: ORION_SVGS.control, ram: 22, cpu: 3,  w: 430, h: 310, menu: 'File  System  Display  Help' },
  };

  function ensureOrionVM() {
    const or = ensureOrionState();
    if (!or.vm) {
      or.vm = {
        booted: false,
        wallpaper: 'petrol',
        hw: { cpu: 'Orion Core-M 1.8GHz', ramMB: 512, diskGB: 40, net: '512 Kbps DSL', os: 'Orion OS 6.0 (Build 6042)' },
        fs: {
          'C:/Users/Milo/Desktop/rent_note.txt': 'Alderbrook Apt #2B — Monthly Rent Reminder\nDue every 7 days ($120).\nNote: Check GigBoard on Voyager or pick up shifts on Main St.',
          'C:/Users/Milo/Documents/freelance_brief.txt': 'CLIENT BRIEF — ALDERBROOK LOCAL PRESS\nNeed clean seasonal menu flyer for Neighborhood Cafe.\nDeliver via http://gigboard.local',
          'C:/Users/Milo/Documents/mira_list.txt': 'Stuff Mira asked to do while visiting:\n1. Fries & shakes at Fast-Food Diner\n2. Sunset photos at University Park\n3. Late-night steamed buns at Corner Mini-Mart',
          'C:/System/kernel.cfg': 'ORION_KERNEL=6.0.42\nMEM_PAGING=ENABLED\nWINDOW_MANAGER=ORION_WM_2006\nLOCALE=EN_AR_UTF8',
        },
        mail: [
          { id: 'm1', from: 'Alderbrook Property Mgmt <billing@alderbrook-apts.local>', subj: 'Rent Statement — Apt 2B', date: 'Day 1, 07:45', read: false,
            body: 'Hello Milo Moretti,\n\nThis is a courtesy notice that rent ($120) is due at the end of the week. Payments are processed automatically from your account balance.\n\n— Alderbrook Property Management' },
          { id: 'm2', from: 'Alderbrook Local Press <jobs@gigboard.local>', subj: 'New Freelance Brief Available', date: 'Day 1, 08:10', read: false,
            body: 'Hi Milo,\n\nWe posted a new Café Seasonal Menu Flyer contract on http://gigboard.local. Open Voyager Browser to review specs and submit your work.' },
          { id: 'm3', from: 'Mira Moretti <mira@moretti.local>', subj: 'Do NOT forget!!', date: 'Day 1, 08:02', read: true,
            body: 'Hey big bro!! Just checking if Orion Mail still works on your ancient 512MB PC haha. Upgrade your RAM sometime!! 📷' },
        ],
      };
    }
    return or.vm;
  }

  const OrionOS = {
    isOpen: false,
    nextPid: 104,
    nextZ: 10,
    selectedIcon: null,
    activeWinId: null,
    windows: [], // { pid, appId, title, icon, x, y, w, h, z, minimized, state }
    drag: null,

    getUsedRamMB() {
      const base = 102; // orion.kernel (64) + explorer.shell (38)
      return base + this.windows.reduce((s, w) => s + (ORION_APPS[w.appId]?.ram || 24), 0);
    },
    getCpuPct() {
      const base = 6;
      return Math.min(99, base + this.windows.reduce((s, w) => s + (ORION_APPS[w.appId]?.cpu || 3), 0));
    },

    open() {
      const ov = document.getElementById('orion-overlay');
      if (!ov) return;
      this.isOpen = true;
      WorldManager.paused = true;
      ov.classList.remove('hidden');
      this.bindShellOnce();
      const vm = ensureOrionVM();
      this.applyWallpaper(vm.wallpaper);
      if (!vm.booted) this.runBootSequence();
      else {
        document.getElementById('orion-boot').classList.add('hidden');
        this.renderDesktop();
      }
    },

    close(shutdown = false) {
      const ov = document.getElementById('orion-overlay');
      if (ov) ov.classList.add('hidden');
      document.getElementById('orion-start-menu')?.classList.add('hidden');
      if (shutdown) {
        ensureOrionVM().booted = false;
        this.windows = [];
        this.activeWinId = null;
      }
      this.isOpen = false;
      WorldManager.paused = false;
      UI.updateHUD();
    },

    runBootSequence() {
      const bootEl = document.getElementById('orion-boot');
      const vm = ensureOrionVM();
      bootEl.classList.remove('hidden');
      bootEl.innerHTML = '';
      const lines = [
        'OrionBIOS v2.64 (C) 2006 Orion Microsystems Inc.',
        `CPU: ${vm.hw.cpu} ... OK`,
        `Memory Test: ${vm.hw.ramMB} MB SDRAM ... OK`,
        `Primary Master: ORION-HDD ${vm.hw.diskGB}GB ATA/100 ... MOUNTED (C:/)`,
        'Network Adapter: Alderbrook DSL 512 Kbps ... LINK UP',
        `Booting ${vm.hw.os} Virtual Kernel...`,
        '[  OK  ] Started orion.kernel (PID 1, 64 MB)',
        '[  OK  ] Started explorer.shell (PID 2, 38 MB)',
        'Welcome, Milo Moretti. (Click anywhere to skip)',
      ];
      let idx = 0;
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        vm.booted = true;
        bootEl.classList.add('hidden');
        if (this.windows.length === 0) this.launchApp('pulse');
        this.renderDesktop();
      };
      bootEl.onclick = finish;
      const tick = () => {
        if (done || !this.isOpen) return;
        if (idx < lines.length) {
          const row = document.createElement('div');
          row.textContent = lines[idx++];
          if (idx === lines.length) row.style.color = '#7ee081';
          bootEl.appendChild(row);
          setTimeout(tick, 175);
        } else {
          setTimeout(finish, 320);
        }
      };
      tick();
    },

    applyWallpaper(wp) {
      const d = document.getElementById('orion-desktop');
      if (!d) return;
      d.classList.remove('wp-olive', 'wp-slate');
      if (wp === 'olive') d.classList.add('wp-olive');
      else if (wp === 'slate') d.classList.add('wp-slate');
    },

    bindShellOnce() {
      if (this._bound) return;
      this._bound = true;
      document.getElementById('orion-start-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        document.getElementById('orion-start-menu').classList.toggle('hidden');
      });
      document.getElementById('orion-desktop').addEventListener('mousedown', (e) => {
        if (e.target.id === 'orion-desktop') {
          this.selectedIcon = null;
          document.getElementById('orion-start-menu').classList.add('hidden');
          this.renderIcons();
        }
      });
      window.addEventListener('mousemove', (e) => {
        if (!this.drag) return;
        const win = this.windows.find((w) => w.pid === this.drag.pid);
        if (!win) return;
        const desk = document.getElementById('orion-desktop').getBoundingClientRect();
        win.x = Math.max(0, Math.min(desk.width - 120, e.clientX - this.drag.ox));
        win.y = Math.max(0, Math.min(desk.height - 40, e.clientY - this.drag.oy));
        const el = document.querySelector(`.orion-win[data-pid="${win.pid}"]`);
        if (el) { el.style.left = `${win.x}px`; el.style.top = `${win.y}px`; }
      });
      window.addEventListener('mouseup', () => { this.drag = null; });
    },

    launchApp(appId, initState = {}) {
      document.getElementById('orion-start-menu')?.classList.add('hidden');
      const spec = ORION_APPS[appId];
      if (!spec) return;
      // Focus existing single-instance app (except notepad if opening a specific file)
      const existing = this.windows.find((w) => w.appId === appId && appId !== 'notepad');
      if (existing) {
        existing.minimized = false;
        existing.z = ++this.nextZ;
        this.activeWinId = existing.pid;
        if (initState.url) existing.state.url = initState.url;
        this.renderDesktop();
        return;
      }
      const vm = ensureOrionVM();
      if (this.getUsedRamMB() + spec.ram > vm.hw.ramMB) {
        UI.toast(`⚠️ OrionOS: Low Memory (${this.getUsedRamMB()}/${vm.hw.ramMB} MB). Close a window or End Task in Task Manager!`);
        return;
      }
      const offset = (this.windows.length % 5) * 26;
      const pid = this.nextPid++;
      this.windows.push({
        pid, appId, title: spec.title, icon: spec.icon,
        x: 112 + offset, y: 22 + offset, w: spec.w, h: spec.h,
        z: ++this.nextZ, minimized: false,
        state: Object.assign({ url: 'http://alderbrook-chronicle.local', buddy: 'roxy', mailId: 'm1', filePath: 'C:/Users/Milo/Desktop/rent_note.txt' }, initState),
      });
      this.activeWinId = pid;
      AudioEngine.playSfx('ui');
      this.renderDesktop();
    },

    killProcess(pid) {
      this.windows = this.windows.filter((w) => w.pid !== pid);
      if (this.activeWinId === pid) {
        const top = [...this.windows].filter((w) => !w.minimized).sort((a, b) => b.z - a.z)[0];
        this.activeWinId = top ? top.pid : null;
      }
      this.renderDesktop();
    },

    renderDesktop() {
      this.renderIcons();
      this.renderStartMenu();
      this.renderWindows();
      this.renderTaskbar();
    },

    renderIcons() {
      const box = document.getElementById('orion-icons');
      if (!box) return;
      box.innerHTML = Object.values(ORION_APPS).map((a) => `
        <button class="orion-dicon ${this.selectedIcon === a.id ? 'sel' : ''}" data-app="${a.id}">
          ${a.icon}<span>${a.title}</span>
        </button>`).join('');
      box.querySelectorAll('.orion-dicon').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.selectedIcon = btn.dataset.app;
          this.renderIcons();
        });
        btn.addEventListener('dblclick', (e) => {
          e.stopPropagation();
          this.launchApp(btn.dataset.app);
        });
      });
    },

    renderStartMenu() {
      const sm = document.getElementById('orion-start-menu');
      if (!sm) return;
      const vm = ensureOrionVM();
      sm.innerHTML = `<div class="orion-sm-hdr">✦ ${vm.hw.os} — Milo</div>
        ${Object.values(ORION_APPS).map((a) => `<button class="orion-sm-item" data-smapp="${a.id}"><span>${a.icon}</span><span>${a.title}</span></button>`).join('')}
        <div class="orion-sm-sep"></div>
        <button class="orion-sm-item" id="orion-stand-up"><span>🚶</span><span>Stand Up (Leave PC On)</span></button>
        <button class="orion-sm-item" id="orion-shutdown"><span>⏻</span><span>Shut Down Computer</span></button>`;
      sm.querySelectorAll('[data-smapp]').forEach((b) => b.addEventListener('click', () => this.launchApp(b.dataset.smapp)));
      sm.querySelector('#orion-stand-up').addEventListener('click', () => this.close(false));
      sm.querySelector('#orion-shutdown').addEventListener('click', () => this.close(true));
    },

    renderTaskbar() {
      const list = document.getElementById('orion-task-list');
      if (list) {
        list.innerHTML = this.windows.map((w) => `<button class="orion-tbtn ${this.activeWinId === w.pid && !w.minimized ? 'active' : ''}" data-tpid="${w.pid}">${w.icon} ${w.title}</button>`).join('');
        list.querySelectorAll('[data-tpid]').forEach((b) => b.addEventListener('click', () => {
          const w = this.windows.find((x) => x.pid === Number(b.dataset.tpid));
          if (!w) return;
          if (w.minimized || this.activeWinId !== w.pid) { w.minimized = false; w.z = ++this.nextZ; this.activeWinId = w.pid; }
          else { w.minimized = true; this.activeWinId = null; }
          this.renderDesktop();
        }));
      }
      const vm = ensureOrionVM();
      const ramEl = document.getElementById('orion-tray-ram');
      if (ramEl) ramEl.textContent = `RAM ${this.getUsedRamMB()}/${vm.hw.ramMB}M`;
      const clkEl = document.getElementById('orion-tray-clock');
      if (clkEl) clkEl.textContent = formatClockTime(ensureClockMinutes(), 'en');
    },

    renderWindows() {
      const host = document.getElementById('orion-windows');
      if (!host) return;
      host.innerHTML = '';
      for (const w of this.windows) {
        if (w.minimized) continue;
        const el = document.createElement('div');
        el.className = `orion-win ${this.activeWinId === w.pid ? '' : 'inactive'}`;
        el.dataset.pid = w.pid;
        el.style.cssText = `left:${w.x}px;top:${w.y}px;width:${w.w}px;height:${w.h}px;z-index:${w.z};`;
        const spec = ORION_APPS[w.appId] || {};
        el.innerHTML = `<div class="orion-win-bar"><span class="orion-win-title">${w.icon}<span>${w.title}</span></span><div class="orion-win-btns"><button class="orion-wbtn min" title="Minimize">_</button><button class="orion-wbtn cls" title="Close">×</button></div></div><div class="orion-menubar">${(spec.menu || 'File  Edit  Help').split('  ').map((m) => `<span>${m}</span>`).join('')}</div><div class="orion-win-body"></div><div class="orion-statusbar"><span>${spec.proc || 'app.exe'} (PID ${w.pid})</span><span>RAM ${spec.ram || 24} MB</span></div>`;
        el.addEventListener('mousedown', () => {
          if (this.activeWinId !== w.pid) { w.z = ++this.nextZ; this.activeWinId = w.pid; this.renderDesktop(); }
        });
        el.querySelector('.orion-win-bar').addEventListener('mousedown', (e) => {
          if (e.target.closest('.orion-wbtn')) return;
          w.z = ++this.nextZ; this.activeWinId = w.pid;
          this.drag = { pid: w.pid, ox: e.clientX - w.x, oy: e.clientY - w.y };
        });
        el.querySelector('.min').addEventListener('click', (e) => { e.stopPropagation(); w.minimized = true; this.activeWinId = null; this.renderDesktop(); });
        el.querySelector('.cls').addEventListener('click', (e) => { e.stopPropagation(); this.killProcess(w.pid); });
        this.renderAppBody(w, el.querySelector('.orion-win-body'));
        host.appendChild(el);
      }
    },

    renderAppBody(w, body) {
      const vm = ensureOrionVM();
      const or = ensureOrionState();
      const ar = meta.settings.lang === 'ar';

      if (w.appId === 'files') {
        const files = Object.keys(vm.fs);
        body.innerHTML = `<div style="margin-bottom:8px;font-weight:700;">Local Disk (C:) — ${vm.hw.diskGB} GB Total • Double-click a file to open in Notepad</div>
          <table class="os-table"><thead><tr><th>Path</th><th>Size</th><th>Action</th></tr></thead><tbody>
            ${files.map((p) => `<tr><td style="font-family:monospace;">📄 ${p}</td><td>${vm.fs[p].length} B</td><td><button class="os-btn" data-openf="${p}">Open</button></td></tr>`).join('')}
          </tbody></table>`;
        body.querySelectorAll('[data-openf]').forEach((b) => b.addEventListener('click', () => this.launchApp('notepad', { filePath: b.dataset.openf })));
      } else if (w.appId === 'notepad') {
        const fp = w.state.filePath || 'C:/Users/Milo/Desktop/rent_note.txt';
        const txt = vm.fs[fp] || '';
        body.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <span style="font-family:monospace;font-size:11px;">${fp}</span>
            <button class="os-btn" id="np-save">💾 Save</button>
          </div>
          <textarea id="np-ta" style="width:100%;height:205px;font-family:monospace;font-size:12px;padding:6px;border:1px inset #9a9486;resize:none;">${txt}</textarea>`;
        body.querySelector('#np-save').addEventListener('click', () => {
          vm.fs[fp] = body.querySelector('#np-ta').value;
          autoSave();
          AudioEngine.playSfx('ui');
          UI.toast(`Saved ${fp}`);
        });
      } else if (w.appId === 'taskmgr') {
        const used = this.getUsedRamMB(), maxR = vm.hw.ramMB, pctR = Math.round((used / maxR) * 100), cpu = this.getCpuPct();
        const rows = [
          { pid: 1, proc: 'orion.kernel', ram: 64, cpu: 2, sys: true },
          { pid: 2, proc: 'explorer.shell', ram: 38, cpu: 4, sys: true },
          ...this.windows.map((win) => ({ pid: win.pid, proc: ORION_APPS[win.appId].proc, ram: ORION_APPS[win.appId].ram, cpu: ORION_APPS[win.appId].cpu, sys: false })),
        ];
        body.innerHTML = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;">
            <div><strong>CPU Load: ${cpu}%</strong><div class="os-bar"><div class="os-bar-fill ${cpu > 75 ? 'warn' : ''}" style="width:${cpu}%"></div></div></div>
            <div><strong>Physical RAM: ${used} / ${maxR} MB (${pctR}%)</strong><div class="os-bar"><div class="os-bar-fill ${pctR > 80 ? 'warn' : ''}" style="width:${Math.min(100, pctR)}%"></div></div></div>
          </div>
          <canvas id="tm-crt-graph" width="410" height="58" style="width:100%;height:58px;display:block;margin-bottom:8px;border:2px inset #6e6a5e;background:#08140c;"></canvas>
          <table class="os-table"><thead><tr><th>PID</th><th>Process</th><th>CPU</th><th>RAM</th><th></th></tr></thead><tbody>
            ${rows.map((r) => `<tr><td>${r.pid}</td><td style="font-family:monospace;">${r.proc}</td><td>${r.cpu}%</td><td>${r.ram} MB</td><td>${r.sys ? '<span style="color:#777;">System</span>' : `<button class="os-btn" data-kill="${r.pid}">End Task</button>`}</td></tr>`).join('')}
          </tbody></table>`;
        const gcv = body.querySelector('#tm-crt-graph');
        if (gcv) {
          const g = gcv.getContext('2d');
          g.fillStyle = '#08140c'; g.fillRect(0, 0, gcv.width, gcv.height);
          g.strokeStyle = '#143822'; g.lineWidth = 1;
          for (let gx = 0; gx < gcv.width; gx += 16) { g.beginPath(); g.moveTo(gx, 0); g.lineTo(gx, gcv.height); g.stroke(); }
          for (let gy = 0; gy < gcv.height; gy += 14) { g.beginPath(); g.moveTo(0, gy); g.lineTo(gcv.width, gy); g.stroke(); }
          g.strokeStyle = '#4ade80'; g.lineWidth = 1.6; g.beginPath();
          for (let i = 0; i <= 40; i++) {
            const px = (i / 40) * gcv.width;
            const wave = Math.sin(i * 0.55 + this.windows.length) * 6 + Math.cos(i * 1.1) * 3;
            const py = gcv.height - Math.max(6, Math.min(gcv.height - 6, (cpu / 100) * (gcv.height - 12) + wave + 8));
            if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
          }
          g.stroke();
        }
        body.querySelectorAll('[data-kill]').forEach((b) => b.addEventListener('click', () => this.killProcess(Number(b.dataset.kill))));
      } else if (w.appId === 'control') {
        body.innerHTML = `<div style="font-weight:800;margin-bottom:6px;">System Properties</div>
          <table class="os-table" style="margin-bottom:10px;">
            <tr><td><strong>OS</strong></td><td>${vm.hw.os}</td></tr>
            <tr><td><strong>Processor</strong></td><td>${vm.hw.cpu}</td></tr>
            <tr><td><strong>Memory (RAM)</strong></td><td>${vm.hw.ramMB} MB SDRAM</td></tr>
            <tr><td><strong>Storage</strong></td><td>${vm.hw.diskGB} GB Local Disk (C:)</td></tr>
            <tr><td><strong>Network</strong></td><td>${vm.hw.net}</td></tr>
          </table>
          <div style="font-weight:800;margin-bottom:6px;">Desktop Wallpaper</div>
          <div style="display:flex;gap:6px;">
            <button class="os-btn" data-wp="petrol">Petrol Blue</button>
            <button class="os-btn" data-wp="olive">Sage Olive</button>
            <button class="os-btn" data-wp="slate">Classic Slate</button>
          </div>`;
        body.querySelectorAll('[data-wp]').forEach((b) => b.addEventListener('click', () => {
          vm.wallpaper = b.dataset.wp; this.applyWallpaper(vm.wallpaper); autoSave();
        }));
      } else if (w.appId === 'mail') {
        const curM = vm.mail.find((m) => m.id === w.state.mailId) || vm.mail[0];
        if (curM) curM.read = true;
        body.innerHTML = `<div style="display:grid;grid-template-columns:165px 1fr;gap:8px;height:100%;">
          <div style="border-right:1px solid #ccc;padding-right:6px;display:flex;flex-direction:column;gap:4px;">
            ${vm.mail.map((m) => `<button class="os-btn" data-mid="${m.id}" style="text-align:left;${m.id === curM.id ? 'border-color:#2b5c78;background:#fff;' : ''}">${m.read ? '' : '● '}<strong>${m.subj}</strong><div style="font-size:10px;color:#555;">${m.date}</div></button>`).join('')}
          </div>
          <div style="background:#fff;border:1px solid #bbb;padding:9px;white-space:pre-wrap;font-size:11.5px;line-height:1.5;"><strong>${curM.subj}</strong>
<span style="color:#555;">From: ${curM.from}</span>
<hr style="margin:6px 0;"/>${curM.body}</div>
        </div>`;
        body.querySelectorAll('[data-mid]').forEach((b) => b.addEventListener('click', () => { w.state.mailId = b.dataset.mid; this.renderDesktop(); }));
      } else if (w.appId === 'pulse') {
        const bid = w.state.buddy || 'roxy';
        const b = or.chats[bid] || or.chats.roxy;
        if (b.unread > 0) b.unread = 0;
        const stMap = { online: '🟢 Online', away: '🌙 Away', busy: '🎧 Busy' };
        body.innerHTML = `<div class="os-pulse-grid">
          <div style="border-right:1px solid #c5bfb0;padding-right:6px;display:flex;flex-direction:column;gap:5px;">
            <button class="os-btn" id="pl-status">${stMap[or.status] || stMap.online}</button>
            ${Object.entries(or.chats).map(([id, c]) => `<button class="os-btn" data-pbud="${id}" style="text-align:left;${id === bid ? 'background:#fff;border-color:#2b5c78;' : ''}">🟢 ${CharacterSystem.getDef(id).name}${c.unread > 0 ? ` (${c.unread})` : ''}<div style="font-size:10px;color:#555;font-weight:400;">${ar ? c.awayAr : c.awayEn}</div></button>`).join('')}
          </div>
          <div style="display:flex;flex-direction:column;height:100%;">
            <div style="flex:1;overflow-y:auto;background:#fff;border:1px solid #b5afa0;padding:8px;margin-bottom:6px;">
              ${b.msgs.map((m) => `<div class="os-pulse-msg ${m.from}"><span style="font-size:9.5px;color:#666;font-family:monospace;">[${m.time}]</span> <strong>${m.from === 'me' ? 'Milo' : CharacterSystem.getDef(bid).name}:</strong> ${ar ? m.ar : m.en}</div>`).join('')}
            </div>
            <div style="display:flex;flex-direction:column;gap:4px;">
              ${(AWAY_REPLIES[bid] || []).map((r, i) => `<button class="os-btn" data-preply="${i}" style="text-align:left;">↩ ${ar ? r.ar : r.en}</button>`).join('')}
            </div>
          </div>
        </div>`;
        body.querySelector('#pl-status').addEventListener('click', () => {
          const seq = ['online', 'away', 'busy'];
          or.status = seq[(seq.indexOf(or.status) + 1) % seq.length];
          this.renderDesktop();
        });
        body.querySelectorAll('[data-pbud]').forEach((el) => el.addEventListener('click', () => { w.state.buddy = el.dataset.pbud; this.renderDesktop(); }));
        body.querySelectorAll('[data-preply]').forEach((el) => el.addEventListener('click', () => {
          const r = (AWAY_REPLIES[bid] || [])[Number(el.dataset.preply)];
          if (!r) return;
          AudioEngine.playSfx('ui');
          const ch = or.chats[bid];
          ch.msgs.push({ from: 'me', time: formatClockTime(ensureClockMinutes(), 'en'), en: r.en, ar: r.ar });
          if (r.fx) r.fx();
          advanceMinutes(5, { skipDecay: true, skipClosingCheck: true });
          ch.msgs.push({ from: 'them', time: formatClockTime(ensureClockMinutes(), 'en'), en: r.backEn, ar: r.backAr });
          ch.lastSentDay = state.clock.day;
          autoSave();
          this.renderDesktop();
        }));
      } else if (w.appId === 'voyager') {
        const url = w.state.url || 'http://alderbrook-chronicle.local';
        const weather = getTodayWeather(), news = getTodayNewspaper(), tv = getFeaturedTvChannel();
        let pageHtml = '';
        if (url.includes('gigboard')) {
          pageHtml = `<h3 style="margin:0 0 6px;color:#1d4e63;">GigBoard — Alderbrook Freelance Network</h3>
            <div style="font-size:11px;margin-bottom:8px;">Account Balance: <strong>$${state.economy.money}</strong> • Freelance Reputation: <strong>${or.rep}</strong> • Completed: ${or.gigsDone}</div>
            ${GIG_CONTRACTS.map((g) => {
              const locked = or.rep < g.reqRep;
              return `<div style="display:flex;justify-content:space-between;align-items:center;padding:7px;border:1px solid #d0cabd;margin-bottom:6px;background:#faf8f2;">
                <div><strong>${g.icon} ${ar ? g.titleAr : g.titleEn}</strong><div style="font-size:10.5px;color:#555;">${ar ? g.clientAr : g.clientEn} • ${g.mins}m • Rep ${g.reqRep}+</div></div>
                <button class="os-btn" data-vgig="${g.id}" ${locked ? 'disabled' : ''}>${locked ? `Locked (${g.reqRep})` : `Accept (+$${g.pay})`}</button>
              </div>`;
            }).join('')}`;
        } else if (url.includes('hardware')) {
          const canRam = vm.hw.ramMB < 1024;
          const canCpu = !vm.hw.cpu.includes('Dual');
          pageHtml = `<h3 style="margin:0 0 6px;color:#1d4e63;">Orion Hardware Direct — Parts & Upgrades</h3>
            <div style="font-size:11px;margin-bottom:8px;">Current Rig: ${vm.hw.cpu} • ${vm.hw.ramMB} MB RAM • Balance: <strong>$${state.economy.money}</strong></div>
            <div style="display:flex;justify-content:space-between;align-items:center;padding:8px;border:1px solid #d0cabd;margin-bottom:6px;background:#faf8f2;">
              <div><strong>💾 1024 MB DDR2 RAM Upgrade</strong><div style="font-size:10.5px;color:#555;">Run all OrionOS apps simultaneously with zero memory warnings.</div></div>
              <button class="os-btn" id="buy-ram" ${(!canRam || state.economy.money < 65) ? 'disabled' : ''}>${canRam ? 'Buy ($65)' : 'Installed ✓'}</button>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;padding:8px;border:1px solid #d0cabd;background:#faf8f2;">
              <div><strong>⚡ Orion Core-Dual 2.6GHz CPU</strong><div style="font-size:10.5px;color:#555;">Lower CPU load & faster system responsiveness.</div></div>
              <button class="os-btn" id="buy-cpu" ${(!canCpu || state.economy.money < 95) ? 'disabled' : ''}>${canCpu ? 'Buy ($95)' : 'Installed ✓'}</button>
            </div>`;
        } else {
          pageHtml = `<div style="background:#184a63;color:#f7f2e3;padding:6px 10px;border-bottom:3px solid #d99b38;font-family:Georgia,serif;display:flex;justify-content:space-between;align-items:center;">
              <strong style="font-size:14px;letter-spacing:0.04em;">THE ALDERBROOK CHRONICLE</strong>
              <span style="font-size:10px;">EST. 1984 • DAY ${state.clock.day} • ${ar ? weather.ar : weather.en}</span>
            </div>
            <div style="background:#f5ecd2;border-bottom:1px solid #c9b995;padding:3px 8px;font-size:10px;color:#5c3a14;font-weight:700;">
              BULLETIN: ${ar ? news.titleAr : news.titleEn}  |  TONIGHT ON TV: ${ar ? tv.ar : tv.en}
            </div>
            <div style="display:grid;grid-template-columns:1fr 140px;gap:10px;padding-top:8px;">
              <div>
                <h4 style="margin:0 0 5px;font-family:Georgia,serif;font-size:13px;color:#183a4d;">${ar ? news.titleAr : news.titleEn}</h4>
                <p style="margin:0 0 8px;">${ar ? news.bodyAr : news.bodyEn}</p>
                <div style="font-size:10px;background:#f4f2eb;padding:6px;border:1px solid #c9c3b3;">
                  <strong>Main Street Directory:</strong><br/>
                  • Neighborhood Café (07:00–20:00)<br/>
                  • Fast-Food Diner (11:00–23:00)<br/>
                  • Corner Mini-Mart (Open 24 Hours)
                </div>
              </div>
              <div style="border-left:1px solid #d5cfc0;padding-left:8px;font-size:10px;">
                <div style="background:#e6e2d6;padding:3px 5px;font-weight:800;margin-bottom:4px;">LOCAL WEATHER</div>
                <div style="margin-bottom:8px;">${weather.icon} ${ar ? weather.ar : weather.en}</div>
                <div style="background:#e6e2d6;padding:3px 5px;font-weight:800;margin-bottom:4px;">TV LISTINGS</div>
                <div style="margin-bottom:8px;">${ar ? tv.ar : tv.en}</div>
                <div style="font-family:monospace;background:#111;color:#4ade80;padding:2px 5px;text-align:center;font-size:10px;">HITS: 004,812</div>
              </div>
            </div>`;
        }
        body.innerHTML = `<div class="os-urlbar">
            <input id="v-url" value="${url}" readonly />
            <button class="os-btn" data-nav="http://alderbrook-chronicle.local">📰 News</button>
            <button class="os-btn" data-nav="http://gigboard.local">💼 GigBoard</button>
            <button class="os-btn" data-nav="http://orion-hardware.local">🔧 Parts</button>
          </div>
          <div class="os-webpage">${pageHtml}</div>`;
        body.querySelectorAll('[data-nav]').forEach((b) => b.addEventListener('click', () => { w.state.url = b.dataset.nav; this.renderDesktop(); }));
        body.querySelectorAll('[data-vgig]').forEach((b) => b.addEventListener('click', () => {
          const g = GIG_CONTRACTS.find((x) => x.id === b.dataset.vgig);
          if (!g || b.disabled) return;
          if (!checkNeedGuard('work')) return;
          state.economy.money += g.pay; or.rep += g.repGain; or.gigsDone += 1;
          addNeed('rest', -14); addNeed('hunger', -10); addNeed('hydration', -10);
          advanceMinutes(g.mins, { skipDecay: true, skipClosingCheck: true, forceRefresh: true });
          AudioEngine.playSfx('coin'); autoSave();
          UI.toast(`GigBoard: Delivered "${g.titleEn}" (+$${g.pay})`);
          this.renderDesktop();
        }));
        body.querySelector('#buy-ram')?.addEventListener('click', () => {
          if (state.economy.money < 65 || vm.hw.ramMB >= 1024) return;
          state.economy.money -= 65; vm.hw.ramMB = 1024; AudioEngine.playSfx('coin'); autoSave();
          UI.toast('Installed 1024 MB DDR2 RAM! Check Task Manager.'); this.renderDesktop();
        });
        body.querySelector('#buy-cpu')?.addEventListener('click', () => {
          if (state.economy.money < 95 || vm.hw.cpu.includes('Dual')) return;
          state.economy.money -= 95; vm.hw.cpu = 'Orion Core-Dual 2.6GHz'; AudioEngine.playSfx('coin'); autoSave();
          UI.toast('Installed Orion Core-Dual 2.6GHz CPU!'); this.renderDesktop();
        });
      }
    },
  };

  function applyEffect(raw) {
    const parts = raw.split(':'), cmd = parts[0];
    if (cmd === 'rel') {
      const [, who, axis, deltaStr] = parts, delta = parseInt(deltaStr, 10) || 0;
      if (state.relationships[who] && typeof state.relationships[who][axis] === 'number') {
        state.relationships[who][axis] = clampStat(state.relationships[who][axis] + delta);
      }
      if (delta > 0) addNeed('mood', 3);
    } else if (cmd === 'fact') {
      const [, key, val] = parts;
      if (key === 'lumi_species' || key === 'lumi_relation_to_milo') return;
      state.facts[key] = val === 'true' ? true : val === 'false' ? false : val;
    } else if (cmd === 'set_belief') {
      const [, holder, key, val] = parts;
      if (state.beliefs[holder]) state.beliefs[holder][key] = val === 'true' ? true : val === 'false' ? false : val;
    } else if (cmd === 'lumi_stability') {
      state.lumi.stability = clampStat((state.lumi.stability || 70) + (parseInt(parts[1], 10) || 0));
    } else if (cmd === 'set_pov') {
      state.world.activePov = parts[1] === 'mira' ? 'mira' : 'milo';
      if (state.world.activePov === 'mira') {
        const b = getNextStoryBeat();
        if (b && b.room) { state.world.room = b.room; state.world.miloX = 320; state.world.miloY = 290; }
      }
    } else if (cmd === 'lumi_state') {
      if (['light', 'flicker', 'fire'].includes(parts[1])) state.lumi.state = parts[1];
    } else if (cmd === 'set_act') {
      state.clock.act = Math.max(state.clock.act, parseInt(parts[1], 10) || 1);
    } else if (cmd === 'complete') {
      const evId = parts[1];
      if (!state.narrative.completedEvents.includes(evId)) state.narrative.completedEvents.push(evId);
      if (evId === 'a2_1_mira_arrival') state.facts.mira_visiting = true;
      if (evId === 'a3_5_breathing_room') { const p = state.promises.find((x) => x.id === 'roxy_cafe_date'); if (p) p.status = 'kept'; }
      syncDynamicMessages(); autoSave();
    } else if (cmd === 'promise') {
      const pid = parts[1];
      if (pid === 'roxy_cafe_date' && !state.promises.find((x) => x.id === pid)) {
        state.promises.push({ id: pid, withChar: 'roxy', en: 'Coffee date with Roxy at the Neighborhood Café', ar: 'موعد قهوة مع روكسي في مقهى الحي', status: 'active' });
      }
    } else if (cmd === 'advance_time') {
      advanceTime();
    } else if (cmd === 'unlock_ending') {
      if (!meta.unlockedEndings.includes(parts[1])) { meta.unlockedEndings.push(parts[1]); saveMeta(); }
    }
  }

  function addPhoneMsg(contact, id, en, ar) {
    const arr = state.phone.threads[contact];
    if (!arr || arr.some((m) => m.id === id)) return;
    arr.push({ id, from: contact, en, ar });
    state.phone.unread += 1;
    AudioEngine.playSfx('phone');
  }

  function syncDynamicMessages() {
    const done = (id) => state.narrative.completedEvents.includes(id);
    if (done('a1_2_lumi_arrival')) addPhoneMsg('lumi', 'lu1', 'Milo!! Lumi learned how to press the glowing rectangle letters!! ☀', 'ميلو!! تعلمت لومي الضغط على حروف المستطيل المضيء!! ☀');
    if (done('a2_4_mira_leaves')) {
      if (state.beliefs.mira.knows_alien) addPhoneMsg('mira', 'm2_alien', "Made it to Mom's! Lasagna smells incredible. Tell my favorite secret alien I miss her already!", 'وصلت لبيت أمي! رائحة اللازانيا مذهلة. أخبر فضائيتي السرية المفضلة أنني أشتاق لها بالفعل!');
      else addPhoneMsg('mira', 'm2_norm', "Made it to Mom's! Tell Lumi I'm sending her that waffle recipe tonight!", 'وصلت لبيت أمي! أخبر لومي أنني سأرسل لها وصفة الوافل الليلة!');
      addPhoneMsg('roxy', 'r2', 'Flight landed early! Heading to your apartment soon. Hope the couch is free 😘', 'وصلت طائرتي مبكرًا! قادمة إلى شقتك قريبًا. أتمنى أن تكون الأريكة فارغة 😘');
    }
    if (done('a3_1_roxy_returns')) {
      addPhoneMsg('luca', 'l2',
        state.beliefs.luca.knows_alien ? 'Heard Roxy is back. Stay calm, keep the story simple, and text me if you need backup.' : 'Saw Roxy on campus—she looks happy to be back. Everything okay at your place?',
        state.beliefs.luca.knows_alien ? 'سمعت أن روكسي عادت. حافظ على هدوئك، وراسلني إن احتجت مساندة.' : 'رأيت روكسي في الجامعة وتبدو سعيدة بعودتها. هل كل شيء بخير في شقتك؟'
      );
    }
    if (done('a3_4_conflicting_claims')) addPhoneMsg('roxy', 'r3', "Meet me at the Neighborhood Café when you're ready. I actually want to talk—without shouting.", 'قابلني في مقهى الحي عندما تكون مستعدًا. أريد التحدث بصدق—دون صراخ.');
  }

  // -----------------------------------------------------------------------
  // 6. STORY SCHEDULER
  // -----------------------------------------------------------------------
  const STORY_SEQUENCE = [
    { id: 'a1_1_ordinary_day', objKey: 'a1_1', room: 'apartment_living', autoStart: true },
    { id: 'a1_2_lumi_arrival', objKey: 'a1_2', room: 'apartment_living', triggerObj: 'door_hall' },
    { id: 'a1_3_house_rules', objKey: 'a1_3', room: 'apartment_living', triggerNpc: 'lumi' },
    { id: 'a2_1_mira_arrival', objKey: 'a2_1', room: 'apartment_living', triggerNpc: 'mira' },
    { id: 'a2_2_mira_lumi_friendship', objKey: 'a2_2', room: 'park', triggerNpc: 'mira' },
    { id: 'a2_3_luca_visit', objKey: 'a2_3', room: 'cafe', triggerNpc: 'luca' },
    { id: 'a2_4_mira_leaves', objKey: 'a2_4', room: 'apartment_living', triggerNpc: 'mira' },
    { id: 'mira_interlude_1', objKey: 'mira_1', room: 'cafe', triggerNpc: 'luca' },
    { id: 'a3_1_roxy_returns', objKey: 'a3_1', room: 'apartment_living', triggerNpc: 'roxy' },
    { id: 'a3_2_same_couch', objKey: 'a3_2', room: 'apartment_living', triggerNpc: 'roxy' },
    { id: 'a3_3_fire_in_living_room', objKey: 'a3_3', room: 'apartment_living', triggerNpc: 'lumi' },
    { id: 'a3_4_conflicting_claims', objKey: 'a3_4', room: 'apartment_living', triggerNpc: 'roxy' },
    { id: 'mira_interlude_2', objKey: 'mira_2', room: 'park', triggerNpc: 'luca' },
    { id: 'a3_5_breathing_room', objKey: 'a3_5', room: 'cafe', triggerNpc: 'roxy' },
    { id: 'a4_1_definitions_of_love', objKey: 'a4_1', room: 'apartment_living', triggerNpc: 'lumi' },
    { id: 'a4_2_decision_about_truth', objKey: 'a4_2', room: 'apartment_living', triggerNpc: 'roxy' },
  ];

  function getNextStoryBeat() {
    if (state.narrative.completedEvents.includes('a4_3_resolution')) return null;
    for (const beat of STORY_SEQUENCE) if (!state.narrative.completedEvents.includes(beat.id)) return beat;
    return null;
  }

  // -----------------------------------------------------------------------
  // 7. EXPANDED 9-LOCATION WORLD DEFINITIONS
  // -----------------------------------------------------------------------
  const ROOM_DATA = {
    apartment_living: {
      music: 'home',
      bounds: { x1: 24, y1: 126, x2: 616, y2: 348 },
      colliders: [
        { x: 190, y: 136, w: 180, h: 58 }, { x: 224, y: 210, w: 112, h: 38 },
        { x: 24, y: 174, w: 80, h: 56 }, { x: 462, y: 86, w: 170, h: 56 }, { x: 484, y: 202, w: 120, h: 48 },
      ],
      interactables: [
        { id: 'sofa', x: 280, y: 194, knot: 'inspect_sofa' },
        { id: 'tv', x: 64, y: 234, knot: 'inspect_tv' },
        { id: 'kitchen', x: 522, y: 152, openModal: 'kitchen-modal', needCat: 'food' },
        { id: 'window', x: 280, y: 128, knot: 'inspect_window' },
        { id: 'bookshelf', x: 126, y: 132, knot: 'inspect_bookshelf' },
        { id: 'door_bedroom', x: 130, y: 223, toRoom: 'apartment_bedroom', destX: 492, destY: 226 },
        { id: 'door_hall', x: 320, y: 342, toRoom: 'apartment_hall', destX: 320, destY: 152 },
      ],
    },
    apartment_bedroom: {
      music: 'quiet_night',
      bounds: { x1: 24, y1: 126, x2: 616, y2: 348 },
      colliders: [{ x: 70, y: 148, w: 128, h: 124 }, { x: 436, y: 134, w: 136, h: 58 }, { x: 200, y: 146, w: 40, h: 36 }],
      interactables: [
        { id: 'bed', x: 134, y: 278, openModal: 'sleep-modal', needCat: 'rest' },
        { id: 'pc', x: 504, y: 204, openModal: 'pc-modal' },
        { id: 'door_living', x: 576, y: 342, toRoom: 'apartment_living', destX: 58, destY: 146 },
      ],
    },
    apartment_hall: {
      music: 'home',
      bounds: { x1: 40, y1: 134, x2: 600, y2: 346 },
      colliders: [{ x: 428, y: 112, w: 114, h: 34 }],
      interactables: [
        { id: 'door_living', x: 320, y: 138, toRoom: 'apartment_living', destX: 320, destY: 320 },
        { id: 'mail_slot', x: 144, y: 146, openModal: 'rent-modal' },
        { id: 'door_city', x: 320, y: 336, openTravel: true },
      ],
    },
    campus_courtyard: {
      music: 'campus',
      bounds: { x1: 24, y1: 142, x2: 616, y2: 346 },
      colliders: [{ x: 138, y: 248, w: 82, h: 30 }, { x: 418, y: 248, w: 82, h: 30 }, { x: 126, y: 136, w: 78, h: 36 }],
      interactables: [
        { id: 'notice_board', x: 165, y: 182, openModal: 'campus-modal' },
        { id: 'door_city', x: 320, y: 340, openTravel: true },
      ],
    },
    cafe: {
      music: 'cafe',
      bounds: { x1: 24, y1: 138, x2: 616, y2: 346 },
      colliders: [{ x: 394, y: 124, w: 218, h: 32 }, { x: 96, y: 184, w: 112, h: 42 }, { x: 254, y: 184, w: 112, h: 42 }, { x: 96, y: 268, w: 112, h: 42 }, { x: 370, y: 246, w: 112, h: 42 }],
      interactables: [
        { id: 'cafe_counter', x: 496, y: 168, openModal: 'cafe-modal', needCat: 'drink' },
        { id: 'door_city', x: 320, y: 340, openTravel: true },
      ],
    },
    park: {
      music: 'park',
      bounds: { x1: 24, y1: 138, x2: 616, y2: 346 },
      colliders: [{ x: 444, y: 100, w: 180, h: 76 }, { x: 124, y: 164, w: 88, h: 32 }, { x: 422, y: 286, w: 88, h: 32 }],
      interactables: [
        { id: 'park_bench', x: 168, y: 204, openModal: 'bench-rest', needCat: 'rest' },
        { id: 'door_city', x: 320, y: 340, openTravel: true },
      ],
    },
    fast_food_diner: {
      music: 'cafe',
      bounds: { x1: 24, y1: 134, x2: 616, y2: 346 },
      colliders: [{ x: 248, y: 96, w: 360, h: 58 }, { x: 42, y: 184, w: 146, h: 44 }, { x: 42, y: 266, w: 146, h: 44 }, { x: 422, y: 222, w: 146, h: 44 }],
      interactables: [
        { id: 'diner_counter', x: 360, y: 164, openModal: 'diner-modal', needCat: 'food' },
        { id: 'door_city', x: 320, y: 340, openTravel: true },
      ],
    },
    corner_mart: {
      music: 'campus',
      bounds: { x1: 24, y1: 134, x2: 616, y2: 346 },
      colliders: [{ x: 36, y: 86, w: 186, h: 56 }, { x: 110, y: 196, w: 152, h: 58 }, { x: 374, y: 196, w: 152, h: 58 }],
      interactables: [
        { id: 'mart_counter', x: 128, y: 156, openModal: 'mart-modal', needCat: 'food' },
        { id: 'door_city', x: 320, y: 340, openTravel: true },
      ],
    },
    gift_shop: {
      music: 'home',
      bounds: { x1: 24, y1: 134, x2: 616, y2: 346 },
      colliders: [{ x: 212, y: 174, w: 216, h: 58 }],
      interactables: [
        { id: 'gift_counter', x: 320, y: 244, openModal: 'gift-modal' },
        { id: 'door_city', x: 320, y: 340, openTravel: true },
      ],
    },
  };

  function getActiveNPCsForRoom(roomId) {
    const npcs = [], beat = getNextStoryBeat(), lumiSprite = state.lumi.state === 'fire' ? 'lumi_fire' : 'lumi_light';
    if (roomId === 'apartment_living') {
      if (state.facts.lumi_sheltered) npcs.push({ id: 'lumi', sprite: lumiSprite, x: 284, y: 196, casualKnot: 'talk_lumi_casual' });
      if ((beat && beat.id === 'a2_1_mira_arrival') || (state.facts.mira_visiting && !state.facts.mira_voluntarily_left)) npcs.push({ id: 'mira', sprite: 'mira', x: 392, y: 238, casualKnot: 'talk_mira_casual' });
      if ((beat && beat.id === 'a3_1_roxy_returns') || state.facts.roxy_returned) npcs.push({ id: 'roxy', sprite: 'roxy', x: 224, y: 266, casualKnot: 'talk_roxy_casual' });
    } else if (roomId === 'park') {
      if (beat && beat.id === 'mira_interlude_2') { npcs.push({ id: 'luca', sprite: 'luca', x: 244, y: 222, casualKnot: 'talk_luca_casual' }); }
      else if (beat && beat.id === 'a2_2_mira_lumi_friendship') {
        npcs.push({ id: 'mira', sprite: 'mira', x: 204, y: 220, casualKnot: 'talk_mira_casual' });
        npcs.push({ id: 'lumi', sprite: lumiSprite, x: 244, y: 222, casualKnot: 'talk_lumi_casual' });
      }
    } else if (roomId === 'cafe') {
      if (beat && beat.id === 'a2_3_luca_visit') npcs.push({ id: 'luca', sprite: 'luca', x: 310, y: 238, casualKnot: 'talk_luca_casual' });
      else if (beat && beat.id === 'a3_5_breathing_room') {
        npcs.push({ id: 'roxy', sprite: 'roxy', x: 156, y: 238, casualKnot: 'talk_roxy_casual' });
        npcs.push({ id: 'luca', sprite: 'luca', x: 310, y: 238, casualKnot: 'talk_luca_casual' });
        npcs.push({ id: 'mira', sprite: 'mira', x: 344, y: 238, casualKnot: 'talk_mira_casual' });
      } else npcs.push({ id: 'luca', sprite: 'luca', x: 310, y: 238, casualKnot: 'talk_luca_casual' });
    } else if (roomId === 'campus_courtyard') {
      if (!beat || beat.id !== 'a2_3_luca_visit') npcs.push({ id: 'luca', sprite: 'luca', x: 458, y: 292, casualKnot: 'talk_luca_casual' });
    }
    return npcs;
  }

  // -----------------------------------------------------------------------
  // 8. WORLD RENDERER (Phaser 4.2.1 + Canvas2D Fallback)
  // -----------------------------------------------------------------------
  
  // -----------------------------------------------------------------------
  // PHASE 3.5 — SMART OBJECTS LITE, 16x16 A* PATHFINDING & AUTONOMOUS NPC AI
  // -----------------------------------------------------------------------
  const SMART_OBJECTS = {
    apartment_living: [
      { id: 'sofa_l', x: 222, y: 198, icon: '🛋', advertises: 'energy', duration: 6.5 },
      { id: 'sofa_c', x: 280, y: 198, icon: '🛋', advertises: 'energy', duration: 6.5 },
      { id: 'sofa_r', x: 336, y: 198, icon: '🛋', advertises: 'energy', duration: 6.5 },
      { id: 'kitchen_tea', x: 522, y: 158, icon: '☕', advertises: 'hunger', duration: 5.0 },
      { id: 'tv_watch', x: 112, y: 214, icon: '📺', advertises: 'curiosity', duration: 6.0 },
      { id: 'window_gaze', x: 280, y: 136, icon: '🪟', advertises: 'curiosity', duration: 5.5 },
      { id: 'bookshelf_browse', x: 126, y: 138, icon: '📖', advertises: 'curiosity', duration: 5.0 },
    ],
    cafe: [
      { id: 'cafe_t1', x: 156, y: 238, icon: '☕', advertises: 'hunger', duration: 6.5 },
      { id: 'cafe_t2', x: 310, y: 238, icon: '☕', advertises: 'energy', duration: 6.5 },
      { id: 'cafe_cnt', x: 496, y: 172, icon: '🥐', advertises: 'hunger', duration: 4.5 },
      { id: 'cafe_t3', x: 424, y: 300, icon: '📖', advertises: 'curiosity', duration: 6.0 },
    ],
    park: [
      { id: 'park_b1', x: 168, y: 204, icon: '🌿', advertises: 'energy', duration: 6.5 },
      { id: 'park_pond', x: 420, y: 186, icon: '🦆', advertises: 'curiosity', duration: 5.5 },
      { id: 'park_b2', x: 462, y: 326, icon: '☀', advertises: 'energy', duration: 6.0 },
    ],
    campus_courtyard: [
      { id: 'camp_b1', x: 178, y: 288, icon: '📖', advertises: 'curiosity', duration: 6.0 },
      { id: 'camp_b2', x: 458, y: 288, icon: '☕', advertises: 'energy', duration: 6.0 },
      { id: 'camp_board', x: 165, y: 184, icon: '📌', advertises: 'curiosity', duration: 4.5 },
    ],
  };

  const NavGrid = {
    CELL: 16, COLS: 40, ROWS: 22, cache: {},
    getGrid(roomId) {
      if (this.cache[roomId]) return this.cache[roomId];
      const grid = new Uint8Array(this.COLS * this.ROWS);
      for (let r = 0; r < this.ROWS; r++) {
        for (let c = 0; c < this.COLS; c++) {
          const wx = c * this.CELL + 8, wy = r * this.CELL + 8;
          grid[r * this.COLS + c] = WorldManager.canStandAt(roomId, wx, wy) ? 0 : 1;
        }
      }
      this.cache[roomId] = grid;
      return grid;
    },
    nearestWalkable(grid, c, r) {
      c = Math.max(0, Math.min(this.COLS - 1, c)); r = Math.max(0, Math.min(this.ROWS - 1, r));
      if (grid[r * this.COLS + c] === 0) return { c, r };
      for (let rad = 1; rad <= 5; rad++) {
        for (let dr = -rad; dr <= rad; dr++) {
          for (let dc = -rad; dc <= rad; dc++) {
            const nc = c + dc, nr = r + dr;
            if (nc >= 0 && nc < this.COLS && nr >= 0 && nr < this.ROWS && grid[nr * this.COLS + nc] === 0) return { c: nc, r: nr };
          }
        }
      }
      return { c, r };
    },
    findPath(roomId, sx, sy, gx, gy) {
      const grid = this.getGrid(roomId);
      const start = this.nearestWalkable(grid, Math.floor(sx / this.CELL), Math.floor(sy / this.CELL));
      const goal = this.nearestWalkable(grid, Math.floor(gx / this.CELL), Math.floor(gy / this.CELL));
      if (start.c === goal.c && start.r === goal.r) return [];
      const key = (c, r) => r * this.COLS + c;
      const open = [start], came = {}, gScore = {}, fScore = {};
      const sk = key(start.c, start.r), gk = key(goal.c, goal.r);
      gScore[sk] = 0; fScore[sk] = Math.abs(goal.c - start.c) + Math.abs(goal.r - start.r);
      const dirs = [[1,0],[-1,0],[0,1],[0,-1]];
      let iter = 0;
      while (open.length && iter++ < 600) {
        let bi = 0;
        for (let i = 1; i < open.length; i++) if ((fScore[key(open[i].c, open[i].r)] ?? 1e9) < (fScore[key(open[bi].c, open[bi].r)] ?? 1e9)) bi = i;
        const cur = open.splice(bi, 1)[0], ck = key(cur.c, cur.r);
        if (ck === gk) {
          const pts = []; let k = ck;
          while (k !== sk && came[k] !== undefined) {
            const rr = Math.floor(k / this.COLS), cc = k % this.COLS;
            pts.unshift({ x: cc * this.CELL + 8, y: rr * this.CELL + 8 });
            k = came[k];
          }
          return pts;
        }
        for (const [dc, dr] of dirs) {
          const nc = cur.c + dc, nr = cur.r + dr;
          if (nc < 0 || nc >= this.COLS || nr < 0 || nr >= this.ROWS) continue;
          const nk = key(nc, nr); if (grid[nk] === 1) continue;
          const tg = (gScore[ck] ?? 1e9) + 1;
          if (tg < (gScore[nk] ?? 1e9)) {
            came[nk] = ck; gScore[nk] = tg; fScore[nk] = tg + Math.abs(goal.c - nc) + Math.abs(goal.r - nr);
            if (!open.some((n) => n.c === nc && n.r === nr)) open.push({ c: nc, r: nr });
          }
        }
      }
      return [];
    },
  };

  const NpcAI = {
    roomId: null,
    agents: [],
    reservations: {},
    globalInitCooldown: 16,
    phoneTimer: 0,

    syncRoom(roomId) {
      this.roomId = roomId;
      this.reservations = {};
      const baseList = getActiveNPCsForRoom(roomId);
      this.agents = baseList.map((n) => ({
        id: n.id, sprite: n.sprite, x: n.x, y: n.y, facing: 'down', animTick: 0,
        casualKnot: n.casualKnot, mode: 'idle', path: [], slotId: null,
        timer: 2.0 + Math.random() * 2.5, bubble: '', initKnot: null, initCooldown: 18 + Math.random() * 14,
      }));
    },

    releaseSlot(ag) {
      if (ag.slotId && this.reservations[ag.slotId] === ag.id) delete this.reservations[ag.slotId];
      ag.slotId = null;
    },

    chooseNextGoal(ag) {
      this.releaseSlot(ag);
      const needs = state.npcNeeds[ag.id] || { energy: 75, hunger: 75, social: 75, curiosity: 75 };
      const beat = getNextStoryBeat();
      const hasStoryHere = beat && beat.room === this.roomId && beat.triggerNpc === ag.id;

      // 1. Check Character-Driven Initiative toward Milo! (respecting cooldowns & story markers)
      const wantsInit = !hasStoryHere && this.globalInitCooldown <= 0 && ag.initCooldown <= 0 && (
        needs.social < 62 ||
        (ag.id === 'lumi' && state.lumi.stability < 60) ||
        (ag.id === 'roxy' && (state.relationships.roxy.suspicion > 35 || state.needs.mood < 50)) ||
        (ag.id === 'mira' && Math.random() < 0.45) ||
        (ag.id === 'luca' && (state.needs.mood < 50 || state.clock.day >= state.economy.rentDueDay))
      );

      if (wantsInit && state.world.activePov === 'milo') {
        const path = NavGrid.findPath(this.roomId, ag.x, ag.y, state.world.miloX, state.world.miloY + 28);
        if (path.length > 0) {
          ag.mode = 'approaching';
          ag.path = path;
          ag.bubble = ag.id === 'lumi' && state.lumi.state !== 'fire' ? '💭' : '💬';
          return;
        }
      }

      // 2. Otherwise pick highest-utility Smart Object in the room
      const objs = (SMART_OBJECTS[this.roomId] || []).filter((o) => !this.reservations[o.id]);
      if (!objs.length) { ag.mode = 'idle'; ag.timer = 4; ag.bubble = ''; return; }

      let best = objs[0], bestScore = -1;
      for (const o of objs) {
        const deficit = 100 - (needs[o.advertises] ?? 70);
        let bias = Math.random() * 18;
        if (ag.id === 'lumi' && (o.id === 'kitchen_tea' || o.id === 'window_gaze' || o.id.startsWith('sofa'))) bias += 14;
        if (ag.id === 'mira' && (o.id === 'kitchen_tea' || o.id === 'tv_watch')) bias += 15;
        if (ag.id === 'roxy' && (o.id.startsWith('sofa') || o.id === 'cafe_t1')) bias += 14;
        if (ag.id === 'luca' && (o.id.startsWith('cafe_') || o.id.startsWith('camp_'))) bias += 14;
        const score = deficit + bias;
        if (score > bestScore) { bestScore = score; best = o; }
      }

      this.reservations[best.id] = ag.id;
      ag.slotId = best.id;
      const path = NavGrid.findPath(this.roomId, ag.x, ag.y, best.x, best.y);
      ag.path = path;
      ag.mode = path.length ? 'walking' : 'using';
      ag.bubble = path.length ? '' : best.icon;
      ag.timer = best.duration;
    },

    onArriveAtMilo(ag) {
      ag.path = [];
      ag.initCooldown = 48;
      this.globalInitCooldown = 28;
      const needs = state.npcNeeds[ag.id];
      if (needs) needs.social = clampStat(needs.social + 30);

      // Character-Driven Initiative Behavior!
      if (ag.id === 'lumi' && state.lumi.state !== 'fire') {
        // Light Lumi: shy waiting bubble, waits for player click/E!
        ag.mode = 'waiting_shy';
        ag.bubble = '...💭';
        ag.initKnot = 'init_lumi_shy';
        ag.timer = 14;
      } else if (ag.id === 'lumi' && state.lumi.state === 'fire') {
        // Fire Lumi: bold direct initiation!
        ag.mode = 'idle'; ag.bubble = ''; ag.timer = 6;
        VN.start('init_lumi_fire');
      } else if (ag.id === 'roxy') {
        // Roxy: confident direct initiation immediately!
        ag.mode = 'idle'; ag.bubble = ''; ag.timer = 6;
        VN.start('init_roxy_direct');
      } else if (ag.id === 'luca') {
        // Luca: direct if serious/urgent (low mood, rent due, or knows alien); patient bubble if casual
        const urgent = state.needs.mood < 50 || state.clock.day >= state.economy.rentDueDay || state.beliefs.luca.knows_alien;
        if (urgent) {
          ag.mode = 'idle'; ag.bubble = ''; ag.timer = 6;
          VN.start('init_luca_serious');
        } else {
          ag.mode = 'waiting_shy'; ag.bubble = '☕💬'; ag.initKnot = 'init_luca_serious'; ag.timer = 14;
        }
      } else if (ag.id === 'mira') {
        // Mira: spontaneous & changeable (50% bursts right in, 50% playful waiting bubble!)
        if (Math.random() < 0.5) {
          ag.mode = 'idle'; ag.bubble = ''; ag.timer = 6;
          VN.start('init_mira_spark');
        } else {
          ag.mode = 'waiting_shy'; ag.bubble = '✨💬'; ag.initKnot = 'init_mira_spark'; ag.timer = 13;
        }
      }
    },

    tickPhoneInitiative(dt) {
      this.phoneTimer += dt;
      if (this.phoneTimer < 26) return;
      this.phoneTimer = 0;
      const present = new Set(this.agents.map((a) => a.id));
      // Off-room interactive phone initiatives (strictly timeline-safe!)
      if (!present.has('roxy') && state.facts.roxy_away && !state.phone.threads.roxy.some((m) => m.id === 'r_init1')) {
        state.phone.threads.roxy.push({
          id: 'r_init1', from: 'roxy',
          en: 'Just finished my afternoon plans on the trip. Tell me honestly—what are you up to right now, Milo?',
          ar: 'أنهيت مشاويري اليوم في الرحلة. قل لي بصدق—ماذا تفعل الآن يا Milo؟',
          replies: [
            { id: 'ri1_a', en: 'Thinking of you & keeping the apartment tidy!', ar: 'أفكر فيكِ وأحافظ على ترتيب الشقة!', replyEn: 'Aww, keep that energy for when I land 😘', replyAr: 'يا لطيف، احتفظ بهذا الحماس لعودتي 😘', eff: 'roxy_pos' },
            { id: 'ri1_b', en: 'Working hard for rent money!', ar: 'أعمل بجد لجمع مال الإيجار!', replyEn: 'Responsible Milo is surprisingly attractive. Don’t skip dinner!', replyAr: 'ميلو المسؤول جذاب بشكل مفاجئ. لا تنسَ العشاء!', eff: 'roxy_trust' },
          ],
        });
        state.phone.unread += 1; AudioEngine.playSfx('phone'); UI.updateHUD();
      } else if (!present.has('mira') && state.facts.mira_voluntarily_left && !state.phone.threads.mira.some((m) => m.id === 'm_init1')) {
        state.phone.threads.mira.push({
          id: 'm_init1', from: 'mira',
          en: 'Hey bro! Mom made extra pasta—are you actually eating real meals or surviving on toast again?',
          ar: 'أهلًا يا أخي! أمي أعدّت معكرونة إضافية—هل تأكل وجبات حقيقية أم تعيش على التوست مجددًا؟',
          replies: [
            { id: 'mi1_a', en: 'Cooking real meals like a pro, promise!', ar: 'أطبخ وجبات حقيقية باحتراف، أعدكِ!', replyEn: 'Pics or it didn’t happen!! 😂', replyAr: 'صور وإلا فلن أصدق!! 😂', eff: 'mira_pos' },
            { id: 'mi1_b', en: 'Save me a plate, I miss home food!', ar: 'احفظي لي طبقًا، اشتقت لأكل البيت!', replyEn: 'Already packed a box for you! ❤️', replyAr: 'جهزتُ لك علبة بالفعل! ❤️', eff: 'mira_pos' },
          ],
        });
        state.phone.unread += 1; AudioEngine.playSfx('phone'); UI.updateHUD();
      }
    },

    tick(dt) {
      if (WorldManager.paused) return;
      this.globalInitCooldown = Math.max(0, this.globalInitCooldown - dt);
      this.tickPhoneInitiative(dt);

      for (const ag of this.agents) {
        // Gentle autonomous need decay
        const n = state.npcNeeds[ag.id];
        if (n) {
          n.energy = clampStat(n.energy - dt * 0.45);
          n.hunger = clampStat(n.hunger - dt * 0.55);
          n.social = clampStat(n.social - dt * 0.75);
          n.curiosity = clampStat(n.curiosity - dt * 0.6);
        }
        ag.initCooldown = Math.max(0, ag.initCooldown - dt);

        if (ag.mode === 'walking' || ag.mode === 'approaching') {
          if (ag.mode === 'approaching' && Math.hypot(ag.x - state.world.miloX, ag.y - state.world.miloY) < 54) {
            this.onArriveAtMilo(ag);
            continue;
          }
          if (!ag.path.length) {
            if (ag.mode === 'approaching') { this.onArriveAtMilo(ag); }
            else {
              ag.mode = 'using';
              const obj = (SMART_OBJECTS[this.roomId] || []).find((o) => o.id === ag.slotId);
              ag.bubble = obj ? obj.icon : '';
              ag.facing = 'down';
            }
            continue;
          }
          const wp = ag.path[0], dx = wp.x - ag.x, dy = wp.y - ag.y, dist = Math.hypot(dx, dy);
          const spd = ag.id === 'mira' ? 88 : 68;
          if (dist < 4) {
            ag.x = wp.x; ag.y = wp.y; ag.path.shift();
          } else {
            ag.x += (dx / dist) * spd * dt;
            ag.y += (dy / dist) * spd * dt;
            ag.facing = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
            ag.animTick += dt * 6;
          }
        } else if (ag.mode === 'using') {
          ag.timer -= dt;
          const obj = (SMART_OBJECTS[this.roomId] || []).find((o) => o.id === ag.slotId);
          if (obj && n) n[obj.advertises] = clampStat((n[obj.advertises] ?? 70) + dt * 5);
          if (ag.timer <= 0) this.chooseNextGoal(ag);
        } else if (ag.mode === 'waiting_shy') {
          ag.timer -= dt;
          if (ag.timer <= 0) { ag.initKnot = null; ag.bubble = ''; this.chooseNextGoal(ag); }
        } else {
          ag.timer -= dt;
          if (ag.timer <= 0) this.chooseNextGoal(ag);
        }
      }
    },
  };

  const WorldManager = {
    usingPhaser: false, phaserGame: null, scene: null,
    dpad: { up: false, down: false, left: false, right: false },
    walkTarget: null, nearestTarget: null, paused: true, refreshScene: null,

    start() {
      const container = document.getElementById('game-container'); container.innerHTML = '';
      if (typeof window.Phaser !== 'undefined') { this.usingPhaser = true; this.bootPhaser(container); }
      else { this.usingPhaser = false; this.bootCanvasFallback(container); }
    },
    getLightingKey() { const p = state.clock.period; return (p === 'morning' || p === 'afternoon') ? 'day' : (p === 'evening' ? 'dusk' : 'night'); },
    canStandAt(roomId, nx, ny) {
      const r = ROOM_DATA[roomId]; if (!r) return true;
      const modRoom = (window.MYGAL_MODULAR && window.MYGAL_MODULAR.rooms && window.MYGAL_MODULAR.rooms[roomId]);
      if (modRoom && modRoom.layout && modRoom.layout.walk_trapezoid) {
        const tz = modRoom.layout.walk_trapezoid;
        if (ny < tz.top_y || ny > tz.bot_y) return false;
        const t = Math.max(0, Math.min(1, (ny - tz.top_y) / Math.max(1, tz.bot_y - tz.top_y)));
        const minX = tz.top_x0 + (tz.bot_x0 - tz.top_x0) * t;
        const maxX = tz.top_x1 + (tz.bot_x1 - tz.top_x1) * t;
        if (nx < minX || nx > maxX) return false;
        for (const c of (modRoom.layout.colliders_640 || [])) {
          if (nx > c.x - 8 && nx < c.x + c.w + 8 && ny > c.y - 5 && ny < c.y + c.h + 5) return false;
        }
        return true;
      }
      if (nx < r.bounds.x1 || nx > r.bounds.x2 || ny < r.bounds.y1 || ny > r.bounds.y2) return false;
      for (const c of r.colliders) if (nx > c.x - 10 && nx < c.x + c.w + 10 && ny > c.y - 6 && ny < c.y + c.h + 6) return false;
      return true;
    },
    findNearestInteraction(roomId, mx, my) {
      const beat = getNextStoryBeat(); let best = null, bestDist = 66;
      const liveNpcs = (NpcAI.roomId === roomId && NpcAI.agents.length) ? NpcAI.agents : getActiveNPCsForRoom(roomId);
      for (const npc of liveNpcs) {
        const d = Math.hypot(mx - npc.x, my - npc.y);
        if (d < bestDist) {
          bestDist = d; const isStory = beat && beat.room === roomId && beat.triggerNpc === npc.id;
          const knot = isStory ? beat.id : (npc.initKnot || npc.casualKnot);
          best = { kind: 'npc', id: npc.id, x: npc.x, y: npc.y, isStory, agent: npc, label: t('chars')[npc.sprite] || npc.id, knot };
        }
      }
      const r = ROOM_DATA[roomId];
      if (r) {
        for (const obj of r.interactables) {
          const d = Math.hypot(mx - obj.x, my - obj.y);
          if (d < bestDist) {
            bestDist = d; const isStory = beat && beat.room === roomId && beat.triggerObj === obj.id;
            best = {
              kind: 'obj', id: obj.id, x: obj.x, y: obj.y, isStory,
              label: t('interactLabels')[obj.id] || obj.id,
              knot: isStory ? beat.id : obj.knot,
              openModal: isStory ? null : obj.openModal,
              needCat: obj.needCat || null,
              toRoom: isStory ? null : obj.toRoom, destX: obj.destX, destY: obj.destY,
              openTravel: isStory ? false : obj.openTravel,
            };
          }
        }
      }
      return best;
    },
    triggerInteract() {
      if (this.paused || !this.nearestTarget) return;
      const tgt = this.nearestTarget;
      // Enforce Issue #1 Needs Guard on non-story, non-need interactions
      if (!tgt.isStory && !tgt.toRoom && !tgt.openTravel && !tgt.needCat) {
        if (!checkNeedGuard('social')) return;
      }
      AudioEngine.playSfx(tgt.toRoom || tgt.openTravel ? 'door' : 'ui');
      if (tgt.openTravel) UI.openModal('travel-modal');
      else if (tgt.openModal === 'bench-rest') {
        addNeed('rest', 25); addNeed('mood', 10); UI.updateHUD();
        UI.toast(meta.settings.lang === 'ar' ? 'استرحت على المقعد (+25 راحة، +10 مزاج)' : 'Rested on the park bench (+25 Rest, +10 Mood)');
      }
      else if (tgt.openModal) UI.openModal(tgt.openModal);
      else if (tgt.toRoom) this.transitionRoom(tgt.toRoom, tgt.destX, tgt.destY);
      else if (tgt.agent && !tgt.isStory && !tgt.agent.initKnot) { UI._activeMainNpc = tgt.agent.id; UI._activeMainKnot = tgt.knot || null; UI.openModal('main-chat-modal'); }
      else if (tgt.knot) { if (tgt.agent && tgt.agent.initKnot) { tgt.agent.initKnot = null; tgt.agent.bubble = ''; tgt.agent.mode = 'idle'; tgt.agent.timer = 5; } VN.start(tgt.knot); }
    },
    transitionRoom(roomId, destX = 320, destY = 290, isCityTravel = false) {
      if (isCityTravel && !checkNeedGuard('travel', roomId)) return false;
      if (isCityTravel) { addNeed('hydration', -4); addNeed('rest', -3); }
      state.world.room = roomId; state.world.miloX = destX; state.world.miloY = destY; this.walkTarget = null;
      const r = ROOM_DATA[roomId]; if (r && r.music) AudioEngine.setMusic(r.music);
      if (this.refreshScene) this.refreshScene();
      UI.updateHUD();
      return true;
    },

    bootPhaser(container) {
      const self = this;
      const MODULAR = window.MYGAL_MODULAR || { rooms: {}, props: {} };
      class MygalWorldScene extends window.Phaser.Scene {
        constructor() {
          super({ key: 'WorldScene' });
          this.npcSprites = [];
          this.markerObjs = [];
          this.modularObjs = [];
          this.ambientFx = [];
          this.propById = {};
          this.carryObjs = {};
          (this.giOverlays || []).forEach((g) => { try { g.destroy(); } catch (_) {} });
          this.giOverlays = [];
          this.depthShadeImg = null; this.sunbeamImg = null; this.tvCone = null; this.tvLed = null; this.lampHalo = null; this.kitchenHalo = null; this.giBounceLights = {};
          this.dynLights = [];
          this.giBounceLights = {};
          this.fireAuraLight = null;
          this.stepTimer = 0;
          this.camZoomed = false;
        }
        preload() {
          for (const [roomId, periods] of Object.entries(ASSETS.rooms)) {
            for (const [pKey, uri] of Object.entries(periods)) this.load.image(`room_${roomId}_${pKey}`, uri);
          }
          for (const [charId, uri] of Object.entries(ASSETS.sprites)) {
            this.load.spritesheet(`spr_${charId}`, uri, { frameWidth: 32, frameHeight: 64 });
          }
          // Load Modular Aseprite Dollhouse Room Shells + Normal Maps
          for (const [rid, rdata] of Object.entries(MODULAR.rooms || {})) {
            if (rdata.shell_n) this.load.image(`mod_shell_${rid}`, [rdata.shell, rdata.shell_n]);
            else this.load.image(`mod_shell_${rid}`, rdata.shell);
          }
          // Load Standalone Reusable Aseprite Props + Normal Maps + Baked Spritesheets
          for (const [aid, pdata] of Object.entries(MODULAR.props || {})) {
            if (pdata.sheet) {
              const cfg = { frameWidth: pdata.w, frameHeight: pdata.h };
              if (pdata.sheet_n) this.load.spritesheet(`mod_prop_${aid}`, [pdata.sheet, pdata.sheet_n], cfg);
              else this.load.spritesheet(`mod_prop_${aid}`, pdata.sheet, cfg);
            } else {
              if (pdata.n) this.load.image(`mod_prop_${aid}`, [pdata.img, pdata.n]);
              else this.load.image(`mod_prop_${aid}`, pdata.img);
              if (pdata.tod) {
                for (const [per, uri] of Object.entries(pdata.tod)) this.load.image(`mod_prop_${aid}_${per}`, uri);
              }
            }
          }
        }
        enableLightingOn(obj) {
          if (!obj) return obj;
          try {
            if (typeof obj.setLighting === 'function') obj.setLighting(true);
            else if (typeof obj.setPipeline === 'function') obj.setPipeline('Light2D');
          } catch (_) {}
          return obj;
        }
        create() {
          // Enable Phaser 4 Dynamic Lights Manager (WebGL) safely
          try {
            if (this.lights) {
              this.lights.enable();
              this.lights.setAmbientColor(0xfff5e4);
            }
          } catch (_) {}

          ['down', 'left', 'right', 'up'].forEach((dir, row) => {
            for (const charId of Object.keys(ASSETS.sprites)) {
              const key = `${charId}_walk_${dir}`;
              if (!this.anims.exists(key)) this.anims.create({ key, frames: this.anims.generateFrameNumbers(`spr_${charId}`, { start: row * 4, end: row * 4 + 3 }), frameRate: 7, repeat: -1 });
            }
          });
          // Register Baked Aseprite Prop Animations (curtains, steaming kettle, TV flicker, lamp, plants)
          for (const [aid, pdata] of Object.entries(MODULAR.props || {})) {
            if (pdata.sheet && pdata.frames > 1) {
              const akey = `mod_anim_${aid}`;
              if (!this.anims.exists(akey)) {
                if (aid.startsWith('clerk_') && pdata.frames >= 6) {
                  if (!this.anims.exists(`${aid}_idle`)) {
                    this.anims.create({ key: `${aid}_idle`, frames: this.anims.generateFrameNumbers(`mod_prop_${aid}`, { start: 0, end: 1 }), frameRate: 1.4, repeat: -1 });
                  }
                  if (!this.anims.exists(`${aid}_walk`)) {
                    this.anims.create({ key: `${aid}_walk`, frames: this.anims.generateFrameNumbers(`mod_prop_${aid}`, { start: 2, end: 5 }), frameRate: 6.5, repeat: -1 });
                  }
                } else {
                  this.anims.create({
                    key: akey,
                    frames: this.anims.generateFrameNumbers(`mod_prop_${aid}`, { start: 0, end: pdata.frames - 1 }),
                    frameRate: aid === 'stove_kettle_mygal' ? 4 : (aid === 'tv_stand' ? 3 : 2),
                    repeat: -1,
                  });
                }
              }
            }
          }

          this.bgImage = this.add.image(320, 180, 'room_apartment_living_day').setDepth(0);
          this.miloShadow = this.add.ellipse(state.world.miloX, state.world.miloY - 2, 22, 8, 0x1a120c, 0.44).setDepth(state.world.miloY - 1);
          const mSc = CharacterSystem.getScale('milo'); this.milo = this.add.sprite(state.world.miloX, state.world.miloY, 'spr_milo', 0).setOrigin(0.5, 1).setScale(mSc.sx, mSc.sy);
          this.cursors = this.input.keyboard.createCursorKeys();
          this.wasd = this.input.keyboard.addKeys('W,A,S,D,E,F');
          if (state.world.tvOn === undefined) state.world.tvOn = true;
          if (state.world.lampOn === undefined) state.world.lampOn = true;
          if (state.world.kitchenLightOn === undefined) state.world.kitchenLightOn = true;
          if (!state.world.carryPos) state.world.carryPos = {};
          if (state.world.heldItem === undefined) state.world.heldItem = null;
          this.wasd.F.on('down', () => { if (!self.paused && (MODULAR.rooms || {})[state.world.room]) this.triggerSecondaryInWorld(); });
          this.secondaryPrompt = this.add.text(0, 0, '', { fontFamily: 'Inter, Cairo, sans-serif', fontSize: '9px', fontStyle: 'bold', color: '#fef3c7', backgroundColor: 'rgba(20,16,13,0.84)', padding: { x: 4, y: 2 } }).setOrigin(0.5, 1).setDepth(995).setVisible(false);
          this.ensureSoftLightTextures();
          this.initPostFx();
          this.bindRoomControlButtons();
          this.bindFxTweaker();
          this.input.on('pointerdown', (ptr) => { if (self.paused) return; AudioEngine.init(); self.walkTarget = { x: ptr.worldX, y: ptr.worldY }; });
          self.scene = this; self.refreshScene = () => this.rebuildRoom(); this.rebuildRoom(); UI.onEngineReady();
        }
        ensureSoftLightTextures() {
          // 1. Soft Radial Glow (smooth falloff to alpha=0, zero hard circle edges!)
          if (!this.textures.exists('fx_soft_radial')) {
            const c = document.createElement('canvas'); c.width = 128; c.height = 128;
            const ctx = c.getContext('2d');
            const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
            g.addColorStop(0.0, 'rgba(255,255,255,0.85)');
            g.addColorStop(0.32, 'rgba(255,255,255,0.34)');
            g.addColorStop(0.68, 'rgba(255,255,255,0.08)');
            g.addColorStop(1.0, 'rgba(255,255,255,0.0)');
            ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
            this.textures.addCanvas('fx_soft_radial', c);
          }
          // 2. Feathered Diagonal Window Sunbeam Texture (dissolves naturally into floor, zero hard box edges!)
          if (!this.textures.exists('fx_soft_sunbeam')) {
            const c = document.createElement('canvas'); c.width = 256; c.height = 220;
            const ctx = c.getContext('2d');
            // Vertical fade (bright near window top -> dissolves completely before front edge)
            const vg = ctx.createLinearGradient(0, 0, 32, 220);
            vg.addColorStop(0.0, 'rgba(255,255,255,0.0)');
            vg.addColorStop(0.12, 'rgba(255,255,255,0.75)');
            vg.addColorStop(0.55, 'rgba(255,255,255,0.28)');
            vg.addColorStop(1.0, 'rgba(255,255,255,0.0)');
            ctx.fillStyle = vg;
            ctx.beginPath(); ctx.moveTo(28, 0); ctx.lineTo(192, 0); ctx.lineTo(250, 220); ctx.lineTo(6, 220); ctx.closePath(); ctx.fill();
            // Horizontal soft feather mask so left/right edges dissolve smoothly
            ctx.globalCompositeOperation = 'destination-in';
            const hg = ctx.createLinearGradient(0, 0, 256, 0);
            hg.addColorStop(0.0, 'rgba(255,255,255,0)');
            hg.addColorStop(0.22, 'rgba(255,255,255,1)');
            hg.addColorStop(0.48, 'rgba(255,255,255,0.55)');
            hg.addColorStop(0.76, 'rgba(255,255,255,1)');
            hg.addColorStop(1.0, 'rgba(255,255,255,0)');
            ctx.fillStyle = hg; ctx.fillRect(0, 0, 256, 220);
            this.textures.addCanvas('fx_soft_sunbeam', c);
          }
          // 3. Interior Depth Shadow Falloff Map (MULTIPLY blend: sunlit window bright, far foreground & corners softly shaded!)
          if (!this.textures.exists('fx_depth_shade')) {
            const c = document.createElement('canvas'); c.width = 320; c.height = 180;
            const ctx = c.getContext('2d');
            // Bright white around window & upper room center, gently darkening toward bottom foreground & lower corners
            const g = ctx.createRadialGradient(142, 68, 36, 160, 96, 195);
            g.addColorStop(0.0, 'rgba(255,255,255,1)');
            g.addColorStop(0.52, 'rgba(228,224,220,1)');
            g.addColorStop(0.82, 'rgba(164,160,168,1)');
            g.addColorStop(1.0, 'rgba(108,106,120,1)');
            ctx.fillStyle = g; ctx.fillRect(0, 0, 320, 180);
            this.textures.addCanvas('fx_depth_shade', c);
          }
        }
        initPostFx() {
          this.fxState = this.fxState || { amb: 0.54, sun: 0.46, gi: 0.14, vig: 0.42, beam: 0.12, bloom: 0.35, con: 1.08 };
          this.postFilters = {};
          try {
            const cam = this.cameras && this.cameras.main;
            if (cam && cam.filters && cam.filters.external) {
              if (typeof cam.filters.external.addBloom === 'function') {
                this.postFilters.bloom = cam.filters.external.addBloom(0xfff1d6, 1, 1, 1, 0.35, 4);
              }
              if (typeof cam.filters.external.addColorMatrix === 'function') {
                this.postFilters.colorMatrix = cam.filters.external.addColorMatrix();
              }
              if (typeof cam.filters.external.addVignette === 'function') {
                this.postFilters.vignette = cam.filters.external.addVignette(0.5, 0.46, 0.72, 0.22);
              }
            } else if (cam && cam.postFX) {
              if (typeof cam.postFX.addBloom === 'function') this.postFilters.bloom = cam.postFX.addBloom(0xfff1d6, 1, 1, 1, 0.35, 4);
              if (typeof cam.postFX.addColorMatrix === 'function') this.postFilters.colorMatrix = cam.postFX.addColorMatrix();
              if (typeof cam.postFX.addVignette === 'function') this.postFilters.vignette = cam.postFX.addVignette(0.5, 0.46, 0.72, 0.22);
            }
          } catch (_) {}
        }
        bindFxTweaker() {
          const panel = document.getElementById('fx-tweaker-panel');
          const btnFx = document.getElementById('rc-fx');
          const btnClose = document.getElementById('fx-close');
          const btnReset = document.getElementById('fx-reset');
          const btnCopy = document.getElementById('fx-copy');
          if (btnFx && !btnFx._bound) {
            btnFx._bound = true;
            btnFx.addEventListener('click', (e) => { e.stopPropagation(); if (panel) panel.classList.toggle('hidden'); });
          }
          if (btnClose && !btnClose._bound) {
            btnClose._bound = true;
            btnClose.addEventListener('click', (e) => { e.stopPropagation(); if (panel) panel.classList.add('hidden'); });
          }
          const keys = ['amb', 'sun', 'gi', 'vig', 'beam', 'bloom', 'con'];
          keys.forEach((k) => {
            const el = document.getElementById(`fx-${k}`);
            if (el && !el._bound) {
              el._bound = true;
              el.addEventListener('input', () => {
                this.fxState[k] = parseFloat(el.value);
                const lbl = document.getElementById(`fxv-${k}`);
                if (lbl) lbl.textContent = this.fxState[k].toFixed(2);
                this.applyFxTweaks();
              });
            }
          });
          if (btnReset && !btnReset._bound) {
            btnReset._bound = true;
            btnReset.addEventListener('click', (e) => {
              e.stopPropagation();
              this.setDefaultFxForPeriod(self.getLightingKey());
              this.applyFxTweaks();
            });
          }
          if (btnCopy && !btnCopy._bound) {
            btnCopy._bound = true;
            btnCopy.addEventListener('click', (e) => {
              e.stopPropagation();
              const txt = JSON.stringify({ period: self.getLightingKey(), ...this.fxState });
              try { navigator.clipboard.writeText(txt); } catch (_) {}
              UI.toast(state.lang === 'ar' ? 'تم نسخ إعدادات الإضاءة!' : 'Copied lighting preset!');
            });
          }
        }
        setDefaultFxForPeriod(period) {
          const presets = {
            day:   { amb: 0.50, sun: 0.44, gi: 0.14, vig: 0.42, beam: 0.00, bloom: 0.25, con: 1.06 },
            dusk:  { amb: 0.38, sun: 0.54, gi: 0.16, vig: 0.48, beam: 0.00, bloom: 0.35, con: 1.08 },
            night: { amb: 0.18, sun: 0.24, gi: 0.08, vig: 0.54, beam: 0.00, bloom: 0.45, con: 1.05 },
          };
          this.fxState = { ...(presets[period] || presets.day) };
          for (const [k, v] of Object.entries(this.fxState)) {
            const el = document.getElementById(`fx-${k}`);
            const lbl = document.getElementById(`fxv-${k}`);
            if (el) el.value = String(v);
            if (lbl) lbl.textContent = Number(v).toFixed(2);
          }
        }
        applyFxTweaks() {
          const period = self.getLightingKey();
          const fx = this.fxState || { amb: 0.48, sun: 0.44, gi: 0.14, vig: 0.46, beam: 0.14, bloom: 0.30, con: 1.08 };
          // 1. Scale ambient color smoothly
          if (this.lights) {
            const tint = period === 'day' ? [1.0, 0.96, 0.90] : (period === 'dusk' ? [1.0, 0.78, 0.68] : [0.68, 0.78, 1.0]);
            const r = Math.min(255, Math.round(255 * fx.amb * tint[0]));
            const g = Math.min(255, Math.round(255 * fx.amb * tint[1]));
            const b = Math.min(255, Math.round(255 * fx.amb * tint[2]));
            this.lights.setAmbientColor((r << 16) | (g << 8) | b);
          }
          // 2. Window Sun & GI Bounce
          for (const dl of (this.dynLights || [])) {
            if (dl.meta.id === 'window_sun') dl.ref.setIntensity(fx.sun);
          }
          if (this.giBounceLights && this.giBounceLights.sun) this.giBounceLights.sun.setIntensity(fx.gi);
          // 3. Depth Shadow Falloff & Soft Sunbeam
          if (this.depthShadeImg) this.depthShadeImg.setAlpha(fx.vig);
          if (this.sunbeamImg) this.sunbeamImg.setAlpha(fx.beam);
          // 4. Real Phaser 4 Post-Processing Filters (Bloom + Contrast/Saturation ColorMatrix + Vignette!)
          try {
            if (this.postFilters && this.postFilters.bloom) this.postFilters.bloom.strength = fx.bloom;
            if (this.postFilters && this.postFilters.colorMatrix) {
              const cm = this.postFilters.colorMatrix;
              if (typeof cm.reset === 'function') cm.reset();
              if (typeof cm.contrast === 'function') cm.contrast(fx.con - 1.0, true);
              if (typeof cm.saturate === 'function') cm.saturate(0.08, true);
            }
            if (this.postFilters && this.postFilters.vignette) {
              this.postFilters.vignette.strength = fx.vig * 0.45;
            }
          } catch (_) {}
        }
        bindRoomControlButtons() {
          const bTv = document.getElementById('rc-tv');
          const bLamp = document.getElementById('rc-lamp');
          const bKit = document.getElementById('rc-kitchen');
          const bCar = document.getElementById('rc-carry');
          if (bTv && !bTv._bound) { bTv._bound = true; bTv.addEventListener('click', (e) => { e.stopPropagation(); this.toggleLight('tv'); }); }
          if (bLamp && !bLamp._bound) { bLamp._bound = true; bLamp.addEventListener('click', (e) => { e.stopPropagation(); this.toggleLight('lamp'); }); }
          if (bKit && !bKit._bound) { bKit._bound = true; bKit.addEventListener('click', (e) => { e.stopPropagation(); this.toggleLight('kitchen'); }); }
          if (bCar && !bCar._bound) { bCar._bound = true; bCar.addEventListener('click', (e) => { e.stopPropagation(); this.interactCarry(); }); }
        }
        syncRoomControlUI() {
          const bar = document.getElementById('room-controls-bar');
          if (!bar) return;
          const isLiving = Boolean((MODULAR.rooms || {})[state.world.room]);
          bar.classList.toggle('hidden', !isLiving);
          if (!isLiving) return;
          const ar = state.lang === 'ar';
          const bTv = document.getElementById('rc-tv');
          const bLamp = document.getElementById('rc-lamp');
          const bKit = document.getElementById('rc-kitchen');
          const bCar = document.getElementById('rc-carry');
          if (bTv) { bTv.classList.toggle('on', state.world.tvOn !== false); bTv.textContent = ar ? (state.world.tvOn !== false ? '📺 التلفاز: شغال' : '📺 التلفاز: مطفي') : (state.world.tvOn !== false ? '📺 TV: ON' : '📺 TV: OFF'); }
          if (bLamp) { bLamp.classList.toggle('on', state.world.lampOn !== false); bLamp.textContent = ar ? (state.world.lampOn !== false ? '💡 الأباجورة: شغالة' : '💡 الأباجورة: مطفية') : (state.world.lampOn !== false ? '💡 Lamp: ON' : '💡 Lamp: OFF'); }
          if (bKit) { bKit.classList.toggle('on', state.world.kitchenLightOn !== false); bKit.textContent = ar ? (state.world.kitchenLightOn !== false ? '🔆 المطبخ: منور' : '🔆 المطبخ: مطفي') : (state.world.kitchenLightOn !== false ? '🔆 Kitchen: ON' : '🔆 Kitchen: OFF'); }
          if (bCar) {
            const held = state.world.heldItem;
            const names = { red_kettle: ar ? 'البراد' : 'Kettle', mug_mint: ar ? 'الكوب' : 'Mug', mug_coral: ar ? 'الكوب' : 'Mug', fruit_bowl: ar ? 'طبق الفاكهة' : 'Fruit Bowl', bed_mug: ar ? 'كوب القهوة' : 'Coffee Mug', cafe_latte: ar ? 'كوب لاتيه' : 'Latte Cup', cafe_croissant: ar ? 'كرواسون' : 'Croissant', diner_burger: ar ? 'صينية البرجر' : 'Burger Tray', diner_shake: ar ? 'الميلك شيك' : 'Milkshake', mart_basket: ar ? 'سلة المشتريات' : 'Snack Basket', mart_drink: ar ? 'المشروب البارد' : 'Cold Drink' };
            bCar.classList.toggle('holding', Boolean(held));
            bCar.textContent = held ? (ar ? `✋ ضع ${names[held] || held} (F)` : `✋ Place ${names[held] || held} (F)`) : (ar ? '✋ احمل غرض (F)' : '✋ Pick Up (F)');
          }
        }
        toggleLight(kind) {
          AudioEngine.playSfx('ui');
          const ar = state.lang === 'ar';
          if (kind === 'tv') {
            state.world.tvOn = (state.world.tvOn === false);
            UI.toast(ar ? (state.world.tvOn ? '📺 تم تشغيل التلفزيون' : '📺 تم إغلاق التلفزيون') : (state.world.tvOn ? '📺 TV turned ON' : '📺 TV turned OFF'));
          } else if (kind === 'lamp') {
            state.world._userTouchedLights = true;
            state.world.lampOn = (state.world.lampOn === false);
            UI.toast(ar ? (state.world.lampOn ? '💡 تم تشغيل الأباجورة' : '💡 تم إطفاء الأباجورة') : (state.world.lampOn ? '💡 Floor Lamp ON' : '💡 Floor Lamp OFF'));
          } else if (kind === 'kitchen') {
            state.world._userTouchedLights = true;
            state.world.kitchenLightOn = (state.world.kitchenLightOn === false);
            UI.toast(ar ? (state.world.kitchenLightOn ? '🔆 تم تشغيل نور المطبخ' : '🔆 تم إطفاء نور المطبخ') : (state.world.kitchenLightOn ? '🔆 Kitchen Light ON' : '🔆 Kitchen Light OFF'));
          }
          this.syncRoomControlUI();
        }
        findSecondaryTarget() {
          if (!(MODULAR.rooms || {})[state.world.room]) return null;
          const ar = state.lang === 'ar';
          const mx = state.world.miloX, my = state.world.miloY;
          // 1. If already holding an item -> [F] Place Down
          if (state.world.heldItem) {
            const names = { red_kettle: ar ? 'البراد' : 'Kettle', mug_mint: ar ? 'الكوب' : 'Mug', mug_coral: ar ? 'الكوب' : 'Mug', fruit_bowl: ar ? 'طبق الفاكهة' : 'Fruit Bowl', bed_mug: ar ? 'كوب القهوة' : 'Coffee Mug', cafe_latte: ar ? 'كوب لاتيه' : 'Latte Cup', cafe_croissant: ar ? 'كرواسون' : 'Croissant', diner_burger: ar ? 'صينية البرجر' : 'Burger Tray', diner_shake: ar ? 'الميلك شيك' : 'Milkshake', mart_basket: ar ? 'سلة المشتريات' : 'Snack Basket', mart_drink: ar ? 'المشروب البارد' : 'Cold Drink' };
            return { kind: 'place', x: mx, y: my - 68, label: ar ? `[F] ضع ${names[state.world.heldItem] || ''}` : `[F] Place ${names[state.world.heldItem] || ''}` };
          }
          const cands = [];
          const modRoom = (MODULAR.rooms || {})[state.world.room];
          const inter = (modRoom && modRoom.layout && modRoom.layout.interactables_640) || {};
          // 2. Carryable items within 54px
          const cNames = { red_kettle: ar ? 'البراد' : 'Kettle', mug_mint: ar ? 'الكوب' : 'Mug', mug_coral: ar ? 'الكوب' : 'Mug', fruit_bowl: ar ? 'طبق الفاكهة' : 'Fruit Bowl', bed_mug: ar ? 'كوب القهوة' : 'Coffee Mug', cafe_latte: ar ? 'كوب لاتيه' : 'Latte Cup', cafe_croissant: ar ? 'كرواسون' : 'Croissant', diner_burger: ar ? 'صينية البرجر' : 'Burger Tray', diner_shake: ar ? 'الميلك شيك' : 'Milkshake', mart_basket: ar ? 'سلة المشتريات' : 'Snack Basket', mart_drink: ar ? 'المشروب البارد' : 'Cold Drink' };
          for (const [cid, rec] of Object.entries(this.carryObjs || {})) {
            const cx = rec.obj.x + rec.obj.displayWidth * 0.5;
            const cy = rec.obj.y + rec.obj.displayHeight * 0.5;
            const d = Math.hypot(mx - cx, (my - 14) - cy);
            if (d < 56) cands.push({ dist: d, kind: 'pick', id: cid, x: cx, y: rec.obj.y - 6, label: ar ? `[F] حمل ${cNames[cid] || cid}` : `[F] Pick Up ${cNames[cid] || cid}` });
          }
          // 2b. Bedroom PC Monitor & Desk Lamp toggle right in front of PC Desk
          if (inter.pc) {
            const d = Math.hypot(mx - inter.pc.x, my - inter.pc.y);
            if (d < 72) {
              const on = state.world.tvOn !== false;
              cands.push({ dist: d + 4, kind: 'light', id: 'tv', x: inter.pc.x, y: inter.pc.y - 54, label: ar ? (on ? '[F] إغلاق الشاشة' : '[F] تشغيل الشاشة') : (on ? '[F] PC Monitor OFF' : '[F] PC Monitor ON') });
            }
          }
          // 3. In-world TV Power toggle right in front of TV
          if (inter.tv) {
            const d = Math.hypot(mx - inter.tv.x, my - inter.tv.y);
            if (d < 68) {
              const on = state.world.tvOn !== false;
              cands.push({ dist: d + 4, kind: 'light', id: 'tv', x: inter.tv.x, y: inter.tv.y - 54, label: ar ? (on ? '[F] إغلاق التلفاز' : '[F] تشغيل التلفاز') : (on ? '[F] Turn TV OFF' : '[F] Turn TV ON') });
            }
          }
          // 4. In-world Floor Lamp toggle right in front of Lamp
          if (inter.lamp) {
            const d = Math.hypot(mx - inter.lamp.x, my - inter.lamp.y);
            if (d < 64) {
              const on = state.world.lampOn !== false;
              cands.push({ dist: d, kind: 'light', id: 'lamp', x: inter.lamp.x, y: inter.lamp.y - 62, label: ar ? (on ? '[F] إطفاء الأباجورة' : '[F] تشغيل الأباجورة') : (on ? '[F] Lamp OFF' : '[F] Lamp ON') });
            }
          }
          // 5. In-world Kitchen Light toggle right in front of Stove/Counter
          if (inter.kitchen) {
            const d = Math.hypot(mx - inter.kitchen.x, my - inter.kitchen.y);
            if (d < 78) {
              const on = state.world.kitchenLightOn !== false;
              cands.push({ dist: d, kind: 'light', id: 'kitchen', x: inter.kitchen.x, y: inter.kitchen.y - 56, label: ar ? (on ? '[F] إطفاء نور المطبخ' : '[F] تشغيل نور المطبخ') : (on ? '[F] Kitchen Light OFF' : '[F] Kitchen Light ON') });
            }
          }
          cands.sort((a, b) => a.dist - b.dist);
          return cands[0] || null;
        }
        triggerSecondaryInWorld() {
          const t = this.findSecondaryTarget();
          if (!t) return;
          if (t.kind === 'light') this.toggleLight(t.id);
          else if (t.kind === 'pick') this.interactCarry(t.id);
          else if (t.kind === 'place') this.interactCarry();
        }
        interactCarry(specificId) {
          if (!state.world.carryPos) state.world.carryPos = {};
          const ar = state.lang === 'ar';
          const names = { red_kettle: ar ? 'البراد الأحمر' : 'Red Kettle', mug_mint: ar ? 'كوب الشاي' : 'Mint Mug', mug_coral: ar ? 'كوب القهوة' : 'Coral Mug', fruit_bowl: ar ? 'طبق الفاكهة' : 'Fruit Bowl', bed_mug: ar ? 'كوب القهوة' : 'Coffee Mug', cafe_latte: ar ? 'كوب لاتيه' : 'Latte Cup', cafe_croissant: ar ? 'كرواسون' : 'Croissant', diner_burger: ar ? 'صينية البرجر' : 'Burger Tray', diner_shake: ar ? 'الميلك شيك' : 'Milkshake', mart_basket: ar ? 'سلة المشتريات' : 'Snack Basket', mart_drink: ar ? 'المشروب البارد' : 'Cold Drink' };
          if (state.world.heldItem) {
            // Place down: snap to nearest tabletop surface if within 72px, otherwise place neatly near Milo's feet!
            const hid = state.world.heldItem;
            const rec = this.carryObjs && this.carryObjs[hid];
            const modRoom = (MODULAR.rooms || {})[state.world.room];
            const surfaces = (modRoom && modRoom.layout && modRoom.layout.surfaces_640) || [];
            let bestS = null, bestD = 76;
            for (const sf of surfaces) {
              const d = Math.hypot(state.world.miloX - sf.reach_x, state.world.miloY - sf.reach_y);
              if (d < bestD) { bestD = d; bestS = sf; }
            }
            let px = state.world.miloX - 8, py = state.world.miloY - 12, dep = state.world.miloY + 2;
            if (bestS) {
              px = bestS.x - (rec ? rec.obj.displayWidth * 0.5 : 8);
              py = bestS.y - (rec ? rec.obj.displayHeight * 0.65 : 10);
              dep = bestS.depth_y;
            }
            state.world.carryPos[hid] = { x: px, y: py, depth: dep };
            if (rec) rec.obj.setPosition(px, py).setDepth(dep);
            state.world.heldItem = null;
            AudioEngine.playSfx('ui');
            UI.toast(ar ? `وضعت ${names[hid] || hid}` : `Placed ${names[hid] || hid}`);
            this.syncRoomControlUI();
            return;
          }
          // Pick up nearest carryable item (or clicked item if within 95px)
          let pickId = null, bestDist = 86;
          for (const [cid, rec] of Object.entries(this.carryObjs || {})) {
            if (specificId && cid !== specificId) continue;
            const cx = rec.obj.x + rec.obj.displayWidth * 0.5;
            const cy = rec.obj.y + rec.obj.displayHeight * 0.5;
            const d = Math.hypot(state.world.miloX - cx, (state.world.miloY - 18) - cy);
            if (d < (specificId ? 120 : bestDist)) { bestDist = d; pickId = cid; }
          }
          if (pickId) {
            state.world.heldItem = pickId;
            AudioEngine.playSfx('ui');
            UI.toast(ar ? `حملت ${names[pickId] || pickId}` : `Picked up ${names[pickId] || pickId}`);
            this.syncRoomControlUI();
          } else {
            UI.toast(ar ? 'اقترب من البراد أو الكوب أو طبق الفاكهة لحمله' : 'Walk closer to the kettle, mug, or fruit bowl to pick it up');
          }
        }
        clearModularAndLights() {
          (this.modularObjs || []).forEach((o) => { try { o.destroy(); } catch (_) {} });
          this.modularObjs = [];
          (this.ambientFx || []).forEach((f) => { try { f.obj.destroy(); } catch (_) {} });
          this.ambientFx = [];
          this.propById = {};
          this.carryObjs = {};
          (this.giOverlays || []).forEach((g) => { try { g.destroy(); } catch (_) {} });
          this.giOverlays = [];
          this.depthShadeImg = null; this.sunbeamImg = null; this.tvCone = null; this.tvLed = null; this.lampHalo = null; this.kitchenHalo = null;
          if (this.lights) {
            for (const l of (this.dynLights || [])) { try { this.lights.removeLight(l.ref); } catch (_) {} }
            if (this.fireAuraLight) { try { this.lights.removeLight(this.fireAuraLight); } catch (_) {} }
            for (const gl of Object.values(this.giBounceLights || {})) { try { if (gl) this.lights.removeLight(gl); } catch (_) {} }
          }
          this.dynLights = [];
          this.fireAuraLight = null;
        }
        rebuildRoom() {
          if (!state.world.carryPos) state.world.carryPos = {};
          const roomId = state.world.room;
          const period = self.getLightingKey(); // 'day' | 'dusk' | 'night'
          this.clearModularAndLights();

          const modRoom = (MODULAR.rooms || {})[roomId];
          const useModular = Boolean(modRoom && this.textures.exists(`mod_shell_${roomId}`));

          if (useModular) {
            const modScale = 640 / ((modRoom.layout && modRoom.layout.width) || 640);
            this.bgImage.setTexture(`mod_shell_${roomId}`).setScale(modScale).setDepth(0);
            this.enableLightingOn(this.bgImage);

            // Spawn Modular Aseprite Props with automatic Y-Sorting & Normal Maps
            const lay = modRoom.layout;
            for (const p of lay.props) {
              const todKey = `mod_prop_${p.asset}_${period}`;
              const isTodWin = this.textures.exists(todKey);
              const tkey = isTodWin ? todKey : `mod_prop_${p.asset}`;
              if (!this.textures.exists(tkey)) continue;
              const pdata = MODULAR.props[p.asset] || {};
              const depth = p.layer === 'floor' ? 2 : (p.layer === 'wall' ? (isTodWin ? 3 : 5) : Math.round((p.depth_y || (p.y + (pdata.h || 32))) * modScale));
              let obj;
              if (pdata.sheet && pdata.frames > 1) {
                obj = this.add.sprite(p.x * modScale, p.y * modScale, tkey, 0).setOrigin(0, 0).setScale(modScale).setDepth(depth);
                obj.anims.play(`mod_anim_${p.asset}`, true);
              } else {
                obj = this.add.image(p.x * modScale, p.y * modScale, tkey).setOrigin(0, 0).setScale(modScale).setDepth(depth);
              }
              // Keep dynamic city skyline windows self-illuminated so sunset & starry night city lights shine crisply!
              if (!isTodWin) this.enableLightingOn(obj);
              this.modularObjs.push(obj);
              this.propById[p.id] = { obj, baseX: p.x * modScale, baseY: p.y * modScale, baseScale: modScale };
              if (p.layer === 'carryable') {
                const saved = state.world.carryPos && state.world.carryPos[p.id];
                if (saved) obj.setPosition(saved.x, saved.y).setDepth(saved.depth);
                else obj.setDepth(depth + 4);
                this.carryObjs[p.id] = { obj, baseScale: modScale };
                obj.setInteractive({ useHandCursor: true });
                obj.on('pointerdown', (ptr, lx, ly, ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); if (!self.paused) this.interactCarry(p.id); });
              }
              if (p.id === 'tv_stand') {
                obj.setInteractive({ useHandCursor: true });
                obj.on('pointerdown', (ptr, lx, ly, ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); if (!self.paused) this.toggleLight('tv'); });
              } else if (p.id === 'floor_lamp' || p.id === 'pendant_lights' || p.id === 'bedside_lamp' || p.id === 'diner_pendants' || p.id === 'mart_pendants') {
                obj.setInteractive({ useHandCursor: true });
                obj.on('pointerdown', (ptr, lx, ly, ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); if (!self.paused) this.toggleLight('lamp'); });
              } else if (p.id === 'upper_cabinets') {
                obj.setInteractive({ useHandCursor: true });
                obj.on('pointerdown', (ptr, lx, ly, ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); if (!self.paused) this.toggleLight('kitchen'); });
              }
            }

            // Spawn Active Secondary Shopkeeper NPC behind counter (with Shift Swapping in 24h Mini-Mart!)
            const activeClerk = getActiveClerkForRoom(roomId, ensureClockMinutes());
            if (activeClerk && this.textures.exists(activeClerk.sprite)) {
              const cSc = CharacterSystem.getScale(activeClerk.id);
              const stations = CLERK_ROUTINES[activeClerk.id] || [{ x: activeClerk.x, y: activeClerk.y, icon: activeClerk.icon, dur: 4.5 }];
              const startPt = stations[0];
              const csh = this.add.ellipse(startPt.x, startPt.y - 2, 24, 8, 0x1a120c, 0.42).setDepth(activeClerk.depth - 1);
              const cspr = this.add.sprite(startPt.x, startPt.y, activeClerk.sprite, 0).setOrigin(0.5, 1).setScale(cSc.sx, cSc.sy).setDepth(activeClerk.depth);
              const idleKey = `clerk_${activeClerk.id}_idle`;
              const walkKey = `clerk_${activeClerk.id}_walk`;
              if (this.anims.exists(idleKey)) cspr.anims.play(idleKey, true);
              this.enableLightingOn(cspr);
              cspr.setInteractive({ useHandCursor: true });
              cspr.on('pointerdown', (ptr, lx, ly, ev) => {
                if (ev && ev.stopPropagation) ev.stopPropagation();
                if (!self.paused) UI.openModal('clerk-chat-modal');
              });
              const lblOffset = Math.round(cSc.heightPx) + 4;
              const clbl = this.add.text(startPt.x, startPt.y - lblOffset, activeClerk.nameEn, {
                fontSize: '10px', fontFamily: 'sans-serif', fontStyle: 'bold',
                color: '#fde68a', backgroundColor: 'rgba(24,18,14,0.74)', padding: { x: 4, y: 1 }
              }).setOrigin(0.5, 1).setDepth(910);
              const cbub = this.add.text(startPt.x, startPt.y - lblOffset - 15, startPt.icon, {
                fontSize: '11px', backgroundColor: 'rgba(30,24,20,0.78)', padding: { x: 3, y: 1 }
              }).setOrigin(0.5, 1).setDepth(912);
              this.modularObjs.push(csh, cspr, clbl, cbub);
              this.ambientFx.push({
                kind: 'clerk_routine', obj: cspr, shadow: csh, label: clbl, bubble: cbub,
                lblOffset, stations, idx: 0, timer: startPt.dur,
                x: startPt.x, y: startPt.y, greetPt: { x: activeClerk.x, y: activeClerk.y },
                idleKey, walkKey, lastAnim: 'idle'
              });
            }

            // Configure Phaser 4 Dynamic Lights for Day / Dusk / Night
            if (this.lights) {
              const ambMap = { day: 0x9c9284, dusk: 0x6b5348, night: 0x262e46 };
              this.lights.setAmbientColor(ambMap[period] || 0xe6dcc8);
              for (const lt of (lay.lights || [])) {
                const hexStr = lt[`color_${period}`] || lt.color_day || '#FFF2D6';
                const colNum = parseInt(hexStr.replace('#', ''), 16);
                const baseInt = lt[`intensity_${period}`] != null ? lt[`intensity_${period}`] : 1.0;
                const ref = this.lights.addLight(lt.x * modScale, lt.y * modScale, lt.radius * modScale, colNum, baseInt);
                this.dynLights.push({ ref, meta: lt, baseInt });
              }
              // Fire Lumi dynamic golden aura light (tracks Fire Lumi live!)
              this.fireAuraLight = this.lights.addLight(-200, -200, 125, 0xffbe55, 0);
              // 2.5D Pseudo-GI / Indirect Light Bouncing:
              // 1) Sun-to-Floor warm golden bounce radiating up from sunlit rug onto sofa & walls!
              const bounceSunCol = period === 'day' ? 0xffe4b2 : (period === 'dusk' ? 0xff9e5e : 0x526ea8);
              const bounceSunInt = period === 'day' ? 0.16 : (period === 'dusk' ? 0.16 : 0.08);
              this.giBounceLights.sun = this.lights.addLight(284, 212, 340, bounceSunCol, bounceSunInt);
              // 2) Floor Lamp soft indirect warm wall-bounce GI!
              this.giBounceLights.lamp = this.lights.addLight(392, 132, 220, 0xffb866, period === 'night' ? 0.24 : 0.08);
            }
            // Default smart lighting: during Morning/Day, Floor Lamp & Kitchen Light start OFF unless user toggles them!
            if (period === 'day' && !state.world._userTouchedLights) {
              state.world.lampOn = false;
              state.world.kitchenLightOn = false;
            } else if (period !== 'day' && !state.world._userTouchedLights) {
              state.world.lampOn = true;
              state.world.kitchenLightOn = true;
            }
            // 1. Interior Depth-Falloff Shadow Map (MULTIPLY blend -> sunlit window stays crisp, far foreground & corners naturally dim!)
            this.depthShadeImg = this.add.image(320, 180, 'fx_depth_shade').setDisplaySize(640, 360).setDepth(900);
            try { this.depthShadeImg.setBlendMode(window.Phaser.BlendModes.MULTIPLY); } catch (_) {}
            this.giOverlays.push(this.depthShadeImg);

            // 2. Fake sunbeam overlay removed for pure crisp pixel art + Light2D!
            this.sunbeamImg = null;

            // 3. Soft Feathered TV Cool-Blue Screen Glow (Radial gradient, zero hard triangle edges!) + LED dot
            const tvP = this.propById.tv_stand;
            if (tvP) {
              const tcx = tvP.baseX + tvP.obj.displayWidth * 0.5;
              const tcy = tvP.baseY + 8;
              this.tvCone = null; if (false) this.add.image(tcx, tcy - 26, 'fx_soft_radial').setDisplaySize(170, 110).setTint(0x58b2ff).setAlpha(period === 'night' ? 0.26 : 0.11).setDepth(903);
              if (this.tvCone) try { this.tvCone.setBlendMode(window.Phaser.BlendModes.SCREEN); } catch (_) {}
              if (this.tvCone) this.giOverlays.push(this.tvCone);
              this.tvLed = this.add.rectangle(tcx + 24, tcy + 18, 3, 3, 0x4ade80, 1).setDepth(920);
              this.giOverlays.push(this.tvLed);
            }

            // 4. Soft Feathered Floor Lamp & Kitchen Halos (smooth radial gradient -> ZERO hard circles!)
            const lampP = this.propById.floor_lamp;
            if (lampP) {
              // Halo disabled for pure crisp pixel art
              this.lampHalo = null; if (false) this.add.image(lampP.baseX + lampP.obj.displayWidth * 0.5, lampP.baseY + 14, 'fx_soft_radial').setDisplaySize(130, 130).setTint(0xffc462).setAlpha(period === 'night' ? 0.28 : 0.12).setDepth(904);
              if (this.lampHalo) try { this.lampHalo.setBlendMode(window.Phaser.BlendModes.SCREEN); } catch (_) {}
              if (this.lampHalo) this.giOverlays.push(this.lampHalo);
            }
            this.kitchenHalo = null; if (false) this.add.image(486, 132, 'fx_soft_radial').setDisplaySize(180, 150).setTint(0xffe0a2).setAlpha(period === 'night' ? 0.20 : 0.08).setDepth(902);
            if (this.kitchenHalo) try { this.kitchenHalo.setBlendMode(window.Phaser.BlendModes.SCREEN); } catch (_) {}
            if (this.kitchenHalo) this.giOverlays.push(this.kitchenHalo);

            this.setDefaultFxForPeriod(period);
            this.applyFxTweaks();
            this.syncRoomControlUI();
            // Spawn Live Ambient Kettle Steam & Day Dust Motes
            const anc = lay.ambient_anchors_640 || {};
            if (anc.kettle_steam) {
              for (let k = 0; k < 5; k++) {
                const puff = this.add.rectangle(anc.kettle_steam.x, anc.kettle_steam.y, 3, 3, 0xf8fafc, 0.55).setDepth(950);
                this.ambientFx.push({ kind: 'steam', obj: puff, bx: anc.kettle_steam.x, by: anc.kettle_steam.y, phase: k * 0.2 });
              }
            }
            if (anc.window_center && period !== 'night') {
              for (let m = 0; m < 8; m++) {
                const mote = this.add.rectangle(anc.window_center.x, anc.window_center.y, 2, 2, 0xfff3c4, 0.35).setDepth(940);
                this.ambientFx.push({ kind: 'mote', obj: mote, bx: anc.window_center.x + (m - 3.5) * 26, by: anc.window_center.y + 18 + (m % 3) * 24, phase: m * 0.77 });
              }
            }
          } else {
            this.bgImage.setTexture(`room_${roomId}_${period}`).setScale(1).setDepth(0);
            try { if (typeof this.bgImage.setLighting === 'function') this.bgImage.setLighting(false); else if (typeof this.bgImage.resetPipeline === 'function') this.bgImage.resetPipeline(); } catch (_) {}
            if (this.lights) this.lights.setAmbientColor(0xffffff);
            this.syncRoomControlUI();
          }
          const povTex = state.world.activePov === 'mira' ? 'spr_mira' : 'spr_milo';
          if (this.milo.texture.key !== povTex) this.milo.setTexture(povTex, 0);
          if (useModular && modRoom.layout.smart_objects_640) { SMART_OBJECTS[roomId] = modRoom.layout.smart_objects_640; delete NavGrid.cache[roomId]; }
          if (useModular && modRoom.layout.interactables_640 && ROOM_DATA[roomId]) {
            for (const item of (ROOM_DATA[roomId].interactables || [])) {
              const np = modRoom.layout.interactables_640[item.id];
              if (np) { item.x = np.x; item.y = np.y; }
            }
          }
          if (useModular && modRoom.layout.spawn_640 && !self.canStandAt(roomId, state.world.miloX, state.world.miloY)) { state.world.miloX = modRoom.layout.spawn_640.x; state.world.miloY = modRoom.layout.spawn_640.y; }
          this.milo.setPosition(state.world.miloX, state.world.miloY).setDepth(state.world.miloY);
          if (this.miloShadow) this.miloShadow.setPosition(state.world.miloX, state.world.miloY - 2).setDepth(state.world.miloY - 1);
          if (useModular) this.enableLightingOn(this.milo);
          else try { if (typeof this.milo.setLighting === 'function') this.milo.setLighting(false); else if (typeof this.milo.resetPipeline === 'function') this.milo.resetPipeline(); } catch (_) {}

          this.npcSprites.forEach((s) => { if (s._shadow) s._shadow.destroy(); s.destroy(); }); this.npcSprites = [];
          this.markerObjs.forEach((m) => m.destroy()); this.markerObjs = [];
          NpcAI.syncRoom(roomId);
          this.npcBubbles = (this.npcBubbles || []); this.npcBubbles.forEach((b) => b.destroy()); this.npcBubbles = [];
          const beat = getNextStoryBeat();
          for (const ag of NpcAI.agents) {
            const sp = this.add.sprite(ag.x, ag.y, `spr_${ag.sprite}`, 0).setOrigin(0.5, 1).setDepth(ag.y);
            sp._shadow = this.add.ellipse(ag.x, ag.y - 2, 22, 8, 0x1a120c, 0.44).setDepth(ag.y - 1);
            if (useModular) this.enableLightingOn(sp);
            sp._agent = ag;
            this.npcSprites.push(sp);
            const bub = this.add.text(ag.x, ag.y - 68, '', { fontFamily: 'Inter, sans-serif', fontSize: '13px', color: '#1b140d', backgroundColor: 'rgba(255,251,235,0.92)', padding: { x: 4, y: 1 } }).setOrigin(0.5).setDepth(998).setVisible(false);
            bub._agent = ag;
            this.npcBubbles.push(bub);
            if (beat && beat.room === roomId && beat.triggerNpc === ag.id) {
              const mk = this.add.text(ag.x, ag.y - 78, '!', { fontFamily: 'Inter, sans-serif', fontSize: '16px', fontStyle: 'bold', color: '#fffbeb', backgroundColor: '#d97706', padding: { x: 6, y: 2 } }).setOrigin(0.5).setDepth(999);
              mk._agent = ag;
              this.markerObjs.push(mk);
            }
          }
          if (beat && beat.room === roomId && beat.triggerObj) {
            const obj = (ROOM_DATA[roomId].interactables || []).find((o) => o.id === beat.triggerObj);
            if (obj) this.markerObjs.push(this.add.text(obj.x, obj.y - 28, '!', { fontFamily: 'Inter, sans-serif', fontSize: '16px', fontStyle: 'bold', color: '#fffbeb', backgroundColor: '#d97706', padding: { x: 6, y: 2 } }).setOrigin(0.5).setDepth(999));
          }
        }
        update(time, delta) {
          // Subtle Dialogue Camera Zoom (1.0 -> 1.14 toward Milo during conversations)
          if (this.cameras && this.cameras.main) {
            const cam = this.cameras.main;
            if (self.paused && !this.camZoomed) {
              this.camZoomed = true;
              const tx = Math.max(160, Math.min(480, state.world.miloX));
              const ty = Math.max(110, Math.min(250, state.world.miloY - 24));
              cam.pan(tx, ty, 380, 'Sine.easeOut', true);
              cam.zoomTo(1.13, 380, 'Sine.easeOut', true);
            } else if (!self.paused && this.camZoomed) {
              this.camZoomed = false;
              cam.pan(320, 180, 320, 'Sine.easeOut', true);
              cam.zoomTo(1.0, 320, 'Sine.easeOut', true);
            }
          }

          // Animate Phaser 4 Dynamic Lights (TV flicker, floor lamp warmth, Fire Lumi golden aura)
          if (this.dynLights.length > 0) {
            const tvOn = state.world.tvOn !== false;
            const lampOn = state.world.lampOn !== false;
            const kitOn = state.world.kitchenLightOn !== false;
            for (const dl of this.dynLights) {
              if (dl.meta.id === 'tv_glow') {
                dl.ref.setIntensity(tvOn ? dl.baseInt * (0.88 + 0.14 * Math.sin(time / 130) + 0.08 * Math.sin(time / 47)) : 0);
              } else if (dl.meta.id === 'floor_lamp') {
                dl.ref.setIntensity(lampOn ? dl.baseInt * (0.96 + 0.04 * Math.sin(time / 420)) : 0);
              } else if (dl.meta.id === 'kitchen_light') {
                dl.ref.setIntensity(kitOn ? dl.baseInt : 0);
              }
            }
            if (this.giBounceLights && this.giBounceLights.lamp) {
              const period = self.getLightingKey();
              this.giBounceLights.lamp.setIntensity(lampOn ? (period === 'night' ? 0.34 : 0.22) : 0);
            }
            if (this.tvCone) {
              this.tvCone.setVisible(tvOn);
              if (tvOn) this.tvCone.setAlpha((self.getLightingKey() === 'night' ? 0.26 : 0.11) * (0.90 + 0.10 * Math.sin(time / 140)));
            }
            if (this.tvLed) this.tvLed.setFillStyle(tvOn ? 0x4ade80 : 0xef4444, 1);
            if (this.lampHalo) this.lampHalo.setVisible(lampOn);
            if (this.kitchenHalo) this.kitchenHalo.setVisible(kitOn);
          }
          // Keep held carryable item smoothly in Milo's hands & make kettle steam follow the kettle!
          if (state.world.heldItem && this.carryObjs && this.carryObjs[state.world.heldItem]) {
            const hObj = this.carryObjs[state.world.heldItem].obj;
            const offX = state.world.miloFacing === 'left' ? -14 : (state.world.miloFacing === 'right' ? 6 : -6);
            hObj.setPosition(state.world.miloX + offX, state.world.miloY - 30).setDepth(state.world.miloY + 3);
          }
          // Live Ambient Life: Gentle Curtain Breeze, Rising Kettle Steam, Dust Motes & Plant Rustle
          if (this.propById && this.propById.bed_curtain_left) {
            const bcl = this.propById.bed_curtain_left;
            bcl.obj.setScale(bcl.baseScale * (1 + 0.03 * Math.sin(time / 980)), bcl.baseScale);
          }
          if (this.propById && this.propById.bed_curtain_right) {
            const bcr = this.propById.bed_curtain_right;
            const sw = 0.03 * Math.sin(time / 980 + 0.9);
            bcr.obj.setScale(bcr.baseScale * (1 + sw), bcr.baseScale);
            bcr.obj.x = bcr.baseX - sw * 10;
          }
          if (this.propById && this.propById.curtain_left) {
            const cl = this.propById.curtain_left;
            cl.obj.setScale(cl.baseScale * (1 + 0.035 * Math.sin(time / 950)), cl.baseScale);
          }
          if (this.propById && this.propById.curtain_right) {
            const cr = this.propById.curtain_right;
            const sw = 0.035 * Math.sin(time / 950 + 0.9);
            cr.obj.setScale(cr.baseScale * (1 + sw), cr.baseScale);
            cr.obj.x = cr.baseX - sw * 12;
          }
          for (const fx of (this.ambientFx || [])) {
            if (fx.kind === 'steam') {
              const t = ((time / 2200) + fx.phase) % 1;
              let sx = fx.bx, sy = fx.by;
              if (this.carryObjs && this.carryObjs.red_kettle) {
                const ko = this.carryObjs.red_kettle.obj;
                sx = ko.x + ko.displayWidth * 0.5;
                sy = ko.y + 2;
              }
              fx.obj.setPosition(sx + Math.sin(t * 6.28 + fx.phase * 5) * 3.5, sy - t * 24);
              fx.obj.setAlpha((1 - t) * 0.62);
            } else if (fx.kind === 'clerk_routine' && fx.obj) {
              const dMilo = Math.hypot(state.world.miloX - fx.greetPt.x, state.world.miloY - fx.greetPt.y);
              const nearPlayer = dMilo < 115;
              const st = fx.stations[fx.idx] || fx.greetPt;
              const tx = nearPlayer ? fx.greetPt.x : st.x;
              const ty = nearPlayer ? fx.greetPt.y : st.y;
              const dx = tx - fx.x, dy = ty - fx.y;
              const dist = Math.hypot(dx, dy);
              const dtSec = Math.min(0.05, (delta || 16) / 1000);
              if (dist > 2.2) {
                const spd = 34 * dtSec;
                fx.x += (dx / dist) * Math.min(dist, spd);
                fx.y += (dy / dist) * Math.min(dist, spd);
                if (fx.lastAnim !== 'walk' && this.anims.exists(fx.walkKey)) { fx.obj.anims.play(fx.walkKey, true); fx.lastAnim = 'walk'; }
                if (fx.bubble) fx.bubble.setText(nearPlayer ? '👋' : st.icon);
              } else {
                if (fx.lastAnim !== 'idle' && this.anims.exists(fx.idleKey)) { fx.obj.anims.play(fx.idleKey, true); fx.lastAnim = 'idle'; }
                if (nearPlayer) {
                  if (fx.bubble) fx.bubble.setText('💬');
                } else {
                  if (fx.bubble) fx.bubble.setText(st.icon);
                  fx.timer -= dtSec;
                  if (fx.timer <= 0) {
                    fx.idx = (fx.idx + 1) % fx.stations.length;
                    fx.timer = (fx.stations[fx.idx] && fx.stations[fx.idx].dur) || 4.0;
                  }
                }
              }
              fx.obj.setPosition(fx.x, fx.y);
              if (fx.shadow) fx.shadow.setPosition(fx.x, fx.y - 2);
              if (fx.label) fx.label.setPosition(fx.x, fx.y - fx.lblOffset);
              if (fx.bubble) fx.bubble.setPosition(fx.x, fx.y - fx.lblOffset - 15);
            } else if (fx.kind === 'mote') {
              fx.obj.setPosition(fx.bx + Math.sin(time / 1600 + fx.phase) * 10, fx.by + Math.cos(time / 1900 + fx.phase) * 8);
              fx.obj.setAlpha(0.22 + 0.30 * (0.5 + 0.5 * Math.sin(time / 900 + fx.phase * 2)));
            }
          }
          if (this.propById && this.propById.potted_plant) {
            const pl = this.propById.potted_plant;
            const dPl = Math.hypot(state.world.miloX - (pl.baseX + 16), state.world.miloY - (pl.baseY + 36));
            if (dPl < 38) pl.obj.x = pl.baseX + Math.sin(time / 75) * 1.4;
            else pl.obj.x = pl.baseX;
          }
          if (this.fireAuraLight) {
            const fireAg = NpcAI.agents.find((a) => a.sprite === 'lumi_fire');
            if (fireAg) {
              this.fireAuraLight.setPosition(fireAg.x, fireAg.y - 26);
              this.fireAuraLight.setIntensity(1.15 + 0.18 * Math.sin(time / 280));
            } else {
              this.fireAuraLight.setIntensity(0);
            }
          }

          if (self.paused) { if (this.milo.anims.isPlaying) this.milo.anims.stop(); return; }
          const dt = Math.min(delta, 50) / 1000; let vx = 0, vy = 0;
          if (this.cursors.left.isDown || this.wasd.A.isDown || self.dpad.left) vx -= 1;
          if (this.cursors.right.isDown || this.wasd.D.isDown || self.dpad.right) vx += 1;
          if (this.cursors.up.isDown || this.wasd.W.isDown || self.dpad.up) vy -= 1;
          if (this.cursors.down.isDown || this.wasd.S.isDown || self.dpad.down) vy += 1;
          if (vx !== 0 || vy !== 0) self.walkTarget = null;
          else if (self.walkTarget) {
            const dx = self.walkTarget.x - state.world.miloX, dy = self.walkTarget.y - state.world.miloY, dist = Math.hypot(dx, dy);
            if (dist < 6) { self.walkTarget = null; if (self.nearestTarget && Math.hypot(self.nearestTarget.x - state.world.miloX, self.nearestTarget.y - state.world.miloY) < 62) self.triggerInteract(); }
            else { vx = dx / dist; vy = dy / dist; }
          }
          if (vx !== 0 || vy !== 0) {
            const len = Math.hypot(vx, vy), nx = state.world.miloX + (vx / len) * 135 * dt, ny = state.world.miloY + (vy / len) * 135 * dt;
            if (self.canStandAt(state.world.room, nx, state.world.miloY)) state.world.miloX = nx;
            if (self.canStandAt(state.world.room, state.world.miloX, ny)) state.world.miloY = ny;
            const dir = Math.abs(vx) > Math.abs(vy) ? (vx < 0 ? 'left' : 'right') : (vy < 0 ? 'up' : 'down');
            state.world.miloFacing = dir;
            this.milo.setPosition(state.world.miloX, state.world.miloY).setDepth(state.world.miloY);
            if (this.miloShadow) this.miloShadow.setPosition(state.world.miloX, state.world.miloY - 2).setDepth(state.world.miloY - 1);
            const povKey = state.world.activePov === 'mira' ? 'mira' : 'milo';
            this.milo.anims.play(`${povKey}_walk_${dir}`, true);
            this.stepTimer += dt; if (this.stepTimer > 0.28) { this.stepTimer = 0; AudioEngine.playSfx('step'); }
          } else if (this.milo.anims.isPlaying) {
            this.milo.anims.stop(); this.milo.setFrame(({ down: 0, left: 1, right: 2, up: 3 }[state.world.miloFacing] || 0) * 4);
          }
          NpcAI.tick(dt);
          for (const sp of this.npcSprites) {
            const ag = sp._agent; if (!ag) continue;
            sp.setPosition(ag.x, ag.y).setDepth(ag.y);
            if (sp._shadow) sp._shadow.setPosition(ag.x, ag.y - 2).setDepth(ag.y - 1);
            if (ag.mode === 'walking' || ag.mode === 'approaching') sp.anims.play(`${ag.sprite}_walk_${ag.facing}`, true);
            else { if (sp.anims.isPlaying) sp.anims.stop(); sp.setFrame(({ down: 0, left: 1, right: 2, up: 3 }[ag.facing] || 0) * 4); }
          }
          for (const b of (this.npcBubbles || [])) {
            const ag = b._agent; if (!ag) continue;
            if (ag.bubble) { b.setText(ag.bubble).setPosition(ag.x, ag.y - 68).setVisible(true); } else b.setVisible(false);
          }
          this.markerObjs.forEach((m) => { if (m._agent) m.setPosition(m._agent.x, m._agent.y - 84 + Math.sin(time / 220) * 2); else m.y += Math.sin(time / 220) * 0.15; });
          self.nearestTarget = self.findNearestInteraction(state.world.room, state.world.miloX, state.world.miloY);
          UI.updateInteractPrompt(self.nearestTarget);
          if (this.secondaryPrompt) {
            const sec = this.findSecondaryTarget();
            if (sec && !self.paused) this.secondaryPrompt.setText(sec.label).setPosition(sec.x, sec.y).setVisible(true);
            else this.secondaryPrompt.setVisible(false);
          }
        }
      }
      this.phaserGame = new window.Phaser.Game({
        type: window.Phaser.AUTO, width: 640, height: 360, parent: container, backgroundColor: '#1f1b18',
        pixelArt: true, antialias: false, roundPixels: true,
        scale: { mode: window.Phaser.Scale.FIT, autoCenter: window.Phaser.Scale.CENTER_BOTH },
        scene: [MygalWorldScene],
      });
    },

    bootCanvasFallback(container) {
      const canvas = document.createElement('canvas'); canvas.width = 640; canvas.height = 360;
      canvas.style.cssText = 'width:100%;height:100%;object-fit:contain;image-rendering:pixelated;';
      container.appendChild(canvas);
      const ctx = canvas.getContext('2d'); ctx.imageSmoothingEnabled = false;
      const imgCache = {};
      const loadImg = (key, src) => new Promise((res) => { const im = new Image(); im.onload = () => { imgCache[key] = im; res(); }; im.onerror = () => res(); im.src = src; });
      const jobs = [];
      for (const [rid, periods] of Object.entries(ASSETS.rooms)) for (const [pk, uri] of Object.entries(periods)) jobs.push(loadImg(`room_${rid}_${pk}`, uri));
      for (const [cid, uri] of Object.entries(ASSETS.sprites)) jobs.push(loadImg(`spr_${cid}`, uri));
      const downKeys = {};
      window.addEventListener('keydown', (e) => { downKeys[e.code] = true; });
      window.addEventListener('keyup', (e) => { downKeys[e.code] = false; });
      canvas.addEventListener('pointerdown', (e) => {
        if (this.paused) return; AudioEngine.init();
        const rect = canvas.getBoundingClientRect();
        this.walkTarget = { x: ((e.clientX - rect.left) / rect.width) * 640, y: ((e.clientY - rect.top) / rect.height) * 360 };
      });
      let frameTick = 0, lastTs = performance.now();
      const loop = (ts) => {
        const dt = Math.min(ts - lastTs, 50) / 1000; lastTs = ts;
        if (!this.paused) {
          let vx = 0, vy = 0;
          if (downKeys.ArrowLeft || downKeys.KeyA || this.dpad.left) vx -= 1;
          if (downKeys.ArrowRight || downKeys.KeyD || this.dpad.right) vx += 1;
          if (downKeys.ArrowUp || downKeys.KeyW || this.dpad.up) vy -= 1;
          if (downKeys.ArrowDown || downKeys.KeyS || this.dpad.down) vy += 1;
          if (vx !== 0 || vy !== 0) this.walkTarget = null;
          else if (this.walkTarget) {
            const dx = this.walkTarget.x - state.world.miloX, dy = this.walkTarget.y - state.world.miloY, d = Math.hypot(dx, dy);
            if (d < 6) { this.walkTarget = null; if (this.nearestTarget && Math.hypot(this.nearestTarget.x - state.world.miloX, this.nearestTarget.y - state.world.miloY) < 62) this.triggerInteract(); }
            else { vx = dx / d; vy = dy / d; }
          }
          if (vx !== 0 || vy !== 0) {
            const len = Math.hypot(vx, vy), nx = state.world.miloX + (vx / len) * 135 * dt, ny = state.world.miloY + (vy / len) * 135 * dt;
            if (this.canStandAt(state.world.room, nx, state.world.miloY)) state.world.miloX = nx;
            if (this.canStandAt(state.world.room, state.world.miloX, ny)) state.world.miloY = ny;
            state.world.miloFacing = Math.abs(vx) > Math.abs(vy) ? (vx < 0 ? 'left' : 'right') : (vy < 0 ? 'up' : 'down');
            frameTick += dt * 7;
          } else frameTick = 0;
          this.nearestTarget = this.findNearestInteraction(state.world.room, state.world.miloX, state.world.miloY);
          UI.updateInteractPrompt(this.nearestTarget);
        }
        ctx.clearRect(0, 0, 640, 360);
        const bg = imgCache[`room_${state.world.room}_${this.getLightingKey()}`];
        if (bg) ctx.drawImage(bg, 0, 0, 640, 360);
        if (NpcAI.roomId !== state.world.room) NpcAI.syncRoom(state.world.room);
        NpcAI.tick(dt);
        const actors = NpcAI.agents.map((n) => ({ ...n, isPlayer: false }));
        actors.push({ id: 'player', sprite: state.world.activePov === 'mira' ? 'mira' : 'milo', x: state.world.miloX, y: state.world.miloY, isPlayer: true });
        actors.sort((a, b) => a.y - b.y);
        const beat = getNextStoryBeat();
        for (const a of actors) {
          const sheet = imgCache[`spr_${a.sprite}`]; if (!sheet) continue;
          const facing = a.isPlayer ? state.world.miloFacing : (a.facing || 'down');
          const row = ({ down: 0, left: 1, right: 2, up: 3 }[facing] || 0);
          const col = a.isPlayer ? Math.floor(frameTick) % 4 : ((a.mode === 'walking' || a.mode === 'approaching') ? Math.floor(a.animTick) % 4 : 0);
          ctx.drawImage(sheet, col * 32, row * 64, 32, 64, Math.round(a.x - 16), Math.round(a.y - 64), 32, 64);
          if (!a.isPlayer && a.bubble) {
            ctx.fillStyle = 'rgba(255,251,235,0.92)'; ctx.fillRect(Math.round(a.x - 14), Math.round(a.y - 78), 28, 16);
            ctx.fillStyle = '#1b140d'; ctx.font = '11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(a.bubble, a.x, a.y - 66);
          }
          if (!a.isPlayer && beat && beat.room === state.world.room && beat.triggerNpc === a.id) {
            ctx.fillStyle = '#d97706'; ctx.fillRect(Math.round(a.x - 9), Math.round(a.y - 82), 18, 18);
            ctx.fillStyle = '#fffbeb'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('!', a.x, a.y - 69);
          }
        }
        requestAnimationFrame(loop);
      };
      this.refreshScene = () => { NpcAI.syncRoom(state.world.room); };
      Promise.all(jobs).then(() => { UI.onEngineReady(); requestAnimationFrame(loop); });
    },
  };

  // -----------------------------------------------------------------------
  // 9. VISUAL NOVEL PRESENTER
  // -----------------------------------------------------------------------
  const VN = {
    active: false, currentSpeaker: 'narrator', currentExpr: 'neutral', fullText: '', displayedLen: 0,
    typeTimer: null, autoMode: false, autoTimer: null, pendingChoices: [],
    start(knotId) {
      WorldManager.paused = true; this.active = true; this.currentSpeaker = 'narrator'; this.currentExpr = 'neutral'; this.pendingChoices = [];
      document.getElementById('vn-overlay').classList.remove('hidden');
      document.getElementById('interact-pill').classList.add('hidden');
      InkBridge.startKnot(knotId); this.advance();
    },
    close() {
      this.active = false; clearInterval(this.typeTimer); clearTimeout(this.autoTimer);
      document.getElementById('vn-overlay').classList.add('hidden');
      WorldManager.paused = false; if (WorldManager.refreshScene) WorldManager.refreshScene(); UI.updateHUD();
    },
    applyTags(tags) {
      for (const tg of tags) {
        const idx = tg.indexOf(':'); if (idx === -1) continue;
        const k = tg.slice(0, idx).trim(), v = tg.slice(idx + 1).trim();
        if (k === 'speaker') this.currentSpeaker = v;
        else if (k === 'expr') this.currentExpr = v;
        else if (k === 'sfx') AudioEngine.playSfx(v);
        else if (k === 'music') AudioEngine.setMusic(v);
        else if (k === 'effect') applyEffect(v);
      }
    },
    advance() {
      if (!this.active) return; clearTimeout(this.autoTimer);
      if (this.displayedLen < this.fullText.length) {
        clearInterval(this.typeTimer); this.displayedLen = this.fullText.length;
        document.getElementById('vn-text').textContent = this.fullText; return;
      }
      if (this.pendingChoices.length > 0) return;
      const step = InkBridge.nextStep();
      if (step.tags && step.tags.length) this.applyTags(step.tags);
      if (step.done) { this.close(); return; }
      if (step.choices && step.choices.length > 0) { this.pendingChoices = step.choices; this.renderChoices(step.choices); return; }
      this.renderLine(step.text || '');
    },
    renderLine(text) {
      this.fullText = text;
      const box = document.getElementById('vn-choices'); box.innerHTML = ''; box.classList.add('hidden');
      const nameEl = document.getElementById('vn-speaker'), portraitEl = document.getElementById('vn-portrait'), cardEl = document.getElementById('vn-card');
      const sp = this.currentSpeaker, spName = t('chars')[sp] || '';
      if (spName) { nameEl.textContent = spName; nameEl.classList.remove('hidden'); } else nameEl.classList.add('hidden');
      const accents = { milo: '#4d7c59', roxy: '#c2417b', lumi_light: '#c9973e', lumi_fire: '#9354b8', mira: '#0f766e', luca: '#2563eb', narrator: '#8c6b48' };
      cardEl.style.borderTopColor = accents[sp] || '#8c6b48';
      const pSet = ASSETS.portraits[sp];
      if (pSet) { portraitEl.src = pSet[this.currentExpr] || Object.values(pSet)[0]; portraitEl.classList.remove('hidden'); } else portraitEl.classList.add('hidden');
      state.narrative.backlog.push({ speaker: spName || '—', text }); if (state.narrative.backlog.length > 120) state.narrative.backlog.shift();
      clearInterval(this.typeTimer);
      const speedMs = { slow: 38, normal: 20, fast: 9, instant: 0 }[meta.settings.textSpeed] ?? 20;
      const textEl = document.getElementById('vn-text');
      if (speedMs === 0) { this.displayedLen = text.length; textEl.textContent = text; this.scheduleAuto(); }
      else {
        this.displayedLen = 0; textEl.textContent = ''; let tick = 0;
        this.typeTimer = setInterval(() => {
          this.displayedLen += 1; textEl.textContent = this.fullText.slice(0, this.displayedLen);
          if (tick++ % 3 === 0 && sp !== 'narrator') AudioEngine.playBlip(sp);
          if (this.displayedLen >= this.fullText.length) { clearInterval(this.typeTimer); this.scheduleAuto(); }
        }, speedMs);
      }
    },
    scheduleAuto() {
      if (!this.autoMode || this.pendingChoices.length > 0) return;
      this.autoTimer = setTimeout(() => { if (this.active && this.autoMode && this.pendingChoices.length === 0) this.advance(); }, 1700);
    },
    renderChoices(choices) {
      const box = document.getElementById('vn-choices'); box.innerHTML = ''; box.classList.remove('hidden');
      choices.forEach((c, idx) => {
        const btn = document.createElement('button'); btn.className = 'vn-choice-btn'; btn.textContent = `${idx + 1}. ${c.text}`;
        btn.addEventListener('click', (e) => {
          e.stopPropagation(); AudioEngine.playSfx('ui'); this.pendingChoices = []; box.classList.add('hidden');
          InkBridge.choose(c.index); this.advance();
        });
        box.appendChild(btn);
      });
    },
  };

  // -----------------------------------------------------------------------
  // 10. SAVE / LOAD & UI CONTROLLER (with Phase 1 Needs, Sleep, Kitchen, Shops, Rent)
  // -----------------------------------------------------------------------
  function saveToSlot(slotId) { try { localStorage.setItem(STORAGE_KEY_PREFIX + slotId, JSON.stringify({ savedAt: new Date().toLocaleString(), state })); return true; } catch (_) { return false; } }
  function autoSave() { saveToSlot('auto'); }
  function loadFromSlot(slotId) {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_PREFIX + slotId); if (!raw) return false;
      const parsed = JSON.parse(raw); if (!parsed || !parsed.state) return false;
      state = migrateState(parsed.state); UI.enterGame(false); UI.toast(t('loadedToast')); return true;
    } catch (_) { return false; }
  }
  function hasAnySave() { try { return ['auto', '1', '2', '3'].some((k) => Boolean(localStorage.getItem(STORAGE_KEY_PREFIX + k))); } catch (_) { return false; } }

  const UI = {
    activeModal: null,
    init() { this.applyLanguage(); this.bindEvents(); WorldManager.start(); },
    onEngineReady() {
      const badge = document.getElementById('engine-badge');
      if (badge) badge.textContent = t('engineBadge')(WorldManager.usingPhaser, InkBridge.usingInkjs);
      document.getElementById('btn-continue').classList.toggle('hidden', !hasAnySave());
    },
    applyLanguage() {
      const lang = meta.settings.lang;
      document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
      document.body.classList.toggle('rtl-mode', lang === 'ar');
      const map = { 'title-subtitle': 'subtitle', 'title-tagline': 'tagline', 'btn-new-game': 'newGame', 'btn-continue': 'continueGame', 'btn-title-load': 'loadGame', 'btn-title-endings': 'endings', 'btn-title-settings': 'settings', 'btn-title-lang': 'langToggle', 'hud-phone-lbl': 'hudPhone', 'hud-journal-lbl': 'hudJournal', 'hud-gift-lbl': 'giveGiftBtn', 'hud-travel-lbl': 'hudTravel', 'hud-save-lbl': 'hudSave', 'hud-menu-lbl': 'hudMenu', 'hud-wait-lbl': 'hudAdvance', 'vn-backlog-btn': 'backlog', 'vn-auto-btn': 'auto' };
      for (const [elId, key] of Object.entries(map)) { const el = document.getElementById(elId); if (el) el.textContent = t(key); }
      const badge = document.getElementById('engine-badge'); if (badge) badge.textContent = t('engineBadge')(WorldManager.usingPhaser, InkBridge.usingInkjs);
      this.updateHUD();
    },
    toggleLanguage() { meta.settings.lang = meta.settings.lang === 'en' ? 'ar' : 'en'; saveMeta(); this.applyLanguage(); if (this.activeModal) this.renderModalContent(this.activeModal); },
    enterGame(isNew = true) {
      AudioEngine.init();
      document.getElementById('title-screen').classList.add('hidden');
      document.getElementById('game-hud').classList.remove('hidden');
      document.getElementById('mobile-controls').classList.remove('hidden');
      this.closeModal();
      if (isNew) { state = createInitialState(); autoSave(); }
      WorldManager.paused = false;
      const r = ROOM_DATA[state.world.room]; if (r && r.music) AudioEngine.setMusic(r.music);
      if (WorldManager.refreshScene) WorldManager.refreshScene();
      this.updateHUD();
      const beat = getNextStoryBeat(); if (beat && beat.autoStart) VN.start(beat.id);
    },
    updateHUD() {
      document.getElementById('hud-clock').textContent = `${t('act')} ${state.clock.act} • ${t('day')} ${state.clock.day} • ${formatClockTime(ensureClockMinutes())} (${t('periods')[state.clock.period] || state.clock.period})`;
      document.getElementById('hud-room').textContent = t('rooms')[state.world.room] || state.world.room;

      const needsStrip = document.getElementById('hud-needs');
      if (needsStrip) {
        const nl = t('needs');
        const rentDue = state.clock.day >= state.economy.rentDueDay;
        const pill = (ico, lbl, val) => `<span class="need-pill ${val <= 20 ? 'need-low' : ''}">${ico} ${lbl} <b>${val}</b></span>`;
        needsStrip.innerHTML =
          pill('🍽', nl.hunger, state.needs.hunger) +
          pill('💧', nl.hydration, state.needs.hydration) +
          pill('🛏', nl.rest, state.needs.rest) +
          pill('☺', nl.mood, state.needs.mood) +
          `<span class="need-pill money-pill">💵 <b>$${state.economy.money}</b></span>` +
          (rentDue ? `<span class="need-pill need-low">📬 ${t('rent').dueBadge}</span>` : '');
      }

      const lumiPill = document.getElementById('hud-lumi-state');
      if (state.facts.lumi_sheltered) { lumiPill.classList.remove('hidden'); lumiPill.textContent = t('lumiBadge')[state.lumi.state]; lumiPill.dataset.state = state.lumi.state; }
      else lumiPill.classList.add('hidden');

      const unread = document.getElementById('phone-badge');
      if (state.phone.unread > 0) { unread.textContent = state.phone.unread; unread.classList.remove('hidden'); } else unread.classList.add('hidden');

      const beat = getNextStoryBeat();
      document.getElementById('hud-objective').textContent = t('objectives')[beat ? beat.objKey : 'done'];
    },
    updateInteractPrompt(target) {
      const pill = document.getElementById('interact-pill');
      if (!target || VN.active || this.activeModal) { pill.classList.add('hidden'); return; }
      pill.classList.remove('hidden'); pill.textContent = `${target.isStory ? '★ ' : ''}${target.label} — ${t('interactHint')}`;
    },
    toast(msg) {
      const el = document.getElementById('toast'); el.textContent = msg; el.classList.remove('hidden');
      clearTimeout(this._toastTimer); this._toastTimer = setTimeout(() => el.classList.add('hidden'), 2800);
    },
    openModal(modalId) { if (modalId === 'pc-modal') { AudioEngine.playSfx('ui'); OrionOS.open(); return; } AudioEngine.playSfx('ui'); this.activeModal = modalId; WorldManager.paused = true; this.renderModalContent(modalId); document.getElementById('modal-backdrop').classList.remove('hidden'); },
    closeModal() { if (this._mgTimer) { clearInterval(this._mgTimer); this._mgTimer = null; } if (this._mgRaf) { cancelAnimationFrame(this._mgRaf); this._mgRaf = null; } this.activeModal = null; document.getElementById('modal-backdrop').classList.add('hidden'); document.getElementById('modal-panel')?.classList.remove('map-wide'); if (!VN.active && document.getElementById('title-screen').classList.contains('hidden')) WorldManager.paused = false; },

    renderModalContent(modalId) {
      const panel = document.getElementById('modal-panel'), lang = meta.settings.lang;
        const renderClerkBanner = (roomId) => {
          const cl = getActiveClerkForRoom(roomId);
          if (!cl) return '';
          const ar = meta.settings.lang === 'ar';
          const cs = ensureClerkState(cl.id);
          const tier = getClerkTier(cs.affinity, meta.settings.lang);
          const discTxt = tier.discount > 0 ? (ar ? ` • خصم ${Math.round(tier.discount * 100)}%` : ` • ${Math.round(tier.discount * 100)}% off`) : '';
          const canTreat = tier.freeTreat && cs.treatedDay !== state.clock.day;
          const pUrl = CharacterSystem.resolvePortrait(cl.id, 'neutral');
          return `<div class="clerk-banner">
            <div style="display:flex;align-items:center;gap:10px;">
              ${pUrl ? `<img src="${pUrl}" alt="${cl.nameEn}" style="width:46px;height:46px;border-radius:8px;image-rendering:pixelated;border:1px solid #6b5847;flex-shrink:0;"/>` : ''}
              <div>
              <div style="font-weight:800;color:#fde68a;">${cl.icon} ${ar ? cl.nameAr : cl.nameEn} <span class="tag-pill">${ar ? cl.roleAr : cl.roleEn}</span></div>
              <div class="clerk-meta">${tier.label} (${cs.affinity}/100) • ${DialogueAI.moodLabel(cs.mood, ar)}${discTxt}</div>
              <div class="clerk-bar-track"><div class="clerk-bar-fill" style="width:${cs.affinity}%;"></div></div>
            </div></div>
            <div style="display:flex;flex-direction:column;gap:5px;">
              <button class="town-sub-btn active" id="open-clerk-chat">💬 ${ar ? 'تحدّث (+10د)' : 'Chat (+10m)'}</button>
              ${!ensureJobsState().hired[roomId] && JOB_DEFS[roomId]
                ? `<button class="town-sub-btn" id="apply-parttime-job" style="border-color:#7ee081;color:#a7f3d0;">💼 ${ar ? 'تقديم عمل جزئي' : 'Apply Part-Time'}</button>`
                : (JOB_DEFS[roomId] ? `<span class="tag-pill" style="text-align:center;color:#7ee081;">💼 ${ar ? 'موظف جزئي ✓' : 'Part-Time ✓'}</span>` : '')}
              ${canTreat ? `<button class="town-sub-btn" id="claim-clerk-treat">🎁 ${ar ? 'ضيافة مجانية' : 'Free Treat'}</button>` : ''}
            </div>
          </div>`;
        };
        const bindClerkBanner = (roomId, reopenModal) => {
          const cl = getActiveClerkForRoom(roomId);
          if (!cl) return;
          const bChat = panel.querySelector('#open-clerk-chat');
          if (bChat) bChat.addEventListener('click', () => { AudioEngine.playSfx('ui'); this.openModal('clerk-chat-modal'); });
          const bApply = panel.querySelector('#apply-parttime-job');
          if (bApply) bApply.addEventListener('click', () => {
            const ar = meta.settings.lang === 'ar';
            ensureJobsState().hired[roomId] = true;
            const cs = ensureClerkState(cl.id);
            cs.affinity = clampStat(cs.affinity + 6);
            AudioEngine.playSfx('coin');
            autoSave();
            this.toast(ar
              ? `💼 تم قبولك للعمل الجزئي مع ${cl.nameEn}! اختر المكان من خريطة الحي لبدء وردية في أي وقت.`
              : `💼 Hired part-time with ${cl.nameEn}! Pick this spot on the Town Map anytime to start a shift.`);
            this.openModal(reopenModal);
          });
          const bTreat = panel.querySelector('#claim-clerk-treat');
          if (bTreat) bTreat.addEventListener('click', () => {
            const ar = meta.settings.lang === 'ar';
            const cs = ensureClerkState(cl.id);
            cs.treatedDay = state.clock.day;
            for (const [k, v] of Object.entries(cl.treatEffects || {})) addNeed(k, v);
            AudioEngine.playSfx('coin');
            this.toast(ar ? `🎁 ${cl.nameAr} قدمت لك ${cl.treatAr} مجاناً!` : `🎁 ${cl.nameEn} treated you to a free ${cl.treatEn}!`);
            this.openModal(reopenModal);
          });
        };


      if (modalId === 'travel-modal') {
        const beat = getNextStoryBeat();
        panel.classList.add('map-wide');
        const ar = meta.settings.lang === 'ar';
        const curMins = ensureClockMinutes();
        const curRoom = state.world.room;
        const curNodeId = roomToTownNode(curRoom).id;
        let selectedNodeId = curNodeId;

        const npcPresence = {};
        for (const [nid, ag] of Object.entries(WorldManager.agents || {})) {
          if (ag && ag.room) {
            const k = roomToTownNode(ag.room).id;
            if (!npcPresence[k]) npcPresence[k] = [];
            npcPresence[k].push(nid);
          }
        }
        const npcInitials = { lumi: '✨', roxy: '🎸', mira: '📷', luca: '📚' };

        const renderTownMap = () => {
          const nodeList = Object.values(TOWN_NODES);
          const selNode = TOWN_NODES[selectedNodeId] || TOWN_NODES.apartment;
          const targetRoom = selNode.homeRooms ? (selNode.homeRooms.includes(curRoom) ? curRoom : 'apartment_living') : selNode.room;
          const travelMins = calcTravelMinutes(curRoom, targetRoom);
          const arrivalMins = (curMins + travelMins) % 1440;
          const statusNow = getVenueStatus(targetRoom, curMins);
          const openOnArrival = isVenueOpenAt(targetRoom, arrivalMins);
          const isHere = (selNode.homeRooms ? selNode.homeRooms.includes(curRoom) : curRoom === targetRoom);

          const pinsHtml = nodeList.map((n) => {
            const st = getVenueStatus(n.room, curMins);
            const isCur = curNodeId === n.id;
            const isSel = selectedNodeId === n.id;
            const hasStory = beat && (n.homeRooms ? n.homeRooms.includes(beat.room) : beat.room === n.room);
            const npcsHere = (npcPresence[n.id] || []).map((id) => npcInitials[id] || '•').join('');
            const label = n.id === 'apartment' ? (ar ? 'شقة Milo' : "Milo's Apt") : (t('rooms')[n.room] || n.room);
            return `<button class="town-pin ${isSel ? 'selected' : ''} ${isCur ? 'current' : ''} ${st.open ? '' : 'closed'}" data-node="${n.id}" style="left:${n.x}%;top:${n.y}%;">
              <div class="town-pin-top"><span class="town-dot ${st.open ? 'open' : 'closed'}"></span><span>${n.icon} ${label}</span></div>
              <div class="town-pin-meta">${hasStory ? '★ ' : ''}${ensureJobsState().hired[n.room] ? '💼 ' : ''}${npcsHere}${isCur ? (ar ? ' (أنت هنا)' : ' (You)') : ''}</div>
            </button>`;
          }).join('');

          const homeBar = selNode.homeRooms ? `<div class="town-home-rooms">${selNode.homeRooms.map((hr) => `<button class="town-sub-btn ${curRoom === hr ? 'active' : ''}" data-homeroom="${hr}">${t('rooms')[hr]} ${curRoom === hr ? '✓' : '(1د)'}</button>`).join('')}</div>` : '';

          const goLabel = isHere
            ? (ar ? '📍 أنت هنا الآن' : '📍 You Are Here')
            : (!openOnArrival
              ? (ar ? '🔴 مغلق عند الوصول' : '🔴 Closed on Arrival')
              : (ar ? `🚶 اذهب (${travelMins} د)` : `🚶 Go (${travelMins}m)`));

          panel.innerHTML = `
            <div class="modal-hdr">
              <h3>🗺 ${ar ? 'خريطة الحي' : 'Neighborhood Town Map'} — <span style="color:#d6c8b6;font-size:0.86rem;">${formatClockTime(curMins)}</span></h3>
              <button class="icon-btn" id="m-close">✕</button>
            </div>
            <div class="town-map-wrap">
              <svg class="town-map-svg" viewBox="0 0 640 360" preserveAspectRatio="none">
                <!-- Grass & Neighborhood Blocks -->
                <rect width="640" height="360" fill="#4f6d4a"/>
                <rect x="18" y="18" width="210" height="145" rx="14" fill="#68845c"/>
                <rect x="240" y="18" width="240" height="135" rx="14" fill="#708762"/>
                <rect x="495" y="18" width="128" height="175" rx="14" fill="#7c8768"/>
                <rect x="465" y="210" width="158" height="132" rx="18" fill="#4a7c4c"/>
                <!-- University Park Pond -->
                <ellipse cx="550" cy="298" rx="34" ry="18" fill="#5b9ab8" stroke="#85bdd6" stroke-width="2"/>
                <!-- Warm Main Street & Sidewalks -->
                <rect x="0" y="162" width="640" height="36" fill="#5e5750"/>
                <line x1="0" y1="180" x2="640" y2="180" stroke="#e2cfa4" stroke-width="2" stroke-dasharray="12 10"/>
                <rect x="220" y="0" width="32" height="360" fill="#5e5750"/>
                <line x1="236" y1="0" x2="236" y2="360" stroke="#e2cfa4" stroke-width="2" stroke-dasharray="10 10"/>
                <rect x="468" y="0" width="28" height="360" fill="#5e5750"/>
                <!-- Cozy Rooftops -->
                <rect x="64" y="56" width="84" height="58" rx="6" fill="#a86d4c" stroke="#422c20" stroke-width="2"/>
                <rect x="232" y="58" width="76" height="54" rx="6" fill="#7c9674" stroke="#354233" stroke-width="2"/>
                <rect x="386" y="48" width="78" height="54" rx="6" fill="#d4894a" stroke="#4a2e1a" stroke-width="2"/>
                <rect x="138" y="218" width="86" height="56" rx="6" fill="#b84244" stroke="#471d1e" stroke-width="2"/>
                <rect x="304" y="216" width="84" height="54" rx="6" fill="#c49a52" stroke="#47371e" stroke-width="2"/>
                <rect x="502" y="98" width="82" height="62" rx="6" fill="#b8a88a" stroke="#453f34" stroke-width="2"/>
                <!-- Decorative Trees -->
                <circle cx="46" cy="240" r="14" fill="#3a6338"/><circle cx="72" cy="264" r="12" fill="#467543"/>
                <circle cx="496" cy="242" r="13" fill="#3a6338"/><circle cx="594" cy="252" r="14" fill="#467543"/>
                <circle cx="512" cy="316" r="12" fill="#3a6338"/><circle cx="598" cy="314" r="11" fill="#467543"/>
              </svg>
              ${pinsHtml}
            </div>
            <div class="town-info-bar">
              <div>
                <div class="town-info-title">${selNode.icon} ${selNode.id === 'apartment' ? (ar ? 'عمارة شقة Milo' : "Milo's Apartment") : t('rooms')[selNode.room]}</div>
                <div class="town-info-sub">
                  ${statusNow.detail}${!isHere ? ` • ⏱ ${ar ? `${travelMins} د مشي (الوصول ${formatClockTime(arrivalMins)})` : `${travelMins} min walk (Arrive ${formatClockTime(arrivalMins)})`}` : ''}
                </div>
                ${homeBar}
              </div>
              <div class="town-actions">
                <button class="town-go-btn" id="town-go-btn" ${(isHere || !openOnArrival) ? 'disabled' : ''}>${isHere ? goLabel : (ensureJobsState().hired[targetRoom] && openOnArrival ? (ar ? `🚶 زيارة كزبون (${travelMins}د)` : `🚶 Visit (${travelMins}m)`) : goLabel)}</button>
                ${ensureJobsState().hired[targetRoom] ? (() => {
                  const sc = canStartShiftAt(targetRoom, arrivalMins);
                  const jd = JOB_DEFS[targetRoom];
                  const isNightMart = targetRoom === 'corner_mart' && (arrivalMins >= 1140 || arrivalMins < 420);
                  const payEst = jd.basePay + (isNightMart ? jd.nightBonus : 0);
                  const lbl = sc.ok
                    ? (ar ? `💼 بدء وردية (3س • $${payEst}+)` : `💼 Work Shift (3h • $${payEst}+)`)
                    : `💼 ${sc.reason}`;
                  return `<button class="town-shift-btn" id="town-shift-btn" ${sc.ok ? '' : 'disabled'}>${lbl}</button>`;
                })() : ''}
              </div>
            </div>`;

          panel.querySelector('#m-close').addEventListener('click', () => this.closeModal());
          panel.querySelectorAll('[data-node]').forEach((btn) => btn.addEventListener('click', () => {
            AudioEngine.playSfx('ui');
            selectedNodeId = btn.dataset.node;
            renderTownMap();
          }));
          panel.querySelectorAll('[data-homeroom]').forEach((btn) => btn.addEventListener('click', () => {
            const hr = btn.dataset.homeroom;
            if (hr === curRoom) return;
            advanceMinutes(1, { skipDecay: true, skipClosingCheck: true });
            if (WorldManager.transitionRoom(hr, 320, 290, false)) { AudioEngine.playSfx('door'); this.closeModal(); }
          }));
          const goBtn = panel.querySelector('#town-go-btn');
          if (goBtn) {
            goBtn.addEventListener('click', () => {
              if (isHere || !openOnArrival) return;
              if (WorldManager.transitionRoom(targetRoom, 320, 290, true)) {
                advanceMinutes(travelMins, { skipClosingCheck: true });
                AudioEngine.playSfx('door');
                this.closeModal();
              }
            });
          }
          const shiftBtn = panel.querySelector('#town-shift-btn');
          if (shiftBtn) {
            shiftBtn.addEventListener('click', () => {
              const sc = canStartShiftAt(targetRoom, arrivalMins);
              if (!sc.ok) return;
              if (curRoom !== targetRoom) {
                if (!WorldManager.transitionRoom(targetRoom, 320, 290, true)) return;
                advanceMinutes(travelMins, { skipClosingCheck: true });
              }
              AudioEngine.playSfx('door');
              this._pendingShiftRoom = targetRoom;
              this.openModal('shift-game-modal');
            });
          }
        };
        renderTownMap();
      } else if (modalId === 'wait-modal') {
        const ar = meta.settings.lang === 'ar';
        const curMins = ensureClockMinutes();
        const room = state.world.room;
        const leftMins = minsUntilClose(room, curMins);
        const st = getVenueStatus(room, curMins);
        const opts = [
          { mins: 30, label: ar ? 'انتظار 30 دقيقة' : 'Wait 30 minutes' },
          { mins: 60, label: ar ? 'انتظار ساعة واحدة' : 'Wait 1 hour' },
          { mins: 180, label: ar ? 'انتظار 3 ساعات (الفترة التالية)' : 'Wait 3 hours (Next period)' },
        ];
        const warnHtml = Number.isFinite(leftMins)
          ? `<p class="highlight-box" style="margin-bottom:12px;">🕒 ${ar ? `الوقت الآن ${formatClockTime(curMins)} • ${st.detail} (متبقي ${leftMins} دقيقة قبل الإغلاق)` : `Now ${formatClockTime(curMins)} • ${st.detail} (${leftMins}m until closing)`}</p>`
          : `<p class="highlight-box" style="margin-bottom:12px;">🕒 ${ar ? `الوقت الآن ${formatClockTime(curMins)} • ${st.detail}` : `Now ${formatClockTime(curMins)} • ${st.detail}`}</p>`;
        panel.innerHTML = `<div class="modal-hdr"><h3>⏳ ${ar ? 'انتظار وتمضية الوقت' : 'Wait & Pass Time'}</h3><button class="icon-btn" id="m-close">✕</button></div>
          ${warnHtml}
          <div class="grid-list">${opts.map((o) => {
            const blocked = Number.isFinite(leftMins) && o.mins >= leftMins;
            const targetTime = formatClockTime(curMins + o.mins);
            return `<button class="list-card ${blocked ? 'disabled-card' : ''}" data-wait="${o.mins}" ${blocked ? 'disabled' : ''}>
              <span>${o.label}</span>
              <span class="tag-pill">${blocked ? (ar ? 'سيكون المكان مغلقاً' : 'Past closing time') : `→ ${targetTime}`}</span>
            </button>`;
          }).join('')}</div>`;
        panel.querySelectorAll('[data-wait]').forEach((b) => b.addEventListener('click', () => {
          if (b.disabled) return;
          const dm = parseInt(b.dataset.wait, 10) || 30;
          AudioEngine.playSfx('ui');
          advanceMinutes(dm, { forceRefresh: true });
          this.closeModal();
        }));
      } else if (modalId === 'sleep-modal') {
        // Issue #2: Mood-Driven Sleep & Alarm Precision
        const sl = t('sleep'), m = state.needs.mood;
        const precText = m >= 55 ? sl.precisionHigh : (m >= 35 ? sl.precisionMid : sl.precisionLow);
        panel.innerHTML = `<div class="modal-hdr"><h3>🛏 ${sl.title}</h3><button class="icon-btn" id="m-close">✕</button></div>
          <p class="highlight-box" style="margin-bottom:12px;">${t('needs').mood}: <strong>${m}/100</strong> — ${precText}</p>
          <div class="grid-list">
            <button class="list-card" id="sl-nap"><span>${sl.napBtn}</span><span>→</span></button>
            <button class="list-card active-card" id="sl-morning"><span>${sl.morningBtn}</span><span>☀</span></button>
          </div>`;
        panel.querySelector('#sl-nap').addEventListener('click', () => {
          addNeed('rest', 35); addNeed('mood', 6); advanceTime(true); autoSave(); this.closeModal(); this.toast(sl.wokeOnTime);
        });
        panel.querySelector('#sl-morning').addEventListener('click', () => {
          const overslept = state.needs.mood < 35 || (state.needs.mood < 55 && Math.random() < 0.35);
          state.clock.day += 1;
          state.clock.minutes = overslept ? 750 : 480; state.clock.period = periodFromMinutes(state.clock.minutes);
          addNeed('rest', overslept ? 60 : 78);
          addNeed('hunger', -18); addNeed('hydration', -18);
          addNeed('mood', overslept ? -6 : 12);
          if (overslept) {
            addMemory('mem_overslept');
            if (state.promises.some((p) => p.status === 'active')) addMemory('mem_overslept_roxy_date');
            if (state.facts.lumi_sheltered) state.lumi.stability = clampStat(state.lumi.stability - 12);
          }
          syncDynamicMessages(); if (WorldManager.refreshScene) WorldManager.refreshScene(); UI.updateHUD(); autoSave(); this.closeModal();
          this.toast(overslept ? sl.overslept : sl.wokeOnTime);
        });
      } else if (modalId === 'kitchen-modal') {
        const k = t('kitchen');
        panel.innerHTML = `<div class="modal-hdr"><h3>🍳 ${k.title}</h3><button class="icon-btn" id="m-close">✕</button></div>
          <p class="muted small" style="margin-bottom:10px;">Groceries: <b>${state.inventory.groceries}</b> • Snacks: <b>${state.inventory.snacks}</b></p>
          <div class="grid-list">
            <button class="list-card" id="k-cook"><span>${k.cook}</span></button>
            <button class="list-card" id="k-tea"><span>${k.tea}</span></button>
            <button class="list-card" id="k-snack"><span>${k.snack}</span></button>
          </div>`;
        panel.querySelector('#k-cook').addEventListener('click', () => {
          if (state.inventory.groceries < 1) { this.toast(k.noGroceries); return; }
          state.inventory.groceries -= 1; addNeed('hunger', 48); addNeed('mood', 12); addMemory('mem_cooked_home');
          if (state.facts.lumi_sheltered) state.lumi.stability = clampStat(state.lumi.stability + 8);
          UI.updateHUD(); this.closeModal(); this.toast(k.cooked);
        });
        panel.querySelector('#k-tea').addEventListener('click', () => {
          addNeed('hydration', 42); addNeed('mood', 5);
          if (state.facts.lumi_sheltered) state.lumi.stability = clampStat(state.lumi.stability + 6);
          UI.updateHUD(); this.closeModal(); this.toast(k.drankTea);
        });
        panel.querySelector('#k-snack').addEventListener('click', () => {
          if (state.inventory.snacks < 1) { this.toast(k.noSnacks); return; }
          state.inventory.snacks -= 1; addNeed('hunger', 24); addNeed('mood', 10);
          UI.updateHUD(); this.closeModal(); this.toast(k.ateSnack);
        });
      } else if (modalId === 'rent-modal') {
        const r = t('rent'), ec = state.economy;
        panel.innerHTML = `<div class="modal-hdr"><h3>📬 ${r.title}</h3><button class="icon-btn" id="m-close">✕</button></div>
          <p class="highlight-box" style="margin-bottom:12px;">${r.due(ec.rentAmount, ec.rentDueDay)}<br>Cash: <strong>$${ec.money}</strong></p>
          <div class="grid-list">
            <button class="list-card active-card" id="r-pay"><span>${r.payBtn(ec.rentAmount)}</span></button>
            <button class="list-card" id="r-ext"><span>${r.extBtn}</span></button>
          </div>`;
        panel.querySelector('#r-pay').addEventListener('click', () => {
          if (ec.money < ec.rentAmount) { this.toast(r.notEnough); return; }
          ec.money -= ec.rentAmount; ec.rentDueDay += 4; ec.rentPaidCount += 1; addNeed('mood', 10); addMemory('mem_rent_paid');
          UI.updateHUD(); autoSave(); this.closeModal(); this.toast(r.paidToast);
        });
        panel.querySelector('#r-ext').addEventListener('click', () => {
          ec.rentDueDay += 2; addNeed('mood', -8); UI.updateHUD(); autoSave(); this.closeModal(); this.toast(r.extToast);
        });
      } else if (modalId === 'shift-game-modal') {
        const roomId = this._pendingShiftRoom || state.world.room;
        const job = JOB_DEFS[roomId];
        const cl = getActiveClerkForRoom(roomId, ensureClockMinutes());
        const ar = meta.settings.lang === 'ar';
        if (!job) { this.closeModal(); return; }
        const tasks = [...job.tasks].sort(() => Math.random() - 0.5);
        let step = 0, hits = 0, feedback = '';

        const renderStep = () => {
          if (step >= tasks.length) {
            const curM = ensureClockMinutes();
            const isNightShift = roomId === 'corner_mart' && (curM >= 1140 || curM < 420);
            const bonus = hits * job.bonusPerHit;
            const nBonus = isNightShift ? job.nightBonus : 0;
            const totalPay = job.basePay + bonus + nBonus;
            state.economy.money += totalPay;
            const jobs = ensureJobsState();
            jobs.lastShiftDay = state.clock.day;
            jobs.shiftsDone = (jobs.shiftsDone || 0) + 1;
            addNeed('rest', -20); addNeed('hunger', -14); addNeed('hydration', -14);
            addNeed('mood', hits >= 4 ? 8 : 2);
            if (cl) {
              const cs = ensureClerkState(cl.id);
              cs.affinity = clampStat(cs.affinity + (hits >= 4 ? 8 : 5));
            }
            advanceMinutes(job.durationMins, { skipDecay: true, skipClosingCheck: true, forceRefresh: true });
            autoSave();
            AudioEngine.playSfx('coin');
            panel.innerHTML = `<div class="modal-hdr"><h3>💵 ${ar ? 'انتهت الوردية — كشف الراتب' : 'Shift Complete — Payday!'}</h3><button class="icon-btn" id="m-close">✕</button></div>
              <div class="shift-paycheck">
                <div><strong>${job.icon} ${ar ? job.titleAr : job.titleEn}</strong> (${ar ? 'مع' : 'with'} ${cl ? cl.nameEn : 'Team'})</div>
                <div>✅ ${ar ? 'الطلبات الصحيحة' : 'Accurate Orders'}: <strong>${hits} / ${tasks.length}</strong></div>
                <div>💰 ${ar ? 'الأجر الأساسي' : 'Base Wage'}: <strong>$${job.basePay}</strong></div>
                <div>⭐ ${ar ? 'مكافأة الأداء' : 'Performance Bonus'}: <strong>+$${bonus}</strong></div>
                ${nBonus > 0 ? `<div>🌙 ${ar ? 'علاوة الوردية الليلية' : 'Night Shift Bonus'}: <strong>+$${nBonus}</strong></div>` : ''}
                <div style="margin-top:6px;font-size:1.05rem;color:#7ee081;">🎉 ${ar ? 'الإجمالي المستلم' : 'Total Earned'}: <strong>+$${totalPay}</strong> (${ar ? 'الرصيد' : 'Balance'}: $${state.economy.money})</div>
                <div style="font-size:0.82rem;color:#d6c8b6;margin-top:4px;">🕒 ${ar ? 'الوقت الآن' : 'Current Time'}: ${formatClockTime(ensureClockMinutes())}${cl ? ` • ♥ +${hits >= 4 ? 8 : 5} ${cl.nameEn}` : ''}</div>
              </div>
              <button class="town-go-btn" id="shift-done-btn" style="width:100%;">${ar ? 'حسناً — العودة للعبة' : 'Done — Back to Game'}</button>`;
            const finish = () => { this.closeModal(); checkVenueClosingKickout(); };
            panel.querySelector('#m-close').addEventListener('click', finish);
            panel.querySelector('#shift-done-btn').addEventListener('click', finish);
            return;
          }

          const tk = tasks[step];
          const shuffled = [...tk.opts].sort(() => Math.random() - 0.5);
          const pUrl = cl ? CharacterSystem.resolvePortrait(cl.id, 'neutral') : '';
          panel.innerHTML = `<div class="modal-hdr"><h3>${job.icon} ${ar ? job.titleAr : job.titleEn} (${step + 1}/${tasks.length})</h3><button class="icon-btn" id="m-close">✕</button></div>
            <div class="clerk-banner" style="padding:8px 10px;">
              <div style="display:flex;align-items:center;gap:8px;">
                ${pUrl ? `<img src="${pUrl}" alt="" style="width:36px;height:36px;border-radius:7px;image-rendering:pixelated;border:1px solid #6b5847;"/>` : ''}
                <div style="font-size:0.82rem;color:#fde68a;"><strong>${cl ? cl.nameEn : ''}</strong>: ${feedback || (ar ? 'اختر الطلب الصحيح بسرعة ودقة!' : 'Pick the matching order accurately!')}</div>
              </div>
              <span class="tag-pill">⭐ ${hits}/${step}</span>
            </div>
            <div class="shift-order-card">
              <div class="shift-order-emoji">${tk.emoji}</div>
              <div class="shift-order-text">${ar ? tk.qAr : tk.qEn}</div>
            </div>
            <div class="shift-choices">${shuffled.map((o, i) => `<button class="shift-choice-btn" data-ok="${o.ok ? '1' : '0'}">${ar ? o.ar : o.en}</button>`).join('')}</div>`;
          panel.querySelector('#m-close').addEventListener('click', () => this.closeModal());
          panel.querySelectorAll('[data-ok]').forEach((btn) => btn.addEventListener('click', () => {
            const ok = btn.dataset.ok === '1';
            if (ok) { hits += 1; AudioEngine.playSfx('coin'); feedback = ar ? 'ممتاز! طلب مضبوط تماماً 👍' : 'Spot on! Great job 👍'; }
            else { AudioEngine.playSfx('ui'); feedback = ar ? 'قريبة! ركّز في الطلب الجاي.' : 'Close! Focus on the next one.'; }
            step += 1;
            renderStep();
          }));
        };
        renderStep();
      } else if (modalId === 'main-chat-modal') {
        const cid = this._activeMainNpc || 'lumi';
        const def = CharacterSystem.getDef(cid);
        const ar = meta.settings.lang === 'ar';
        const pUrl = CharacterSystem.resolvePortrait(cid, 'neutral');
        let lastReply = ar
          ? `${def.name}: «أهلاً يا Milo! تحب نتكلم في إيه دلوقتي؟»`
          : `${def.name}: "Hey Milo! What do you want to talk about?"`;

        const renderMainChat = () => {
          const topics = [
            { id: 'casual', label: ar ? '💬 دردشة حرة (+10د)' : '💬 Casual Chat (+10m)' },
            { id: 'world',  label: ar ? '📰 الطقس وأخبار Alderbrook (+10د)' : '📰 Weather & Town News (+10m)' },
            { id: 'tv',     label: ar ? '📺 التلفاز والهوايات (+10د)' : '📺 TV & Hobbies (+10m)' },
            { id: 'heart',  label: ar ? '💭 حديث صريح (+10د)' : '💭 Heart-to-Heart (+10m)' },
          ];
          const rel = state.relationships[cid] || {};
          const statStr = cid === 'lumi'
            ? `${ar ? 'المودة' : 'Affection'} ${rel.affection || 0} • ${ar ? 'الراحة' : 'Comfort'} ${rel.comfort || 0}`
            : (cid === 'roxy'
              ? `${ar ? 'المودة' : 'Affection'} ${rel.affection || 0} • ${ar ? 'الثقة' : 'Trust'} ${rel.trust || 0} • ${ar ? 'الشك' : 'Suspicion'} ${rel.suspicion || 0}`
              : (cid === 'mira'
                ? `${ar ? 'القرب' : 'Closeness'} ${rel.closeness || 0} • ${ar ? 'الثقة' : 'Trust'} ${rel.trust || 0}`
                : `${ar ? 'الولاء' : 'Loyalty'} ${rel.loyalty || 0} • ${ar ? 'الثقة' : 'Trust'} ${rel.trust || 0}`));
          panel.innerHTML = `<div class="modal-hdr"><h3>💬 ${def.name}</h3><button class="icon-btn" id="m-close">✕</button></div>
            <div class="clerk-banner">
              <div style="display:flex;align-items:center;gap:10px;">
                ${pUrl ? `<img src="${pUrl}" alt="${def.name}" style="width:48px;height:48px;border-radius:8px;image-rendering:pixelated;border:1px solid #6b5847;object-fit:cover;"/>` : ''}
                <div>
                  <div style="font-weight:800;color:#fde68a;">${def.name}</div>
                  <div class="clerk-meta">${statStr} • 🕒 ${formatClockTime(ensureClockMinutes())}</div>
                </div>
              </div>
              <div style="display:flex;flex-direction:column;gap:5px;">
                <button class="town-sub-btn" id="mc-gift">🎁 ${t('giveGiftBtn')}</button>
                ${this._activeMainKnot ? `<button class="town-sub-btn" id="mc-scene">📖 ${ar ? 'مشهد قصصي' : 'Story Chat'}</button>` : ''}
              </div>
            </div>
            <div class="clerk-chat-bubble">${lastReply}</div>
            <div class="clerk-topics">${topics.map((tp) => `<button class="clerk-topic-btn" data-mtopic="${tp.id}">${tp.label}</button>`).join('')}</div>`;
          panel.querySelector('#m-close').addEventListener('click', () => { this.closeModal(); checkVenueClosingKickout(); });
          panel.querySelector('#mc-gift').addEventListener('click', () => { this._giftTarget = cid; this.openModal('gift-modal'); });
          const bSc = panel.querySelector('#mc-scene');
          if (bSc) bSc.addEventListener('click', () => { const k = this._activeMainKnot; this.closeModal(); if (k) VN.start(k); });
          panel.querySelectorAll('[data-mtopic]').forEach((b) => b.addEventListener('click', () => {
            AudioEngine.playSfx('ui');
            const res = DialogueAI.composeMain(cid, b.dataset.mtopic);
            lastReply = `<strong>${def.name}:</strong> «${res.text}»`;
            renderMainChat();
          }));
        };
        renderMainChat();
      } else if (modalId === 'clerk-chat-modal') {
        const cl = getActiveClerkForRoom(state.world.room);
        const ar = meta.settings.lang === 'ar';
        if (!cl) { this.closeModal(); return; }
        let lastReply = ar
          ? `${cl.nameAr}: «أهلاً يا Milo! تحب نتكلم في إيه النهارده؟»`
          : `${cl.nameEn}: "Hey Milo! What’s on your mind today?"`;
        const renderChat = () => {
          const cs = ensureClerkState(cl.id);
          const tier = getClerkTier(cs.affinity, meta.settings.lang);
          const topics = [
            { id: 'smalltalk', label: ar ? '💬 دردشة عامة (+10د)' : '💬 Small Talk (+10m)' },
            { id: 'neighborhood', label: ar ? '🏙️ أخبار الحي (+10د)' : '🏙️ Neighborhood News (+10m)' },
            { id: 'advice', label: ar ? '💡 نصيحة اليوم (+10د)' : '💡 Daily Tip (+10m)' },
            { id: 'compliment', label: ar ? '✨ مجاملة لطيفة (+10د)' : '✨ Compliment (+10m)' },
          ];
          const backModal = cl.room === 'cafe' ? 'cafe-modal' : (cl.room === 'fast_food_diner' ? 'diner-modal' : 'mart-modal');
          panel.innerHTML = `<div class="modal-hdr"><h3>${cl.icon} ${ar ? cl.nameAr : cl.nameEn} — ${ar ? cl.roleAr : cl.roleEn}</h3><button class="icon-btn" id="m-close">✕</button></div>
            <div class="clerk-banner">
              <div>
                <div style="font-weight:800;color:#fde68a;">${tier.label} (${cs.affinity}/100)</div>
                <div class="clerk-meta">${ar ? 'المزاج' : 'Mood'}: ${DialogueAI.moodLabel(cs.mood, ar)} • 🕒 ${formatClockTime(ensureClockMinutes())}</div>
                <div class="clerk-bar-track"><div class="clerk-bar-fill" style="width:${cs.affinity}%;"></div></div>
              </div>
              <button class="town-sub-btn" id="back-to-shop">🛍️ ${ar ? 'العودة للشراء' : 'Back to Counter'}</button>
            </div>
            <div class="clerk-chat-bubble">${lastReply}</div>
            <div class="clerk-topics">${topics.map((tp) => `<button class="clerk-topic-btn" data-topic="${tp.id}">${tp.label}</button>`).join('')}</div>`;
          panel.querySelector('#m-close').addEventListener('click', () => { this.closeModal(); checkVenueClosingKickout(); });
          panel.querySelector('#back-to-shop').addEventListener('click', () => { AudioEngine.playSfx('ui'); this.openModal(backModal); });
          panel.querySelectorAll('[data-topic]').forEach((b) => b.addEventListener('click', () => {
            AudioEngine.playSfx('ui');
            const res = DialogueAI.compose(cl.id, b.dataset.topic);
            lastReply = `<strong>${ar ? cl.nameAr : cl.nameEn}:</strong> «${res.text}» <span style="color:#7ee081;font-size:0.76rem;">(+${res.gain} ♥)</span>`;
            if (!isVenueOpenAt(cl.room, ensureClockMinutes())) {
              this.closeModal();
              checkVenueClosingKickout();
              return;
            }
            renderChat();
          }));
        };
        renderChat();
      } else if (modalId === 'diner-modal') {
        const sh = t('shops');
        panel.innerHTML = `<div class="modal-hdr"><h3>🍔 ${sh.dinerTitle} ($${state.economy.money})</h3><button class="icon-btn" id="m-close">✕</button></div>
          ${renderClerkBanner('fast_food_diner')}
          <div class="grid-list">
            <button class="list-card" id="d-burger"><span>${sh.items.burger}</span></button>
            <button class="list-card" id="d-soda"><span>${sh.items.soda}</span></button>
            <button class="list-card active-card" id="d-shift"><span>💼 ${sh.dinerShift}</span></button>
          </div>`;
        bindClerkBanner('fast_food_diner', 'diner-modal');
        panel.querySelector('#d-burger').addEventListener('click', () => {
          if (state.economy.money < 12) return this.toast(sh.noCash);
          state.economy.money -= 12; addNeed('hunger', 52); addNeed('hydration', 28); addNeed('mood', 8);
          UI.updateHUD(); this.closeModal(); this.toast(sh.bought);
        });
        panel.querySelector('#d-soda').addEventListener('click', () => {
          if (state.economy.money < 5) return this.toast(sh.noCash);
          state.economy.money -= 5; addNeed('hydration', 40); addNeed('mood', 4);
          UI.updateHUD(); this.closeModal(); this.toast(sh.bought);
        });
        panel.querySelector('#d-shift').addEventListener('click', () => {
          if (!checkNeedGuard('work')) return;
          this.startDinerMiniGame();
        });
      } else if (modalId === 'mart-modal') {
        const sh = t('shops');
        panel.innerHTML = `<div class="modal-hdr"><h3>🛒 ${sh.martTitle} ($${state.economy.money})</h3><button class="icon-btn" id="m-close">✕</button></div>
          ${renderClerkBanner('corner_mart')}
          <div class="grid-list">
            <button class="list-card" id="m-groc"><span>${sh.items.groceries}</span></button>
            <button class="list-card" id="m-drk"><span>${sh.items.drinks}</span></button>
            <button class="list-card" id="m-snk"><span>${sh.items.snacks}</span></button>
          </div>`;
        const buyStock = (cost, key, qty) => {
          if (state.economy.money < cost) return this.toast(sh.noCash);
          state.economy.money -= cost; state.inventory[key] += qty; UI.updateHUD(); this.renderModalContent('mart-modal'); this.toast(sh.bought);
        };
        bindClerkBanner('corner_mart', 'mart-modal');
        panel.querySelector('#m-groc').addEventListener('click', () => buyStock(14, 'groceries', 2));
        panel.querySelector('#m-drk').addEventListener('click', () => buyStock(8, 'drinks', 2));
        panel.querySelector('#m-snk').addEventListener('click', () => buyStock(10, 'snacks', 2));
      } else if (modalId === 'gift-modal') {
        const sh = t('shops');
        const gifts = [
          { id: 'gift_sweater', cost: 32 }, { id: 'gift_hairpin', cost: 28 },
          { id: 'gift_coffee', cost: 22 }, { id: 'gift_comic', cost: 18 },
        ];
        panel.innerHTML = `<div class="modal-hdr"><h3>🎁 ${sh.giftTitle} ($${state.economy.money})</h3><button class="icon-btn" id="m-close">✕</button></div>
          <div class="grid-list">${gifts.map((g) => `<button class="list-card" data-gid="${g.id}" data-cost="${g.cost}"><span>${sh.items[g.id]}</span><span>${sh.buy}</span></button>`).join('')}</div>`;
        panel.querySelectorAll('[data-gid]').forEach((b) => b.addEventListener('click', () => {
          const cost = parseInt(b.dataset.cost, 10);
          if (state.economy.money < cost) return this.toast(sh.noCash);
          state.economy.money -= cost; state.inventory.gifts.push(b.dataset.gid);
          UI.updateHUD(); this.renderModalContent('gift-modal'); this.toast(sh.bought);
        }));
      } else if (modalId === 'pc-modal') {
        this.closeModal();
        OrionOS.open();
      } else if (modalId === 'cafe-modal') {
        const p2 = t('phase2'), sh = t('shops');
        panel.innerHTML = `<div class="modal-hdr"><h3>☕ ${p2.cafeTitle} ($${state.economy.money})</h3><button class="icon-btn" id="m-close">✕</button></div>
          ${renderClerkBanner('cafe')}
          <div class="grid-list">
            <button class="list-card" id="cf-latte"><span>${p2.cafeLatte}</span></button>
            <button class="list-card" id="cf-crois"><span>${p2.cafeCroissant}</span></button>
            <button class="list-card active-card" id="cf-shift"><span>☕ ${p2.cafeShift}</span><span>→</span></button>
          </div>`;
        bindClerkBanner('cafe', 'cafe-modal');
        panel.querySelector('#cf-latte').addEventListener('click', () => {
          if (state.economy.money < 7) return this.toast(sh.noCash);
          state.economy.money -= 7; addNeed('hydration', 45); addNeed('mood', 10); UI.updateHUD(); this.closeModal(); this.toast(sh.bought);
        });
        panel.querySelector('#cf-crois').addEventListener('click', () => {
          if (state.economy.money < 8) return this.toast(sh.noCash);
          state.economy.money -= 8; addNeed('hunger', 32); addNeed('mood', 8); UI.updateHUD(); this.closeModal(); this.toast(sh.bought);
        });
        panel.querySelector('#cf-shift').addEventListener('click', () => {
          if (!checkNeedGuard('work')) return;
          this.startQualityGaugeMiniGame('barista');
        });
      } else if (modalId === 'campus-modal') {
        const p2 = t('phase2');
        panel.innerHTML = `<div class="modal-hdr"><h3>🏛 ${p2.campusTitle}</h3><button class="icon-btn" id="m-close">✕</button></div>
          <div class="grid-list">
            <button class="list-card active-card" id="cp-shift"><span>📚 ${p2.campusShift}</span></button>
            <button class="list-card" id="cp-flyers"><span>📌 ${p2.campusFlyers}</span></button>
          </div>`;
        panel.querySelector('#cp-shift').addEventListener('click', () => {
          if (!checkNeedGuard('work')) return;
          state.economy.money += 24; addNeed('rest', -12); addNeed('hydration', -8); addNeed('mood', 4);
          addMemory('mem_worked_library'); advanceTime(true); autoSave(); this.closeModal(); this.toast(p2.campusShiftDone);
        });
        panel.querySelector('#cp-flyers').addEventListener('click', () => { this.closeModal(); VN.start('inspect_notice_board'); });
      } else if (modalId === 'give-gift-modal') {
        const p2 = t('phase2'), sh = t('shops');
        const npcs = getActiveNPCsForRoom(state.world.room);
        if (!state.inventory.gifts.length) {
          panel.innerHTML = `<div class="modal-hdr"><h3>🎁 ${p2.giveGiftTitle}</h3><button class="icon-btn" id="m-close">✕</button></div><p class="muted">${p2.noGifts}</p>`;
        } else if (!npcs.length) {
          panel.innerHTML = `<div class="modal-hdr"><h3>🎁 ${p2.giveGiftTitle}</h3><button class="icon-btn" id="m-close">✕</button></div><p class="muted">${p2.noNpcHere}</p>`;
        } else {
          panel.innerHTML = `<div class="modal-hdr"><h3>🎁 ${p2.giveGiftTitle}</h3><button class="icon-btn" id="m-close">✕</button></div>
            <div class="grid-list">
              ${npcs.map((n) => state.inventory.gifts.map((gid, gIdx) =>
                `<button class="list-card" data-npc="${n.id}" data-gidx="${gIdx}" data-gid="${gid}">
                  <span>${p2.giftTo} <strong>${t('chars')[n.sprite]}</strong>: ${sh.items[gid] || gid}</span><span>🎁</span>
                </button>`
              ).join('')).join('')}
            </div>`;
          panel.querySelectorAll('[data-npc]').forEach((b) => b.addEventListener('click', () => {
            const who = b.dataset.npc, gIdx = parseInt(b.dataset.gidx, 10), gid = b.dataset.gid;
            state.inventory.gifts.splice(gIdx, 1);
            const favMap = { lumi: 'gift_sweater', roxy: 'gift_hairpin', luca: 'gift_coffee', mira: 'gift_comic' };
            const isFav = favMap[who] === gid;
            AudioEngine.playSfx('ui');
            if (isFav) {
              if (who === 'lumi') { state.relationships.lumi.affection = clampStat(state.relationships.lumi.affection + 18); state.relationships.lumi.comfort = clampStat(state.relationships.lumi.comfort + 16); state.lumi.stability = clampStat(state.lumi.stability + 20); addMemory('mem_gave_sweater_lumi'); }
              else if (who === 'roxy') { state.relationships.roxy.affection = clampStat(state.relationships.roxy.affection + 18); state.relationships.roxy.trust = clampStat(state.relationships.roxy.trust + 12); state.relationships.roxy.suspicion = clampStat(state.relationships.roxy.suspicion - 12); addMemory('mem_gave_hairpin_roxy'); }
              else if (who === 'luca') { state.relationships.luca.loyalty = clampStat(state.relationships.luca.loyalty + 16); state.relationships.luca.trust = clampStat(state.relationships.luca.trust + 12); state.relationships.luca.mira_courage = clampStat(state.relationships.luca.mira_courage + 10); addMemory('mem_gave_coffee_luca'); }
              else if (who === 'mira') { state.relationships.mira.closeness = clampStat(state.relationships.mira.closeness + 18); state.relationships.mira.trust = clampStat(state.relationships.mira.trust + 12); addMemory('mem_gave_comic_mira'); }
              addNeed('mood', 10);
              this.closeModal(); UI.updateHUD(); autoSave(); this.toast(p2.giftFav[who]);
            } else {
              if (state.relationships[who] && typeof state.relationships[who].trust === 'number') state.relationships[who].trust = clampStat(state.relationships[who].trust + 8);
              addNeed('mood', 6);
              this.closeModal(); UI.updateHUD(); autoSave(); this.toast(p2.giftNice);
            }
          }));
        }
      } else if (modalId === 'phone-modal') {
        state.phone.unread = 0; this.updateHUD();
        panel.innerHTML = `<div class="modal-hdr"><h3>📱 ${t('phoneTitle')}</h3><button class="icon-btn" id="m-close">✕</button></div><div class="phone-section"><h4>${t('phoneMessages')}</h4>${['roxy', 'mira', 'luca', 'lumi'].map((c) => { const msgs = state.phone.threads[c] || []; if (!msgs.length) return ''; return `<div class="msg-group"><div class="msg-sender">${t('chars')[c === 'lumi' ? 'lumi_light' : c]}</div>${msgs.map((m) => `<div class="msg-bubble">${m.from === 'milo' ? '<b>' + t('chars').milo + ':</b> ' : ''}${lang === 'ar' ? m.ar : m.en}${m.replies && !state.phone.replied[m.id] ? `<div style="display:flex;flex-direction:column;gap:5px;margin-top:7px;">${m.replies.map((rp) => `<button class="sm-btn primary" style="text-align:start;" data-phc="${c}" data-phm="${m.id}" data-phr="${rp.id}">↩ ${lang === 'ar' ? rp.ar : rp.en}</button>`).join('')}</div>` : ''}</div>`).join('')}</div>`; }).join('')}<h4>${t('phonePromises')}</h4>${state.promises.length ? state.promises.map((p) => `<div class="msg-bubble"><strong>${p.status === 'kept' ? '✓ ' + t('promiseKept') : '• ' + t('promiseActive')}:</strong> ${lang === 'ar' ? p.ar : p.en}</div>`).join('') : `<p class="muted">${t('noPromises')}</p>`}</div>`;
        panel.querySelectorAll('[data-phr]').forEach((b) => b.addEventListener('click', () => {
          const c = b.dataset.phc, mid = b.dataset.phm, rid = b.dataset.phr;
          const orig = (state.phone.threads[c] || []).find((x) => x.id === mid);
          const rp = orig && orig.replies ? orig.replies.find((x) => x.id === rid) : null;
          if (!rp) return;
          state.phone.replied[mid] = rid;
          state.phone.threads[c].push({ id: mid + '_m', from: 'milo', en: rp.en, ar: rp.ar });
          state.phone.threads[c].push({ id: mid + '_r', from: c, en: rp.replyEn, ar: rp.replyAr });
          if (rp.eff === 'roxy_pos') { state.relationships.roxy.affection = clampStat(state.relationships.roxy.affection + 6); addNeed('mood', 6); }
          else if (rp.eff === 'roxy_trust') { state.relationships.roxy.trust = clampStat(state.relationships.roxy.trust + 6); addNeed('mood', 5); }
          else if (rp.eff === 'luca_pos') { state.relationships.luca.loyalty = clampStat(state.relationships.luca.loyalty + 6); addNeed('mood', 5); }
          else if (rp.eff === 'mira_pos') { state.relationships.mira.closeness = clampStat(state.relationships.mira.closeness + 6); addNeed('mood', 6); }
          AudioEngine.playSfx('phone'); autoSave(); this.updateHUD(); this.renderModalContent('phone-modal');
        }));
      } else if (modalId === 'journal-modal') {
        const beat = getNextStoryBeat(), bl = t('beliefLabels'), inv = state.inventory, ec = state.economy;
        panel.innerHTML = `<div class="modal-hdr"><h3>📓 ${t('journalTitle')}</h3><button class="icon-btn" id="m-close">✕</button></div><div class="journal-block">
          <h4>${t('objectiveLabel')}</h4><p class="highlight-box">${t('objectives')[beat ? beat.objKey : 'done']}</p>
          <h4>📰 ${meta.settings.lang === 'ar' ? 'جريدة Alderbrook والطقس' : 'The Alderbrook Chronicle & Weather'}</h4>
          <p class="msg-bubble">${getTodayWeather().icon} <strong>${meta.settings.lang === 'ar' ? getTodayWeather().ar : getTodayWeather().en}</strong> • 📺 ${meta.settings.lang === 'ar' ? getFeaturedTvChannel().ar : getFeaturedTvChannel().en}<br/><strong>${meta.settings.lang === 'ar' ? getTodayNewspaper().titleAr : getTodayNewspaper().titleEn}</strong> — ${meta.settings.lang === 'ar' ? getTodayNewspaper().bodyAr : getTodayNewspaper().bodyEn}</p>
          <h4>🧭 ${meta.settings.lang === 'ar' ? 'مدير القصة الهجين وعلاقات الحي' : 'Hybrid Story Director & Neighborhood Bonds'}</h4>
          <p class="msg-bubble">${StoryDirector.getSummary().lean}<br/>💼 ${meta.settings.lang === 'ar' ? 'ورديات العمل' : 'Shifts'}: <strong>${StoryDirector.getSummary().shifts}</strong> • 🤝 ${meta.settings.lang === 'ar' ? 'أماكن أصبحت فيها زبون دائم' : 'Regular Spots'}: <strong>${StoryDirector.getSummary().regulars}/4</strong><br/>${Object.values(SHOPKEEPERS).map((c) => `${c.icon} ${c.nameEn}: ${ensureClerkState(c.id).affinity}/100`).join(' • ')}</p>
          <h4>${t('inventoryLabel')}</h4><p class="msg-bubble">💵 $${ec.money} • ${t('rent').due(ec.rentAmount, ec.rentDueDay)}<br>Groceries: ${inv.groceries} • Drinks: ${inv.drinks} • Snacks: ${inv.snacks} • Gifts: ${inv.gifts.length}</p>
          <h4>${t('truthLabel')}</h4><ul class="clean-list"><li>${t('truthAlien')}</li><li>${t('truthDating')}</li></ul>
          <h4>${t('beliefsLabel')}</h4><ul class="clean-list"><li><strong>${t('chars').mira}:</strong> ${bl[state.beliefs.mira.lumi_relation] || bl.unknown}</li><li><strong>${t('chars').roxy}:</strong> ${bl[state.beliefs.roxy.lumi_relation] || bl.unknown}</li><li><strong>${t('chars').luca}:</strong> ${bl[state.beliefs.luca.lumi_relation] || bl.unknown}</li></ul>
          ${state.memories.length ? `<h4>${t('memoriesLabel')}</h4><p class="muted small">${state.memories.join(', ')}</p>` : ''}
        </div>`;
      } else if (modalId === 'save-modal') {
        const inTitle = !document.getElementById('title-screen').classList.contains('hidden');
        panel.innerHTML = `<div class="modal-hdr"><h3>💾 ${t('saveTitle')}</h3><button class="icon-btn" id="m-close">✕</button></div><div class="grid-list">${['auto', '1', '2', '3'].map((sid) => { let info = t('emptySlot'), exists = false; try { const raw = localStorage.getItem(STORAGE_KEY_PREFIX + sid); if (raw) { const p = JSON.parse(raw); exists = true; info = `${t('act')} ${p.state.clock.act} • ${t('day')} ${p.state.clock.day} — ${t('rooms')[p.state.world.room]} (${p.savedAt})`; } } catch (_) {} return `<div class="save-row"><div><strong>${sid === 'auto' ? t('autosave') : t('slot') + ' ' + sid}</strong><div class="muted small">${info}</div></div><div class="row-actions">${!inTitle && sid !== 'auto' ? `<button class="sm-btn" data-save="${sid}">${t('saveBtn')}</button>` : ''}${exists ? `<button class="sm-btn primary" data-load="${sid}">${t('loadBtn')}</button>` : ''}</div></div>`; }).join('')}</div>`;
        panel.querySelectorAll('[data-save]').forEach((b) => b.addEventListener('click', () => { saveToSlot(b.dataset.save); this.toast(t('savedToast')); this.renderModalContent('save-modal'); }));
        panel.querySelectorAll('[data-load]').forEach((b) => b.addEventListener('click', () => loadFromSlot(b.dataset.load)));
      } else if (modalId === 'endings-modal') {
        const em = t('endingMeta');
        panel.innerHTML = `<div class="modal-hdr"><h3>★ ${t('endingsTitle')}</h3><button class="icon-btn" id="m-close">✕</button></div><div class="grid-list">${['roxy_romance', 'lumi_romance', 'chosen_family', 'consensual_triad', 'fire_luca', 'fire_roxy', 'fire_mira', 'fire_milo'].map((k) => { const u = meta.unlockedEndings.includes(k); return `<div class="ending-card ${u ? 'unlocked' : ''}"><strong>${u ? '★ ' + em[k].title : '🔒 ???'}</strong><div class="muted small">${u ? em[k].sub : t('lockedEnding')}</div></div>`; }).join('')}</div>`;
      } else if (modalId === 'settings-modal') {
        const sp = t('speeds');
        panel.innerHTML = `<div class="modal-hdr"><h3>⚙ ${t('settingsTitle')}</h3><button class="icon-btn" id="m-close">✕</button></div><div class="settings-form"><label>${t('language')}<button class="sm-btn primary" id="set-lang-btn">${t('langToggle')}</button></label><label>${t('musicVol')}<input type="range" id="set-music" min="0" max="1" step="0.05" value="${meta.settings.musicVol}"></label><label>${t('sfxVol')}<input type="range" id="set-sfx" min="0" max="1" step="0.05" value="${meta.settings.sfxVol}"></label><label>${t('voiceBlips')}<input type="checkbox" id="set-blips" ${meta.settings.voiceBlips ? 'checked' : ''}></label><label>${t('textSpeed')}<select id="set-speed">${['slow', 'normal', 'fast', 'instant'].map((s) => `<option value="${s}" ${meta.settings.textSpeed === s ? 'selected' : ''}>${sp[s]}</option>`).join('')}</select></label><div class="row-actions" style="margin-top:12px;"><button class="sm-btn" id="set-endings-btn">★ ${t('endings')}</button><button class="sm-btn" id="set-title-btn">${t('returnTitle')}</button></div></div>`;
        panel.querySelector('#set-lang-btn').addEventListener('click', () => this.toggleLanguage());
        panel.querySelector('#set-music').addEventListener('input', (e) => { meta.settings.musicVol = parseFloat(e.target.value); saveMeta(); });
        panel.querySelector('#set-sfx').addEventListener('input', (e) => { meta.settings.sfxVol = parseFloat(e.target.value); saveMeta(); });
        panel.querySelector('#set-blips').addEventListener('change', (e) => { meta.settings.voiceBlips = e.target.checked; saveMeta(); });
        panel.querySelector('#set-speed').addEventListener('change', (e) => { meta.settings.textSpeed = e.target.value; saveMeta(); });
        panel.querySelector('#set-endings-btn').addEventListener('click', () => this.openModal('endings-modal'));
        panel.querySelector('#set-title-btn').addEventListener('click', () => { this.closeModal(); WorldManager.paused = true; document.getElementById('game-hud').classList.add('hidden'); document.getElementById('mobile-controls').classList.add('hidden'); document.getElementById('title-screen').classList.remove('hidden'); document.getElementById('btn-continue').classList.toggle('hidden', !hasAnySave()); });
      } else if (modalId === 'backlog-modal') {
        panel.innerHTML = `<div class="modal-hdr"><h3>📜 ${t('backlog')}</h3><button class="icon-btn" id="m-close">✕</button></div><div class="backlog-list">${state.narrative.backlog.slice().reverse().map((b) => `<div class="msg-bubble"><strong>${b.speaker}:</strong> ${b.text}</div>`).join('')}</div>`;
      }
      const closeBtn = panel.querySelector('#m-close'); if (closeBtn) closeBtn.addEventListener('click', () => this.closeModal());
    },
    startDinerMiniGame() {
      const panel = document.getElementById('modal-panel'), p2 = t('phase2');
      const items = [
        { id: 'burger', icon: '🍔' }, { id: 'fries', icon: '🍟' },
        { id: 'soda', icon: '🥤' }, { id: 'shake', icon: '🍦' },
      ];
      let timeLeft = 28, served = 0, mistakes = 0, order = [], step = 0;
      const newOrder = () => {
        const len = 3 + (served >= 3 ? 1 : 0);
        order = Array.from({ length: len }, () => items[Math.floor(Math.random() * items.length)]);
        step = 0;
      };
      const render = () => {
        panel.innerHTML = `<div class="modal-hdr"><h3>🍔 ${p2.dinerGameTitle}</h3><button class="icon-btn" id="m-close">✕</button></div>
          <p class="muted small" style="margin-bottom:8px;">${p2.dinerInstr}</p>
          <div class="highlight-box" style="display:flex;justify-content:space-between;margin-bottom:10px;">
            <span>⏱ ${p2.timeLeft}: <strong>${timeLeft}s</strong></span>
            <span>✓ ${p2.served}: <strong>${served}</strong></span>
          </div>
          <div class="msg-bubble" style="text-align:center;font-size:1.45rem;letter-spacing:6px;">
            <div class="muted small" style="letter-spacing:0;margin-bottom:4px;">${p2.orderLabel}</div>
            ${order.map((it, i) => `<span style="opacity:${i < step ? '0.3' : '1'};${i === step ? 'text-decoration:underline;' : ''}">${it.icon}</span>`).join(' ')}
          </div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:10px;">
            ${items.map((it) => `<button class="menu-btn" style="font-size:1.5rem;padding:12px;" data-ing="${it.id}">${it.icon}</button>`).join('')}
          </div>`;
        panel.querySelector('#m-close').addEventListener('click', () => this.closeModal());
        panel.querySelectorAll('[data-ing]').forEach((b) => b.addEventListener('click', () => {
          if (order[step] && order[step].id === b.dataset.ing) {
            AudioEngine.playSfx('ui'); step += 1;
            if (step >= order.length) { served += 1; newOrder(); }
          } else {
            mistakes += 1; AudioEngine.playSfx('door');
          }
          render();
        }));
      };
      newOrder(); render();
      this._mgTimer = setInterval(() => {
        timeLeft -= 1;
        if (timeLeft <= 0) {
          clearInterval(this._mgTimer); this._mgTimer = null;
          const wage = Math.max(18, 22 + served * 6 - mistakes * 2);
          state.economy.money += wage; addNeed('rest', -22); addNeed('hydration', -18); addNeed('hunger', -10);
          addNeed('mood', served >= 4 ? 8 : 2); addMemory('mem_worked_diner');
          advanceTime(true); autoSave(); this.closeModal();
          this.toast(meta.settings.lang === 'ar' ? `انتهت النوبة! سلمت ${served} طلبات وربحت $${wage}` : `Shift done! Served ${served} orders & earned $${wage}!`);
        } else render();
      }, 1000);
    },
    startQualityGaugeMiniGame(mode) {
      const panel = document.getElementById('modal-panel'), p2 = t('phase2');
      const totalRounds = mode === 'barista' ? 3 : 4;
      let round = 1, scores = [], pos = 0, dir = 1;
      const title = mode === 'barista' ? p2.cafeShift : p2.pcGameTitle;
      panel.innerHTML = `<div class="modal-hdr"><h3>${mode === 'barista' ? '☕' : '💻'} ${title}</h3><button class="icon-btn" id="m-close">✕</button></div>
        <p class="muted small" style="margin-bottom:10px;">${p2.pcInstr}</p>
        <div class="highlight-box" id="mg-status" style="margin-bottom:12px;">${p2.pcRound} 1/${totalRounds} • ${p2.pcQuality}: —</div>
        <div style="position:relative;height:28px;border-radius:99px;background:#3a2f26;border:1px solid #6c5744;overflow:hidden;margin-bottom:14px;">
          <div style="position:absolute;left:36%;width:28%;top:0;bottom:0;background:rgba(77,124,89,0.55);"></div>
          <div style="position:absolute;left:45%;width:10%;top:0;bottom:0;background:rgba(245,158,11,0.85);"></div>
          <div id="mg-needle" style="position:absolute;left:0%;width:6px;top:0;bottom:0;background:#fffbeb;border-radius:3px;"></div>
        </div>
        <button class="menu-btn primary" id="mg-stop" style="width:100%;">${p2.pcStopBtn}</button>`;
      panel.querySelector('#m-close').addEventListener('click', () => this.closeModal());
      const needle = panel.querySelector('#mg-needle'), statusEl = panel.querySelector('#mg-status');
      const speed = mode === 'barista' ? 1.45 : 1.75;
      const tick = () => {
        pos += dir * speed;
        if (pos >= 98) { pos = 98; dir = -1; } else if (pos <= 0) { pos = 0; dir = 1; }
        needle.style.left = `${pos}%`;
        this._mgRaf = requestAnimationFrame(tick);
      };
      this._mgRaf = requestAnimationFrame(tick);
      panel.querySelector('#mg-stop').addEventListener('click', () => {
        AudioEngine.playSfx('ui');
        const dist = Math.abs(pos - 50);
        const q = Math.max(20, Math.round(100 - dist * 2.1));
        scores.push(q);
        const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
        if (round >= totalRounds) {
          cancelAnimationFrame(this._mgRaf); this._mgRaf = null;
          let pay = 24, moodD = -2;
          if (avg >= 82) { pay = mode === 'barista' ? 44 : 52; moodD = 12; addMemory(mode === 'barista' ? 'mem_barista_pro' : 'mem_freelance_great'); }
          else if (avg >= 55) { pay = mode === 'barista' ? 34 : 36; moodD = 6; }
          state.economy.money += pay; addNeed('rest', mode === 'barista' ? -16 : -18); addNeed('hydration', -10); addNeed('mood', moodD);
          advanceTime(true); autoSave(); this.closeModal();
          this.toast(meta.settings.lang === 'ar' ? `جودة التسليم ${avg}% — ربحت $${pay}!` : `Delivery Quality ${avg}% — Earned $${pay}!`);
        } else {
          round += 1;
          statusEl.textContent = `${p2.pcRound} ${round}/${totalRounds} • ${p2.pcQuality}: ${avg}%`;
        }
      });
    },
    bindEvents() {
      document.getElementById('btn-new-game').addEventListener('click', () => this.enterGame(true));
      document.getElementById('btn-continue').addEventListener('click', () => { if (!loadFromSlot('auto')) { if (!loadFromSlot('1')) loadFromSlot('2') || loadFromSlot('3'); } });
      document.getElementById('btn-title-load').addEventListener('click', () => this.openModal('save-modal'));
      document.getElementById('btn-title-endings').addEventListener('click', () => this.openModal('endings-modal'));
      document.getElementById('btn-title-settings').addEventListener('click', () => this.openModal('settings-modal'));
      document.getElementById('btn-title-lang').addEventListener('click', () => this.toggleLanguage());
      document.getElementById('hud-phone-btn').addEventListener('click', () => this.openModal('phone-modal'));
      document.getElementById('hud-journal-btn').addEventListener('click', () => this.openModal('journal-modal'));
      document.getElementById('hud-gift-btn').addEventListener('click', () => this.openModal('give-gift-modal'));
      document.getElementById('hud-travel-btn').addEventListener('click', () => this.openModal('travel-modal'));
      document.getElementById('hud-save-btn').addEventListener('click', () => this.openModal('save-modal'));
      document.getElementById('hud-menu-btn').addEventListener('click', () => this.openModal('settings-modal'));
      document.getElementById('hud-wait-btn').addEventListener('click', () => { AudioEngine.playSfx('ui'); this.openModal('wait-modal'); });
      document.getElementById('interact-pill').addEventListener('click', () => WorldManager.triggerInteract());
      document.getElementById('vn-card').addEventListener('click', () => VN.advance());
      document.getElementById('vn-backlog-btn').addEventListener('click', (e) => { e.stopPropagation(); this.openModal('backlog-modal'); });
      document.getElementById('vn-auto-btn').addEventListener('click', (e) => { e.stopPropagation(); VN.autoMode = !VN.autoMode; e.currentTarget.classList.toggle('active-pill', VN.autoMode); if (VN.autoMode) VN.scheduleAuto(); });
      document.getElementById('modal-backdrop').addEventListener('click', (e) => { if (e.target.id === 'modal-backdrop') this.closeModal(); });
      window.addEventListener('keydown', (e) => {
        if (e.code === 'Escape') { if (this.activeModal) this.closeModal(); else if (!VN.active && document.getElementById('title-screen').classList.contains('hidden')) this.openModal('settings-modal'); return; }
        if (this.activeModal) return;
        if (VN.active) {
          if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') { e.preventDefault(); VN.advance(); }
          else if (VN.pendingChoices.length > 0 && ['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(e.code)) {
            const idx = parseInt(e.code.slice(5), 10) - 1;
            if (idx < VN.pendingChoices.length) { AudioEngine.playSfx('ui'); const c = VN.pendingChoices[idx]; VN.pendingChoices = []; document.getElementById('vn-choices').classList.add('hidden'); InkBridge.choose(c.index); VN.advance(); }
          }
          return;
        }
        if (e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space') WorldManager.triggerInteract();
      });
      const bindPad = (id, dir) => { const el = document.getElementById(id); const on = (e) => { e.preventDefault(); AudioEngine.init(); WorldManager.dpad[dir] = true; }; const off = (e) => { e.preventDefault(); WorldManager.dpad[dir] = false; }; el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off); el.addEventListener('pointerleave', off); el.addEventListener('pointercancel', off); };
      bindPad('pad-up', 'up'); bindPad('pad-down', 'down'); bindPad('pad-left', 'left'); bindPad('pad-right', 'right');
      document.getElementById('pad-act').addEventListener('click', () => WorldManager.triggerInteract());
    },
  };

  window.addEventListener('load', () => { InkBridge.init(); UI.init(); });
  window.MYGAL_TEST = { getState: () => state, getMeta: () => meta, startBeat: (id) => VN.start(id), advance: () => VN.advance(), toggleLang: () => UI.toggleLanguage() };
})();
