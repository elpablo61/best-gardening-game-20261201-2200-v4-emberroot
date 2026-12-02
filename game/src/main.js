// main.js — Emberroot Hollow bootstrap: canvas, game loop, input wiring,
// save/load. The game runs offline from static files; state lives in memory
// with an optional localStorage save (best effort, never required).

import { CROPS, TOOLS } from './config.js';
import { deserialize, newGame, serialize } from './state.js';
import { advanceDay, buySeed, buySprinkler, compostPlot, harvestPlot, log, plantSeed, sellAllHarvest, sprayPlot, waterPlot } from './simulation.js';
import { drawGarden, VIEW } from './render.js';
import { attachInput } from './input.js';
import { isMuted, setMuted, sfx } from './audio.js';
import { stageShot } from './shots.js';

const SAVE_KEY = 'emberroot-hollow-save-v1';
const params = new URLSearchParams(location.search);
const shotParam = Number(params.get('shot') || 0);

let state;
if (shotParam >= 1 && shotParam <= 3) {
  state = stageShot(shotParam);
} else {
  state = loadSave() || newGame();
}

const ui = {
  cursor: { bed: 0, plot: 0 },
  showHelp: false,
};

const canvas = document.getElementById('game');
canvas.width = VIEW.w;
canvas.height = VIEW.h;
const ctx = canvas.getContext('2d');

function save() {
  try { localStorage.setItem(SAVE_KEY, serialize(state)); } catch { /* private mode etc. */ }
}

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? deserialize(raw) : null;
  } catch {
    return null;
  }
}

function applyTool(bed, plot) {
  if (state.over) return;
  let result;
  const before = state.level;
  if (state.selectedTool === 'plant') result = plantSeed(state, bed, plot);
  else if (state.selectedTool === 'water') result = waterPlot(state, bed, plot);
  else if (state.selectedTool === 'harvest') result = harvestPlot(state, bed, plot);
  else if (state.selectedTool === 'spray') result = sprayPlot(state, bed, plot);
  else result = compostPlot(state, bed, plot);
  if (result.ok) {
    if (state.selectedTool === 'plant') sfx.plant();
    else if (state.selectedTool === 'water') sfx.water();
    else if (state.selectedTool === 'harvest') sfx.harvest();
    else if (state.selectedTool === 'spray') sfx.coin();
    else sfx.plant();
    if (state.level > before) sfx.level();
    log(state, result.message);
    save();
  } else {
    sfx.error();
    log(state, result.message);
  }
  render();
}

function nextDay() {
  if (state.over) return;
  const before = state.level;
  const result = advanceDay(state);
  sfx.day();
  if (state.level > before) sfx.level();
  log(state, result.message);
  save();
  render();
}

function render() {
  drawGarden(ctx, state, ui);
}

attachInput(canvas, {
  onHover(bed, plot) { ui.cursor = { bed, plot }; render(); },
  onPlot(bed, plot) { ui.cursor = { bed, plot }; applyTool(bed, plot); },
  onSeed(i) {
    const crop = CROPS[i];
    if (!crop) return;
    if (crop.unlockLevel > state.level) { sfx.error(); log(state, `${crop.name} unlocks at level ${crop.unlockLevel}.`); render(); return; }
    state.selectedCrop = crop.id;
    state.selectedTool = 'plant';
    log(state, `Selected ${crop.name} seed. Click a plot with the Trowel to plant.`);
    render();
  },
  onTool(i) {
    const tool = TOOLS[i];
    if (!tool) return;
    if (tool.id === 'compost' && state.coins < 8) { /* still selectable, compostPlot reports cost */ }
    state.selectedTool = tool.id;
    log(state, `${tool.emoji} ${tool.name} in hand.`);
    render();
  },
  onSellAll() {
    if (state.over) return;
    const result = sellAllHarvest(state);
    if (result.ok) sfx.coin();
    else sfx.error();
    log(state, result.message);
    save();
    render();
  },
  onNextDay() { nextDay(); },
  onApply() { applyTool(ui.cursor.bed, ui.cursor.plot); },
  onCursorMove(dx, dy) {
    ui.cursor.plot = Math.max(0, Math.min(7, ui.cursor.plot + dx));
    ui.cursor.bed = Math.max(0, Math.min(4, ui.cursor.bed + dy));
    render();
  },
  onHelp() { ui.showHelp = !ui.showHelp; render(); },
  onMute() { setMuted(!isMuted()); log(state, isMuted() ? '🔇 Sound off.' : '🔊 Sound on.'); render(); },
  onRestart() {
    if (state.over || confirm('Start a new garden? Your current one will be lost.')) {
      state = newGame();
      ui.cursor = { bed: 0, plot: 0 };
      save();
      render();
    }
  },
});

document.getElementById('buy-seed').addEventListener('click', () => {
  const result = buySeed(state, state.selectedCrop, 1);
  if (result.ok) sfx.coin();
  else sfx.error();
  log(state, result.message);
  save();
  render();
});

document.getElementById('buy-sprinkler').addEventListener('click', () => {
  const result = buySprinkler(state);
  if (result.ok) sfx.coin();
  else sfx.error();
  log(state, result.message);
  save();
  render();
});

document.getElementById('new-game').addEventListener('click', () => {
  state = newGame();
  ui.cursor = { bed: 0, plot: 0 };
  save();
  render();
});

render();
