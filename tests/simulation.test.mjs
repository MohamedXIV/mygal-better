import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState, periodFromMinutes } from '../src/simulation/state.js';
import { ensureClockMinutes, formatClockTime, getLightingPeriod, advanceClock } from '../src/simulation/clock.js';
import { decayNeeds, getNeedRefusal } from '../src/simulation/needs.js';
import { spendMoney, earnMoney, payRent, extendRent } from '../src/simulation/economy.js';

test('legacy clock normalization and bilingual formatting preserve boundaries', () => {
  const s = createInitialState();
  delete s.clock.minutes; s.clock.period = 'evening';
  assert.equal(ensureClockMinutes(s), 1080);
  s.clock.minutes = -1;
  assert.equal(ensureClockMinutes(s), 1439);
  assert.equal(formatClockTime(0), '12:00 AM');
  assert.equal(formatClockTime(720, 'ar'), '12:00 م');
  assert.equal(formatClockTime(1439), '11:59 PM');
  for (const [minutes, light] of [[359,'night'],[360,'day'],[1019,'day'],[1020,'dusk'],[1199,'dusk'],[1200,'night']]) {
    s.clock.minutes = minutes;
    assert.equal(getLightingPeriod(s), light);
  }
});

test('clock advance reports day transitions including multiple days, without touching needs', () => {
  const s = createInitialState();
  const before = structuredClone(s.needs);
  s.clock.minutes = 1430; s.clock.period = 'night';
  assert.equal(advanceClock(s, 20), 1);
  assert.equal(s.clock.minutes, 10);
  assert.equal(s.clock.day, 2);
  assert.equal(advanceClock(s, 2880), 2);
  assert.equal(s.clock.day, 4);
  assert.equal(advanceClock(s, -20), 0);
  assert.equal(s.clock.minutes, 10);
  assert.equal(periodFromMinutes(s.clock.minutes), 'night');
  assert.deepEqual(s.needs, before);
});

test('needs decay matches original hourly rounding and sheltered Lumi stability', () => {
  const s = createInitialState();
  s.facts.lumi_sheltered = true;
  decayNeeds(s, 60);
  assert.deepEqual(s.needs, { hunger:77, hydration:79, rest:83, mood:74 });
  assert.equal(s.lumi.stability, 70);
  const other = createInitialState();
  decayNeeds(other, 60);
  assert.equal(other.lumi.stability, 72);
});

test('short advances, skipDecay, low-needs mood penalty and clamps stay compatible', () => {
  const s = createInitialState();
  decayNeeds(s, 10);
  assert.deepEqual(s.needs, { hunger:81, hydration:83, rest:87, mood:75 });
  const before = structuredClone(s);
  decayNeeds(s, 180, { skipDecay:true });
  assert.deepEqual(s, before);
  s.needs.hunger = 20;
  decayNeeds(s, 60);
  assert.equal(s.needs.mood, 72);
  decayNeeds(s, 60000);
  assert.deepEqual(s.needs, { hunger:0, hydration:0, rest:0, mood:0 });
});

test('need guard honors priority and need-fulfilling actions and destinations', () => {
  const s = createInitialState();
  assert.equal(getNeedRefusal(s, 'work'), null);
  s.needs.hunger = 20;
  assert.equal(getNeedRefusal(s, 'work'), 'hunger');
  assert.equal(getNeedRefusal(s, 'food'), null);
  assert.equal(getNeedRefusal(s, 'travel', 'cafe'), null);
  s.needs.hydration = 20; s.needs.rest = 20;
  assert.equal(getNeedRefusal(s, 'work'), 'hunger');
  assert.equal(getNeedRefusal(s, 'food'), 'hydration');
  assert.equal(getNeedRefusal(s, 'travel', 'apartment_living'), null);
  assert.equal(getNeedRefusal(s, 'travel', 'cafe'), 'rest');
});

test('purchases and earnings preserve balance, reject insufficient funds and invalid amounts', () => {
  const s = createInitialState();
  assert.equal(spendMoney(s, 12), true);
  assert.equal(s.economy.money, 128);
  assert.equal(spendMoney(s, 129), false);
  assert.equal(spendMoney(s, -1), false);
  assert.equal(earnMoney(s, NaN), false);
  assert.equal(earnMoney(s, 24), true);
  assert.equal(s.economy.money, 152);
  assert.equal(spendMoney(s, 152), true);
  assert.equal(s.economy.money, 0);
});

test('rent payment and extension retain original dates, mood and memory', () => {
  const s = createInitialState();
  assert.equal(payRent(s), true);
  assert.deepEqual(s.economy, { money:50, rentDueDay:8, rentAmount:90, rentPaidCount:1 });
  assert.equal(s.needs.mood, 85);
  assert.deepEqual(s.memories, ['mem_rent_paid']);
  const before = structuredClone(s);
  assert.equal(payRent(s), false);
  assert.deepEqual(s, before);
  extendRent(s);
  assert.equal(s.economy.rentDueDay, 10);
  assert.equal(s.economy.money, 50);
  assert.equal(s.needs.mood, 77);
});
