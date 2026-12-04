import { readChannelAvailability } from '../characters/presence.js';
import { getContextualKnock } from '../communication/contextual-knock.js';
import { COMPUTER_APPS } from './apps.js';
import { ensureComputerState, ensureVirtualMachine, readVirtualFile, writeVirtualFile, openMail, setWallpaper } from './state.js';
import { GIG_CONTRACTS, completeGig, purchaseUpgrade } from './commerce.js';
import { LEGACY_MESSENGER_REPLIES as AWAY_REPLIES, sendLegacyMessengerReply, acknowledgeMessengerThread, cycleMessengerStatus } from '../communication/legacy-messenger.js';
import { getTodayWeather, getTodayNewspaper, getFeaturedTvChannel } from '../world/town-context.js';

// The runtime supplies game services; app renders keep domain writes in existing services.
export function createAppRenderer({ getState, getLanguage, getCharacterName, advanceMinutes, autoSave, playSound, toast }) {
  return function renderAppBody(w, body) {
    const state = getState();
    const vm = ensureVirtualMachine(state);
    const or = ensureComputerState(state);
    const ar = getLanguage() === 'ar';

    if (w.appId === 'files') {
      const files = Object.keys(vm.fs);
      body.innerHTML = `<div style="margin-bottom:8px;font-weight:700;">Local Disk (C:) — ${vm.hw.diskGB} GB Total • Double-click a file to open in Notepad</div>
        <table class="os-table"><thead><tr><th>Path</th><th>Size</th><th>Action</th></tr></thead><tbody>
          ${files.map((p) => `<tr><td style="font-family:monospace;">📄 ${p}</td><td>${vm.fs[p].length} B</td><td><button class="os-btn" data-openf="${p}">Open</button></td></tr>`).join('')}
        </tbody></table>`;
      body.querySelectorAll('[data-openf]').forEach((b) => b.addEventListener('click', () => this.launchApp('notepad', { filePath: b.dataset.openf })));
    } else if (w.appId === 'notepad') {
      const fp = w.state.filePath || 'C:/Users/Milo/Desktop/rent_note.txt';
      const txt = readVirtualFile(vm, fp);
      body.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <span style="font-family:monospace;font-size:11px;">${fp}</span>
          <button class="os-btn" id="np-save">💾 Save</button>
        </div>
        <textarea id="np-ta" style="width:100%;height:205px;font-family:monospace;font-size:12px;padding:6px;border:1px inset #9a9486;resize:none;"></textarea>`;
      const editor = body.querySelector('#np-ta');
      editor.value = txt;
      body.querySelector('#np-save').addEventListener('click', () => {
        if (!writeVirtualFile(vm, fp, editor.value)) return;
        autoSave();
        playSound('ui');
        toast(`Saved ${fp}`);
      });
    } else if (w.appId === 'taskmgr') {
      const used = this.getUsedRamMB(), maxR = vm.hw.ramMB, pctR = Math.round((used / maxR) * 100), cpu = this.getCpuPct();
      const rows = [
        { pid: 1, proc: 'maxos.kernel', ram: 64, cpu: 2, sys: true },
        { pid: 2, proc: 'explorer.shell', ram: 38, cpu: 4, sys: true },
        ...this.windows.map((win) => ({ pid: win.pid, proc: COMPUTER_APPS[win.appId].proc, ram: COMPUTER_APPS[win.appId].ram, cpu: COMPUTER_APPS[win.appId].cpu, sys: false })),
      ];
      body.innerHTML = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;">
          <div><strong>CPU Load: ${cpu}%</strong><div class="os-bar"><div class="os-bar-fill ${cpu > 75 ? 'warn' : ''}" style="width:${cpu}%"></div></div></div>
          <div><strong>Physical RAM: ${used} / ${maxR} MB (${pctR}%)</strong><div class="os-bar"><div class="os-bar-fill ${pctR > 80 ? 'warn' : ''}" style="width:${Math.min(100, pctR)}%"></div></div></div>
        </div>
        <canvas id="tm-crt-graph" width="410" height="58" style="width:100%;height:58px;display:block;margin-bottom:8px;border:2px inset #6e6a5e;background:#08140c;"></canvas>
        <table class="os-table"><thead><tr><th>PID</th><th>Process</th><th>CPU</th><th>RAM</th><th></th></tr></thead><tbody>
          ${rows.map((r) => `<tr><td>${r.pid}</td><td style="font-family:monospace;">${r.proc}</td><td>${r.cpu}%</td><td>${r.ram} MB</td><td>${r.sys ? '<span style="color:#777;">System</span>' : `<button class="os-btn" data-kill="${r.pid}">End Task</button>`}</td></tr>`).join('')}
        </tbody></table>`;
      const gcv = body.querySelector('#tm-crt-graph');
      if (gcv) {
        const g = gcv.getContext('2d');
        g.fillStyle = '#08140c'; g.fillRect(0, 0, gcv.width, gcv.height);
        g.strokeStyle = '#143822'; g.lineWidth = 1;
        for (let gx = 0; gx < gcv.width; gx += 16) { g.beginPath(); g.moveTo(gx, 0); g.lineTo(gx, gcv.height); g.stroke(); }
        for (let gy = 0; gy < gcv.height; gy += 14) { g.beginPath(); g.moveTo(0, gy); g.lineTo(gcv.width, gy); g.stroke(); }
        g.strokeStyle = '#4ade80'; g.lineWidth = 1.6; g.beginPath();
        for (let i = 0; i <= 40; i++) {
          const px = (i / 40) * gcv.width;
          const wave = Math.sin(i * 0.55 + this.windows.length) * 6 + Math.cos(i * 1.1) * 3;
          const py = gcv.height - Math.max(6, Math.min(gcv.height - 6, (cpu / 100) * (gcv.height - 12) + wave + 8));
          if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
        }
        g.stroke();
      }
      body.querySelectorAll('[data-kill]').forEach((b) => b.addEventListener('click', () => this.killProcess(Number(b.dataset.kill))));
    } else if (w.appId === 'control') {
      body.innerHTML = `<div style="font-weight:800;margin-bottom:6px;">System Properties</div>
        <table class="os-table" style="margin-bottom:10px;">
          <tr><td><strong>OS</strong></td><td>${vm.hw.os}</td></tr>
          <tr><td><strong>Processor</strong></td><td>${vm.hw.cpu}</td></tr>
          <tr><td><strong>Memory (RAM)</strong></td><td>${vm.hw.ramMB} MB SDRAM</td></tr>
          <tr><td><strong>Storage</strong></td><td>${vm.hw.diskGB} GB Local Disk (C:)</td></tr>
          <tr><td><strong>Network</strong></td><td>${vm.hw.net}</td></tr>
        </table>
        <div style="font-weight:800;margin-bottom:6px;">Desktop Wallpaper</div>
        <div style="display:flex;gap:6px;">
          <button class="os-btn" data-wp="petrol">Petrol Blue</button>
          <button class="os-btn" data-wp="olive">Sage Olive</button>
          <button class="os-btn" data-wp="slate">Classic Slate</button>
        </div>`;
      body.querySelectorAll('[data-wp]').forEach((b) => b.addEventListener('click', () => {
        if (setWallpaper(vm, b.dataset.wp)) { this.applyWallpaper(vm.wallpaper); autoSave(); }
      }));
    } else if (w.appId === 'postdesk') {
      const curM = openMail(vm, w.state.mailId);
      if (!curM) { body.textContent = ar ? 'لا توجد رسائل' : 'No mail'; return; }
      body.innerHTML = `<div style="display:grid;grid-template-columns:165px 1fr;gap:8px;height:100%;">
        <div style="border-right:1px solid #ccc;padding-right:6px;display:flex;flex-direction:column;gap:4px;">
          ${vm.mail.map((m) => `<button class="os-btn" data-mid="${m.id}" style="text-align:left;${m.id === curM.id ? 'border-color:#2b5c78;background:#fff;' : ''}">${m.read ? '' : '● '}<strong>${m.subj}</strong><div style="font-size:10px;color:#555;">${m.date}</div></button>`).join('')}
        </div>
        <div style="background:#fff;border:1px solid #bbb;padding:9px;white-space:pre-wrap;font-size:11.5px;line-height:1.5;"><strong>${curM.subj}</strong>
<span style="color:#555;">From: ${curM.from}</span>
<hr style="margin:6px 0;"/>${curM.body}</div>
      </div>`;
      body.querySelectorAll('[data-mid]').forEach((b) => b.addEventListener('click', () => { w.state.mailId = b.dataset.mid; this.renderDesktop(); }));
    } else if (w.appId === 'knock') {
      const bid = w.state.buddy || 'roxy';
      const b = or.chats[bid] || or.chats.roxy;
      const contact = getContextualKnock(bid);
      const contextual = !!contact;
      const choices = contact ? contact.options(state) : AWAY_REPLIES[bid] || [];
      const replyStatus = contact ? contact.readReplyStatus(state) : {phase:'idle',waitMinutes:0};
      const wait = replyStatus.waitMinutes;
      const closure = contact ? contact.readClosure(state) : {canDefer:false,reason:null};
      const closureLabels={idle:['Previous conversation ended after inactivity.','المحادثة السابقة انتهت بعد فترة من عدم الرد.'],
        'player-deferred':['Conversation set aside.','أجلت المحادثة لوقت تاني.']};
      const closureLabel=closureLabels[closure.reason]?.[ar?1:0];
      const replyLabels = {
        waiting:[`Waiting for ${getCharacterName(bid)} to return…`,{roxy:'في انتظار رجوع روكسي…',mira:'في انتظار رجوع ميرا…',luca:'في انتظار رجوع لوكا…'}[bid]],
        composing:[`${getCharacterName(bid)} is composing a reply…`,{roxy:'روكسي بتكتب رد…',mira:'ميرا بتكتب رد…',luca:'لوكا بيكتب رد…'}[bid]],
        paused:['Conversation paused','المحادثة متوقفة مؤقتًا'],
        ready:['Reply pending…','الرد قيد الانتظار…'],
        deferred:['Waiting for a chance to reply…','في انتظار فرصة للرد…'],
      };
      const replyLabel = replyLabels[replyStatus.phase]?.[ar?1:0];
      if (b.unread > 0) acknowledgeMessengerThread(state, bid);
      const stMap = { online: '🟢 Online', away: '🌙 Away', busy: '🎧 Busy' };
      const presenceLabels = {available:['Available','متاحة'],away:['Away','بعيدة'],busy:['Busy','مشغولة'],offline:['Offline','غير متصلة']};
      const contactStatus = id=>{
        const status=readChannelAvailability(state,id,'knock');
        if (id==='luca') return {available:['Available','متاح'],away:['Away','بعيد'],busy:['Busy','مشغول'],offline:['Offline','غير متصل']}[status] ?? ['Offline','غير متصل'];
        return presenceLabels[status] ?? presenceLabels.offline;
      };
      body.innerHTML = `<div class="os-knock-grid">
        <div style="border-right:1px solid #c5bfb0;padding-right:6px;display:flex;flex-direction:column;gap:5px;">
          <button class="os-btn" id="pl-status">${stMap[or.status] || stMap.online}</button>
          ${Object.entries(or.chats).map(([id, c]) => `<button class="os-btn" data-pbud="${id}" style="text-align:left;${id === bid ? 'background:#fff;border-color:#2b5c78;' : ''}" >${getCharacterName(id)}${getContextualKnock(id) ? (' · '+contactStatus(id)[ar?1:0]) : ''}${c.unread > 0 ? ` (${c.unread})` : ''}<div style="font-size:10px;color:#555;font-weight:400;">${ar ? c.awayAr : c.awayEn}</div></button>`).join('')}
        </div>
        <div style="display:flex;flex-direction:column;height:100%;">
          <div style="flex:1;overflow-y:auto;background:#fff;border:1px solid #b5afa0;padding:8px;margin-bottom:6px;">
            ${b.msgs.map((m) => `<div class="os-knock-msg ${m.from}"><span style="font-size:9.5px;color:#666;font-family:monospace;">[${m.time}]</span> <strong>${m.from === 'me' ? 'Milo' : getCharacterName(bid)}:</strong> ${ar ? m.ar : m.en}</div>`).join('')}
          </div>
          <div style="display:flex;flex-direction:column;gap:4px;">
            ${choices.map((r, i) => `<button class="os-btn" data-preply="${contextual ? r.id : i}" style="text-align:left;">↩ ${ar ? r.ar : r.en}</button>`).join('')}
            ${closureLabel ? `<div id="knock-closure-status" role="status" style="font-size:10px;color:#555;">${closureLabel}</div>` : ''}
            ${closure.canDefer ? `<button class="os-btn" id="knock-defer">${ar?'سيب المحادثة لوقت تاني':'Set conversation aside'}</button>` : ''}
            ${replyLabel ? `<div id="knock-reply-status" role="status" style="font-size:10px;color:#555;" data-phase="${replyStatus.phase}">${replyLabel}</div>` : ''}
            ${wait ? `<button class="os-btn" id="knock-wait">${ar ? (wait===1?'انتظر دقيقة':`انتظر ${wait} دقايق`) : (wait===1?'Wait 1 minute':`Wait ${wait} minutes`)}</button>` : ''}
          </div>
        </div>
      </div>`;
      body.querySelector('#pl-status').addEventListener('click', () => {
        cycleMessengerStatus(state);
        this.renderDesktop();
      });
      body.querySelectorAll('[data-pbud]').forEach((el) => el.addEventListener('click', () => { w.state.buddy = el.dataset.pbud; this.renderDesktop(); }));
      body.querySelectorAll('[data-preply]').forEach((el) => el.addEventListener('click', () => {
        const sent = contextual
          ? contact.sendChoice(state, el.dataset.preply)
          : sendLegacyMessengerReply(state, bid, Number(el.dataset.preply), advanceMinutes);
        if (!sent) return;
        playSound('ui');
        autoSave();
        this.renderDesktop();
      }));
      body.querySelector('#knock-defer')?.addEventListener('click', () => {
        if (!contact?.deferSession(state)) return;
        autoSave();
        this.renderDesktop();
      });
      body.querySelector('#knock-wait')?.addEventListener('click', () => {
        advanceMinutes(wait, {skipClosingCheck:true});
        autoSave();
        this.renderDesktop();
      });
    } else if (w.appId === 'horizon') {
      const url = w.state.url || 'http://alderbrook-chronicle.local';
      const weather = getTodayWeather(state), news = getTodayNewspaper(state), tv = getFeaturedTvChannel(state);
      let pageHtml = '';
      if (url.includes('gigboard')) {
        pageHtml = `<h3 style="margin:0 0 6px;color:#1d4e63;">GigBoard — Alderbrook Freelance Network</h3>
          <div style="font-size:11px;margin-bottom:8px;">Account Balance: <strong>$${state.economy.money}</strong> • Freelance Reputation: <strong>${or.rep}</strong> • Completed: ${or.gigsDone}</div>
          ${GIG_CONTRACTS.map((g) => {
            const locked = or.rep < g.reqRep;
            return `<div style="display:flex;justify-content:space-between;align-items:center;padding:7px;border:1px solid #d0cabd;margin-bottom:6px;background:#faf8f2;">
              <div><strong>${g.icon} ${ar ? g.titleAr : g.titleEn}</strong><div style="font-size:10.5px;color:#555;">${ar ? g.clientAr : g.clientEn} • ${g.mins}m • Rep ${g.reqRep}+</div></div>
              <button class="os-btn" data-vgig="${g.id}" ${locked ? 'disabled' : ''}>${locked ? `Locked (${g.reqRep})` : `Accept (+$${g.pay})`}</button>
            </div>`;
          }).join('')}`;
      } else if (url.includes('hardware')) {
        const canRam = vm.hw.ramMB < 1024;
        const canCpu = !vm.hw.cpu.includes('Dual');
        pageHtml = `<h3 style="margin:0 0 6px;color:#1d4e63;">Orion Hardware Direct — Parts & Upgrades</h3>
          <div style="font-size:11px;margin-bottom:8px;">Current Rig: ${vm.hw.cpu} • ${vm.hw.ramMB} MB RAM • Balance: <strong>$${state.economy.money}</strong></div>
          <div style="display:flex;justify-content:space-between;align-items:center;padding:8px;border:1px solid #d0cabd;margin-bottom:6px;background:#faf8f2;">
            <div><strong>💾 1024 MB DDR2 RAM Upgrade</strong><div style="font-size:10.5px;color:#555;">Run all MaxOS apps simultaneously with zero memory warnings.</div></div>
            <button class="os-btn" id="buy-ram" ${(!canRam || state.economy.money < 65) ? 'disabled' : ''}>${canRam ? 'Buy ($65)' : 'Installed ✓'}</button>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;padding:8px;border:1px solid #d0cabd;background:#faf8f2;">
            <div><strong>⚡ Orion Core-Dual 2.6GHz CPU</strong><div style="font-size:10.5px;color:#555;">Lower CPU load & faster system responsiveness.</div></div>
            <button class="os-btn" id="buy-cpu" ${(!canCpu || state.economy.money < 95) ? 'disabled' : ''}>${canCpu ? 'Buy ($95)' : 'Installed ✓'}</button>
          </div>`;
      } else {
        pageHtml = `<div style="background:#184a63;color:#f7f2e3;padding:6px 10px;border-bottom:3px solid #d99b38;font-family:Georgia,serif;display:flex;justify-content:space-between;align-items:center;">
            <strong style="font-size:14px;letter-spacing:0.04em;">THE ALDERBROOK CHRONICLE</strong>
            <span style="font-size:10px;">EST. 1984 • DAY ${state.clock.day} • ${ar ? weather.ar : weather.en}</span>
          </div>
          <div style="background:#f5ecd2;border-bottom:1px solid #c9b995;padding:3px 8px;font-size:10px;color:#5c3a14;font-weight:700;">
            BULLETIN: ${ar ? news.titleAr : news.titleEn}  |  TONIGHT ON TV: ${ar ? tv.ar : tv.en}
          </div>
          <div style="display:grid;grid-template-columns:1fr 140px;gap:10px;padding-top:8px;">
            <div>
              <h4 style="margin:0 0 5px;font-family:Georgia,serif;font-size:13px;color:#183a4d;">${ar ? news.titleAr : news.titleEn}</h4>
              <p style="margin:0 0 8px;">${ar ? news.bodyAr : news.bodyEn}</p>
              <div style="font-size:10px;background:#f4f2eb;padding:6px;border:1px solid #c9c3b3;">
                <strong>Main Street Directory:</strong><br/>
                • Neighborhood Café (07:00–20:00)<br/>
                • Fast-Food Diner (11:00–23:00)<br/>
                • Corner Mini-Mart (Open 24 Hours)
              </div>
            </div>
            <div style="border-left:1px solid #d5cfc0;padding-left:8px;font-size:10px;">
              <div style="background:#e6e2d6;padding:3px 5px;font-weight:800;margin-bottom:4px;">LOCAL WEATHER</div>
              <div style="margin-bottom:8px;">${weather.icon} ${ar ? weather.ar : weather.en}</div>
              <div style="background:#e6e2d6;padding:3px 5px;font-weight:800;margin-bottom:4px;">TV LISTINGS</div>
              <div style="margin-bottom:8px;">${ar ? tv.ar : tv.en}</div>
              <div style="font-family:monospace;background:#111;color:#4ade80;padding:2px 5px;text-align:center;font-size:10px;">HITS: 004,812</div>
            </div>
          </div>`;
      }
      body.innerHTML = `<div class="os-urlbar">
          <input id="v-url" value="${url}" readonly />
          <button class="os-btn" data-nav="http://alderbrook-chronicle.local">📰 News</button>
          <button class="os-btn" data-nav="http://gigboard.local">💼 GigBoard</button>
          <button class="os-btn" data-nav="http://maxos-hardware.local">🔧 Parts</button>
        </div>
        <div class="os-webpage">${pageHtml}</div>`;
      body.querySelectorAll('[data-nav]').forEach((b) => b.addEventListener('click', () => { w.state.url = b.dataset.nav; this.renderDesktop(); }));
      body.querySelectorAll('[data-vgig]').forEach((b) => b.addEventListener('click', () => {
        const g = GIG_CONTRACTS.find((x) => x.id === b.dataset.vgig);
        if (!g || b.disabled) return;
        if (!checkNeedGuard('work')) return;
        if (!completeGig(state, g.id, advanceMinutes)) return;
        playSound('coin'); autoSave();
        toast(`GigBoard: Delivered "${g.titleEn}" (+$${g.pay})`);
        this.renderDesktop();
      }));
      body.querySelector('#buy-ram')?.addEventListener('click', () => {
        if (!purchaseUpgrade(state, 'ram')) return;
        playSound('coin'); autoSave();
        toast('Installed 1024 MB DDR2 RAM! Check Task Manager.'); this.renderDesktop();
      });
      body.querySelector('#buy-cpu')?.addEventListener('click', () => {
        if (!purchaseUpgrade(state, 'cpu')) return;
        playSound('coin'); autoSave();
        toast('Installed Orion Core-Dual 2.6GHz CPU!'); this.renderDesktop();
      });
    }
  };
}
