// =========================================================================
// MYGAL v2 (Phase 1) — Core Game Engine
// Phaser 4.2.1 + inkjs 2.2.4 + Web Audio + Bilingual EN/AR RTL
// Phase 1: Needs & Refusal Guards, Mood-Driven Sleep Alarm, Economy/Rent, 9 Locations
// =========================================================================
(function () {
  'use strict';

  const ASSETS = window.MYGAL_ASSETS;
  const INK_SOURCES = window.MYGAL_INK_SOURCES;

  const I18N = {
    en: {
      title: 'MYGAL', subtitle: 'Different Worlds, Same Couch', tagline: 'A cozy retro JRPG & visual-novel romantic comedy',
      newGame: 'New Game', continueGame: 'Continue', loadGame: 'Load Save', endings: 'Endings', settings: 'Settings', langToggle: 'العربية',
      act: 'Act', day: 'Day', periods: { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening', night: 'Night' },
      rooms: {
        apartment_living: "Milo's Living Room", apartment_bedroom: "Milo's Bedroom", apartment_hall: 'Apartment Hallway',
        campus_courtyard: 'Campus Courtyard', cafe: 'Neighborhood Café', park: 'University Park',
        fast_food_diner: 'Fast-Food Diner', corner_mart: 'Corner Mini-Mart', gift_shop: 'Gift & Thrift Shop',
      },
      chars: { narrator: '', milo: 'Milo Moretti', roxy: 'Roxy', lumi_light: 'Lumi', lumi_fire: 'Lumi (Fire)', mira: 'Mira Moretti', luca: 'Luca Adler' },
      hudPhone: 'Phone', hudJournal: 'Notes', hudTravel: 'Travel', hudSave: 'Save', hudMenu: 'Menu', hudAdvance: 'Wait',
      interactHint: 'Press E / Tap', travelTitle: 'Where to go?', travelHere: 'Here', travelEvent: 'Story Event!', close: 'Close', backlog: 'Log', auto: 'Auto',
      phoneTitle: 'Milo’s Phone', phoneMessages: 'Messages', phonePromises: 'Promises', noPromises: 'No active promises yet.', promiseActive: 'Upcoming', promiseKept: 'Kept',
      journalTitle: "Milo's Notes, Inventory & Knowledge", objectiveLabel: 'Current Intention', inventoryLabel: 'Inventory & Rent', truthLabel: 'Objective World Truth', beliefsLabel: 'Who Believes What', memoriesLabel: 'Recent Memories',
      truthAlien: 'Lumi is an adult extraterrestrial shapeshifter (NOT Milo’s cousin, NOT a relative).', truthDating: 'Milo & Roxy are dating at the start of the story.',
      beliefLabels: {
        unknown: 'Has not met Lumi yet', new_girlfriend: 'Believes Lumi is Milo’s new girlfriend (False cover!)',
        just_guest: 'Knows Lumi is NOT Milo’s girlfriend (Alien truth still secret)', alien_friend: 'Knows Lumi is an alien & close friend',
        overseas_cousin: 'Told Lumi is Milo’s “overseas cousin” (False cover!)', suspicious_lie: 'Knows the cousin story doesn’t add up',
        known_alien: 'Knows Lumi is an alien', suspects_affair: 'Suspects messy relationship drama', trusted_guest: 'Trusts Milo that Lumi is a friend in need',
      },
      objectives: {
        a1_1: 'Start your morning in the apartment or check your phone.', a1_2: 'Someone is knocking at the apartment living room door this evening — answer it!',
        a1_3: 'Talk to Lumi on the living room sofa to set house rules.', a2_1: 'Head to the living room — an energetic visitor is about to arrive!',
        a2_2: 'Meet Mira & Lumi at the University Park for a sunny afternoon outing.', a2_3: 'Catch up with Luca at the Neighborhood Café.',
        a2_4: 'Check in with Mira & Lumi back at the apartment living room.', a3_1: 'Roxy’s flight landed! Head to the apartment living room to welcome her back.',
        a3_2: 'Visit the apartment living room to see how Roxy and Lumi are getting along.', a3_3: 'Evening tension in the living room — talk to Roxy and Lumi.',
        a3_4: 'Afternoon in the living room — Mira is calling while Roxy is right there!', a3_5: 'Keep your coffee date with Roxy at the Neighborhood Café (Mira & Luca are around too!).',
        a4_1: 'Talk with Lumi by the living room window tonight.', a4_2: 'The honest morning conversation with Roxy & Lumi in the living room.',
        done: 'Story complete! Explore freely, try another route, or view your Ending Gallery.',
      },
      saveTitle: 'Save / Load Game', slot: 'Slot', autosave: 'Auto-Save', emptySlot: 'Empty Slot', saveBtn: 'Save', loadBtn: 'Load', savedToast: 'Game saved!', loadedToast: 'Save loaded!',
      settingsTitle: 'Settings', musicVol: 'Music Volume', sfxVol: 'SFX Volume', voiceBlips: 'Character Voice Blips', textSpeed: 'Text Speed',
      speeds: { slow: 'Slow', normal: 'Normal', fast: 'Fast', instant: 'Instant' }, language: 'Language', returnTitle: 'Title Screen',
      endingsTitle: 'Ending Gallery', lockedEnding: 'Locked — reach this path in Act IV',
      endingMeta: {
        roxy_romance: { title: 'Honest Hearts', sub: 'Roxy Romance — Trust past possessiveness, with Lumi as cherished friend.' },
        lumi_romance: { title: 'Choosing Gravity', sub: 'Lumi Romance — Free, mutual choice and humane closure with Roxy.' },
        chosen_family: { title: 'Different Worlds, Found Family', sub: 'Chosen Family — Lumi belongs without romance pressure.' },
        consensual_triad: { title: 'Different Worlds, Same Couch', sub: 'Consensual Triad — Milo, Roxy & Lumi freely choose each other.' },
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
        title: 'Sleep & Alarm', precisionHigh: 'Mood is good — you will wake up right on time.',
        precisionMid: 'Mood is shaky — slight risk of sleeping groggily.', precisionLow: 'Mood is low — high risk of oversleeping past Morning!',
        napBtn: 'Short Nap (Next Period, +35 Rest)', morningBtn: 'Sleep Until Morning (+78 Rest)',
        wokeOnTime: 'You woke up right on schedule, feeling refreshed!', overslept: 'Bad mood gave you a rough night—you overslept straight past Morning into Afternoon!',
      },
      kitchen: {
        title: 'Apartment Kitchen & Fridge', cook: 'Cook Home Meal (1 Grocery → +48 Food, +12 Mood)',
        tea: 'Make Tea / Water (Free → +42 Drink, +5 Mood)', snack: 'Grab a Snack (1 Snack → +24 Food, +10 Mood)',
        noGroceries: 'Out of groceries! Pick some up at the Corner Mini-Mart.', noSnacks: 'Out of snacks! Grab some at the Corner Mini-Mart.',
        cooked: 'Cooked a warm meal at home!', drankTea: 'Refreshed with warm tea!', ateSnack: 'Quick snack hit the spot!',
      },
      rent: {
        title: 'Mail Slot & Apartment Rent', due: (amt, day) => `Weekly Rent: $${amt} • Due Day ${day}`,
        payBtn: (amt) => `Pay Rent ($${amt})`, extBtn: 'Ask Landlord for 2-Day Extension (-8 Mood)',
        paidToast: 'Rent paid! Peace of mind restored (+10 Mood).', notEnough: 'Not enough cash! Work a shift at the Fast-Food Diner.',
        extToast: 'Landlord granted a 2-day extension.', dueBadge: 'Rent Due!',
      },
      shops: {
        dinerTitle: 'Fast-Food Diner Counter', martTitle: 'Corner Mini-Mart', giftTitle: 'Gift & Thrift Boutique',
        buy: 'Buy', noCash: 'Not enough money!', bought: 'Purchased!',
        dinerShift: 'Work Quick Diner Shift (+$32, -22 Rest, -18 Drink)', shiftDone: 'Shift finished! Earned $32.',
        items: {
          burger: 'Hot Burger Combo ($12 → +52 Food, +28 Drink)', soda: 'Chilled Soda ($5 → +40 Drink, +4 Mood)',
          groceries: 'Groceries Pack x2 ($14)', drinks: 'Drinks Pack x2 ($8)', snacks: 'Favorite Snacks x2 ($10)',
          gift_sweater: 'Cozy Cream Sweater ($32 — Lumi)', gift_hairpin: 'Silver Hairpin ($28 — Roxy)',
          gift_coffee: 'Brazilian Coffee Beans ($22 — Luca)', gift_comic: 'Retro Comic & Waffle Set ($18 — Mira)',
        },
      },
      interactLabels: {
        sofa: 'Sofa', tv: 'TV', kitchen: 'Kitchen & Fridge', window: 'Window', bookshelf: 'Bookshelf', bed: 'Bed (Sleep & Alarm)', pc: 'Desk PC',
        mail_slot: 'Mail & Rent Bill', door_bedroom: 'To Bedroom', door_living: 'To Living Room', door_hall: 'To Hallway', door_city: 'City Map / Leave',
        notice_board: 'Notice Board', cafe_counter: 'Café Counter', park_bench: 'Park Bench (Rest)',
        diner_counter: 'Diner Counter & Shift', mart_counter: 'Mini-Mart Checkout', gift_counter: 'Gift Shop Counter',
      },
    },
    ar: {
      title: 'MYGAL', subtitle: 'عوالم مختلفة، الأريكة نفسها', tagline: 'كوميديا رومانسية دافئة بأسلوب JRPG الكلاسيكي والرواية البصرية',
      newGame: 'لعبة جديدة', continueGame: 'متابعة اللعب', loadGame: 'تحميل حفظ', endings: 'النهايات', settings: 'الإعدادات', langToggle: 'English',
      act: 'الفصل', day: 'اليوم', periods: { morning: 'الصباح', afternoon: 'العصر', evening: 'المساء', night: 'الليل' },
      rooms: {
        apartment_living: 'غرفة معيشة ميلو', apartment_bedroom: 'غرفة نوم ميلو', apartment_hall: 'مدخل الشقة',
        campus_courtyard: 'ساحة الجامعة', cafe: 'مقهى الحي', park: 'حديقة الجامعة',
        fast_food_diner: 'مطعم الوجبات السريعة', corner_mart: 'بقالة الحي', gift_shop: 'متجر الهدايا والكتب',
      },
      chars: { narrator: '', milo: 'ميلو موريتي', roxy: 'روكسي', lumi_light: 'لومي', lumi_fire: 'لومي (فاير)', mira: 'ميرا موريتي', luca: 'لوكا أدلر' },
      hudPhone: 'الهاتف', hudJournal: 'المفكرة', hudTravel: 'التنقل', hudSave: 'حفظ', hudMenu: 'القائمة', hudAdvance: 'انتظار',
      interactHint: 'اضغط E / تفاعل', travelTitle: 'إلى أين تذهب؟', travelHere: 'أنت هنا', travelEvent: 'حدث قصة!', close: 'إغلاق', backlog: 'السجل', auto: 'تلقائي',
      phoneTitle: 'هاتف ميلو', phoneMessages: 'الرسائل', phonePromises: 'الوعود', noPromises: 'لا توجد وعود نشطة حاليًا.', promiseActive: 'قادم', promiseKept: 'تم الوفاء به',
      journalTitle: 'مفكرة ميلو، الحقيبة وسجل المعرفة', objectiveLabel: 'الهدف الحالي', inventoryLabel: 'المقتنيات والإيجار', truthLabel: 'الحقيقة الموضوعية للعالم', beliefsLabel: 'من يعتقد ماذا', memoriesLabel: 'ذاكرة المواقف الأخيرة',
      truthAlien: 'لومي فضائية بالغة متغيرة الشكل (ليست ابنة عم ميلو ولا قريبته أبدًا).', truthDating: 'ميلو وروكسي مرتبطان بالفعل عند بداية القصة.',
      beliefLabels: {
        unknown: 'لم يلتقِ بلومي بعد', new_girlfriend: 'تعتقد أن لومي حبيبة ميلو الجديدة (تغطية غير حقيقية!)',
        just_guest: 'تعلم أن لومي ليست حبيبة ميلو (السر الفضائي ما زال مخفيًا)', alien_friend: 'تعلم أن لومي فضائية وصديقة مقربة',
        overseas_cousin: 'قيل لها إن لومي «ابنة عم من الخارج» (كذبة تغطية!)', suspicious_lie: 'تشك بشدة أن قصة ابنة العم غير حقيقية',
        known_alien: 'تعلم أن لومي فضائية', suspects_affair: 'يشك بوجود مشكلة عاطفية معقدة', trusted_guest: 'يثق بميلو أن لومي صديقة تحتاج مساعدة',
      },
      objectives: {
        a1_1: 'ابدأ صباحك في الشقة وتفقد هاتفك.', a1_2: 'هناك طرق خفيف على باب الشقة هذا المساء — افتح الباب!',
        a1_3: 'تحدث مع لومي على الأريكة لتنظيم قواعد المنزل.', a2_1: 'توجه إلى غرفة المعيشة — هناك زائرة نشيطة على وشك الوصول!',
        a2_2: 'التقِ بميرا ولومي في حديقة الجامعة لنزهة بعد الظهر.', a2_3: 'قابل لوكا في مقهى الحي.',
        a2_4: 'عد إلى غرفة المعيشة للتحدث مع ميرا ولومي.', a3_1: 'وصلت رحلة روكسي! توجه لغرفة المعيشة للترحيب بها.',
        a3_2: 'تفقد غرفة المعيشة لترى كيف تنسجم روكسي مع لومي.', a3_3: 'توتر مسائي في غرفة المعيشة — تحدث مع روكسي ولومي.',
        a3_4: 'ميرا تتصل هاتفيًا بينما روكسي في غرفة المعيشة!', a3_5: 'التزم بموعد القهوة مع روكسي في مقهى الحي (ميرا ولوكا هناك أيضًا!).',
        a4_1: 'تحدث مع لومي بجانب نافذة غرفة المعيشة ليلًا.', a4_2: 'الحوار الصادق الصباحي مع روكسي ولومي في غرفة المعيشة.',
        done: 'اكتملت القصة! يمكنك التجول بحرية أو إعادة اللعب لفتح نهايات أخرى.',
      },
      saveTitle: 'حفظ وتحميل اللعبة', slot: 'خانة', autosave: 'حفظ تلقائي', emptySlot: 'خانة فارغة', saveBtn: 'حفظ', loadBtn: 'تحميل', savedToast: 'تم حفظ اللعبة!', loadedToast: 'تم تحميل الحفظ!',
      settingsTitle: 'الإعدادات', musicVol: 'مستوى الموسيقى', sfxVol: 'المؤثرات الصوتية', voiceBlips: 'نبرات أصوات الشخصيات', textSpeed: 'سرعة النص',
      speeds: { slow: 'بطيء', normal: 'عادي', fast: 'سريع', instant: 'فوري' }, language: 'اللغة', returnTitle: 'الشاشة الرئيسية',
      endingsTitle: 'معرض النهايات', lockedEnding: 'مغلقة — افتح هذا المسار في الفصل الرابع',
      endingMeta: {
        roxy_romance: { title: 'قلوب صادقة', sub: 'مسار روكسي — ثقة حقيقية تتجاوز التملك، مع بقاء لومي صديقة عزيزة.' },
        lumi_romance: { title: 'اختيار الجاذبية', sub: 'مسار لومي — اختيار حر متبادل ووداع إنساني محترم مع روكسي.' },
        chosen_family: { title: 'عوالم مختلفة، عائلة مختارة', sub: 'نهاية الصداقة — انتماء لومي لعائلة دافئة دون ضغط رومانسي.' },
        consensual_triad: { title: 'عوالم مختلفة، الأريكة نفسها', sub: 'العلاقة الثلاثية التوافقية — اختيار حر ومتبادل بين ميلو وروكسي ولومي.' },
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
        title: 'النوم ومنبّه الاستيقاظ', precisionHigh: 'مزاجك جيد — ستستيقظ في الميعاد المحدد بالضبط.',
        precisionMid: 'مزاجك متقلب — هناك احتمال بسيط للاستيقاظ متأخرًا.', precisionLow: 'مزاجك سيئ — خطر كبير أن يفوتك موعد الصباح!',
        napBtn: 'قيلولة قصيرة (الفترة التالية، +35 راحة)', morningBtn: 'نوم كامل حتى الصباح (+78 راحة)',
        wokeOnTime: 'استيقظت في الميعاد تمامًا بنشاط وراحة!', overslept: 'سوء المزاج سبّب لك أرقًا ونومًا ثقيلًا—فاتك الصباح واستيقظت في العصر!',
      },
      kitchen: {
        title: 'مطبخ وثلاجة الشقة', cook: 'طبخ وجبة منزلية (1 بقالة ← +48 أكل، +12 مزاج)',
        tea: 'تحضير شاي / ماء (مجاني ← +42 شرب، +5 مزاج)', snack: 'وجبة خفيفة (1 سناك ← +24 أكل، +10 مزاج)',
        noGroceries: 'نفدت البقالة! اشترِ مكونات من بقالة الحي.', noSnacks: 'نفدت السناكس! يمكنك شراؤها من بقالة الحي.',
        cooked: 'طبخت وجبة دافئة في البيت!', drankTea: 'انتعشت بكوب شاي دافئ!', ateSnack: 'وجبة خفيفة لذيذة!',
      },
      rent: {
        title: 'صندوق البريد وإيجار الشقة', due: (amt, day) => `الإيجار الأسبوعي: $${amt} • مستحق يوم ${day}`,
        payBtn: (amt) => `دفع الإيجار ($${amt})`, extBtn: 'طلب مهلة يومين من المالك (-8 مزاج)',
        paidToast: 'تم دفع الإيجار! راحة بال تامة (+10 مزاج).', notEnough: 'الرصيد غير كافٍ! اعمل نوبة في مطعم الوجبات السريعة.',
        extToast: 'وافق المالك على مهلة يومين إضافيين.', dueBadge: 'الإيجار مستحق!',
      },
      shops: {
        dinerTitle: 'كاونتر مطعم الوجبات السريعة', martTitle: 'بقالة الحي', giftTitle: 'متجر الهدايا والكتب',
        buy: 'شراء', noCash: 'لا تملك نقودًا كافية!', bought: 'تم الشراء!',
        dinerShift: 'نوبة عمل سريعة (+$32، -22 راحة، -18 شرب)', shiftDone: 'انتهت النوبة! ربحت $32.',
        items: {
          burger: 'وجبة برجر ساخنة ($12 ← +52 أكل، +28 شرب)', soda: 'مشروب بارد ($5 ← +40 شرب، +4 مزاج)',
          groceries: 'مكونات طبخ ×2 ($14)', drinks: 'مشروبات ×2 ($8)', snacks: 'سناكس مفضلة ×2 ($10)',
          gift_sweater: 'كنزة كريمية دافئة ($32 — للومي)', gift_hairpin: 'مشبك شعر فضي ($28 — لروكسي)',
          gift_coffee: 'بن برازيلي فاخر ($22 — للوكا)', gift_comic: 'قصة مصورة وقسيمة وافل ($18 — لميرا)',
        },
      },
      interactLabels: {
        sofa: 'الأريكة', tv: 'التلفاز', kitchen: 'المطبخ والثلاجة', window: 'النافذة', bookshelf: 'مكتبة الكتب', bed: 'السرير (النوم والمنبه)', pc: 'حاسوب المكتب',
        mail_slot: 'البريد وفاتورة الإيجار', door_bedroom: 'إلى غرفة النوم', door_living: 'إلى غرفة المعيشة', door_hall: 'إلى المدخل', door_city: 'خريطة المدينة / خروج',
        notice_board: 'لوحة الإعلانات', cafe_counter: 'طاولة القهوة', park_bench: 'مقعد الحديقة (راحة)',
        diner_counter: 'كاونتر المطعم والعمل', mart_counter: 'كاشير البقالة', gift_counter: 'كاونتر الهدايا',
      },
    },
  };

  const STORAGE_KEY_PREFIX = 'mygal_save_v1_';
  const META_KEY = 'mygal_meta_v1';
  function loadMeta() { try { const r = localStorage.getItem(META_KEY); if (r) return JSON.parse(r); } catch (_) {} return { unlockedEndings: [], settings: { lang: 'en', textSpeed: 'normal', musicVol: 0.45, sfxVol: 0.7, voiceBlips: true } }; }
  function saveMeta() { try { localStorage.setItem(META_KEY, JSON.stringify(meta)); } catch (_) {} }
  let meta = loadMeta();

  function createInitialState() {
    return {
      schema: 'mygal.save.v2',
      clock: { day: 1, period: 'morning', act: 1 },
      world: { room: 'apartment_living', miloX: 318, miloY: 282, miloFacing: 'down' },
      needs: { hunger: 82, hydration: 84, rest: 88, mood: 75 },
      economy: { money: 140, rentDueDay: 4, rentAmount: 90, rentPaidCount: 0 },
      inventory: { groceries: 2, drinks: 2, snacks: 1, gifts: [] },
      memories: [],
      facts: { lumi_species: 'alien', lumi_relation_to_milo: 'none', milo_dating_roxy_at_start: true, roxy_away: true, lumi_sheltered: false, milo_knows_alien: false, mira_visiting: false, mira_voluntarily_left: false, roxy_returned: false, roxy_date_kept: false, mira_luca_dating: false },
      beliefs: { mira: { lumi_relation: 'unknown', knows_alien: false, girlfriend_corrected: false }, roxy: { lumi_relation: 'unknown', knows_alien: false, cousin_challenged: false }, luca: { lumi_relation: 'unknown', knows_alien: false, disclosed_crush_to_milo: false } },
      relationships: { roxy: { affection: 65, trust: 60, suspicion: 15, jealousy: 30 }, lumi: { affection: 40, trust: 40, comfort: 45 }, mira: { closeness: 80, trust: 75 }, luca: { loyalty: 85, trust: 80, mira_courage: 30 }, roxy_lumi: { rapport: 20 } },
      lumi: { state: 'light', restraint: 80, stability: 72 },
      promises: [],
      phone: {
        unread: 2, replied: {},
        threads: {
          roxy: [{ id: 'r1', from: 'roxy', en: "Don't live on cold pizza while I'm away on my trip, okay? Miss you already.", ar: 'لا تعش على البيتزا الباردة أثناء رحلتي، حسنًا؟ اشتقت إليك بالفعل.' }],
          luca: [{ id: 'l1', from: 'luca', en: "Coffee at the café or courtyard later? And yes, I know you haven't started the reading.", ar: 'قهوة في المقهى أم في ساحة الجامعة لاحقًا؟ ونعم، أعرف أنك لم تبدأ القراءة بعد.' }],
          mira: [{ id: 'm1', from: 'mira', en: 'Graduated!! Might crash at your place this week if your fridge has actual food!', ar: 'تخرجت!! قد أزورك هذا الأسبوع إن كانت ثلاجتك تحتوي طعامًا حقيقيًا!' }],
          lumi: [],
        },
      },
      narrative: { completedEvents: [], backlog: [] },
    };
  }

  function migrateState(loaded) {
    const base = createInitialState(), s = { ...base, ...loaded, schema: 'mygal.save.v2' };
    s.needs = { ...base.needs, ...(loaded.needs || {}) }; s.economy = { ...base.economy, ...(loaded.economy || {}) };
    s.inventory = { ...base.inventory, ...(loaded.inventory || {}) }; s.memories = Array.isArray(loaded.memories) ? loaded.memories : [];
    s.lumi = { ...base.lumi, ...(loaded.lumi || {}) }; return s;
  }

  let state = createInitialState();
  function t(key) { return I18N[meta.settings.lang][key]; }
  function clampStat(v) { return Math.max(0, Math.min(100, Math.round(v))); }
  function addNeed(key, delta) { state.needs[key] = clampStat((state.needs[key] || 0) + delta); }
  function addMemory(tag) { if (!state.memories.includes(tag)) state.memories.push(tag); }

  function checkNeedGuard(category, destRoom = null) {
    const foodRooms = ['apartment_living', 'fast_food_diner', 'corner_mart', 'cafe', 'apartment_hall'];
    const drinkRooms = ['apartment_living', 'cafe', 'corner_mart', 'fast_food_diner', 'apartment_hall'];
    const restRooms = ['apartment_bedroom', 'apartment_living', 'park', 'apartment_hall'];
    if (state.needs.hunger <= 20 && category !== 'food' && (!destRoom || !foodRooms.includes(destRoom))) { UI.toast(t('refusal').hunger); return false; }
    if (state.needs.hydration <= 20 && category !== 'drink' && (!destRoom || !drinkRooms.includes(destRoom))) { UI.toast(t('refusal').hydration); return false; }
    if (state.needs.rest <= 20 && category !== 'rest' && (!destRoom || !restRooms.includes(destRoom))) { UI.toast(t('refusal').rest); return false; }
    return true;
  }

  const AudioEngine = {
    ctx: null, currentMood: null, loopTimer: null, stepIdx: 0, unlocked: false,
    init() { if (this.unlocked) return; try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; this.ctx = new AC(); if (this.ctx.state === 'suspended') this.ctx.resume(); this.unlocked = true; if (this.currentMood) this.startMusicLoop(this.currentMood); } catch (_) {} },
    playTone(freq, dur, type = 'triangle', vol = 0.08, delay = 0) { if (!this.ctx || vol <= 0.001) return; try { const now = this.ctx.currentTime + delay, osc = this.ctx.createOscillator(), gain = this.ctx.createGain(); osc.type = type; osc.frequency.setValueAtTime(freq, now); gain.gain.setValueAtTime(0.0001, now); gain.gain.linearRampToValueAtTime(vol, now + 0.02); gain.gain.exponentialRampToValueAtTime(0.0001, now + dur); osc.connect(gain); gain.connect(this.ctx.destination); osc.start(now); osc.stop(now + dur + 0.03); } catch (_) {} },
    playSfx(name) { const v = meta.settings.sfxVol * 0.14; if (!this.ctx || v <= 0.001) return; if (name === 'step') this.playTone(120 + Math.random() * 25, 0.05, 'sine', v * 0.35); else if (name === 'ui') { this.playTone(540, 0.07, 'triangle', v * 0.6); this.playTone(720, 0.08, 'triangle', v * 0.4, 0.04); } else if (name === 'door') { this.playTone(190, 0.09, 'triangle', v * 0.7); this.playTone(145, 0.12, 'sine', v * 0.5, 0.07); } else if (name === 'phone') { this.playTone(660, 0.09, 'sine', v * 0.7); this.playTone(880, 0.12, 'sine', v * 0.7, 0.1); } else if (name === 'lumi_flicker') [523, 659, 784, 1046].forEach((f, i) => this.playTone(f, 0.22, 'sine', v * 0.55, i * 0.06)); },
    playBlip(speaker) { if (!meta.settings.voiceBlips || !this.ctx) return; const v = meta.settings.sfxVol * 0.045; if (v <= 0.001) return; const base = { milo: 250, roxy: 390, lumi_light: 470, lumi_fire: 330, mira: 440, luca: 215 }[speaker] || 300; this.playTone(base + (Math.random() * 28 - 14), 0.045, 'triangle', v); },
    setMusic(mood) { if (this.currentMood === mood) return; this.currentMood = mood; if (this.unlocked) this.startMusicLoop(mood); },
    startMusicLoop(mood) {
      if (this.loopTimer) clearInterval(this.loopTimer);
      const motifs = { home: [261.6, 329.6, 392.0, 493.9, 293.7, 349.2, 440.0, 523.3], cafe: [220.0, 261.6, 329.6, 392.0, 246.9, 293.7, 370.0, 440.0], campus: [293.7, 370.0, 440.0, 554.4, 329.6, 392.0, 493.9, 587.3], park: [261.6, 329.6, 392.0, 523.3, 349.2, 440.0, 523.3, 659.3], roxy: [246.9, 293.7, 370.0, 466.2, 220.0, 277.2, 329.6, 415.3], lumi_light: [329.6, 392.0, 493.9, 659.3, 392.0, 493.9, 587.3, 784.0], lumi_fire: [220.0, 261.6, 311.1, 392.0, 233.1, 293.7, 349.2, 466.2], mira: [293.7, 370.0, 440.0, 587.3, 329.6, 440.0, 493.9, 659.3], quiet_night: [196.0, 246.9, 293.7, 392.0, 220.0, 261.6, 329.6, 392.0] };
      const notes = motifs[mood] || motifs.home; this.stepIdx = 0;
      this.loopTimer = setInterval(() => { if (!this.ctx || meta.settings.musicVol <= 0.01) return; const n = notes[this.stepIdx % notes.length], v = meta.settings.musicVol * 0.045; this.playTone(n, 0.72, 'sine', v); if (this.stepIdx % 4 === 0) this.playTone(n / 2, 1.3, 'triangle', v * 0.7); this.stepIdx++; }, 680);
    },
  };

  const InkBridge = {
    usingInkjs: false, stories: { en: null, ar: null }, fallbackKnots: { en: null, ar: null }, activeSession: null,
    init() {
      if (typeof window.inkjs !== 'undefined' && window.inkjs.Compiler) {
        try { this.stories.en = new window.inkjs.Compiler(INK_SOURCES.en).Compile(); this.stories.ar = new window.inkjs.Compiler(INK_SOURCES.ar).Compile(); this.usingInkjs = true; } catch (_) { this.usingInkjs = false; }
      }
      if (!this.usingInkjs) { this.fallbackKnots.en = this.parseFallbackInk(INK_SOURCES.en); this.fallbackKnots.ar = this.parseFallbackInk(INK_SOURCES.ar); }
    },
    parseFallbackInk(src) {
      const knots = {}; let current = null;
      for (const raw of src.split('\n')) {
        const line = raw.trim(); if (!line || line.startsWith('//') || line.startsWith('VAR ') || line.startsWith('->')) continue;
        const m = line.match(/^===\s*(\w+)\s*===$/); if (m) { current = m[1]; knots[current] = []; continue; }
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
      v['lumi_trust'] = state.relationships.lumi.trust; v['roxy_lumi_rapport'] = state.relationships.roxy_lumi.rapport;
    },
    evalCond(expr) {
      const ctx = { act: state.clock.act, day: state.clock.day, lumi_state: state.lumi.state, mira_knows_alien: state.beliefs.mira.knows_alien, mira_gf_corrected: state.beliefs.mira.girlfriend_corrected, roxy_believes_cousin: state.beliefs.roxy.lumi_relation === 'overseas_cousin', roxy_cousin_challenged: state.beliefs.roxy.cousin_challenged, roxy_knows_alien: state.beliefs.roxy.knows_alien, luca_knows_alien: state.beliefs.luca.knows_alien, luca_disclosed_crush: state.beliefs.luca.disclosed_crush_to_milo, mira_luca_dating: state.facts.mira_luca_dating, roxy_date_kept: state.facts.roxy_date_kept, roxy_affection: state.relationships.roxy.affection, roxy_trust: state.relationships.roxy.trust, lumi_affection: state.relationships.lumi.affection, lumi_trust: state.relationships.lumi.trust, roxy_lumi_rapport: state.relationships.roxy_lumi.rapport };
      try { return Boolean(Function(...Object.keys(ctx), `return (${expr.replace(/\band\b/g, '&&').replace(/\bor\b/g, '||').replace(/\bnot\s+/g, '!')});`)(...Object.values(ctx))); } catch (_) { return false; }
    },
    startKnot(knotId) {
      const lang = meta.settings.lang;
      if (this.usingInkjs) { const story = this.stories[lang]; this.syncVarsToStory(story); story.ChoosePathString(knotId); this.activeSession = { mode: 'inkjs', story }; }
      else this.activeSession = { mode: 'fallback', lines: (this.fallbackKnots[lang] || {})[knotId] || [], idx: 0, pendingChoices: [], knotId };
    },
    nextStep() {
      if (!this.activeSession) return { done: true };
      if (this.activeSession.mode === 'inkjs') {
        const story = this.activeSession.story;
        while (story.canContinue) { const text = (story.Continue() || '').trim(), tags = story.currentTags || []; if (text || tags.length) return { done: false, text, tags, choices: [] }; }
        if (story.currentChoices && story.currentChoices.length > 0) return { done: false, text: null, tags: [], choices: story.currentChoices.map((c, i) => ({ index: i, text: c.text })) };
        return { done: true };
      }
      const s = this.activeSession; let pendingTags = [];
      while (s.idx < s.lines.length) {
        const raw = s.lines[s.idx++], trimmed = raw.trim();
        if (!trimmed || trimmed.startsWith('//')) continue;
        if (trimmed === '-> END') return { done: true };
        if (trimmed.startsWith('-> ')) { this.startKnot(trimmed.slice(3).trim()); return this.nextStep(); }
        if (trimmed === '-' || trimmed === '}') continue;
        if (trimmed.startsWith('- else:')) { let depth = 1; while (s.idx < s.lines.length && depth > 0) { const t2 = s.lines[s.idx++].trim(); if (t2.startsWith('{') && t2.endsWith(':')) depth++; else if (t2 === '}') depth--; } continue; }
        if (trimmed.startsWith('{') && trimmed.endsWith(':')) { if (!this.evalCond(trimmed.slice(1, -1).trim())) { let depth = 1; while (s.idx < s.lines.length && depth > 0) { const t2 = s.lines[s.idx++].trim(); if (t2.startsWith('{') && t2.endsWith(':')) depth++; else if (t2 === '}') depth--; else if (depth === 1 && t2 === '- else:') break; } } continue; }
        if (trimmed.startsWith('#')) { trimmed.split('#').forEach((tg) => { const c = tg.trim(); if (c) pendingTags.push(c); }); continue; }
        if (trimmed.startsWith('* ')) {
          s.idx--; const choices = [];
          while (s.idx < s.lines.length) {
            if (!s.lines[s.idx].trim().startsWith('* ')) break;
            const cLine = s.lines[s.idx++], cm = cLine.trim().match(/^\*\s*(?:\{([^}]+)\}\s*)?\[([^\]]+)\]/), body = [];
            while (s.idx < s.lines.length) { const pt = s.lines[s.idx].trim(); if (pt.startsWith('* ') || pt === '-' || pt === '-> END' || pt === '}') break; body.push(s.lines[s.idx++]); }
            if (cm && (cm[1] ? this.evalCond(cm[1]) : true)) choices.push({ index: choices.length, text: cm[2], body });
          }
          s.pendingChoices = choices; return { done: false, text: null, tags: pendingTags, choices };
        }
        return { done: false, text: trimmed, tags: pendingTags, choices: [] };
      }
      return { done: true };
    },
    choose(index) {
      if (!this.activeSession) return;
      if (this.activeSession.mode === 'inkjs') this.activeSession.story.ChooseChoiceIndex(index);
      else { const s = this.activeSession, chosen = s.pendingChoices[index]; s.pendingChoices = []; if (chosen && chosen.body) s.lines.splice(s.idx, 0, ...chosen.body); }
    },
  };

  const PERIODS = ['morning', 'afternoon', 'evening', 'night'];
  function advanceTime(skipDecay = false) {
    const idx = PERIODS.indexOf(state.clock.period);
    if (idx < PERIODS.length - 1) state.clock.period = PERIODS[idx + 1]; else { state.clock.period = 'morning'; state.clock.day += 1; }
    if (!skipDecay) {
      addNeed('hunger', -14); addNeed('hydration', -16); addNeed('rest', -14);
      addNeed('mood', (state.needs.hunger <= 25 || state.needs.hydration <= 25 || state.needs.rest <= 25) ? -7 : -2);
    }
    syncDynamicMessages(); if (WorldManager.refreshScene) WorldManager.refreshScene(); UI.updateHUD();
  }

  function applyEffect(raw) {
    const parts = raw.split(':'), cmd = parts[0];
    if (cmd === 'rel') { const [, who, axis, deltaStr] = parts, delta = parseInt(deltaStr, 10) || 0; if (state.relationships[who] && typeof state.relationships[who][axis] === 'number') state.relationships[who][axis] = clampStat(state.relationships[who][axis] + delta); if (delta > 0) addNeed('mood', 3); }
    else if (cmd === 'fact') { const [, key, val] = parts; if (key === 'lumi_species' || key === 'lumi_relation_to_milo') return; state.facts[key] = val === 'true' ? true : val === 'false' ? false : val; }
    else if (cmd === 'set_belief') { const [, holder, key, val] = parts; if (state.beliefs[holder]) state.beliefs[holder][key] = val === 'true' ? true : val === 'false' ? false : val; }
    else if (cmd === 'lumi_state') { if (['light', 'flicker', 'fire'].includes(parts[1])) state.lumi.state = parts[1]; }
    else if (cmd === 'set_act') { state.clock.act = Math.max(state.clock.act, parseInt(parts[1], 10) || 1); }
    else if (cmd === 'complete') { const evId = parts[1]; if (!state.narrative.completedEvents.includes(evId)) state.narrative.completedEvents.push(evId); if (evId === 'a2_1_mira_arrival') state.facts.mira_visiting = true; if (evId === 'a3_5_breathing_room') { const p = state.promises.find((x) => x.id === 'roxy_cafe_date'); if (p) p.status = 'kept'; } syncDynamicMessages(); autoSave(); }
    else if (cmd === 'promise') { const pid = parts[1]; if (pid === 'roxy_cafe_date' && !state.promises.find((x) => x.id === pid)) state.promises.push({ id: pid, withChar: 'roxy', en: 'Coffee date with Roxy at the Neighborhood Café', ar: 'موعد قهوة مع روكسي في مقهى الحي', status: 'active' }); }
    else if (cmd === 'advance_time') advanceTime();
    else if (cmd === 'unlock_ending') { if (!meta.unlockedEndings.includes(parts[1])) { meta.unlockedEndings.push(parts[1]); saveMeta(); } }
  }

  function addPhoneMsg(contact, id, en, ar) { const arr = state.phone.threads[contact]; if (!arr || arr.some((m) => m.id === id)) return; arr.push({ id, from: contact, en, ar }); state.phone.unread += 1; AudioEngine.playSfx('phone'); }
  function syncDynamicMessages() {
    const done = (id) => state.narrative.completedEvents.includes(id);
    if (done('a1_2_lumi_arrival')) addPhoneMsg('lumi', 'lu1', 'Milo!! Lumi learned how to press the glowing rectangle letters!! ☀', 'ميلو!! تعلمت لومي الضغط على حروف المستطيل المضيء!! ☀');
    if (done('a2_4_mira_leaves')) {
      if (state.beliefs.mira.knows_alien) addPhoneMsg('mira', 'm2_alien', "Made it to Mom's! Lasagna smells incredible. Tell my favorite secret alien I miss her already!", 'وصلت لبيت أمي! رائحة اللازانيا مذهلة. أخبر فضائيتي السرية المفضلة أنني أشتاق لها بالفعل!');
      else addPhoneMsg('mira', 'm2_norm', "Made it to Mom's! Tell Lumi I'm sending her that waffle recipe tonight!", 'وصلت لبيت أمي! أخبر لومي أنني سأرسل لها وصفة الوافل الليلة!');
      addPhoneMsg('roxy', 'r2', 'Flight landed early! Heading to your apartment soon. Hope the couch is free 😘', 'وصلت طائرتي مبكرًا! قادمة إلى شقتك قريبًا. أتمنى أن تكون الأريكة فارغة 😘');
    }
    if (done('a3_1_roxy_returns')) addPhoneMsg('luca', 'l2', state.beliefs.luca.knows_alien ? 'Heard Roxy is back. Stay calm, keep the story simple, and text me if you need backup.' : 'Saw Roxy on campus—she looks happy to be back. Everything okay at your place?', state.beliefs.luca.knows_alien ? 'سمعت أن روكسي عادت. حافظ على هدوئك، وراسلني إن احتجت مساندة.' : 'رأيت روكسي في الجامعة وتبدو سعيدة بعودتها. هل كل شيء بخير في شقتك؟');
    if (done('a3_4_conflicting_claims')) addPhoneMsg('roxy', 'r3', "Meet me at the Neighborhood Café when you're ready. I actually want to talk—without shouting.", 'قابلني في مقهى الحي عندما تكون مستعدًا. أريد التحدث بصدق—دون صراخ.');
  }

  const STORY_SEQUENCE = [
    { id: 'a1_1_ordinary_day', objKey: 'a1_1', room: 'apartment_living', autoStart: true },
    { id: 'a1_2_lumi_arrival', objKey: 'a1_2', room: 'apartment_living', triggerObj: 'door_hall' },
    { id: 'a1_3_house_rules', objKey: 'a1_3', room: 'apartment_living', triggerNpc: 'lumi' },
    { id: 'a2_1_mira_arrival', objKey: 'a2_1', room: 'apartment_living', triggerNpc: 'mira' },
    { id: 'a2_2_mira_lumi_friendship', objKey: 'a2_2', room: 'park', triggerNpc: 'mira' },
    { id: 'a2_3_luca_visit', objKey: 'a2_3', room: 'cafe', triggerNpc: 'luca' },
    { id: 'a2_4_mira_leaves', objKey: 'a2_4', room: 'apartment_living', triggerNpc: 'mira' },
    { id: 'a3_1_roxy_returns', objKey: 'a3_1', room: 'apartment_living', triggerNpc: 'roxy' },
    { id: 'a3_2_same_couch', objKey: 'a3_2', room: 'apartment_living', triggerNpc: 'roxy' },
    { id: 'a3_3_fire_in_living_room', objKey: 'a3_3', room: 'apartment_living', triggerNpc: 'lumi' },
    { id: 'a3_4_conflicting_claims', objKey: 'a3_4', room: 'apartment_living', triggerNpc: 'roxy' },
    { id: 'a3_5_breathing_room', objKey: 'a3_5', room: 'cafe', triggerNpc: 'roxy' },
    { id: 'a4_1_definitions_of_love', objKey: 'a4_1', room: 'apartment_living', triggerNpc: 'lumi' },
    { id: 'a4_2_decision_about_truth', objKey: 'a4_2', room: 'apartment_living', triggerNpc: 'roxy' },
  ];
  function getNextStoryBeat() { if (state.narrative.completedEvents.includes('a4_3_resolution')) return null; for (const b of STORY_SEQUENCE) if (!state.narrative.completedEvents.includes(b.id)) return b; return null; }

  const ROOM_DATA = {
    apartment_living: { music: 'home', bounds: { x1: 24, y1: 126, x2: 616, y2: 348 }, colliders: [{ x: 190, y: 136, w: 180, h: 58 }, { x: 224, y: 210, w: 112, h: 38 }, { x: 24, y: 174, w: 80, h: 56 }, { x: 462, y: 86, w: 170, h: 56 }, { x: 484, y: 202, w: 120, h: 48 }], interactables: [{ id: 'sofa', x: 280, y: 194, knot: 'inspect_sofa' }, { id: 'tv', x: 64, y: 234, knot: 'inspect_tv' }, { id: 'kitchen', x: 522, y: 152, openModal: 'kitchen-modal', needCat: 'food' }, { id: 'window', x: 280, y: 128, knot: 'inspect_window' }, { id: 'bookshelf', x: 126, y: 132, knot: 'inspect_bookshelf' }, { id: 'door_bedroom', x: 52, y: 132, toRoom: 'apartment_bedroom', destX: 564, destY: 318 }, { id: 'door_hall', x: 320, y: 342, toRoom: 'apartment_hall', destX: 320, destY: 152 }] },
    apartment_bedroom: { music: 'quiet_night', bounds: { x1: 24, y1: 126, x2: 616, y2: 348 }, colliders: [{ x: 70, y: 148, w: 128, h: 124 }, { x: 436, y: 134, w: 136, h: 58 }, { x: 200, y: 146, w: 40, h: 36 }], interactables: [{ id: 'bed', x: 134, y: 278, openModal: 'sleep-modal', needCat: 'rest' }, { id: 'pc', x: 504, y: 204, knot: 'inspect_pc' }, { id: 'door_living', x: 576, y: 342, toRoom: 'apartment_living', destX: 58, destY: 146 }] },
    apartment_hall: { music: 'home', bounds: { x1: 40, y1: 134, x2: 600, y2: 346 }, colliders: [{ x: 428, y: 112, w: 114, h: 34 }], interactables: [{ id: 'door_living', x: 320, y: 138, toRoom: 'apartment_living', destX: 320, destY: 320 }, { id: 'mail_slot', x: 144, y: 146, openModal: 'rent-modal' }, { id: 'door_city', x: 320, y: 336, openTravel: true }] },
    campus_courtyard: { music: 'campus', bounds: { x1: 24, y1: 142, x2: 616, y2: 346 }, colliders: [{ x: 138, y: 248, w: 82, h: 30 }, { x: 418, y: 248, w: 82, h: 30 }, { x: 126, y: 136, w: 78, h: 36 }], interactables: [{ id: 'notice_board', x: 165, y: 182, knot: 'inspect_notice_board' }, { id: 'door_city', x: 320, y: 340, openTravel: true }] },
    cafe: { music: 'cafe', bounds: { x1: 24, y1: 138, x2: 616, y2: 346 }, colliders: [{ x: 394, y: 124, w: 218, h: 32 }, { x: 96, y: 184, w: 112, h: 42 }, { x: 254, y: 184, w: 112, h: 42 }, { x: 96, y: 268, w: 112, h: 42 }, { x: 370, y: 246, w: 112, h: 42 }], interactables: [{ id: 'cafe_counter', x: 496, y: 168, knot: 'inspect_cafe_counter', needCat: 'drink' }, { id: 'door_city', x: 320, y: 340, openTravel: true }] },
    park: { music: 'park', bounds: { x1: 24, y1: 138, x2: 616, y2: 346 }, colliders: [{ x: 444, y: 100, w: 180, h: 76 }, { x: 124, y: 164, w: 88, h: 32 }, { x: 422, y: 286, w: 88, h: 32 }], interactables: [{ id: 'park_bench', x: 168, y: 204, openModal: 'bench-rest', needCat: 'rest' }, { id: 'door_city', x: 320, y: 340, openTravel: true }] },
    fast_food_diner: { music: 'cafe', bounds: { x1: 24, y1: 134, x2: 616, y2: 346 }, colliders: [{ x: 248, y: 96, w: 360, h: 58 }, { x: 42, y: 184, w: 146, h: 44 }, { x: 42, y: 266, w: 146, h: 44 }, { x: 422, y: 222, w: 146, h: 44 }], interactables: [{ id: 'diner_counter', x: 360, y: 164, openModal: 'diner-modal', needCat: 'food' }, { id: 'door_city', x: 320, y: 340, openTravel: true }] },
    corner_mart: { music: 'campus', bounds: { x1: 24, y1: 134, x2: 616, y2: 346 }, colliders: [{ x: 36, y: 86, w: 186, h: 56 }, { x: 110, y: 196, w: 152, h: 58 }, { x: 374, y: 196, w: 152, h: 58 }], interactables: [{ id: 'mart_counter', x: 128, y: 156, openModal: 'mart-modal', needCat: 'food' }, { id: 'door_city', x: 320, y: 340, openTravel: true }] },
    gift_shop: { music: 'home', bounds: { x1: 24, y1: 134, x2: 616, y2: 346 }, colliders: [{ x: 212, y: 174, w: 216, h: 58 }], interactables: [{ id: 'gift_counter', x: 320, y: 244, openModal: 'gift-modal' }, { id: 'door_city', x: 320, y: 340, openTravel: true }] },
  };

  function getActiveNPCsForRoom(roomId) {
    const npcs = [], beat = getNextStoryBeat(), lumiSprite = state.lumi.state === 'fire' ? 'lumi_fire' : 'lumi_light';
    if (roomId === 'apartment_living') {
      if (state.facts.lumi_sheltered) npcs.push({ id: 'lumi', sprite: lumiSprite, x: 284, y: 196, casualKnot: 'talk_lumi_casual' });
      if ((beat && beat.id === 'a2_1_mira_arrival') || (state.facts.mira_visiting && !state.facts.mira_voluntarily_left)) npcs.push({ id: 'mira', sprite: 'mira', x: 392, y: 238, casualKnot: 'talk_mira_casual' });
      if ((beat && beat.id === 'a3_1_roxy_returns') || state.facts.roxy_returned) npcs.push({ id: 'roxy', sprite: 'roxy', x: 224, y: 266, casualKnot: 'talk_roxy_casual' });
    } else if (roomId === 'park') {
      if (beat && beat.id === 'a2_2_mira_lumi_friendship') { npcs.push({ id: 'mira', sprite: 'mira', x: 204, y: 220, casualKnot: 'talk_mira_casual' }); npcs.push({ id: 'lumi', sprite: lumiSprite, x: 244, y: 222, casualKnot: 'talk_lumi_casual' }); }
    } else if (roomId === 'cafe') {
      if (beat && beat.id === 'a2_3_luca_visit') npcs.push({ id: 'luca', sprite: 'luca', x: 310, y: 238, casualKnot: 'talk_luca_casual' });
      else if (beat && beat.id === 'a3_5_breathing_room') { npcs.push({ id: 'roxy', sprite: 'roxy', x: 156, y: 238, casualKnot: 'talk_roxy_casual' }); npcs.push({ id: 'luca', sprite: 'luca', x: 310, y: 238, casualKnot: 'talk_luca_casual' }); npcs.push({ id: 'mira', sprite: 'mira', x: 344, y: 238, casualKnot: 'talk_mira_casual' }); }
      else npcs.push({ id: 'luca', sprite: 'luca', x: 310, y: 238, casualKnot: 'talk_luca_casual' });
    } else if (roomId === 'campus_courtyard') {
      if (!beat || beat.id !== 'a2_3_luca_visit') npcs.push({ id: 'luca', sprite: 'luca', x: 458, y: 292, casualKnot: 'talk_luca_casual' });
    }
    return npcs;
  }

  const WorldManager = {
    usingPhaser: false, phaserGame: null, scene: null, dpad: { up: false, down: false, left: false, right: false }, walkTarget: null, nearestTarget: null, paused: true, refreshScene: null,
    start() { const container = document.getElementById('game-container'); container.innerHTML = ''; if (typeof window.Phaser !== 'undefined') { this.usingPhaser = true; this.bootPhaser(container); } else { this.usingPhaser = false; this.bootCanvasFallback(container); } },
    getLightingKey() { const p = state.clock.period; return (p === 'morning' || p === 'afternoon') ? 'day' : (p === 'evening' ? 'dusk' : 'night'); },
    canStandAt(roomId, nx, ny) { const r = ROOM_DATA[roomId]; if (!r) return true; if (nx < r.bounds.x1 || nx > r.bounds.x2 || ny < r.bounds.y1 || ny > r.bounds.y2) return false; for (const c of r.colliders) if (nx > c.x - 10 && nx < c.x + c.w + 10 && ny > c.y - 6 && ny < c.y + c.h + 6) return false; return true; },
    findNearestInteraction(roomId, mx, my) {
      const beat = getNextStoryBeat(); let best = null, bestDist = 66;
      for (const npc of getActiveNPCsForRoom(roomId)) { const d = Math.hypot(mx - npc.x, my - npc.y); if (d < bestDist) { bestDist = d; const isStory = beat && beat.room === roomId && beat.triggerNpc === npc.id; best = { kind: 'npc', id: npc.id, x: npc.x, y: npc.y, isStory, label: t('chars')[npc.sprite] || npc.id, knot: isStory ? beat.id : npc.casualKnot }; } }
      const r = ROOM_DATA[roomId];
      if (r) for (const obj of r.interactables) { const d = Math.hypot(mx - obj.x, my - obj.y); if (d < bestDist) { bestDist = d; const isStory = beat && beat.room === roomId && beat.triggerObj === obj.id; best = { kind: 'obj', id: obj.id, x: obj.x, y: obj.y, isStory, label: t('interactLabels')[obj.id] || obj.id, knot: isStory ? beat.id : obj.knot, openModal: isStory ? null : obj.openModal, needCat: obj.needCat || null, toRoom: isStory ? null : obj.toRoom, destX: obj.destX, destY: obj.destY, openTravel: isStory ? false : obj.openTravel }; } }
      return best;
    },
    triggerInteract() {
      if (this.paused || !this.nearestTarget) return;
      const tgt = this.nearestTarget;
      if (!tgt.isStory && !tgt.toRoom && !tgt.openTravel && !tgt.needCat && !checkNeedGuard('social')) return;
      AudioEngine.playSfx(tgt.toRoom || tgt.openTravel ? 'door' : 'ui');
      if (tgt.openTravel) UI.openModal('travel-modal');
      else if (tgt.openModal === 'bench-rest') { addNeed('rest', 25); addNeed('mood', 10); UI.updateHUD(); UI.toast(meta.settings.lang === 'ar' ? 'استرحت على المقعد (+25 راحة، +10 مزاج)' : 'Rested on the park bench (+25 Rest, +10 Mood)'); }
      else if (tgt.openModal) UI.openModal(tgt.openModal);
      else if (tgt.toRoom) this.transitionRoom(tgt.toRoom, tgt.destX, tgt.destY);
      else if (tgt.knot) VN.start(tgt.knot);
    },
    transitionRoom(roomId, destX = 320, destY = 290, isCityTravel = false) {
      if (isCityTravel && !checkNeedGuard('travel', roomId)) return false;
      if (isCityTravel) { addNeed('hydration', -4); addNeed('rest', -3); }
      state.world.room = roomId; state.world.miloX = destX; state.world.miloY = destY; this.walkTarget = null;
      const r = ROOM_DATA[roomId]; if (r && r.music) AudioEngine.setMusic(r.music);
      if (this.refreshScene) this.refreshScene(); UI.updateHUD(); return true;
    },
    bootPhaser(container) {
      const self = this;
      class MygalWorldScene extends window.Phaser.Scene {
        constructor() { super({ key: 'WorldScene' }); this.npcSprites = []; this.markerObjs = []; this.stepTimer = 0; }
        preload() { for (const [rid, periods] of Object.entries(ASSETS.rooms)) for (const [pk, uri] of Object.entries(periods)) this.load.image(`room_${rid}_${pk}`, uri); for (const [cid, uri] of Object.entries(ASSETS.sprites)) this.load.spritesheet(`spr_${cid}`, uri, { frameWidth: 32, frameHeight: 64 }); }
        create() {
          ['down', 'left', 'right', 'up'].forEach((dir, row) => { for (const cid of Object.keys(ASSETS.sprites)) { const key = `${cid}_walk_${dir}`; if (!this.anims.exists(key)) this.anims.create({ key, frames: this.anims.generateFrameNumbers(`spr_${cid}`, { start: row * 4, end: row * 4 + 3 }), frameRate: 7, repeat: -1 }); } });
          this.bgImage = this.add.image(320, 180, 'room_apartment_living_day').setDepth(0);
          this.milo = this.add.sprite(state.world.miloX, state.world.miloY, 'spr_milo', 0).setOrigin(0.5, 1);
          this.cursors = this.input.keyboard.createCursorKeys(); this.wasd = this.input.keyboard.addKeys('W,A,S,D,E');
          this.input.on('pointerdown', (ptr) => { if (self.paused) return; AudioEngine.init(); self.walkTarget = { x: ptr.worldX, y: ptr.worldY }; });
          self.scene = this; self.refreshScene = () => this.rebuildRoom(); this.rebuildRoom(); UI.onEngineReady();
        }
        rebuildRoom() {
          const roomId = state.world.room; this.bgImage.setTexture(`room_${roomId}_${self.getLightingKey()}`);
          this.milo.setPosition(state.world.miloX, state.world.miloY).setDepth(state.world.miloY);
          this.npcSprites.forEach((s) => s.destroy()); this.npcSprites = []; this.markerObjs.forEach((m) => m.destroy()); this.markerObjs = [];
          const beat = getNextStoryBeat();
          for (const npc of getActiveNPCsForRoom(roomId)) {
            this.npcSprites.push(this.add.sprite(npc.x, npc.y, `spr_${npc.sprite}`, 0).setOrigin(0.5, 1).setDepth(npc.y));
            if (beat && beat.room === roomId && beat.triggerNpc === npc.id) this.markerObjs.push(this.add.text(npc.x, npc.y - 72, '!', { fontFamily: 'Inter, sans-serif', fontSize: '16px', fontStyle: 'bold', color: '#fffbeb', backgroundColor: '#d97706', padding: { x: 6, y: 2 } }).setOrigin(0.5).setDepth(999));
          }
          if (beat && beat.room === roomId && beat.triggerObj) { const obj = (ROOM_DATA[roomId].interactables || []).find((o) => o.id === beat.triggerObj); if (obj) this.markerObjs.push(this.add.text(obj.x, obj.y - 28, '!', { fontFamily: 'Inter, sans-serif', fontSize: '16px', fontStyle: 'bold', color: '#fffbeb', backgroundColor: '#d97706', padding: { x: 6, y: 2 } }).setOrigin(0.5).setDepth(999)); }
        }
        update(time, delta) {
          if (self.paused) { if (this.milo.anims.isPlaying) this.milo.anims.stop(); return; }
          const dt = Math.min(delta, 50) / 1000; let vx = 0, vy = 0;
          if (this.cursors.left.isDown || this.wasd.A.isDown || self.dpad.left) vx -= 1; if (this.cursors.right.isDown || this.wasd.D.isDown || self.dpad.right) vx += 1;
          if (this.cursors.up.isDown || this.wasd.W.isDown || self.dpad.up) vy -= 1; if (this.cursors.down.isDown || this.wasd.S.isDown || self.dpad.down) vy += 1;
          if (vx !== 0 || vy !== 0) self.walkTarget = null;
          else if (self.walkTarget) { const dx = self.walkTarget.x - state.world.miloX, dy = self.walkTarget.y - state.world.miloY, dist = Math.hypot(dx, dy); if (dist < 6) { self.walkTarget = null; if (self.nearestTarget && Math.hypot(self.nearestTarget.x - state.world.miloX, self.nearestTarget.y - state.world.miloY) < 62) self.triggerInteract(); } else { vx = dx / dist; vy = dy / dist; } }
          if (vx !== 0 || vy !== 0) {
            const len = Math.hypot(vx, vy), nx = state.world.miloX + (vx / len) * 135 * dt, ny = state.world.miloY + (vy / len) * 135 * dt;
            if (self.canStandAt(state.world.room, nx, state.world.miloY)) state.world.miloX = nx; if (self.canStandAt(state.world.room, state.world.miloX, ny)) state.world.miloY = ny;
            const dir = Math.abs(vx) > Math.abs(vy) ? (vx < 0 ? 'left' : 'right') : (vy < 0 ? 'up' : 'down'); state.world.miloFacing = dir;
            this.milo.setPosition(state.world.miloX, state.world.miloY).setDepth(state.world.miloY); this.milo.anims.play(`milo_walk_${dir}`, true);
            this.stepTimer += dt; if (this.stepTimer > 0.28) { this.stepTimer = 0; AudioEngine.playSfx('step'); }
          } else if (this.milo.anims.isPlaying) { this.milo.anims.stop(); this.milo.setFrame(({ down: 0, left: 1, right: 2, up: 3 }[state.world.miloFacing] || 0) * 4); }
          this.markerObjs.forEach((m) => { m.y += Math.sin(time / 220) * 0.15; });
          self.nearestTarget = self.findNearestInteraction(state.world.room, state.world.miloX, state.world.miloY); UI.updateInteractPrompt(self.nearestTarget);
        }
      }
      this.phaserGame = new window.Phaser.Game({ type: window.Phaser.AUTO, width: 640, height: 360, parent: container, backgroundColor: '#1f1b18', pixelArt: true, antialias: false, roundPixels: true, scale: { mode: window.Phaser.Scale.FIT, autoCenter: window.Phaser.Scale.CENTER_BOTH }, scene: [MygalWorldScene] });
    },
    bootCanvasFallback(container) {
      const canvas = document.createElement('canvas'); canvas.width = 640; canvas.height = 360; canvas.style.cssText = 'width:100%;height:100%;object-fit:contain;image-rendering:pixelated;';
      container.appendChild(canvas); const ctx = canvas.getContext('2d'); ctx.imageSmoothingEnabled = false;
      const imgCache = {}; const loadImg = (key, src) => new Promise((res) => { const im = new Image(); im.onload = () => { imgCache[key] = im; res(); }; im.onerror = () => res(); im.src = src; });
      const jobs = []; for (const [rid, periods] of Object.entries(ASSETS.rooms)) for (const [pk, uri] of Object.entries(periods)) jobs.push(loadImg(`room_${rid}_${pk}`, uri)); for (const [cid, uri] of Object.entries(ASSETS.sprites)) jobs.push(loadImg(`spr_${cid}`, uri));
      const downKeys = {}; window.addEventListener('keydown', (e) => { downKeys[e.code] = true; }); window.addEventListener('keyup', (e) => { downKeys[e.code] = false; });
      canvas.addEventListener('pointerdown', (e) => { if (this.paused) return; AudioEngine.init(); const rect = canvas.getBoundingClientRect(); this.walkTarget = { x: ((e.clientX - rect.left) / rect.width) * 640, y: ((e.clientY - rect.top) / rect.height) * 360 }; });
      let frameTick = 0, lastTs = performance.now();
      const loop = (ts) => {
        const dt = Math.min(ts - lastTs, 50) / 1000; lastTs = ts;
        if (!this.paused) {
          let vx = 0, vy = 0; if (downKeys.ArrowLeft || downKeys.KeyA || this.dpad.left) vx -= 1; if (downKeys.ArrowRight || downKeys.KeyD || this.dpad.right) vx += 1; if (downKeys.ArrowUp || downKeys.KeyW || this.dpad.up) vy -= 1; if (downKeys.ArrowDown || downKeys.KeyS || this.dpad.down) vy += 1;
          if (vx !== 0 || vy !== 0) this.walkTarget = null;
          else if (this.walkTarget) { const dx = this.walkTarget.x - state.world.miloX, dy = this.walkTarget.y - state.world.miloY, d = Math.hypot(dx, dy); if (d < 6) { this.walkTarget = null; if (this.nearestTarget && Math.hypot(this.nearestTarget.x - state.world.miloX, this.nearestTarget.y - state.world.miloY) < 62) this.triggerInteract(); } else { vx = dx / d; vy = dy / d; } }
          if (vx !== 0 || vy !== 0) { const len = Math.hypot(vx, vy), nx = state.world.miloX + (vx / len) * 135 * dt, ny = state.world.miloY + (vy / len) * 135 * dt; if (this.canStandAt(state.world.room, nx, state.world.miloY)) state.world.miloX = nx; if (this.canStandAt(state.world.room, state.world.miloX, ny)) state.world.miloY = ny; state.world.miloFacing = Math.abs(vx) > Math.abs(vy) ? (vx < 0 ? 'left' : 'right') : (vy < 0 ? 'up' : 'down'); frameTick += dt * 7; } else frameTick = 0;
          this.nearestTarget = this.findNearestInteraction(state.world.room, state.world.miloX, state.world.miloY); UI.updateInteractPrompt(this.nearestTarget);
        }
        ctx.clearRect(0, 0, 640, 360); const bg = imgCache[`room_${state.world.room}_${this.getLightingKey()}`]; if (bg) ctx.drawImage(bg, 0, 0, 640, 360);
        const actors = getActiveNPCsForRoom(state.world.room).map((n) => ({ ...n, isPlayer: false })); actors.push({ id: 'milo', sprite: 'milo', x: state.world.miloX, y: state.world.miloY, isPlayer: true }); actors.sort((a, b) => a.y - b.y);
        const beat = getNextStoryBeat();
        for (const a of actors) {
          const sheet = imgCache[`spr_${a.sprite}`]; if (!sheet) continue;
          const row = a.isPlayer ? ({ down: 0, left: 1, right: 2, up: 3 }[state.world.miloFacing] || 0) : 0, col = a.isPlayer ? Math.floor(frameTick) % 4 : 0;
          ctx.drawImage(sheet, col * 32, row * 64, 32, 64, Math.round(a.x - 16), Math.round(a.y - 64), 32, 64);
          if (!a.isPlayer && beat && beat.room === state.world.room && beat.triggerNpc === a.id) { ctx.fillStyle = '#d97706'; ctx.fillRect(Math.round(a.x - 9), Math.round(a.y - 82), 18, 18); ctx.fillStyle = '#fffbeb'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('!', a.x, a.y - 69); }
        }
        requestAnimationFrame(loop);
      };
      this.refreshScene = () => {}; Promise.all(jobs).then(() => { UI.onEngineReady(); requestAnimationFrame(loop); });
    },
  };

  const VN = {
    active: false, currentSpeaker: 'narrator', currentExpr: 'neutral', fullText: '', displayedLen: 0, typeTimer: null, autoMode: false, autoTimer: null, pendingChoices: [],
    start(knotId) { WorldManager.paused = true; this.active = true; this.currentSpeaker = 'narrator'; this.currentExpr = 'neutral'; this.pendingChoices = []; document.getElementById('vn-overlay').classList.remove('hidden'); document.getElementById('interact-pill').classList.add('hidden'); InkBridge.startKnot(knotId); this.advance(); },
    close() { this.active = false; clearInterval(this.typeTimer); clearTimeout(this.autoTimer); document.getElementById('vn-overlay').classList.add('hidden'); WorldManager.paused = false; if (WorldManager.refreshScene) WorldManager.refreshScene(); UI.updateHUD(); },
    applyTags(tags) { for (const tg of tags) { const idx = tg.indexOf(':'); if (idx === -1) continue; const k = tg.slice(0, idx).trim(), v = tg.slice(idx + 1).trim(); if (k === 'speaker') this.currentSpeaker = v; else if (k === 'expr') this.currentExpr = v; else if (k === 'sfx') AudioEngine.playSfx(v); else if (k === 'music') AudioEngine.setMusic(v); else if (k === 'effect') applyEffect(v); } },
    advance() {
      if (!this.active) return; clearTimeout(this.autoTimer);
      if (this.displayedLen < this.fullText.length) { clearInterval(this.typeTimer); this.displayedLen = this.fullText.length; document.getElementById('vn-text').textContent = this.fullText; return; }
      if (this.pendingChoices.length > 0) return;
      const step = InkBridge.nextStep(); if (step.tags && step.tags.length) this.applyTags(step.tags);
      if (step.done) { this.close(); return; }
      if (step.choices && step.choices.length > 0) { this.pendingChoices = step.choices; this.renderChoices(step.choices); return; }
      this.renderLine(step.text || '');
    },
    renderLine(text) {
      this.fullText = text; const box = document.getElementById('vn-choices'); box.innerHTML = ''; box.classList.add('hidden');
      const nameEl = document.getElementById('vn-speaker'), portraitEl = document.getElementById('vn-portrait'), cardEl = document.getElementById('vn-card');
      const sp = this.currentSpeaker, spName = t('chars')[sp] || '';
      if (spName) { nameEl.textContent = spName; nameEl.classList.remove('hidden'); } else nameEl.classList.add('hidden');
      cardEl.style.borderTopColor = ({ milo: '#4d7c59', roxy: '#c2417b', lumi_light: '#c9973e', lumi_fire: '#9354b8', mira: '#0f766e', luca: '#2563eb', narrator: '#8c6b48' })[sp] || '#8c6b48';
      const pSet = ASSETS.portraits[sp]; if (pSet) { portraitEl.src = pSet[this.currentExpr] || Object.values(pSet)[0]; portraitEl.classList.remove('hidden'); } else portraitEl.classList.add('hidden');
      state.narrative.backlog.push({ speaker: spName || '—', text }); if (state.narrative.backlog.length > 120) state.narrative.backlog.shift();
      clearInterval(this.typeTimer); const speedMs = { slow: 38, normal: 20, fast: 9, instant: 0 }[meta.settings.textSpeed] ?? 20;
      const textEl = document.getElementById('vn-text');
      if (speedMs === 0) { this.displayedLen = text.length; textEl.textContent = text; this.scheduleAuto(); }
      else { this.displayedLen = 0; textEl.textContent = ''; let tick = 0; this.typeTimer = setInterval(() => { this.displayedLen += 1; textEl.textContent = this.fullText.slice(0, this.displayedLen); if (tick++ % 3 === 0 && sp !== 'narrator') AudioEngine.playBlip(sp); if (this.displayedLen >= this.fullText.length) { clearInterval(this.typeTimer); this.scheduleAuto(); } }, speedMs); }
    },
    scheduleAuto() { if (!this.autoMode || this.pendingChoices.length > 0) return; this.autoTimer = setTimeout(() => { if (this.active && this.autoMode && this.pendingChoices.length === 0) this.advance(); }, 1700); },
    renderChoices(choices) {
      const box = document.getElementById('vn-choices'); box.innerHTML = ''; box.classList.remove('hidden');
      choices.forEach((c, idx) => { const btn = document.createElement('button'); btn.className = 'vn-choice-btn'; btn.textContent = `${idx + 1}. ${c.text}`; btn.addEventListener('click', (e) => { e.stopPropagation(); AudioEngine.playSfx('ui'); this.pendingChoices = []; box.classList.add('hidden'); InkBridge.choose(c.index); this.advance(); }); box.appendChild(btn); });
    },
  };

  function saveToSlot(slotId) { try { localStorage.setItem(STORAGE_KEY_PREFIX + slotId, JSON.stringify({ savedAt: new Date().toLocaleString(), state })); return true; } catch (_) { return false; } }
  function autoSave() { saveToSlot('auto'); }
  function loadFromSlot(slotId) { try { const raw = localStorage.getItem(STORAGE_KEY_PREFIX + slotId); if (!raw) return false; const parsed = JSON.parse(raw); if (!parsed || !parsed.state) return false; state = migrateState(parsed.state); UI.enterGame(false); UI.toast(t('loadedToast')); return true; } catch (_) { return false; } }
  function hasAnySave() { try { return ['auto', '1', '2', '3'].some((k) => Boolean(localStorage.getItem(STORAGE_KEY_PREFIX + k))); } catch (_) { return false; } }

  const UI = {
    activeModal: null,
    init() { this.applyLanguage(); this.bindEvents(); WorldManager.start(); },
    onEngineReady() { const badge = document.getElementById('engine-badge'); if (badge) badge.textContent = t('engineBadge')(WorldManager.usingPhaser, InkBridge.usingInkjs); document.getElementById('btn-continue').classList.toggle('hidden', !hasAnySave()); },
    applyLanguage() {
      const lang = meta.settings.lang; document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'; document.body.classList.toggle('rtl-mode', lang === 'ar');
      const map = { 'title-subtitle': 'subtitle', 'title-tagline': 'tagline', 'btn-new-game': 'newGame', 'btn-continue': 'continueGame', 'btn-title-load': 'loadGame', 'btn-title-endings': 'endings', 'btn-title-settings': 'settings', 'btn-title-lang': 'langToggle', 'hud-phone-lbl': 'hudPhone', 'hud-journal-lbl': 'hudJournal', 'hud-travel-lbl': 'hudTravel', 'hud-save-lbl': 'hudSave', 'hud-menu-lbl': 'hudMenu', 'hud-wait-lbl': 'hudAdvance', 'vn-backlog-btn': 'backlog', 'vn-auto-btn': 'auto' };
      for (const [elId, key] of Object.entries(map)) { const el = document.getElementById(elId); if (el) el.textContent = t(key); }
      const badge = document.getElementById('engine-badge'); if (badge) badge.textContent = t('engineBadge')(WorldManager.usingPhaser, InkBridge.usingInkjs); this.updateHUD();
    },
    toggleLanguage() { meta.settings.lang = meta.settings.lang === 'en' ? 'ar' : 'en'; saveMeta(); this.applyLanguage(); if (this.activeModal) this.renderModalContent(this.activeModal); },
    enterGame(isNew = true) {
      AudioEngine.init(); document.getElementById('title-screen').classList.add('hidden'); document.getElementById('game-hud').classList.remove('hidden'); document.getElementById('mobile-controls').classList.remove('hidden'); this.closeModal();
      if (isNew) { state = createInitialState(); autoSave(); }
      WorldManager.paused = false; const r = ROOM_DATA[state.world.room]; if (r && r.music) AudioEngine.setMusic(r.music); if (WorldManager.refreshScene) WorldManager.refreshScene(); this.updateHUD();
      const beat = getNextStoryBeat(); if (beat && beat.autoStart) VN.start(beat.id);
    },
    updateHUD() {
      document.getElementById('hud-clock').textContent = `${t('act')} ${state.clock.act} • ${t('day')} ${state.clock.day} • ${t('periods')[state.clock.period] || state.clock.period}`;
      document.getElementById('hud-room').textContent = t('rooms')[state.world.room] || state.world.room;
      const needsStrip = document.getElementById('hud-needs');
      if (needsStrip) {
        const nl = t('needs'), rentDue = state.clock.day >= state.economy.rentDueDay;
        const pill = (ico, lbl, val) => `<span class="need-pill ${val <= 20 ? 'need-low' : ''}">${ico} ${lbl} <b>${val}</b></span>`;
        needsStrip.innerHTML = pill('🍽', nl.hunger, state.needs.hunger) + pill('💧', nl.hydration, state.needs.hydration) + pill('🛏', nl.rest, state.needs.rest) + pill('☺', nl.mood, state.needs.mood) + `<span class="need-pill money-pill">💵 <b>$${state.economy.money}</b></span>` + (rentDue ? `<span class="need-pill need-low">📬 ${t('rent').dueBadge}</span>` : '');
      }
      const lumiPill = document.getElementById('hud-lumi-state');
      if (state.facts.lumi_sheltered) { lumiPill.classList.remove('hidden'); lumiPill.textContent = t('lumiBadge')[state.lumi.state]; lumiPill.dataset.state = state.lumi.state; } else lumiPill.classList.add('hidden');
      const unread = document.getElementById('phone-badge'); if (state.phone.unread > 0) { unread.textContent = state.phone.unread; unread.classList.remove('hidden'); } else unread.classList.add('hidden');
      const beat = getNextStoryBeat(); document.getElementById('hud-objective').textContent = t('objectives')[beat ? beat.objKey : 'done'];
    },
    updateInteractPrompt(target) { const pill = document.getElementById('interact-pill'); if (!target || VN.active || this.activeModal) { pill.classList.add('hidden'); return; } pill.classList.remove('hidden'); pill.textContent = `${target.isStory ? '★ ' : ''}${target.label} — ${t('interactHint')}`; },
    toast(msg) { const el = document.getElementById('toast'); el.textContent = msg; el.classList.remove('hidden'); clearTimeout(this._toastTimer); this._toastTimer = setTimeout(() => el.classList.add('hidden'), 2800); },
    openModal(modalId) { AudioEngine.playSfx('ui'); this.activeModal = modalId; WorldManager.paused = true; this.renderModalContent(modalId); document.getElementById('modal-backdrop').classList.remove('hidden'); },
    closeModal() { this.activeModal = null; document.getElementById('modal-backdrop').classList.add('hidden'); if (!VN.active && document.getElementById('title-screen').classList.contains('hidden')) WorldManager.paused = false; },
    renderModalContent(modalId) {
      const panel = document.getElementById('modal-panel'), lang = meta.settings.lang;
      if (modalId === 'travel-modal') {
        const beat = getNextStoryBeat(), dests = ['apartment_living', 'apartment_bedroom', 'apartment_hall', 'campus_courtyard', 'cafe', 'park', 'fast_food_diner', 'corner_mart', 'gift_shop'];
        panel.innerHTML = `<div class="modal-hdr"><h3>🗺 ${t('travelTitle')}</h3><button class="icon-btn" id="m-close">✕</button></div><div class="grid-list">${dests.map((d) => { const here = state.world.room === d, hasEvent = beat && beat.room === d; return `<button class="list-card ${here ? 'active-card' : ''}" data-dest="${d}"><span>${t('rooms')[d]}</span><span class="tag-pill ${hasEvent ? 'tag-story' : ''}">${here ? t('travelHere') : (hasEvent ? '★ ' + t('travelEvent') : '→')}</span></button>`; }).join('')}</div>`;
        panel.querySelectorAll('[data-dest]').forEach((b) => b.addEventListener('click', () => { if (WorldManager.transitionRoom(b.dataset.dest, 320, 290, true)) { AudioEngine.playSfx('door'); this.closeModal(); } }));
      } else if (modalId === 'sleep-modal') {
        const sl = t('sleep'), m = state.needs.mood, precText = m >= 55 ? sl.precisionHigh : (m >= 35 ? sl.precisionMid : sl.precisionLow);
        panel.innerHTML = `<div class="modal-hdr"><h3>🛏 ${sl.title}</h3><button class="icon-btn" id="m-close">✕</button></div><p class="highlight-box" style="margin-bottom:12px;">${t('needs').mood}: <strong>${m}/100</strong> — ${precText}</p><div class="grid-list"><button class="list-card" id="sl-nap"><span>${sl.napBtn}</span><span>→</span></button><button class="list-card active-card" id="sl-morning"><span>${sl.morningBtn}</span><span>☀</span></button></div>`;
        panel.querySelector('#sl-nap').addEventListener('click', () => { addNeed('rest', 35); addNeed('mood', 6); advanceTime(true); autoSave(); this.closeModal(); this.toast(sl.wokeOnTime); });
        panel.querySelector('#sl-morning').addEventListener('click', () => {
          const overslept = state.needs.mood < 35 || (state.needs.mood < 55 && Math.random() < 0.35);
          state.clock.day += 1; state.clock.period = overslept ? 'afternoon' : 'morning';
          addNeed('rest', overslept ? 60 : 78); addNeed('hunger', -18); addNeed('hydration', -18); addNeed('mood', overslept ? -6 : 12);
          if (overslept) { addMemory('mem_overslept'); if (state.promises.some((p) => p.status === 'active')) addMemory('mem_overslept_roxy_date'); if (state.facts.lumi_sheltered) state.lumi.stability = clampStat(state.lumi.stability - 12); }
          syncDynamicMessages(); if (WorldManager.refreshScene) WorldManager.refreshScene(); UI.updateHUD(); autoSave(); this.closeModal(); this.toast(overslept ? sl.overslept : sl.wokeOnTime);
        });
      } else if (modalId === 'kitchen-modal') {
        const k = t('kitchen');
        panel.innerHTML = `<div class="modal-hdr"><h3>🍳 ${k.title}</h3><button class="icon-btn" id="m-close">✕</button></div><p class="muted small" style="margin-bottom:10px;">Groceries: <b>${state.inventory.groceries}</b> • Snacks: <b>${state.inventory.snacks}</b></p><div class="grid-list"><button class="list-card" id="k-cook"><span>${k.cook}</span></button><button class="list-card" id="k-tea"><span>${k.tea}</span></button><button class="list-card" id="k-snack"><span>${k.snack}</span></button></div>`;
        panel.querySelector('#k-cook').addEventListener('click', () => { if (state.inventory.groceries < 1) return this.toast(k.noGroceries); state.inventory.groceries -= 1; addNeed('hunger', 48); addNeed('mood', 12); addMemory('mem_cooked_home'); if (state.facts.lumi_sheltered) state.lumi.stability = clampStat(state.lumi.stability + 8); UI.updateHUD(); this.closeModal(); this.toast(k.cooked); });
        panel.querySelector('#k-tea').addEventListener('click', () => { addNeed('hydration', 42); addNeed('mood', 5); if (state.facts.lumi_sheltered) state.lumi.stability = clampStat(state.lumi.stability + 6); UI.updateHUD(); this.closeModal(); this.toast(k.drankTea); });
        panel.querySelector('#k-snack').addEventListener('click', () => { if (state.inventory.snacks < 1) return this.toast(k.noSnacks); state.inventory.snacks -= 1; addNeed('hunger', 24); addNeed('mood', 10); UI.updateHUD(); this.closeModal(); this.toast(k.ateSnack); });
      } else if (modalId === 'rent-modal') {
        const r = t('rent'), ec = state.economy;
        panel.innerHTML = `<div class="modal-hdr"><h3>📬 ${r.title}</h3><button class="icon-btn" id="m-close">✕</button></div><p class="highlight-box" style="margin-bottom:12px;">${r.due(ec.rentAmount, ec.rentDueDay)}<br>Cash: <strong>$${ec.money}</strong></p><div class="grid-list"><button class="list-card active-card" id="r-pay"><span>${r.payBtn(ec.rentAmount)}</span></button><button class="list-card" id="r-ext"><span>${r.extBtn}</span></button></div>`;
        panel.querySelector('#r-pay').addEventListener('click', () => { if (ec.money < ec.rentAmount) return this.toast(r.notEnough); ec.money -= ec.rentAmount; ec.rentDueDay += 4; ec.rentPaidCount += 1; addNeed('mood', 10); addMemory('mem_rent_paid'); UI.updateHUD(); autoSave(); this.closeModal(); this.toast(r.paidToast); });
        panel.querySelector('#r-ext').addEventListener('click', () => { ec.rentDueDay += 2; addNeed('mood', -8); UI.updateHUD(); autoSave(); this.closeModal(); this.toast(r.extToast); });
      } else if (modalId === 'diner-modal') {
        const sh = t('shops');
        panel.innerHTML = `<div class="modal-hdr"><h3>🍔 ${sh.dinerTitle} ($${state.economy.money})</h3><button class="icon-btn" id="m-close">✕</button></div><div class="grid-list"><button class="list-card" id="d-burger"><span>${sh.items.burger}</span></button><button class="list-card" id="d-soda"><span>${sh.items.soda}</span></button><button class="list-card active-card" id="d-shift"><span>💼 ${sh.dinerShift}</span></button></div>`;
        panel.querySelector('#d-burger').addEventListener('click', () => { if (state.economy.money < 12) return this.toast(sh.noCash); state.economy.money -= 12; addNeed('hunger', 52); addNeed('hydration', 28); addNeed('mood', 8); UI.updateHUD(); this.closeModal(); this.toast(sh.bought); });
        panel.querySelector('#d-soda').addEventListener('click', () => { if (state.economy.money < 5) return this.toast(sh.noCash); state.economy.money -= 5; addNeed('hydration', 40); addNeed('mood', 4); UI.updateHUD(); this.closeModal(); this.toast(sh.bought); });
        panel.querySelector('#d-shift').addEventListener('click', () => { if (!checkNeedGuard('work')) return; state.economy.money += 32; addNeed('rest', -22); addNeed('hydration', -18); addNeed('hunger', -12); advanceTime(true); autoSave(); this.closeModal(); this.toast(sh.shiftDone); });
      } else if (modalId === 'mart-modal') {
        const sh = t('shops');
        panel.innerHTML = `<div class="modal-hdr"><h3>🛒 ${sh.martTitle} ($${state.economy.money})</h3><button class="icon-btn" id="m-close">✕</button></div><div class="grid-list"><button class="list-card" id="m-groc"><span>${sh.items.groceries}</span></button><button class="list-card" id="m-drk"><span>${sh.items.drinks}</span></button><button class="list-card" id="m-snk"><span>${sh.items.snacks}</span></button></div>`;
        const buyStock = (cost, key, qty) => { if (state.economy.money < cost) return this.toast(sh.noCash); state.economy.money -= cost; state.inventory[key] += qty; UI.updateHUD(); this.renderModalContent('mart-modal'); this.toast(sh.bought); };
        panel.querySelector('#m-groc').addEventListener('click', () => buyStock(14, 'groceries', 2));
        panel.querySelector('#m-drk').addEventListener('click', () => buyStock(8, 'drinks', 2));
        panel.querySelector('#m-snk').addEventListener('click', () => buyStock(10, 'snacks', 2));
      } else if (modalId === 'gift-modal') {
        const sh = t('shops'), gifts = [{ id: 'gift_sweater', cost: 32 }, { id: 'gift_hairpin', cost: 28 }, { id: 'gift_coffee', cost: 22 }, { id: 'gift_comic', cost: 18 }];
        panel.innerHTML = `<div class="modal-hdr"><h3>🎁 ${sh.giftTitle} ($${state.economy.money})</h3><button class="icon-btn" id="m-close">✕</button></div><div class="grid-list">${gifts.map((g) => `<button class="list-card" data-gid="${g.id}" data-cost="${g.cost}"><span>${sh.items[g.id]}</span><span>${sh.buy}</span></button>`).join('')}</div>`;
        panel.querySelectorAll('[data-gid]').forEach((b) => b.addEventListener('click', () => { const cost = parseInt(b.dataset.cost, 10); if (state.economy.money < cost) return this.toast(sh.noCash); state.economy.money -= cost; state.inventory.gifts.push(b.dataset.gid); UI.updateHUD(); this.renderModalContent('gift-modal'); this.toast(sh.bought); }));
      } else if (modalId === 'phone-modal') {
        state.phone.unread = 0; this.updateHUD();
        panel.innerHTML = `<div class="modal-hdr"><h3>📱 ${t('phoneTitle')}</h3><button class="icon-btn" id="m-close">✕</button></div><div class="phone-section"><h4>${t('phoneMessages')}</h4>${['roxy', 'mira', 'luca', 'lumi'].map((c) => { const msgs = state.phone.threads[c] || []; if (!msgs.length) return ''; return `<div class="msg-group"><div class="msg-sender">${t('chars')[c === 'lumi' ? 'lumi_light' : c]}</div>${msgs.map((m) => `<div class="msg-bubble">${lang === 'ar' ? m.ar : m.en}</div>`).join('')}</div>`; }).join('')}<h4>${t('phonePromises')}</h4>${state.promises.length ? state.promises.map((p) => `<div class="msg-bubble"><strong>${p.status === 'kept' ? '✓ ' + t('promiseKept') : '• ' + t('promiseActive')}:</strong> ${lang === 'ar' ? p.ar : p.en}</div>`).join('') : `<p class="muted">${t('noPromises')}</p>`}</div>`;
      } else if (modalId === 'journal-modal') {
        const beat = getNextStoryBeat(), bl = t('beliefLabels'), inv = state.inventory, ec = state.economy;
        panel.innerHTML = `<div class="modal-hdr"><h3>📓 ${t('journalTitle')}</h3><button class="icon-btn" id="m-close">✕</button></div><div class="journal-block"><h4>${t('objectiveLabel')}</h4><p class="highlight-box">${t('objectives')[beat ? beat.objKey : 'done']}</p><h4>${t('inventoryLabel')}</h4><p class="msg-bubble">💵 $${ec.money} • ${t('rent').due(ec.rentAmount, ec.rentDueDay)}<br>Groceries: ${inv.groceries} • Drinks: ${inv.drinks} • Snacks: ${inv.snacks} • Gifts: ${inv.gifts.length}</p><h4>${t('truthLabel')}</h4><ul class="clean-list"><li>${t('truthAlien')}</li><li>${t('truthDating')}</li></ul><h4>${t('beliefsLabel')}</h4><ul class="clean-list"><li><strong>${t('chars').mira}:</strong> ${bl[state.beliefs.mira.lumi_relation] || bl.unknown}</li><li><strong>${t('chars').roxy}:</strong> ${bl[state.beliefs.roxy.lumi_relation] || bl.unknown}</li><li><strong>${t('chars').luca}:</strong> ${bl[state.beliefs.luca.lumi_relation] || bl.unknown}</li></ul>${state.memories.length ? `<h4>${t('memoriesLabel')}</h4><p class="muted small">${state.memories.join(', ')}</p>` : ''}</div>`;
      } else if (modalId === 'save-modal') {
        const inTitle = !document.getElementById('title-screen').classList.contains('hidden');
        panel.innerHTML = `<div class="modal-hdr"><h3>💾 ${t('saveTitle')}</h3><button class="icon-btn" id="m-close">✕</button></div><div class="grid-list">${['auto', '1', '2', '3'].map((sid) => { let info = t('emptySlot'), exists = false; try { const raw = localStorage.getItem(STORAGE_KEY_PREFIX + sid); if (raw) { const p = JSON.parse(raw); exists = true; info = `${t('act')} ${p.state.clock.act} • ${t('day')} ${p.state.clock.day} — ${t('rooms')[p.state.world.room]} (${p.savedAt})`; } } catch (_) {} return `<div class="save-row"><div><strong>${sid === 'auto' ? t('autosave') : t('slot') + ' ' + sid}</strong><div class="muted small">${info}</div></div><div class="row-actions">${!inTitle && sid !== 'auto' ? `<button class="sm-btn" data-save="${sid}">${t('saveBtn')}</button>` : ''}${exists ? `<button class="sm-btn primary" data-load="${sid}">${t('loadBtn')}</button>` : ''}</div></div>`; }).join('')}</div>`;
        panel.querySelectorAll('[data-save]').forEach((b) => b.addEventListener('click', () => { saveToSlot(b.dataset.save); this.toast(t('savedToast')); this.renderModalContent('save-modal'); }));
        panel.querySelectorAll('[data-load]').forEach((b) => b.addEventListener('click', () => loadFromSlot(b.dataset.load)));
      } else if (modalId === 'endings-modal') {
        const em = t('endingMeta');
        panel.innerHTML = `<div class="modal-hdr"><h3>★ ${t('endingsTitle')}</h3><button class="icon-btn" id="m-close">✕</button></div><div class="grid-list">${['roxy_romance', 'lumi_romance', 'chosen_family', 'consensual_triad'].map((k) => { const u = meta.unlockedEndings.includes(k); return `<div class="ending-card ${u ? 'unlocked' : ''}"><strong>${u ? '★ ' + em[k].title : '🔒 ???'}</strong><div class="muted small">${u ? em[k].sub : t('lockedEnding')}</div></div>`; }).join('')}</div>`;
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
    bindEvents() {
      document.getElementById('btn-new-game').addEventListener('click', () => this.enterGame(true));
      document.getElementById('btn-continue').addEventListener('click', () => { if (!loadFromSlot('auto')) { if (!loadFromSlot('1')) loadFromSlot('2') || loadFromSlot('3'); } });
      document.getElementById('btn-title-load').addEventListener('click', () => this.openModal('save-modal'));
      document.getElementById('btn-title-endings').addEventListener('click', () => this.openModal('endings-modal'));
      document.getElementById('btn-title-settings').addEventListener('click', () => this.openModal('settings-modal'));
      document.getElementById('btn-title-lang').addEventListener('click', () => this.toggleLanguage());
      document.getElementById('hud-phone-btn').addEventListener('click', () => this.openModal('phone-modal'));
      document.getElementById('hud-journal-btn').addEventListener('click', () => this.openModal('journal-modal'));
      document.getElementById('hud-travel-btn').addEventListener('click', () => this.openModal('travel-modal'));
      document.getElementById('hud-save-btn').addEventListener('click', () => this.openModal('save-modal'));
      document.getElementById('hud-menu-btn').addEventListener('click', () => this.openModal('settings-modal'));
      document.getElementById('hud-wait-btn').addEventListener('click', () => { AudioEngine.playSfx('ui'); advanceTime(); });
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
