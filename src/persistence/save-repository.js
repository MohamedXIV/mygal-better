import { migrateState, SAVE_SCHEMA } from '../simulation/state.js';

export const SAVE_SLOTS = Object.freeze(['auto', '1', '2', '3']);
const STORAGE_KEY_PREFIX = 'mygal_save_v2_';
const META_KEY = 'mygal_meta_v1';

function defaultMeta() {
  return {
    unlockedEndings: [],
    settings: { lang: 'en', textSpeed: 'normal', musicVol: 0.45, sfxVol: 0.7, voiceBlips: true },
  };
}

// Resolve the storage lazily, since accessing browser localStorage can throw.
// The adapter accepts any storage implementing getItem/setItem.
export function createSaveRepository(getStorage, timestamp = () => new Date().toLocaleString()) {
  function readSlot(slotId) {
    try {
      const raw = getStorage().getItem(STORAGE_KEY_PREFIX + slotId);
      const parsed = raw ? JSON.parse(raw) : null;
      return parsed?.state?.schema === SAVE_SCHEMA ? parsed : null;
    } catch (_) { return null; }
  }

  return {
    readSlot,
    readState(slotId) {
      try {
        const parsed = readSlot(slotId);
        return parsed && parsed.state ? migrateState(parsed.state) : null;
      } catch (_) { return null; }
    },
    readGame(slotId) {
      try {
        const parsed = readSlot(slotId);
        if (!parsed?.state) return null;
        return { state: migrateState(parsed.state), scene: parsed.scene ?? null };
      } catch (_) { return null; }
    },
    saveSlot(slotId, state, scene = null) {
      try {
        if (state?.schema !== SAVE_SCHEMA) return false;
        getStorage().setItem(STORAGE_KEY_PREFIX + slotId, JSON.stringify({ savedAt: timestamp(), state, ...(scene === null ? {} : { scene }) }));
        return true;
      } catch (_) { return false; }
    },
    hasAnySave() {
      try {
        return SAVE_SLOTS.some(slot => Boolean(readSlot(slot)));
      } catch (_) { return false; }
    },
    loadMeta() {
      try {
        const raw = getStorage().getItem(META_KEY);
        if (raw) return JSON.parse(raw);
      } catch (_) {}
      return defaultMeta();
    },
    saveMeta(meta) {
      try {
        getStorage().setItem(META_KEY, JSON.stringify(meta));
        return true;
      } catch (_) { return false; }
    },
  };
}
