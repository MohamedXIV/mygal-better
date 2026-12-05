import { isContextualSms, startContextualSms } from './contextual-sms.js';
import { readChannelAvailability, readCharacterActivity } from '../characters/presence.js';
import { readRoxyKnockWillingness, readMiraKnockWillingness } from '../characters/communication-willingness.js';
import { initiateRepeatableSms } from './repeatable-sms.js';
import { canInitiateDigitalContact } from './coordination.js';
export { deliverPendingPhoneReplies } from './contextual-sms.js';
import { recordEvent } from '../narrative/social-memory.js';
import { clampStat, addNeed } from '../simulation/effects.js';

function addPhoneMsg(state, contact, id, en, ar) {
  const arr = state.phone.threads[contact];
  if (!arr || arr.some((m) => m.id === id)) return false;
  arr.push({ id, from: contact, en, ar });
  state.phone.unread += 1;
  return true;
}

export function syncStoryPhoneMessages(state) {
  let added = 0;
  const send = (...args) => { if (addPhoneMsg(state, ...args)) added++; };
  const done = (id) => state.narrative.completedEvents.includes(id);
  if (done('a2_4_mira_leaves')) {
    const alreadySent = state.phone.threads.mira.some(m => m.id === 'm2_alien' || m.id === 'm2_norm');
    if (!alreadySent && state.beliefs.mira.knows_alien) send('mira', 'm2_alien', "Made it to Mom's! Lasagna smells incredible. Tell my favorite secret alien I miss her already!", 'وصلت لبيت أمي! رائحة اللازانيا مذهلة. أخبر فضائيتي السرية المفضلة أنني أشتاق لها بالفعل!');
    else if (!alreadySent) send('mira', 'm2_norm', "Made it to Mom's! Tell Lumi I'll send you that waffle recipe for her tonight!", 'وصلت لبيت أمي! أخبر لومي أنني سأرسل لك وصفة الوافل من أجلها الليلة!');
    send('roxy', 'r2', 'Flight landed early! Heading to your apartment soon. Hope the couch is free 😘', 'وصلت طائرتي مبكرًا! قادمة إلى شقتك قريبًا. أتمنى أن تكون الأريكة فارغة 😘');
  }
  if (done('a3_1_roxy_returns')) {
    send('luca', 'l2',
      state.beliefs.luca.knows_alien ? 'Heard Roxy is back. Stay calm, keep the story simple, and text me if you need backup.' : 'Heard Roxy is back. Everything okay at your place?',
      state.beliefs.luca.knows_alien ? 'سمعت أن روكسي عادت. حافظ على هدوئك، وراسلني إن احتجت مساندة.' : 'سمعت إن روكسي رجعت. كل حاجة تمام عندك؟'
    );
  }
  if (done('a3_4_conflicting_claims')) send('roxy', 'r3', "Meet me at the Neighborhood Café when you're ready. I actually want to talk—without shouting.", 'قابلني في مقهى الحي عندما تكون مستعدًا. أريد التحدث بصدق—دون صراخ.');
  return added;
}

