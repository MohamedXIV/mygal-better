import { COMPUTER_APPS } from './apps.js';
import { createWindowManager } from './window-manager.js';

// DOM orchestration only. Game services and app contents are provided by the runtime.
export function createDesktopShell({
  document, window, setTimeout, getVM, setPaused, updateHUD, getClockLabel,
  playSound, toast, renderAppBody, canOpen = () => true,
}) {
  const wm = createWindowManager();
  return {
    isOpen: false,
    selectedIcon: null,
    get windows() { return wm.windows; },
    get activeWinId() { return wm.activeWinId; },
    getUsedRamMB() { return wm.getUsedRamMB(); },
    getCpuPct() { return wm.getCpuPct(); },

    open() {
      if (!canOpen()) return;
      const ov = document.getElementById('maxos-overlay');
      if (!ov) return;
      this.isOpen = true;
      setPaused(true);
      ov.classList.remove('hidden');
      this.bindShellOnce();
      const vm = getVM();
      this.applyWallpaper(vm.wallpaper);
      if (!vm.booted) this.runBootSequence();
      else {
        document.getElementById('maxos-boot').classList.add('hidden');
        this.renderDesktop();
      }
    },

    close(shutdown = false) {
      const ov = document.getElementById('maxos-overlay');
      if (ov) ov.classList.add('hidden');
      const bootEl = document.getElementById('maxos-boot');
      if (bootEl) bootEl.onclick = null;
      document.getElementById('maxos-start-menu')?.classList.add('hidden');
      if (shutdown) {
        getVM().booted = false;
        wm.reset();
      }
      this.isOpen = false;
      wm.endDrag();
      setPaused(false);
      updateHUD();
    },

    runBootSequence() {
      const bootEl = document.getElementById('maxos-boot');
      const vm = getVM();
      bootEl.classList.remove('hidden');
      bootEl.innerHTML = '';
      const lines = [
        'System BIOS v2.64 (C) 2006 Orion Microsystems Inc.',
        `CPU: ${vm.hw.cpu} ... OK`,
        `Memory Test: ${vm.hw.ramMB} MB SDRAM ... OK`,
        `Primary Master: ORION-HDD ${vm.hw.diskGB}GB ATA/100 ... MOUNTED (C:/)`,
        'Network Adapter: Alderbrook DSL 512 Kbps ... LINK UP',
        `Booting ${vm.hw.os} Virtual Kernel...`,
        '[  OK  ] Started maxos.kernel (PID 1, 64 MB)',
        '[  OK  ] Started explorer.shell (PID 2, 38 MB)',
        'Welcome, Milo Moretti. (Click anywhere to skip)',
      ];
      let idx = 0;
      const finish = () => {
        if (!this.isOpen || bootEl.onclick !== finish) return;
        bootEl.onclick = null;
        vm.booted = true;
        bootEl.classList.add('hidden');
        if (this.windows.length === 0) this.launchApp('knock');
        this.renderDesktop();
      };
      bootEl.onclick = finish;
      const tick = () => {
        if (!this.isOpen || bootEl.onclick !== finish) return;
        if (idx < lines.length) {
          const row = document.createElement('div');
          row.textContent = lines[idx++];
          if (idx === lines.length) row.style.color = '#7ee081';
          bootEl.appendChild(row);
          setTimeout(tick, 175);
        } else {
          setTimeout(finish, 320);
        }
      };
      tick();
    },

    applyWallpaper(wp) {
      const d = document.getElementById('maxos-desktop');
      if (!d) return;
      d.classList.remove('wp-olive', 'wp-slate');
      if (wp === 'olive') d.classList.add('wp-olive');
      else if (wp === 'slate') d.classList.add('wp-slate');
    },

    bindShellOnce() {
      if (this._bound) return;
      this._bound = true;
      document.getElementById('maxos-start-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        document.getElementById('maxos-start-menu').classList.toggle('hidden');
      });
      document.getElementById('maxos-desktop').addEventListener('mousedown', (e) => {
        if (e.target.id === 'maxos-desktop') {
          this.selectedIcon = null;
          document.getElementById('maxos-start-menu').classList.add('hidden');
          this.renderIcons();
        }
      });
      window.addEventListener('mousemove', (e) => {
        if (!wm.isDragging) return;
        const desk = document.getElementById('maxos-desktop').getBoundingClientRect();
        const win = wm.dragTo(e.clientX, e.clientY, desk.width, desk.height);
        if (!win) return;
        const el = document.querySelector(`.maxos-win[data-pid="${win.pid}"]`);
        if (el) { el.style.left = `${win.x}px`; el.style.top = `${win.y}px`; }
      });
      window.addEventListener('mouseup', () => wm.endDrag());
    },

    launchApp(appId, initState = {}) {
      document.getElementById('maxos-start-menu')?.classList.add('hidden');
      if (!Object.hasOwn(COMPUTER_APPS, appId)) return;
      const ramMB = getVM().hw.ramMB;
      const { status } = wm.launch(appId, initState, ramMB);
      if (status === 'low-memory') {
        toast(`⚠️ MaxOS: Low Memory (${this.getUsedRamMB()}/${ramMB} MB). Close a window or End Task in Task Manager!`);
        return;
      }
      if (status === 'created') playSound('ui');
      this.renderDesktop();
    },

    killProcess(pid) {
      wm.kill(pid);
      this.renderDesktop();
    },

    renderDesktop() {
      this.renderIcons();
      this.renderStartMenu();
      this.renderWindows();
      this.renderTaskbar();
    },

    renderIcons() {
      const box = document.getElementById('maxos-icons');
      if (!box) return;
      box.innerHTML = Object.values(COMPUTER_APPS).map((a) => `
        <button class="maxos-dicon ${this.selectedIcon === a.id ? 'sel' : ''}" data-app="${a.id}">
          ${a.icon}<span>${a.title}</span>
        </button>`).join('');
      box.querySelectorAll('.maxos-dicon').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.selectedIcon = btn.dataset.app;
          this.renderIcons();
        });
        btn.addEventListener('dblclick', (e) => {
          e.stopPropagation();
          this.launchApp(btn.dataset.app);
        });
      });
    },

    renderStartMenu() {
      const sm = document.getElementById('maxos-start-menu');
      if (!sm) return;
      const vm = getVM();
      sm.innerHTML = `<div class="maxos-sm-hdr">✦ ${vm.hw.os} — Milo</div>
        ${Object.values(COMPUTER_APPS).map((a) => `<button class="maxos-sm-item" data-smapp="${a.id}"><span>${a.icon}</span><span>${a.title}</span></button>`).join('')}
        <div class="maxos-sm-sep"></div>
        <button class="maxos-sm-item" id="maxos-stand-up"><span>🚶</span><span>Stand Up (Leave PC On)</span></button>
        <button class="maxos-sm-item" id="maxos-shutdown"><span>⏻</span><span>Shut Down Computer</span></button>`;
      sm.querySelectorAll('[data-smapp]').forEach((b) => b.addEventListener('click', () => this.launchApp(b.dataset.smapp)));
      sm.querySelector('#maxos-stand-up').addEventListener('click', () => this.close(false));
      sm.querySelector('#maxos-shutdown').addEventListener('click', () => this.close(true));
    },

    renderTaskbar() {
      const list = document.getElementById('maxos-task-list');
      if (list) {
        list.innerHTML = this.windows.map((w) => `<button class="maxos-tbtn ${this.activeWinId === w.pid && !w.minimized ? 'active' : ''}" data-tpid="${w.pid}">${w.icon} ${w.title}</button>`).join('');
        list.querySelectorAll('[data-tpid]').forEach((b) => b.addEventListener('click', () => {
          if (wm.toggleTask(Number(b.dataset.tpid))) this.renderDesktop();
        }));
      }
      const vm = getVM();
      const ramEl = document.getElementById('maxos-tray-ram');
      if (ramEl) ramEl.textContent = `RAM ${this.getUsedRamMB()}/${vm.hw.ramMB}M`;
      const clkEl = document.getElementById('maxos-tray-clock');
      if (clkEl) clkEl.textContent = getClockLabel();
    },

    renderWindows() {
      const host = document.getElementById('maxos-windows');
      if (!host) return;
      host.innerHTML = '';
      for (const w of this.windows) {
        if (w.minimized) continue;
        const el = document.createElement('div');
        el.className = `maxos-win ${this.activeWinId === w.pid ? '' : 'inactive'}`;
        el.dataset.pid = w.pid;
        el.style.cssText = `left:${w.x}px;top:${w.y}px;width:${w.w}px;height:${w.h}px;z-index:${w.z};`;
        const spec = COMPUTER_APPS[w.appId] || {};
        el.innerHTML = `<div class="maxos-win-bar"><span class="maxos-win-title">${w.icon}<span>${w.title}</span></span><div class="maxos-win-btns"><button class="maxos-wbtn min" title="Minimize">_</button><button class="maxos-wbtn cls" title="Close">×</button></div></div><div class="maxos-menubar">${(spec.menu || 'File  Edit  Help').split('  ').map((m) => `<span>${m}</span>`).join('')}</div><div class="maxos-win-body"></div><div class="maxos-statusbar"><span>${spec.proc || 'app.exe'} (PID ${w.pid})</span><span>RAM ${spec.ram || 24} MB</span></div>`;
        el.addEventListener('mousedown', () => {
          if (this.activeWinId !== w.pid) { wm.focus(w); this.renderDesktop(); }
        });
        el.querySelector('.maxos-win-bar').addEventListener('mousedown', (e) => {
          if (e.target.closest('.maxos-wbtn')) return;
          wm.beginDrag(w, e.clientX, e.clientY);
        });
        el.querySelector('.min').addEventListener('click', (e) => { e.stopPropagation(); wm.minimize(w); this.renderDesktop(); });
        el.querySelector('.cls').addEventListener('click', (e) => { e.stopPropagation(); this.killProcess(w.pid); });
        renderAppBody.call(this, w, el.querySelector('.maxos-win-body'));
        host.appendChild(el);
      }
    },
  };
}
