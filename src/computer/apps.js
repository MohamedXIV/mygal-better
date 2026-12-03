const MAXOS_SVGS = {
  files:   `<svg viewBox="0 0 16 16"><rect x="2" y="2" width="12" height="9" fill="#d9d3c3" stroke="#222" stroke-width="1"/><rect x="3" y="3" width="10" height="7" fill="#1d5d73"/><rect x="5" y="11" width="6" height="2" fill="#9c9688" stroke="#222" stroke-width="1"/><rect x="3" y="13" width="10" height="2" fill="#c7c1b0" stroke="#222" stroke-width="1"/></svg>`,
  horizon: `<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" fill="#2b7da3" stroke="#162833" stroke-width="1"/><ellipse cx="8" cy="8" rx="3" ry="6" fill="none" stroke="#9fd8f0" stroke-width="1"/><line x1="2" y1="8" x2="14" y2="8" stroke="#9fd8f0" stroke-width="1"/><polygon points="8,3 10,8 8,13 6,8" fill="#f5c25b" stroke="#222" stroke-width="0.6"/></svg>`,
  knock:   `<svg viewBox="0 0 16 16"><rect x="2" y="2" width="12" height="9" rx="1" fill="#f6c756" stroke="#222" stroke-width="1"/><polygon points="4,11 4,14 8,11" fill="#f6c756" stroke="#222" stroke-width="1"/><polyline points="4,7 6,7 7,4 9,9 10,7 12,7" fill="none" stroke="#184a63" stroke-width="1.3"/></svg>`,
  postdesk:    `<svg viewBox="0 0 16 16"><rect x="1" y="3" width="14" height="10" fill="#f7f2e3" stroke="#222" stroke-width="1"/><polyline points="1,3 8,9 15,3" fill="none" stroke="#2b5c78" stroke-width="1.2"/><rect x="7" y="7" width="2" height="2" fill="#c94a38"/></svg>`,
  taskmgr: `<svg viewBox="0 0 16 16"><rect x="1" y="2" width="14" height="12" fill="#0d1f14" stroke="#222" stroke-width="1"/><line x1="1" y1="6" x2="15" y2="6" stroke="#194228" stroke-width="0.7"/><line x1="1" y1="10" x2="15" y2="10" stroke="#194228" stroke-width="0.7"/><polyline points="2,11 5,9 7,10 9,5 11,8 14,4" fill="none" stroke="#4ade80" stroke-width="1.4"/></svg>`,
  notepad: `<svg viewBox="0 0 16 16"><rect x="3" y="2" width="10" height="12" fill="#fcf5d4" stroke="#222" stroke-width="1"/><rect x="3" y="2" width="10" height="2.5" fill="#2b6f8a"/><line x1="5" y1="7" x2="11" y2="7" stroke="#8a7e68" stroke-width="1"/><line x1="5" y1="9.5" x2="11" y2="9.5" stroke="#8a7e68" stroke-width="1"/><line x1="5" y1="12" x2="9" y2="12" stroke="#8a7e68" stroke-width="1"/></svg>`,
  control: `<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="5" fill="#b8b09e" stroke="#222" stroke-width="1.2"/><circle cx="8" cy="8" r="2.2" fill="#2b5c78" stroke="#222" stroke-width="0.8"/><rect x="7" y="1" width="2" height="2" fill="#7c7566"/><rect x="7" y="13" width="2" height="2" fill="#7c7566"/><rect x="1" y="7" width="2" height="2" fill="#7c7566"/><rect x="13" y="7" width="2" height="2" fill="#7c7566"/></svg>`,
};
export const COMPUTER_APPS = {
  files:   { id: 'files',   proc: 'files.exe',   title: 'My Computer',     icon: MAXOS_SVGS.files,   ram: 28, cpu: 4,  w: 460, h: 320, menu: 'File  Edit  View  Go  Help' },
  horizon: { id: 'horizon', proc: 'horizon.exe', title: 'Horizon 6.0',     icon: MAXOS_SVGS.horizon, ram: 96, cpu: 14, w: 560, h: 400, menu: 'File  Edit  View  Bookmarks  Tools' },
  knock:   { id: 'knock',   proc: 'knock.exe',   title: 'Knock Messenger', icon: MAXOS_SVGS.knock,   ram: 48, cpu: 6,  w: 500, h: 360, menu: 'Knock  Buddies  Status  Help' },
  postdesk:    { id: 'postdesk',    proc: 'postdesk.exe',    title: 'PostDesk',      icon: MAXOS_SVGS.postdesk,    ram: 42, cpu: 5,  w: 490, h: 345, menu: 'File  Message  Folders  Tools' },
  taskmgr: { id: 'taskmgr', proc: 'taskmgr.exe', title: 'Task Manager',    icon: MAXOS_SVGS.taskmgr, ram: 24, cpu: 8,  w: 450, h: 350, menu: 'File  Options  View  Processes' },
  notepad: { id: 'notepad', proc: 'notepad.exe', title: 'Notepad',         icon: MAXOS_SVGS.notepad, ram: 18, cpu: 2,  w: 420, h: 315, menu: 'File  Edit  Format  Help' },
  control: { id: 'control', proc: 'control.exe', title: 'Control Panel',   icon: MAXOS_SVGS.control, ram: 22, cpu: 3,  w: 430, h: 310, menu: 'File  System  Display  Help' },
};


export function getUsedRamMB(windows) {
  return 102 + windows.reduce((sum,w)=>sum+(COMPUTER_APPS[w.appId]?.ram || 24),0);
}
export function getCpuPct(windows) {
  return Math.min(99,6+windows.reduce((sum,w)=>sum+(COMPUTER_APPS[w.appId]?.cpu || 3),0));
}
