import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState } from '../src/simulation/state.js';
import { ensureVirtualMachine } from '../src/computer/state.js';
import { createAppRenderer } from '../src/computer/app-renderer.js';

test('Notepad loads literal file text and saves exactly what was typed', () => {
  const state = createInitialState();
  const vm = ensureVirtualMachine(state);
  const filePath = 'C:/Users/Milo/Desktop/rent_note.txt';
  vm.fs[filePath] = 'A &amp; B\nالسطر الثاني';
  const editor = {};
  let save, saves = 0;
  const body = {
    innerHTML: '',
    querySelector(id) {
      if (id === '#np-ta') return editor;
      if (id === '#np-save') return { addEventListener(_name, callback) { save = callback; } };
      throw new Error(id);
    },
  };
  const render = createAppRenderer({ getState: () => state, getLanguage: () => 'ar',
    autoSave: () => saves++, playSound() {}, toast() {} });
  render({ appId: 'notepad', state: { filePath } }, body);
  assert.equal(editor.value, vm.fs[filePath]);
  assert.doesNotMatch(body.innerHTML, /A &amp; B/);
  editor.value = 'A < B &amp; C\nحفظ';
  save();
  assert.equal(vm.fs[filePath], editor.value);
  assert.equal(saves, 1);
});
