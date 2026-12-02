import { addNeed, addMemory } from './effects.js';

// Callers provide prices and rewards; balancing remains in existing content.
export function spendMoney(state, cost) {
  if (!Number.isFinite(cost) || cost < 0 || state.economy.money < cost) return false;
  state.economy.money -= cost;
  return true;
}

export function earnMoney(state, amount) {
  if (!Number.isFinite(amount) || amount < 0) return false;
  state.economy.money += amount;
  return true;
}

export function payRent(state) {
  if (!spendMoney(state, state.economy.rentAmount)) return false;
  state.economy.rentDueDay += 4;
  state.economy.rentPaidCount += 1;
  addNeed(state, 'mood', 10);
  addMemory(state, 'mem_rent_paid');
  return true;
}

export function extendRent(state) {
  state.economy.rentDueDay += 2;
  addNeed(state, 'mood', -8);
}
