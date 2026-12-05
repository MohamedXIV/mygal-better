import { ILLUSTRATIONS, illustrationAllowed } from '../narrative/illustration-catalog.js';

// The view owns image loading and animation. The player owns cue order, input
// gating and the checkpoint. No timer invokes a gameplay effect.
export function createIllustrationPlayer({ view, assetFor, stateFor, onChange, now }) {
  let seen = new Set(), active = null, exiting = null;

  function reset() {
    view.reset();
    seen = new Set();
    active = null;
    exiting = null;
  }

  function play(id, scene) {
    const entry = ILLUSTRATIONS[id];
    if (!illustrationAllowed(entry, scene, stateFor())) return false;
    const asset = assetFor(id);
    if (!asset) return false;
    const cue = { id, entry, readyAt: Infinity };
    active = cue;
    view.load(asset, ready => {
      if (active !== cue) return;
      if (!ready || !illustrationAllowed(entry, scene, stateFor())) {
        active = null;
        view.reset();
        onChange();
        return;
      }
      cue.readyAt = now() + entry.entryMs + entry.minimumMs;
      view.show(id, entry);
    }, entry);
    return true;
  }

  function dismiss(exitMs, then) {
    active = null;
    const departure = {};
    exiting = departure;
    view.hide(exitMs, () => {
      if (exiting !== departure) return;
      exiting = null;
      then?.();
    });
    onChange();
  }

  return {
    reset,
    get mode() { return active?.entry.mode ?? null; },
    get busy() { return Boolean(active || exiting); },
    get blocked() { return Boolean(exiting || (active && now() < active.readyAt)); },
    cue(id, scene) {
      if (seen.has(id) || active || exiting || !illustrationAllowed(ILLUSTRATIONS[id], scene, stateFor())) return false;
      seen.add(id);
      return play(id, scene);
    },
    advance(automatic = false, then) {
      if (!active) return Boolean(exiting);
      if ((automatic && active.entry.mode === 'fullscreen') || now() < active.readyAt) return true;
      const { mode, exitMs } = active.entry;
      dismiss(exitMs, mode === 'dialogue' ? then : undefined);
      return true;
    },
    skip() {
      if (!active?.entry.skippable) return false;
      dismiss(active.entry.exitMs);
      return true;
    },
    snapshot() {
      return seen.size ? { seen: [...seen], active: active?.id ?? null } : undefined;
    },
    restore(saved, scene) {
      reset();
      if (!saved) return;
      seen = new Set(saved.seen);
      if (saved.active) play(saved.active, scene);
    },
  };
}
