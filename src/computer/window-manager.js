import { COMPUTER_APPS, getUsedRamMB, getCpuPct } from './apps.js';

const DEFAULT_APP_STATE = {
  url: 'http://alderbrook-chronicle.local',
  buddy: 'roxy',
  mailId: 'm1',
  filePath: 'C:/Users/Milo/Desktop/rent_note.txt',
};
const CASCADE = { slots: 5, step: 26, x: 112, y: 22 };
const DRAG_MARGIN = { x: 120, y: 40 };

// Session-only processes and window geometry; never serialized with VM state.
export function createWindowManager() {
  let nextPid = 104, nextZ = 10, drag = null;
  return {
    windows: [],
    activeWinId: null,
    getUsedRamMB() { return getUsedRamMB(this.windows); },
    getCpuPct() { return getCpuPct(this.windows); },
    focus(w) {
      w.minimized = false;
      w.z = ++nextZ;
      this.activeWinId = w.pid;
    },
    minimize(w) {
      w.minimized = true;
      this.activeWinId = null;
    },
    launch(appId, initState, ramMB) {
      if (!Object.hasOwn(COMPUTER_APPS, appId)) return { status: 'unknown' };
      const spec = COMPUTER_APPS[appId];
      const existing = this.windows.find(w => w.appId === appId && appId !== 'notepad');
      if (existing) {
        this.focus(existing);
        if (initState.url) existing.state.url = initState.url;
        return { status: 'reused', window: existing };
      }
      if (this.getUsedRamMB() + spec.ram > ramMB) return { status: 'low-memory' };
      const offset = (this.windows.length % CASCADE.slots) * CASCADE.step;
      const window = {
        pid: nextPid++, appId, title: spec.title, icon: spec.icon,
        x: CASCADE.x + offset, y: CASCADE.y + offset, w: spec.w, h: spec.h,
        z: ++nextZ, minimized: false, state: { ...DEFAULT_APP_STATE, ...initState },
      };
      this.windows.push(window);
      this.activeWinId = window.pid;
      return { status: 'created', window };
    },
    kill(pid) {
      this.windows = this.windows.filter(w => w.pid !== pid);
      if (drag?.pid === pid) this.endDrag();
      if (this.activeWinId !== pid) return;
      const top = this.windows.filter(w => !w.minimized).sort((a, b) => b.z - a.z)[0];
      this.activeWinId = top?.pid ?? null;
    },
    toggleTask(pid) {
      const w = this.windows.find(w => w.pid === pid);
      if (!w) return false;
      if (w.minimized || this.activeWinId !== w.pid) this.focus(w);
      else this.minimize(w);
      return true;
    },
    beginDrag(w, x, y) {
      this.focus(w);
      drag = { pid: w.pid, ox: x - w.x, oy: y - w.y };
    },
    dragTo(x, y, width, height) {
      if (!drag) return null;
      const w = this.windows.find(w => w.pid === drag.pid);
      if (!w) return null;
      w.x = Math.max(0, Math.min(width - DRAG_MARGIN.x, x - drag.ox));
      w.y = Math.max(0, Math.min(height - DRAG_MARGIN.y, y - drag.oy));
      return w;
    },
    get isDragging() { return drag !== null; },
    endDrag() { drag = null; },
    reset() {
      this.windows = [];
      this.activeWinId = null;
      this.endDrag();
    },
  };
}
