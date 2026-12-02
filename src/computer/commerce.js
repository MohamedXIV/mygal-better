import { ensureComputerState, ensureVirtualMachine } from './state.js';
import { earnMoney, spendMoney } from '../simulation/economy.js';
import { addNeed } from '../simulation/effects.js';

export const GIG_CONTRACTS = [
  { id: 'gig_flyer', reqRep: 0,  mins: 60,  pay: 24, repGain: 8,  icon: '🎨', titleEn: 'Café Seasonal Menu Flyer', titleAr: 'تصميم منيو موسمي لمقهى الحي', clientEn: 'Alderbrook Local Press', clientAr: 'مطبعة Alderbrook' },
  { id: 'gig_css',   reqRep: 15, mins: 90,  pay: 36, repGain: 12, icon: '💻', titleEn: 'Campus Club Website Bugfix', titleAr: 'إصلاح واجهة موقع نادي الجامعة', clientEn: 'University Tech Society', clientAr: 'نادي تقنية الجامعة' },
  { id: 'gig_video', reqRep: 35, mins: 120, pay: 52, repGain: 16, icon: '🎬', titleEn: 'Indie Short Film Cut & Grade', titleAr: 'مونتاج وتلوين فيلم طلابي قصير', clientEn: 'Alderbrook Film Lab', clientAr: 'معمل أفلام Alderbrook' },
];


export function completeGig(state, id, advanceMinutes) {
  const g = GIG_CONTRACTS.find(x=>x.id===id);
  const computer = ensureComputerState(state);
  if (!g || computer.rep < g.reqRep) return null;
  earnMoney(state,g.pay); computer.rep += g.repGain; computer.gigsDone += 1;
  addNeed(state,'rest',-14); addNeed(state,'hunger',-10); addNeed(state,'hydration',-10);
  advanceMinutes(g.mins,{skipDecay:true,skipClosingCheck:true,forceRefresh:true});
  return g;
}
export function purchaseUpgrade(state, kind) {
  const vm = ensureVirtualMachine(state);
  if (kind === 'ram') {
    if (vm.hw.ramMB >= 1024 || !spendMoney(state,65)) return false;
    vm.hw.ramMB = 1024;
  } else if (kind === 'cpu') {
    if (vm.hw.cpu.includes('Dual') || !spendMoney(state,95)) return false;
    vm.hw.cpu = 'Orion Core-Dual 2.6GHz';
  } else return false;
  return true;
}
