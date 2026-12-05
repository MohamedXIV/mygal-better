import entries from './illustration-catalog.json' with { type: 'json' };

const token = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const knotId = /^[a-z][a-z0-9_]*$/;
const fields = new Set(['knot', 'scene', 'mode', 'pov', 'knowledge', 'entryMs', 'exitMs', 'minimumMs', 'skippable']);
const validDuration = value => Number.isInteger(value) && value >= 0 && value <= 10000;

export function validateIllustrationCatalog(catalog) {
  if (!catalog || typeof catalog !== 'object' || Array.isArray(catalog)) throw new Error('Invalid illustration catalog');
  return Object.freeze(Object.fromEntries(Object.entries(catalog).map(([id, authored]) => {
    if (!authored || typeof authored !== 'object' || Object.keys(authored).some(key => !fields.has(key))) {
      throw new Error('Invalid illustration fields: ' + id);
    }
    const entry = {
      scene: authored.knot, pov: 'milo', knowledge: null, entryMs: 180, exitMs: 150,
      minimumMs: 450, skippable: true, ...authored,
    };
    if (!token.test(id) || typeof entry.knot !== 'string' || !knotId.test(entry.knot) ||
        typeof entry.scene !== 'string' || !knotId.test(entry.scene) ||
        !['dialogue', 'fullscreen'].includes(entry.mode) || !['milo', 'mira'].includes(entry.pov) ||
        ![null, 'knows_alien'].includes(entry.knowledge) || typeof entry.skippable !== 'boolean' ||
        ![entry.entryMs, entry.exitMs, entry.minimumMs].every(validDuration)) {
      throw new Error('Invalid illustration entry: ' + id);
    }
    return [id, Object.freeze(entry)];
  })));
}

export const ILLUSTRATIONS = validateIllustrationCatalog(entries);

export function illustrationAllowed(entry, scene, state) {
  const pov = state.world.activePov;
  return entry?.scene === scene && entry.pov === pov &&
    (entry.knowledge === null || state.beliefs[pov]?.[entry.knowledge] === true);
}
