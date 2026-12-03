import test from 'node:test';
import assert from 'node:assert/strict';
import { createWindowManager } from '../src/computer/window-manager.js';

test('reuses single-instance apps, restores minimized windows and preserves foreground order', () => {
  const wm = createWindowManager();
  const first = wm.launch('horizon', { url: 'first' }, 512).window;
  const second = wm.launch('postdesk', {}, 512).window;
  wm.minimize(first);
  assert.equal(first.minimized, true);
  const reopened = wm.launch('horizon', { url: 'second' }, 512);
  assert.equal(reopened.status, 'reused');
  assert.equal(reopened.window, first);
  assert.equal(first.state.url, 'second');
  assert.equal(first.minimized, false);
  assert.equal(wm.activeWinId, first.pid);
  assert.ok(first.z > second.z);
  wm.kill(first.pid);
  assert.equal(wm.activeWinId, second.pid);
});

test('tracks independent Notepad processes, RAM limits and transient shutdown state', () => {
  const wm = createWindowManager();
  assert.equal(wm.launch('horizon', {}, 102).status, 'low-memory');
  assert.equal(wm.launch('unknown', {}, 512).status, 'unknown');
  const a = wm.launch('notepad', { filePath: 'a' }, 512).window;
  const b = wm.launch('notepad', { filePath: 'b' }, 512).window;
  assert.equal(a.pid, 104);
  assert.notEqual(a.pid, b.pid);
  assert.deepEqual(wm.windows.map(w => w.state.filePath), ['a', 'b']);
  assert.ok(wm.getUsedRamMB() > 102);
  wm.beginDrag(b, 300, 200);
  wm.reset();
  assert.deepEqual(wm.windows, []);
  assert.equal(wm.activeWinId, null);
  assert.equal(wm.dragTo(10, 10, 800, 600), null);
  assert.ok(wm.launch('knock', {}, 512).window.pid > b.pid);
});

test('taskbar toggles foreground state; dragging keeps title bar inside the desktop', () => {
  const wm = createWindowManager();
  const w = wm.launch('knock', {}, 512).window;
  wm.toggleTask(w.pid);
  assert.equal(w.minimized, true);
  assert.equal(wm.activeWinId, null);
  wm.toggleTask(w.pid);
  assert.equal(w.minimized, false);
  assert.equal(wm.activeWinId, w.pid);
  wm.beginDrag(w, w.x + 10, w.y + 10);
  assert.equal(wm.dragTo(999, -10, 500, 320), w);
  assert.deepEqual([w.x, w.y], [380, 0]);
  wm.endDrag();
  assert.equal(wm.dragTo(0, 0, 500, 320), null);
});
