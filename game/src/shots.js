// shots.js — deterministic screenshot scenes (?shot=1..3).
// Each scene is a real game state (newGame + scripted planting and growth),
// drawn by the same renderer the player sees. No fake pixels.

import { newGame } from './state.js';
import { addXp, log } from './simulation.js';

function setPlot(state, bed, plot, crop, growth, moisture = 65, fertility = 100, pest = false, bee = false) {
  const p = state.beds[bed].plots[plot];
  p.crop = crop;
  p.growth = growth;
  p.moisture = moisture;
  p.fertility = fertility;
  p.pest = pest;
  p.beeBoost = bee;
  p.matureDays = 0;
}

export function stageShot(n) {
  const state = newGame(20261201 + n);
  if (n === 1) {
    // Day 3, spring: first sprouts, watering can in hand.
    state.day = 3;
    state.coins = 40;
    state.selectedTool = 'water';
    state.selectedCrop = 'sunmelon';
    setPlot(state, 0, 0, 'pippea', 2.6, 80);
    setPlot(state, 0, 1, 'pippea', 1.4, 45);
    setPlot(state, 0, 2, 'starcarrot', 2.2, 70);
    setPlot(state, 0, 3, 'starcarrot', 0.6, 55);
    setPlot(state, 0, 4, 'pippea', 3.0, 90);
    setPlot(state, 1, 0, 'sunmelon', 2.0, 60);
    setPlot(state, 1, 1, 'sunmelon', 0.8, 40);
    setPlot(state, 1, 2, 'starcarrot', 3.4, 75);
    state.seeds = { pippea: 5, starcarrot: 4, sunmelon: 2, auricorn: 0, frosturnip: 0, moonberry: 0, glowshroom: 0, emberpepper: 0 };
    state.lastEvent = { kind: 'clear', text: 'A calm, clear day.' };
    log(state, 'Planted Pippea, Star Carrot and Sunmelon. Water daily — crops only grow while moisture is 30+.');
    return state;
  }
  if (n === 2) {
    // Day 24, summer: beds full of crops at several stages, a pest, bees,
    // trader in town, harvest basket filling up.
    state.day = 24;
    state.coins = 214;
    addXp(state, 160);
    state.selectedTool = 'harvest';
    state.selectedCrop = 'moonberry';
    state.beds[3].unlocked = true;
    setPlot(state, 0, 0, 'sunmelon', 5.0, 85);
    setPlot(state, 0, 1, 'sunmelon', 3.1, 55);
    setPlot(state, 0, 2, 'auricorn', 4.4, 70);
    setPlot(state, 0, 3, 'auricorn', 6.0, 90);
    setPlot(state, 0, 4, 'pippea', 3.0, 60);
    setPlot(state, 0, 5, 'starcarrot', 4.0, 45);
    setPlot(state, 1, 0, 'moonberry', 5.2, 65);
    setPlot(state, 1, 1, 'moonberry', 2.0, 50);
    setPlot(state, 1, 2, 'sunmelon', 4.6, 75);
    setPlot(state, 1, 3, 'auricorn', 1.2, 35);
    setPlot(state, 1, 4, 'pippea', 2.2, 80, 100, true);
    setPlot(state, 1, 5, 'starcarrot', 3.8, 70, 100, false, true);
    setPlot(state, 2, 0, 'sunmelon', 5.0, 88);
    setPlot(state, 2, 1, 'auricorn', 5.5, 62);
    setPlot(state, 2, 2, 'moonberry', 6.8, 58);
    setPlot(state, 2, 3, 'pippea', 1.1, 48);
    setPlot(state, 3, 0, 'frosturnip', 3.0, 66);
    setPlot(state, 3, 1, 'starcarrot', 2.6, 72);
    state.seeds = { pippea: 6, starcarrot: 3, sunmelon: 4, auricorn: 2, frosturnip: 1, moonberry: 2, glowshroom: 0, emberpepper: 0 };
    state.harvest = { pippea: 4, starcarrot: 3, sunmelon: 2 };
    state.trader = { buys: 'sunmelon', multiplier: 1.5, day: 24 };
    state.stats = { planted: 31, watered: 58, harvested: 12, earned: 186, pestsCleared: 2 };
    state.lastEvent = { kind: 'rain', text: '🌧️ Rain! Every plot drank deep (+40 moisture).' };
    log(state, 'Rain watered everything. Aphids on bed 2 — spray them before harvest!');
    return state;
  }
  // Shot 3: day 44, autumn, level 5, sprinkler on, rare crops ripe, rich basket.
  state.day = 44;
  state.coins = 542;
  addXp(state, 520);
  state.sprinkler = true;
  state.selectedTool = 'harvest';
  state.selectedCrop = 'emberpepper';
  state.beds[3].unlocked = true;
  state.beds[4].unlocked = true;
  setPlot(state, 0, 0, 'emberpepper', 9.0, 92);
  setPlot(state, 0, 1, 'emberpepper', 6.4, 78);
  setPlot(state, 0, 2, 'glowshroom', 8.0, 55);
  setPlot(state, 0, 3, 'glowshroom', 4.2, 48);
  setPlot(state, 0, 4, 'auricorn', 6.0, 85);
  setPlot(state, 0, 5, 'moonberry', 7.0, 70);
  setPlot(state, 1, 0, 'auricorn', 5.6, 80);
  setPlot(state, 1, 1, 'sunmelon', 5.0, 88);
  setPlot(state, 1, 2, 'moonberry', 3.5, 62);
  setPlot(state, 1, 3, 'emberpepper', 9.0, 95);
  setPlot(state, 1, 4, 'pippea', 3.0, 70);
  setPlot(state, 2, 0, 'glowshroom', 8.0, 52);
  setPlot(state, 2, 1, 'glowshroom', 6.1, 50);
  setPlot(state, 2, 2, 'auricorn', 6.0, 82);
  setPlot(state, 2, 3, 'starcarrot', 4.0, 74);
  setPlot(state, 3, 0, 'frosturnip', 6.0, 68);
  setPlot(state, 3, 1, 'moonberry', 7.0, 66);
  setPlot(state, 3, 2, 'emberpepper', 7.8, 80);
  setPlot(state, 4, 0, 'auricorn', 4.8, 76);
  setPlot(state, 4, 1, 'glowshroom', 5.4, 54);
  state.seeds = { pippea: 8, starcarrot: 5, sunmelon: 3, auricorn: 4, frosturnip: 2, moonberry: 3, glowshroom: 2, emberpepper: 1 };
  state.harvest = { emberpepper: 2, glowshroom: 3, moonberry: 4, auricorn: 5, sunmelon: 2 };
  state.trader = { buys: 'emberpepper', multiplier: 1.5, day: 44 };
  state.stats = { planted: 96, watered: 187, harvested: 58, earned: 512, pestsCleared: 6 };
  state.lastEvent = { kind: 'bees', text: '🐝 Bees visited bed 2, plot 6 — it grows twice as fast today!' };
  log(state, 'Level 5! Sprinkler installed. Ember Peppers ripe — sell them to the trader at 1.5×.');
  return state;
}
