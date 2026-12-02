export const SHOPKEEPERS = {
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

export function ensureClerkState(state, cid) {
  if (!state.npcSocial || typeof state.npcSocial !== 'object' || Array.isArray(state.npcSocial)) state.npcSocial = {};
  if (!Object.hasOwn(state.npcSocial,cid) || !state.npcSocial[cid] || typeof state.npcSocial[cid] !== 'object' || Array.isArray(state.npcSocial[cid])) {
    const def = SHOPKEEPERS[cid] || {};
    state.npcSocial[cid] = { affinity: 10, mood: def.defaultMood || 'relaxed', chatsToday: 0, lastChatDay: 0, lastLineIdx: {}, treatedDay: 0 };
  }
  const cs = state.npcSocial[cid];
  for (const [key,value] of Object.entries({ affinity:10, chatsToday:0, lastChatDay:0, treatedDay:0 })) {
    if (!Number.isFinite(cs[key])) cs[key] = value;
  }
  if (typeof cs.mood !== 'string') cs.mood = SHOPKEEPERS[cid]?.defaultMood || 'relaxed';
  if (!cs.lastLineIdx || typeof cs.lastLineIdx !== 'object' || Array.isArray(cs.lastLineIdx)) cs.lastLineIdx = {};
  if (cs.lastChatDay !== state.clock.day) { cs.chatsToday = 0; cs.lastChatDay = state.clock.day; }
  return cs;
}

export function getClerkTier(aff, lang = 'en') {
  const ar = lang === 'ar';
  if (aff >= 85) return { id: 'confidant', label: ar ? 'صديق مقرب' : 'Confidant', discount: 0.20, freeTreat: true };
  if (aff >= 55) return { id: 'friend', label: ar ? 'صديق' : 'Friend', discount: 0.15, freeTreat: true };
  if (aff >= 25) return { id: 'regular', label: ar ? 'زبون دائم' : 'Regular', discount: 0.15, freeTreat: false };
  return { id: 'stranger', label: ar ? 'معرفة جديدة' : 'New Face', discount: 0, freeTreat: false };
}

