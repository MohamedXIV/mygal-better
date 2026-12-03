import { hasRoxyKnockSession } from './contextual-knock.js';
import { ensureComputerState } from '../computer/state.js';
import { clampStat, addNeed } from '../simulation/effects.js';
import { formatClockTime, ensureClockMinutes } from '../simulation/clock.js';

export function handleMessengerRollover(state) {
  const or = ensureComputerState(state);
  const rx = or.chats && or.chats.roxy;
  if (rx && !hasRoxyKnockSession(state) && rx.unread > 0 && state.clock.day > (rx.lastSentDay || 1)) {
    // Leaving Roxy unread overnight gently raises suspicion & sends a sharp-playful follow-up!
    state.relationships.roxy.suspicion = clampStat((state.relationships.roxy.suspicion || 0) + 5);
    rx.unread += 1;
    rx.lastSentDay = state.clock.day;
    rx.msgs.push({
      from: 'them', time: formatClockTime(ensureClockMinutes(state), 'en'),
      en: 'Left me on read all day, Milo? Cute. Seriously though, is everything okay over there?',
      ar: 'سيبت رسالتي من غير رد اليوم كله يا Milo؟ ماشي... بس بجد كل حاجة تمام عندك؟',
    });
  }
}

export const LEGACY_MESSENGER_REPLIES = {
  roxy: [
    { tone: 'warm',    en: 'Missed you too! Sending a warm virtual hug — call me tonight.', ar: 'وحشتيني بجد! كل حاجة تمام — هكلمك بالليل نحكي براحتنا.',
      fx: (state) => { state.relationships.roxy.affection = clampStat(state.relationships.roxy.affection + 5); state.relationships.roxy.trust = clampStat(state.relationships.roxy.trust + 4); state.relationships.roxy.suspicion = clampStat(state.relationships.roxy.suspicion - 4); },
      backEn: 'Okay fine, that actually made me smile. Don’t stay up too late without me ❤️', backAr: 'خلاص ماشي، ضحكتني فعلاً. ما تسهرش متأخر من غيري ❤️' },
    { tone: 'playful', en: 'Awake before 9 AM! Put it in the Alderbrook Chronicle.', ar: 'صاحي بدري قبل 9! دي لازم تنزل في جريدة Alderbrook.',
      fx: (state) => { state.relationships.roxy.affection = clampStat(state.relationships.roxy.affection + 3); addNeed(state, 'mood', 4); },
      backEn: 'Haha I’ll believe it when I see it, Moretti. Text me later!', backAr: 'ههه هصدّق لما أشوف بعيني يا Moretti. ابعتلي تاني بعدين!' },
    { tone: 'avoid',   en: 'Super busy rn, catch you later.', ar: 'مشغول شوية دلوقتي، هكلمك بعدين.',
      fx: (state) => { state.relationships.roxy.suspicion = clampStat(state.relationships.roxy.suspicion + 5); },
      backEn: '"Busy"? Right. Sure, Milo. Talk whenever you have time.', backAr: '«مشغول»؟ تمام يا Milo. ابقى كلمني لما تفضى.' },
  ],
  luca: [
    { tone: 'warm',    en: 'Appreciate the tip man — let’s grab coffee or diner food soon.', ar: 'تسلم يا صاحبي — خلينا نتقابل في المقهى أو المطعم قريب.',
      fx: (state) => { state.relationships.luca.loyalty = clampStat(state.relationships.luca.loyalty + 4); state.relationships.luca.trust = clampStat(state.relationships.luca.trust + 4); },
      backEn: 'Count me in! Marco’s grill burgers never miss.', backAr: 'أكيد! برجر Marco على الجريل ما يتفوّتش.' },
    { tone: 'playful', en: 'Look at you giving financial advice like a responsible adult.', ar: 'إيه النصايح المالية دي يا أستاذ Luca!',
      fx: (state) => { state.relationships.luca.loyalty = clampStat(state.relationships.luca.loyalty + 3); addNeed(state, 'mood', 4); },
      backEn: 'Someone in this friendship has to keep a budget, Milo 😂', backAr: 'لازم واحد فينا يمسك الميزانية يا Milo 😂' },
  ],
  mira: [
    { tone: 'warm',    en: 'Deal! Extra crispy fries next time I stop by the Diner.', ar: 'اتفقنا! بطاطس زيادة المرة الجاية اللي أعدّي فيها على المطعم.',
      fx: (state) => { state.relationships.mira.closeness = clampStat(state.relationships.mira.closeness + 5); addNeed(state, 'mood', 4); },
      backEn: 'YES!! Best brother status officially renewed 🍟✨', backAr: 'أيوة كده!! لقب أحسن أخ كبير اتجدد رسميًا 🍟✨' },
    { tone: 'playful', en: 'Only if you show me those Alderbrook photos first!', ar: 'بشرط توريني صور Alderbrook اللي صورتيها الأول!',
      fx: (state) => { state.relationships.mira.closeness = clampStat(state.relationships.mira.closeness + 3); state.relationships.mira.trust = clampStat(state.relationships.mira.trust + 3); },
      backEn: 'Fair trade! Wait till you see the sunset park shot!', backAr: 'صفقة عادلة! استنى تشوف لقطة الحديقة وقت الغروب!' },
  ],
};


// F0 legacy compatibility: immediate one-shot replies. N1 will replace this.
export function sendLegacyMessengerReply(state, buddy, index, advanceMinutes) {
  if (!Object.hasOwn(LEGACY_MESSENGER_REPLIES,buddy) || !Number.isInteger(index)) return false;
  const reply = LEGACY_MESSENGER_REPLIES[buddy][index];
  if (!reply) return false;
  const ch = ensureComputerState(state).chats[buddy];
  ch.msgs.push({ from:'me', time:formatClockTime(ensureClockMinutes(state),'en'), en:reply.en, ar:reply.ar });
  reply.fx?.(state);
  advanceMinutes(5,{ skipDecay:true, skipClosingCheck:true });
  ch.msgs.push({ from:'them', time:formatClockTime(ensureClockMinutes(state),'en'), en:reply.backEn, ar:reply.backAr });
  ch.lastSentDay = state.clock.day;
  return true;
}
export function acknowledgeMessengerThread(state, buddy) {
  const chats = ensureComputerState(state).chats;
  if (!Object.hasOwn(chats,buddy)) return false;
  chats[buddy].unread = 0;
  return true;
}
export function cycleMessengerStatus(state) {
  const computer = ensureComputerState(state), statuses = ['online','away','busy'];
  computer.status = statuses[(statuses.indexOf(computer.status)+1)%statuses.length];
  return computer.status;
}
