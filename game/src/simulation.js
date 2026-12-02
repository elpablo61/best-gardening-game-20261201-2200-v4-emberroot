// simulation.js — the garden's rules: planting, watering, growth, events,
// the market and the win/lose checks. Pure logic over state; the browser
// only renders it. Every function returns { ok, message } for the log.

import {
  BED_UNLOCK_LEVEL, COMPOST_COST, CROPS, cropById, EVENT_CHANCES, FERTILITY_PER_HARVEST,
  LEVEL_XP, MOISTURE_MIN_GROW, SEASONS, SPRAY_COST, SPRINKLER_COST, TOTAL_DAYS,
  WATER_PER_CAN, WIN_COINS, WIN_LEVEL, levelForXp, seasonBonus, seasonOfDay,
} from './config.js';
import { makeRng } from './random.js';

export function log(state, message) {
  state.log.push(message);
  if (state.log.length > 6) state.log.shift();
}

export function addXp(state, amount) {
  state.xp += amount;
  const level = levelForXp(state.xp);
  if (level > state.level) {
    state.level = level;
    for (let b = 0; b < state.beds.length; b++) {
      if (BED_UNLOCK_LEVEL[b] <= level && !state.beds[b].unlocked) {
        state.beds[b].unlocked = true;
        log(state, `🌱 Bed ${b + 1} unlocked at level ${level}!`);
      }
    }
    log(state, `⭐ Level ${level}! New crops and beds may be open.`);
  }
}

export function plantSeed(state, bed, plot) {
  const p = state.beds[bed].plots[plot];
  if (!state.beds[bed].unlocked) return { ok: false, message: 'That bed is locked — level up to open it.' };
  if (p.crop) return { ok: false, message: 'Something already grows here.' };
  const crop = cropById(state.selectedCrop);
  if (!crop) return { ok: false, message: 'Pick a seed first.' };
  if (crop.unlockLevel > state.level) return { ok: false, message: `${crop.name} unlocks at level ${crop.unlockLevel}.` };
  if ((state.seeds[crop.id] || 0) <= 0) return { ok: false, message: `No ${crop.name} seeds — buy some in the shop.` };
  state.seeds[crop.id] -= 1;
  p.crop = crop.id;
  p.growth = 0;
  p.matureDays = 0;
  p.pest = false;
  p.beeBoost = false;
  state.stats.planted += 1;
  addXp(state, 2);
  return { ok: true, message: `Planted ${crop.name} in bed ${bed + 1}, plot ${plot + 1}.` };
}

export function waterPlot(state, bed, plot) {
  const p = state.beds[bed].plots[plot];
  if (!state.beds[bed].unlocked) return { ok: false, message: 'That bed is locked.' };
  if (p.moisture >= 100) return { ok: false, message: 'This soil is already soaked.' };
  p.moisture = Math.min(100, p.moisture + WATER_PER_CAN);
  state.stats.watered += 1;
  addXp(state, 1);
  return { ok: true, message: `💧 Watered bed ${bed + 1}, plot ${plot + 1}.` };
}

export function harvestPlot(state, bed, plot) {
  const p = state.beds[bed].plots[plot];
  if (!p.crop) return { ok: false, message: 'Nothing to harvest here.' };
  const crop = cropById(p.crop);
  const stage = growthStage(p, crop);
  if (stage < 3) return { ok: false, message: `${crop.name} is not ripe yet — ${crop.days - Math.floor(p.growth)} day(s) to go.` };
  const season = seasonOfDay(state.day);
  let value = crop.sell * seasonBonus(crop, season.id);
  if (stage === 4) value = Math.floor(value / 2); // overripe: half price
  if (p.pest) value = Math.floor(value * 0.7);
  value = Math.max(1, Math.round(value));
  state.harvest[crop.id] = (state.harvest[crop.id] || 0) + 1;
  p.crop = null;
  p.growth = 0;
  p.matureDays = 0;
  p.pest = false;
  p.beeBoost = false;
  p.fertility = Math.max(0, p.fertility - FERTILITY_PER_HARVEST);
  state.stats.harvested += 1;
  addXp(state, 10);
  return { ok: true, message: `🧺 Harvested ${crop.name} — worth ${value} coins at market.` };
}

