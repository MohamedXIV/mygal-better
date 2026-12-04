import { createStoryletState, restoreStorylets } from '../narrative/storylet-director.js';
import { restoreConversations } from '../narrative/conversation-session.js';
import { restoreLumiActivityPlan } from '../characters/activity-planner.js';
import { createSocialMemory, restoreSocialMemory } from '../narrative/social-memory.js';

// Pure state domain: no browser, renderer, storage, or global mutable state.
export function createInitialState() {
  return {
    schema: 'mygal.save.v3',
    socialMemory: createSocialMemory(),
    conversations: [],
    lumiActivityPlan: null,
    storylets: createStoryletState(),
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

export function migrateState(loaded) {
  if (!loaded || typeof loaded !== 'object' || Array.isArray(loaded)) throw new TypeError('Invalid save state');
  const base = createInitialState();
  const s = mergeSaveDefaults(base, loaded);
  s.schema = base.schema;
  s.socialMemory = restoreSocialMemory(loaded.socialMemory);
  s.conversations = restoreConversations(loaded.conversations);
  s.storylets = restoreStorylets(loaded.storylets);
  // Phone threads belong only to registered human contacts in this schema.
  for (const id of Object.keys(s.phone.threads)) if (!Object.hasOwn(base.phone.threads,id)) delete s.phone.threads[id];
  delete s.orion;
  if (s.maxos?.chats && typeof s.maxos.chats === 'object') delete s.maxos.chats.lumi;
  // Old saves used a day period rather than minutes. Preserve their time of day.
  if (!Number.isFinite(loaded.clock?.minutes)) {
    const minutesByPeriod = { morning: 510, afternoon: 810, evening: 1080, night: 1290 };
    s.clock.minutes = minutesByPeriod[s.clock.period] ?? base.clock.minutes;
  }
  s.clock.minutes = ((Math.round(s.clock.minutes) % 1440) + 1440) % 1440;
  s.clock.period = periodFromMinutes(s.clock.minutes);
  s.lumiActivityPlan=restoreLumiActivityPlan(loaded.lumiActivityPlan,s.clock);
  if (!['light', 'flicker', 'fire'].includes(s.lumi.state)) s.lumi.state = base.lumi.state;
  // Objective facts are invariant; character cover stories remain in beliefs.
  s.facts.lumi_species = base.facts.lumi_species;
  s.facts.lumi_relation_to_milo = base.facts.lumi_relation_to_milo;
  return s;
}

export function periodFromMinutes(mins) {
  const m = ((mins % 1440) + 1440) % 1440;
  if (m >= 360 && m < 720) return 'morning';
  if (m >= 720 && m < 1020) return 'afternoon';
  if (m >= 1020 && m < 1200) return 'evening';
  return 'night';
}

