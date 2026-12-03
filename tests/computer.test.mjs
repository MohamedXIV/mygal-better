import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState, migrateState } from '../src/simulation/state.js';
import { advanceClock } from '../src/simulation/clock.js';
import { ensureComputerState, ensureVirtualMachine, readVirtualFile, writeVirtualFile, openMail, setWallpaper } from '../src/computer/state.js';
import { COMPUTER_APPS, getUsedRamMB, getCpuPct } from '../src/computer/apps.js';
import { completeGig, purchaseUpgrade } from '../src/computer/commerce.js';
import { sendLegacyMessengerReply, handleMessengerRollover, acknowledgeMessengerThread, cycleMessengerStatus } from '../src/communication/legacy-messenger.js';

test('computer remains lazy and independent; canonical app IDs and resources are stable',()=>{
  const a=createInitialState(),b=createInitialState();
  assert.equal(a.maxos,undefined);
  const vm=ensureVirtualMachine(a);
  assert.equal(vm.hw.ramMB,512);assert.equal(vm.mail.length,3);
  assert.deepEqual(Object.keys(ensureComputerState(a).chats),['roxy','luca','mira']);
  vm.hw.ramMB=1024;
  assert.equal(ensureVirtualMachine(b).hw.ramMB,512);
  assert.equal(COMPUTER_APPS.knock.id,'knock');
  assert.equal(COMPUTER_APPS.knock.title,'Knock Messenger');
  assert.equal(COMPUTER_APPS.horizon.title,'Horizon 6.0');
  assert.equal(COMPUTER_APPS.postdesk.title,'PostDesk');
  assert.equal(Object.hasOwn(COMPUTER_APPS,'pulse'),false);
  assert.match(vm.hw.os,/^MaxOS/);
  assert.equal(getUsedRamMB([{appId:'knock'},{appId:'postdesk',minimized:true}]),192);
  assert.equal(getCpuPct([{appId:'knock'},{appId:'postdesk'}]),17);
});
test('partial current computer save fills missing fields and preserves history and extensions',()=>{
  const s=migrateState({maxos:{rep:19,status:'away',chats:{roxy:{msgs:[],unread:0}},vm:{hw:{ramMB:1024},fs:{'C:/custom.txt':'saved'},mail:[],wallpaper:'olive'},custom:42}});
  const vm=ensureVirtualMachine(s),or=ensureComputerState(s);
  assert.equal(or.rep,19);assert.equal(or.custom,42);assert.equal(or.status,'away');
  assert.deepEqual(or.chats.roxy.msgs,[]);assert.equal(or.chats.roxy.unread,0);
  assert.equal(vm.hw.ramMB,1024);assert.equal(vm.hw.diskGB,40);
  assert.equal(readVirtualFile(vm,'C:/custom.txt'),'saved');
  assert.deepEqual(vm.mail,[]);assert.equal(openMail(vm,'missing'),null);
  assert.equal(vm.wallpaper,'olive');
  assert.equal(ensureVirtualMachine(s),vm);
});
test('virtual files, mail read state and wallpaper persist across current save round trip',()=>{
  const s=createInitialState(),vm=ensureVirtualMachine(s);
  assert.equal(writeVirtualFile(vm,'C:/custom.txt','hello'),true);
  assert.equal(writeVirtualFile(vm,'__proto__','bad'),false);
  assert.equal(openMail(vm,'m2').read,true);
  assert.equal(setWallpaper(vm,'slate'),true);
  assert.equal(setWallpaper(vm,'invalid'),false);
  const restored=ensureVirtualMachine(migrateState(JSON.parse(JSON.stringify(s))));
  assert.equal(readVirtualFile(restored,'C:/custom.txt'),'hello');
  assert.equal(restored.mail.find(m=>m.id==='m2').read,true);
  assert.equal(restored.wallpaper,'slate');
});
test('hardware upgrades charge once and reject unaffordable or unknown upgrades',()=>{
  const s=createInitialState();s.economy.money=100;
  assert.equal(purchaseUpgrade(s,'ram'),true);assert.equal(s.economy.money,35);
  assert.equal(purchaseUpgrade(s,'ram'),false);assert.equal(purchaseUpgrade(s,'cpu'),false);
  assert.equal(purchaseUpgrade(s,'unknown'),false);
  assert.equal(s.economy.money,35);
  assert.equal(ensureVirtualMachine(s).hw.ramMB,1024);
});
test('gig eligibility enforced in domain and reward/time costs unchanged',()=>{
  const s=createInitialState(),before=s.economy.money,adv=[];
  assert.equal(completeGig(s,'gig_video',(...args)=>adv.push(args)),null);
  assert.equal(s.economy.money,before);
  assert.equal(completeGig(s,'gig_flyer',(...args)=>adv.push(args)).id,'gig_flyer');
  assert.equal(s.economy.money,before+24);assert.equal(s.maxos.rep,8);assert.equal(s.maxos.gigsDone,1);
  assert.deepEqual(adv,[[60,{skipDecay:true,skipClosingCheck:true,forceRefresh:true}]]);
});
test('legacy messenger preserves bilingual transcript, time, relationship and read state',()=>{
  const s=createInitialState(),before=s.relationships.roxy.affection,or=ensureComputerState(s);
  assert.equal(acknowledgeMessengerThread(s,'roxy'),true);assert.equal(or.chats.roxy.unread,0);
  assert.equal(cycleMessengerStatus(s),'away');
  assert.equal(sendLegacyMessengerReply(s,'roxy',0,(mins)=>advanceClock(s,mins)),true);
  assert.equal(s.relationships.roxy.affection,before+5);
  assert.equal(or.chats.roxy.msgs.length,3);
  assert.equal(or.chats.roxy.msgs.at(-2).from,'me');
  assert.equal(or.chats.roxy.msgs.at(-1).from,'them');
  assert.notEqual(or.chats.roxy.msgs.at(-2).time,or.chats.roxy.msgs.at(-1).time);
  assert.ok(or.chats.roxy.msgs.at(-1).ar);
  const snapshot=structuredClone(s);
  assert.equal(sendLegacyMessengerReply(s,'lumi',0,()=>{}),false);
  assert.equal(sendLegacyMessengerReply(s,'roxy',99,()=>{}),false);
  assert.deepEqual(s,snapshot);
});
test('rollover follows legacy once-per-day unread behavior',()=>{
  const s=createInitialState(),or=ensureComputerState(s),before=s.relationships.roxy.suspicion;
  s.clock.day=2;handleMessengerRollover(s);handleMessengerRollover(s);
  assert.equal(or.chats.roxy.unread,2);assert.equal(s.relationships.roxy.suspicion,before+5);
  acknowledgeMessengerThread(s,'roxy');s.clock.day=3;handleMessengerRollover(s);
  assert.equal(or.chats.roxy.unread,0);
});
