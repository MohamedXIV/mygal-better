export const TOWN_NAME = 'Alderbrook';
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

const GARDEN_RAIN = { id: 'rain', icon: '🌧️', en: 'Rain', ar: 'مطر' };

export function getTodayWeather(state) {
  const arrivalDay = state.narrative.lumiArrivalDay;
  if (arrivalDay === 0 || arrivalDay === state.clock.day) return GARDEN_RAIN;
  return WEATHER_CYCLE[(Math.max(1, state.clock.day) - 1) % WEATHER_CYCLE.length];
}
export function getTodayNewspaper(state) {
  return NEWSPAPER_ISSUES[(Math.max(1, state.clock.day) - 1) % NEWSPAPER_ISSUES.length];
}
export function getFeaturedTvChannel(state) {
  return TV_CHANNELS[(Math.max(1, state.clock.day) + ['morning', 'afternoon', 'evening', 'night'].indexOf(state.clock.period)) % TV_CHANNELS.length];
}

