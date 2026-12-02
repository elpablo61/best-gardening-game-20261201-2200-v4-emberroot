// state.js — the garden's state: beds, plots, inventories, coins, level.
// A plot holds one crop (or none), its moisture, fertility, growth and pests.
// Pure data: no DOM here, so Node can import it for tests.

import { BED_UNLOCK_LEVEL, CROPS, START_COINS } from './config.js';

export const BED_COUNT = 5;
export const PLOTS_PER_BED = 8;

export function emptyPlot() {
  return { crop: null, growth: 0, moisture: 55, fertility: 100, pest: false, matureDays: 0, beeBoost: false };
}

export function newGame(seed = 20261201) {
  const beds = [];
  for (let b = 0; b < BED_COUNT; b++) {
    const plots = [];
    for (let p = 0; p < PLOTS_PER_BED; p++) plots.push(emptyPlot());
    beds.push({ plots, unlocked: BED_UNLOCK_LEVEL[b] === 1 });
  }
  return {
    seed,
    day: 1,
    coins: START_COINS,
    xp: 0,
    level: 1,
    beds,
    seeds: { pippea: 3, starcarrot: 2, sunmelon: 0, auricorn: 0, frosturnip: 0, moonberry: 0, glowshroom: 0, emberpepper: 0 },
    harvest: {},
    selectedCrop: 'pippea',
    selectedTool: 'plant',
    sprinkler: false,
    log: ['Welcome to Emberroot Hollow! Plant, water, harvest, sell. Reach 600 coins and level 5 by day 60.'],
    lastEvent: null,
    trader: null,
    over: false,
    won: false,
    stats: { planted: 0, watered: 0, harvested: 0, earned: 0, pestsCleared: 0 },
  };
}

export function plotAt(state, bed, plot) {
  return state.beds[bed].plots[plot];
}

export function bedUnlocked(state, bed) {
  return state.beds[bed].unlocked;
}

export function unlockedCrops(state) {
  return CROPS.filter((c) => c.unlockLevel <= state.level);
}

export function serialize(state) {
  return JSON.stringify(state);
}

export function deserialize(json) {
  const s = JSON.parse(json);
  if (!s || !Array.isArray(s.beds) || typeof s.day !== 'number') throw new Error('bad save');
  return s;
}