export function sprayPlot(state, bed, plot) {
  const p = state.beds[bed].plots[plot];
  if (!p.pest) return { ok: false, message: 'No aphids here.' };
  if (state.coins < SPRAY_COST) return { ok: false, message: `Spray costs ${SPRAY_COST} coins.` };
  state.coins -= SPRAY_COST;
  p.pest = false;
  state.stats.pestsCleared += 1;
  addXp(state, 3);
  return { ok: true, message: '🧴 Aphids cleared!' };
}

export function compostPlot(state, bed, plot) {
  const p = state.beds[bed].plots[plot];
  if (p.fertility >= 100) return { ok: false, message: 'This soil is already rich.' };
  if (state.coins < COMPOST_COST) return { ok: false, message: `Compost costs ${COMPOST_COST} coins.` };
  state.coins -= COMPOST_COST;
  p.fertility = Math.min(100, p.fertility + 50);
  addXp(state, 2);
  return { ok: true, message: '🪱 Compost worked into the soil.' };
}

export function buySeed(state, cropId, count = 1) {
  const crop = cropById(cropId);
  if (!crop) return { ok: false, message: 'Unknown seed.' };
  if (crop.unlockLevel > state.level) return { ok: false, message: `${crop.name} unlocks at level ${crop.unlockLevel}.` };
  const cost = crop.seedCost * count;
  if (state.coins < cost) return { ok: false, message: `Need ${cost} coins for ${count}× ${crop.name} seed.` };
  state.coins -= cost;
  state.seeds[crop.id] = (state.seeds[crop.id] || 0) + count;
  return { ok: true, message: `Bought ${count}× ${crop.name} seed for ${cost} coins.` };
}

export function sellHarvest(state, cropId, count = 1) {
  const have = state.harvest[cropId] || 0;
  if (have < count) return { ok: false, message: `Only ${have} ${cropById(cropId).name} in the basket.` };
  const crop = cropById(cropId);
  const season = seasonOfDay(state.day);
  let unit = Math.round(crop.sell * seasonBonus(crop, season.id));
  if (state.trader && state.trader.buys === cropId) unit = Math.round(unit * state.trader.multiplier);
  state.harvest[cropId] -= count;
  state.coins += unit * count;
  state.stats.earned += unit * count;
  addXp(state, 4 * count);
  return { ok: true, message: `Sold ${count}× ${crop.name} for ${unit * count} coins.` };
}

export function sellAllHarvest(state) {
  const before = state.stats.earned;
  let n = 0;
  for (const crop of CROPS) {
    const have = state.harvest[crop.id] || 0;
    if (have > 0) {
      const r = sellHarvest(state, crop.id, have);
      if (r.ok) n += have;
    }
  }
  const total = state.stats.earned - before;
  return { ok: n > 0, message: n > 0 ? `Sold the whole basket (${n} crops, +${total} coins).` : 'Basket is empty.' };
}

export function buySprinkler(state) {
  if (state.sprinkler) return { ok: false, message: 'Sprinkler already installed.' };
  if (state.level < 5) return { ok: false, message: 'Sprinkler unlocks at level 5.' };
  if (state.coins < SPRINKLER_COST) return { ok: false, message: `Sprinkler costs ${SPRINKLER_COST} coins.` };
  state.coins -= SPRINKLER_COST;
  state.sprinkler = true;
  return { ok: true, message: '💦 Sprinkler installed — every bed gets +30 moisture each morning.' };
}

export function growthStage(plot, crop) {
  if (!crop) return 0;
  if (plot.growth >= crop.days) {
    if (plot.matureDays >= 2) return 4; // overripe
    return 3;
  }
  const frac = plot.growth / crop.days;
  if (frac < 0.15) return 0;
  if (frac < 0.55) return 1;
  return 2;
}

