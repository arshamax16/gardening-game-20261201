// Game state and rules for Sunnypatch Valley: coins, days, seasons,
// seed pouch, harvest basket, and the 12 soil beds. Pure logic — no DOM,
// no Three.js — so the rules can be tested on their own.

import { CROPS, SEASONS, SEASON_DAYS, growthPerNight, sellPriceOf } from './crops.js';

export const BED_COUNT = 12;

export function newGame() {
  return {
    coins: 40,
    day: 1,
    seasonIndex: 0,
    seasonDay: 1,
    seeds: { carrot: 3, tomato: 3, sunflower: 2, pumpkin: 1 },
    harvest: { carrot: 0, tomato: 0, sunflower: 0, pumpkin: 0 },
    tool: 'can',
    plots: Array.from({ length: BED_COUNT }, () => ({
      crop: null, // crop id or null
      stage: 0, // 0 sprout, grows to crop.growDays = ripe
      watered: false,
    })),
  };
}

export function seasonName(state) {
  return SEASONS[state.seasonIndex];
}

/** A plot is ripe when its stage reached the crop's grow days. */
export function isRipe(state, i) {
  const p = state.plots[i];
  return p.crop !== null && p.stage >= CROPS[p.crop].growDays;
}

export function plantedCount(state) {
  return state.plots.filter((p) => p.crop !== null).length;
}

export function plantSeed(state, i, cropId) {
  const plot = state.plots[i];
  if (plot.crop !== null) return { ok: false, msg: 'Bed already planted!' };
  if ((state.seeds[cropId] ?? 0) <= 0) return { ok: false, msg: `No ${CROPS[cropId].name} seeds — buy some!` };
  state.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.stage = 0;
  plot.watered = false;
  return { ok: true, msg: `${CROPS[cropId].icon} ${CROPS[cropId].name} planted!` };
}

export function waterPlot(state, i) {
  const plot = state.plots[i];
  if (plot.crop === null) return { ok: false, msg: 'Nothing planted here yet!' };
  if (plot.watered) return { ok: false, msg: 'Already watered today 💧' };
  if (isRipe(state, i)) return { ok: false, msg: 'Already ripe — harvest it!' };
  plot.watered = true;
  return { ok: true, msg: 'Splish splash! 💧 Watered.' };
}

export function harvestPlot(state, i) {
  const plot = state.plots[i];
  if (plot.crop === null) return { ok: false, msg: 'Nothing to harvest here.' };
  if (!isRipe(state, i)) return { ok: false, msg: 'Not ripe yet — keep watering!' };
  const crop = CROPS[plot.crop];
  const price = sellPriceOf(crop, seasonName(state));
  state.coins += price;
  state.harvest[plot.crop] += 1;
  plot.crop = null;
  plot.stage = 0;
  plot.watered = false;
  return { ok: true, msg: `${crop.icon} Harvested ${crop.name} for 🪙 ${price}!`, earned: price };
}

export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (state.coins < crop.seedCost) return { ok: false, msg: `Need 🪙 ${crop.seedCost} for ${crop.name} seeds!` };
  state.coins -= crop.seedCost;
  state.seeds[cropId] += 1;
  return { ok: true, msg: `Bought 1 ${crop.name} seed 🌱` };
}

/**
 * Ends the day: every watered crop grows (extra in season), wet soil dries,
 * the calendar advances, and a new season dawns every 30 days.
 * Returns a summary line for the toast.
 */
export function endDay(state) {
  let grew = 0;
  let ripeNow = 0;
  for (let i = 0; i < state.plots.length; i++) {
    const plot = state.plots[i];
    if (plot.crop === null) continue;
    if (plot.watered) {
      const before = plot.stage;
      plot.stage = Math.min(CROPS[plot.crop].growDays, plot.stage + growthPerNight(CROPS[plot.crop], seasonName(state)));
      if (plot.stage > before) grew += 1;
      if (plot.stage >= CROPS[plot.crop].growDays) ripeNow += 1;
    }
    plot.watered = false;
  }
  state.day += 1;
  state.seasonDay += 1;
  let seasonChanged = false;
  if (state.seasonDay > SEASON_DAYS) {
    state.seasonDay = 1;
    state.seasonIndex = (state.seasonIndex + 1) % SEASONS.length;
    seasonChanged = true;
  }
  return { grew, ripeNow, seasonChanged, season: seasonName(state), day: state.day };
}
