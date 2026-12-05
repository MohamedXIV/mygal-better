import { clampStat, addNeed } from './effects.js';

export function getNeedRefusal(state, category, destRoom = null) {
  const foodRooms = ['apartment_living', 'fast_food_diner', 'corner_mart', 'cafe', 'apartment_hall'];
  const drinkRooms = ['apartment_living', 'cafe', 'corner_mart', 'fast_food_diner', 'apartment_hall'];
  const restRooms = ['apartment_bedroom', 'apartment_living', 'park', 'apartment_hall'];

  if (state.needs.hunger <= 20 && category !== 'food' && (!destRoom || !foodRooms.includes(destRoom))) {
    return 'hunger';
  }
  if (state.needs.hydration <= 20 && category !== 'drink' && (!destRoom || !drinkRooms.includes(destRoom))) {
    return 'hydration';
  }
  if (state.needs.rest <= 20 && category !== 'rest' && (!destRoom || !restRooms.includes(destRoom))) {
    return 'rest';
  }
  return null;
}

export function decayNeeds(state, deltaMins, opts = {}) {
  if (!opts.skipDecay && deltaMins > 0) {
    const hrs = deltaMins / 60;
    addNeed(state, 'hunger', -Math.round(hrs * 4.5));
    addNeed(state, 'hydration', -Math.round(hrs * 5.2));
    addNeed(state, 'rest', -Math.round(hrs * 4.5));
    if (deltaMins >= 60) {
      const anyLow = state.needs.hunger <= 25 || state.needs.hydration <= 25 || state.needs.rest <= 25;
      addNeed(state, 'mood', anyLow ? -Math.round(hrs * 2.5) : -Math.round(hrs * 0.7));
      if (state.facts.lumi_sheltered) state.lumi.stability = clampStat(state.lumi.stability - Math.round(hrs * 1.6));
    }
  }
}

// The kitchen action changes immediate needs and stability, never the bond.
export function prepareTea(state) {
  addNeed(state, 'hydration', 42);
  addNeed(state, 'mood', 5);
  if (state.facts.lumi_sheltered) state.lumi.stability = clampStat(state.lumi.stability + 6);
}