export function rollDayEvent(state, rng) {
  const season = seasonOfDay(state.day);
  const ev = { kind: 'clear', text: 'A calm, clear day.' };
  const rainP = EVENT_CHANCES.rain + (season.id === 'spring' ? 0.08 : 0);
  if (rng.chance(rainP)) { ev.kind = 'rain'; ev.text = '🌧️ Rain! Every plot drank deep (+40 moisture).'; }
  else if (season.id === 'summer' && rng.chance(EVENT_CHANCES.heatwave + 0.1)) { ev.kind = 'heatwave'; ev.text = '🥵 Heatwave! Soil dried fast (-25 moisture).'; }
  else if (season.id === 'winter' && rng.chance(EVENT_CHANCES.frost + 0.12)) { ev.kind = 'frost'; ev.text = '🥶 Frost! Tender sprouts shivered (growth halved today).'; }
  else if (rng.chance(EVENT_CHANCES.aphids)) {
    const open = [];
    state.beds.forEach((b, bi) => b.plots.forEach((p, pi) => { if (b.unlocked && p.crop) open.push([bi, pi]); }));
    if (open.length > 0) {
      const [bi, pi] = rng.pick(open);
      state.beds[bi].plots[pi].pest = true;
      ev.kind = 'aphids';
      ev.text = `🐛 Aphids on bed ${bi + 1}, plot ${pi + 1}! Spray them (🧴) before harvest.`;
    }
  } else if (rng.chance(EVENT_CHANCES.bees)) {
    const open = [];
    state.beds.forEach((b, bi) => b.plots.forEach((p, pi) => { if (b.unlocked && p.crop) open.push([bi, pi]); }));
    if (open.length > 0) {
      const [bi, pi] = rng.pick(open);
      state.beds[bi].plots[pi].beeBoost = true;
      ev.kind = 'bees';
      ev.text = `🐝 Bees visited bed ${bi + 1}, plot ${pi + 1} — it grows twice as fast today!`;
    }
  }
  state.lastEvent = ev;
  return ev;
}

export function advanceDay(state, rng = makeRng(state.seed + state.day * 7919)) {
  if (state.over) return { ok: false, message: 'The season is over.' };
  const season = seasonOfDay(state.day);
  const ev = rollDayEvent(state, rng);

  for (const bed of state.beds) {
    if (!bed.unlocked) continue;
    for (const p of bed.plots) {
      // moisture first: rain waters, heat dries, sprinkler tops up
      if (ev.kind === 'rain') p.moisture = Math.min(100, p.moisture + 40);
      if (ev.kind === 'heatwave') p.moisture = Math.max(0, p.moisture - 25);
      if (state.sprinkler) p.moisture = Math.min(100, p.moisture + 30);
      p.moisture = Math.max(0, p.moisture - season.dry);
      if (!p.crop) continue;
      const crop = cropById(p.crop);
      let rate = 0;
      if (p.moisture >= MOISTURE_MIN_GROW) {
        rate = 1;
        if (p.fertility < 30) rate = 0.5;
        if (crop.id === 'glowshroom' && p.moisture > 80) rate = 0.25; // hates a soaking
        if (p.pest) rate *= 0.5;
        if (p.beeBoost) rate *= 2;
        if (ev.kind === 'frost') rate *= 0.5;
      }
      const wasMature = growthStage(p, crop) >= 3;
      p.growth += rate;
      if (wasMature && growthStage(p, crop) >= 3) p.matureDays += 1;
      p.beeBoost = false;
    }
  }

  // travelling trader every 7th day
  if (state.day % 7 === 0 || state.day === 1) {
    const crop = rng.pick(CROPS.filter((c) => c.unlockLevel <= state.level));
    state.trader = { buys: crop.id, multiplier: 1.5, day: state.day };
    log(state, `🧑‍🌾 Trader in town: pays 1.5× for ${crop.name} today!`);
  } else {
    state.trader = null;
  }

  state.day += 1;
  log(state, `Day ${state.day} — ${seasonOfDay(state.day).name}. ${ev.text}`);
  checkEnd(state);
  return { ok: true, message: ev.text };
}

export function checkEnd(state) {
  if (state.over) return;
  const broke = state.coins < 4
    && Object.values(state.seeds).every((n) => n === 0)
    && state.beds.every((b) => b.plots.every((p) => !p.crop))
    && Object.values(state.harvest).every((n) => n === 0);
  if (broke) {
    state.over = true;
    state.won = false;
    log(state, '💸 Bankrupt — no coins, no seeds, no crops. The hollow goes quiet.');
    return;
  }
  if (state.day > TOTAL_DAYS) {
    state.over = true;
    state.won = state.coins >= WIN_COINS && state.level >= WIN_LEVEL;
    log(state, state.won
      ? `🏆 MASTER GARDENER! ${state.coins} coins, level ${state.level} — the hollow blooms because of you.`
      : `🍂 Day 60 is done. ${state.coins} coins, level ${state.level} — short of ${WIN_COINS} coins and level ${WIN_LEVEL}. Try again!`);
  }
}

export function seasonProgress(state) {
  const dayInSeason = ((state.day - 1) % 15) + 1;
  return { season: seasonOfDay(state.day), dayInSeason, total: 15 };
}

export { SEASONS };
