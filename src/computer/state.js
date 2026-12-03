function createComputerState() {
  return {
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
          msgs: [{ from: 'them', time: '08:20', en: 'Yo Milo, if rent gets tight check GigBoard on MaxOS or pick up a shift on Main St.', ar: 'يا Milo، لو الإيجار ضاغط عليك شوف بوابة GigBoard على MaxOS أو خد وردية في الشارع الرئيسي.' }],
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

function createVirtualMachine() {
  return {
      booted: false,
      wallpaper: 'petrol',
      hw: { cpu: 'Orion Core-M 1.8GHz', ramMB: 512, diskGB: 40, net: '512 Kbps DSL', os: 'MaxOS 6.0 (Build 6042)' },
      fs: {
        'C:/Users/Milo/Desktop/rent_note.txt': 'Alderbrook Apt #2B — Monthly Rent Reminder\nDue every 7 days ($120).\nNote: Check GigBoard on Horizon or pick up shifts on Main St.',
        'C:/Users/Milo/Documents/freelance_brief.txt': 'CLIENT BRIEF — ALDERBROOK LOCAL PRESS\nNeed clean seasonal menu flyer for Neighborhood Cafe.\nDeliver via http://gigboard.local',
        'C:/Users/Milo/Documents/mira_list.txt': 'Stuff Mira asked to do while visiting:\n1. Fries & shakes at Fast-Food Diner\n2. Sunset photos at University Park\n3. Late-night steamed buns at Corner Mini-Mart',
        'C:/System/kernel.cfg': 'MAXOS_KERNEL=6.0.42\nMEM_PAGING=ENABLED\nWINDOW_MANAGER=MAXOS_WM_2006\nLOCALE=EN_AR_UTF8',
      },
      mail: [
        { id: 'm1', from: 'Alderbrook Property Mgmt <billing@alderbrook-apts.local>', subj: 'Rent Statement — Apt 2B', date: 'Day 1, 07:45', read: false,
          body: 'Hello Milo Moretti,\n\nThis is a courtesy notice that rent ($120) is due at the end of the week. Payments are processed automatically from your account balance.\n\n— Alderbrook Property Management' },
        { id: 'm2', from: 'Alderbrook Local Press <jobs@gigboard.local>', subj: 'New Freelance Brief Available', date: 'Day 1, 08:10', read: false,
          body: 'Hi Milo,\n\nWe posted a new Café Seasonal Menu Flyer contract on http://gigboard.local. Open Horizon Browser to review specs and submit your work.' },
        { id: 'm3', from: 'Mira Moretti <mira@moretti.local>', subj: 'Do NOT forget!!', date: 'Day 1, 08:02', read: true,
          body: 'Hey big bro!! Just checking if PostDesk still works on your ancient 512MB PC haha. Upgrade your RAM sometime!! 📷' },
      ],
  };
}


// Canonical MaxOS namespace; older development saves are not supported.
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
function fillDefaults(value, defaults) {
  if (Array.isArray(defaults)) return Array.isArray(value) ? value : defaults;
  if (record(defaults)) {
    const out = record(value) ? value : {};
    for (const [key, fallback] of Object.entries(defaults)) {
      out[key] = fillDefaults(Object.hasOwn(out,key) ? out[key] : undefined, fallback);
    }
    return out;
  }
  return typeof value === typeof defaults && (typeof value !== 'number' || Number.isFinite(value)) ? value : defaults;
}
export function ensureComputerState(state) {
  state.maxos = fillDefaults(state.maxos, createComputerState());
  // A malformed or hand-edited state must not register Lumi as a buddy.
  delete state.maxos.chats.lumi;
  return state.maxos;
}
export function ensureVirtualMachine(state) {
  const computer = ensureComputerState(state);
  computer.vm = fillDefaults(computer.vm, createVirtualMachine());
  return computer.vm;
}
export function readVirtualFile(vm, path) {
  return Object.hasOwn(vm.fs,path) && typeof vm.fs[path] === 'string' ? vm.fs[path] : '';
}
export function writeVirtualFile(vm, path, text) {
  if (typeof path !== 'string' || !path.startsWith('C:/') || typeof text !== 'string') return false;
  vm.fs[path] = text;
  return true;
}
export function openMail(vm, id) {
  const message = vm.mail.find(m => m?.id === id) || vm.mail.find(m => m && typeof m.id === 'string');
  if (!message) return null;
  message.read = true;
  return message;
}
export function setWallpaper(vm, id) {
  if (!['petrol','olive','slate'].includes(id)) return false;
  vm.wallpaper = id;
  return true;
}
