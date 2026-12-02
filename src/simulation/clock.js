// Browser-independent clock operations; rollover notifications are runtime-owned.
export function ensureClockMinutes(state) {
  if (typeof state.clock.minutes !== 'number' || Number.isNaN(state.clock.minutes)) {
    const defaults = { morning: 510, afternoon: 810, evening: 1080, night: 1290 };
    state.clock.minutes = defaults[state.clock.period] ?? 510;
  }
  state.clock.minutes = ((Math.round(state.clock.minutes) % 1440) + 1440) % 1440;
  return state.clock.minutes;
}

export function formatClockTime(mins, lang = 'en') {
  const m = ((Math.round(mins) % 1440) + 1440) % 1440;
  const h24 = Math.floor(m / 60);
  const mm = String(m % 60).padStart(2, '0');
  const isPm = h24 >= 12;
  const h12 = (h24 % 12) || 12;
  const suf = lang === 'ar' ? (isPm ? 'م' : 'ص') : (isPm ? 'PM' : 'AM');
  return `${String(h12).padStart(2, '0')}:${mm} ${suf}`;
}

export function getLightingPeriod(state) {
  const m = ensureClockMinutes(state);
  if (m >= 360 && m < 1020) return 'day';
  if (m >= 1020 && m < 1200) return 'dusk';
  return 'night';
}

// Leave period synchronization to the caller, after the legacy rollover callback.
export function advanceClock(state, deltaMins) {
  const cur = ensureClockMinutes(state);
  const total = cur + Math.max(0, Math.round(deltaMins));
  const daysAdded = Math.floor(total / 1440);
  state.clock.minutes = ((total % 1440) + 1440) % 1440;
  if (daysAdded > 0) state.clock.day += daysAdded;
  return daysAdded;
}