// Original authored prompts have stable IDs and one-shot choice effects.
export function sendPhoneInitiative(state, present, eligible = () => true) {
  // Off-room interactive phone initiatives (strictly timeline-safe!)
  if (eligible('roxy') && !present.has('roxy') && canInitiateDigitalContact(state,'roxy') && state.facts.roxy_away && !state.phone.threads.roxy.some((m) => m.id === 'r_init1')) {
    state.phone.threads.roxy.push({
      id: 'r_init1', from: 'roxy', at: (state.clock.day-1)*1440+state.clock.minutes,
      en: 'I’ve got a quiet minute on this trip. Tell me honestly—what are you up to right now, Milo?',
      ar: 'عندي دقيقة هادية في الرحلة. قول لي بصراحة، بتعمل إيه دلوقتي يا ميلو؟',
      replies: [
        { id: 'ri1_a', en: 'Thinking of you & keeping the apartment tidy!', ar: 'أفكر فيكِ وأحافظ على ترتيب الشقة!', eff: 'roxy_pos' },
        { id: 'ri1_b', en: 'Working hard for rent money!', ar: 'أعمل بجد لجمع مال الإيجار!', eff: 'roxy_trust' },
      ],
    });
    state.phone.unread += 1; return true;
  } else if (eligible('mira') && !present.has('mira') && canInitiateDigitalContact(state,'mira') && state.facts.mira_voluntarily_left && !state.phone.threads.mira.some((m) => m.id === 'm_init1')) {
    state.phone.threads.mira.push({
      id: 'm_init1', from: 'mira', at: (state.clock.day-1)*1440+state.clock.minutes,
      en: 'Hey bro! Mom made extra pasta—are you actually eating real meals or surviving on toast again?',
      ar: 'أهلًا يا أخي! أمي أعدّت معكرونة إضافية—هل تأكل وجبات حقيقية أم تعيش على التوست مجددًا؟',
      replies: [
        { id: 'mi1_a', en: 'Cooking real meals like a pro, promise!', ar: 'أطبخ وجبات حقيقية باحتراف، أعدكِ!', eff: 'mira_pos' },
        { id: 'mi1_b', en: 'Save me a plate, I miss home food!', ar: 'احفظي لي طبقًا، اشتقت لأكل البيت!', eff: 'mira_pos' },
      ],
    });
    state.phone.unread += 1; return true;
  }
  return false;
}

export function syncPhoneOutreach(state) {
  if (state.world.activePov!=='milo'||!state.narrative.completedEvents.includes('a1_1_ordinary_day')) return 0;
  const present=new Set(['roxy','mira'].filter(actor=>readCharacterActivity(state,actor).location===state.world.room));
  const eligible=actor=>readChannelAvailability(state,actor,'sms')==='available' &&
    (actor==='roxy'?readRoxyKnockWillingness(state):readMiraKnockWillingness(state)).willing;
  const prompted=sendPhoneInitiative(state,present,eligible);
  return prompted ? 1 : initiateRepeatableSms(state);
}

export function replyToPhoneMessage(state, c, mid, rid) {
  if (state.world.activePov!=='milo' || !['roxy','mira','luca'].includes(c) || !Object.hasOwn(state.phone.threads,c) || !Array.isArray(state.phone.threads[c])) return false;
  const orig = state.phone.threads[c].find((x) => x.id === mid);
  const rp = orig && orig.replies ? orig.replies.find((x) => x.id === rid) : null;
  if (!rp || Object.hasOwn(state.phone.replied, mid)) return false;
  const delayed = isContextualSms(c, mid);
  if (delayed && !startContextualSms(state, orig, rp)) return false;
  state.phone.replied[mid] = rid;
  // For delayed texts, sending is not evidence that the recipient read it.
  recordEvent(state.socialMemory, {
    id: `phone-reply:${mid}`, kind: delayed ? 'sms_sent' : 'sms_exchange', day: state.clock.day, minute: state.clock.minutes,
    location: state.world.room, actor: 'milo', participants: ['milo', c], witnesses: delayed ? ['milo'] : ['milo', c], assertion: null,
  });
  state.phone.threads[c].push({ id: mid + '_m', from: 'milo', en: rp.en, ar: rp.ar });
  if (!delayed) state.phone.threads[c].push({ id: mid + '_r', from: c, en: rp.replyEn, ar: rp.replyAr });
  if (rp.eff === 'roxy_pos') { state.relationships.roxy.affection = clampStat(state.relationships.roxy.affection + 6); addNeed(state, 'mood', 6); }
  else if (rp.eff === 'roxy_trust') { state.relationships.roxy.trust = clampStat(state.relationships.roxy.trust + 6); addNeed(state, 'mood', 5); }
  else if (rp.eff === 'luca_pos') { state.relationships.luca.loyalty = clampStat(state.relationships.luca.loyalty + 6); addNeed(state, 'mood', 5); }
  else if (rp.eff === 'mira_pos') { state.relationships.mira.closeness = clampStat(state.relationships.mira.closeness + 6); addNeed(state, 'mood', 6); }
  return true;
}
