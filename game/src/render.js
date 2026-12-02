// render.js — draws the whole garden on one canvas: the season calendar,
// the beds with crops at every growth stage, the tool in hand, the seed and
// harvest inventories, and the market. No images, no network — emoji + canvas.

import { CROPS, TOOLS, cropById, seasonOfDay } from './config.js';
import { growthStage, seasonProgress } from './simulation.js';

export const VIEW = { w: 1280, h: 800 };
const GARDEN = { x: 300, y: 154, bedH: 80, bedGap: 16, plotW: 78, plotGap: 8 };
const LEFT = { x: 16, w: 268 };
const RIGHT = { x: 1000, w: 264 };

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function moistureColor(m) {
  if (m >= 70) return '#3d7a4a';
  if (m >= 30) return '#7a5c2e';
  return '#a9803e';
}

export function drawGarden(ctx, state, ui) {
  const season = seasonOfDay(state.day);
  ctx.clearRect(0, 0, VIEW.w, VIEW.h);
  // sky / ground
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  sky.addColorStop(0, season.tint);
  sky.addColorStop(0.35, '#eaf7df');
  sky.addColorStop(1, '#cfe3b0');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);

  drawHeader(ctx, state, season);
  drawCalendar(ctx, state);
  drawToolsPanel(ctx, state, ui);
  drawBeds(ctx, state, ui);
  drawShopPanel(ctx, state, ui);
  drawLog(ctx, state);
  if (state.over) drawEndOverlay(ctx, state);
  if (ui.showHelp) drawHelpOverlay(ctx);
}

function drawHeader(ctx, state, season) {
  ctx.fillStyle = 'rgba(46, 74, 32, 0.92)';
  rr(ctx, 12, 10, 1256, 62, 12);
  ctx.fill();
  ctx.fillStyle = '#fff8e6';
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('🌻 Emberroot Hollow', 28, 42);
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('Plant • Water • Harvest • Sell — 60 days, 4 seasons.', 350, 43);
  ctx.textAlign = 'right';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText(`🪙 ${state.coins}   ⭐ Lv ${state.level} (${state.xp} XP)`, 1248, 42);
  ctx.textAlign = 'left';
}

function drawCalendar(ctx, state) {
  const prog = seasonProgress(state);
  const x = 300, y = 82, w = 680, h = 56;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  rr(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 10);
  ctx.stroke();
  ctx.fillStyle = '#2e4a20';
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillText(`${prog.season.emoji} ${prog.season.name} — Day ${state.day} of 60`, x + 14, y + 22);
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillStyle = '#5a4632';
  ctx.fillText(`Day ${prog.dayInSeason} of ${prog.total} this season  •  Goal: ${600} coins + level 5 by day 60`, x + 14, y + 44);
  // season strip
  const seasons = ['🌸 Spring', '☀️ Summer', '🍂 Autumn', '❄️ Winter'];
  for (let i = 0; i < 4; i++) {
    const sx = 1000 + i * 68;
    const active = Math.floor((state.day - 1) / 15) === i;
    ctx.fillStyle = active ? '#2e4a20' : 'rgba(255,255,255,0.75)';
    rr(ctx, sx, 82, 62, 56, 8);
    ctx.fill();
    ctx.fillStyle = active ? '#fff' : '#5a4632';
    ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(seasons[i].split(' ')[0], sx + 31, 104);
    ctx.fillText(seasons[i].split(' ')[1], sx + 31, 122);
    ctx.textAlign = 'left';
  }
}

function drawToolsPanel(ctx, state, ui) {
  const { x, w } = LEFT;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  rr(ctx, x, 150, w, 470, 12);
  ctx.fill();
  ctx.fillStyle = '#2e4a20';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText('🧰 Tools  (keys 1–5)', x + 14, 176);
  TOOLS.forEach((tool, i) => {
    const ty = 190 + i * 52;
    const active = state.selectedTool === tool.id;
    ctx.fillStyle = active ? '#ffe9a8' : '#f3ead6';
    rr(ctx, x + 10, ty, w - 20, 44, 8);
    ctx.fill();
    if (active) { ctx.strokeStyle = '#2e4a20'; ctx.lineWidth = 2.5; rr(ctx, x + 10, ty, w - 20, 44, 8); ctx.stroke(); }
    ctx.font = '22px system-ui, sans-serif';
    ctx.fillText(tool.emoji, x + 20, ty + 23);
    ctx.fillStyle = '#2e4a20';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(`${tool.name}  [${tool.key}]`, x + 54, ty + 17);
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillStyle = '#6b5636';
    ctx.fillText(tool.blurb, x + 54, ty + 35);
  });
  // tool in hand
  const tool = TOOLS.find((t) => t.id === state.selectedTool);
  ctx.fillStyle = '#2e4a20';
  rr(ctx, x + 10, 456, w - 20, 52, 8);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText(`✋ In hand: ${tool.emoji} ${tool.name}`, x + 20, 476);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText('Click a plot to use it • N = next day', x + 20, 496);
  // sprinkler
  ctx.fillStyle = state.sprinkler ? '#d8f3c0' : '#f3ead6';
  rr(ctx, x + 10, 516, w - 20, 40, 8);
  ctx.fill();
  ctx.fillStyle = '#2e4a20';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(state.sprinkler ? '💦 Sprinkler: ON (auto-water)' : '💦 Sprinkler: Lv 5 • 60 coins', x + 20, 542);
  // controls
  ctx.fillStyle = '#5a4632';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('Arrows / WASD move cursor • Space applies', x + 14, 584);
  ctx.fillText('H help • M sound • S save', x + 14, 602);
}

function drawBeds(ctx, state, ui) {
  const { x, y, bedH, bedGap, plotW, plotGap } = GARDEN;
  state.beds.forEach((bed, bi) => {
    const by = y + bi * (bedH + bedGap);
    ctx.fillStyle = bed.unlocked ? '#8a6d3b' : 'rgba(120, 110, 95, 0.55)';
    rr(ctx, x - 8, by, plotW * 8 + plotGap * 7 + 16, bedH, 12);
    ctx.fill();
    ctx.fillStyle = bed.unlocked ? '#2e4a20' : '#6b6252';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText(bed.unlocked ? `Bed ${bi + 1}` : `🔒 Bed ${bi + 1} (Lv ${[1, 1, 1, 2, 3][bi]})`, x - 8, by - 4);
    bed.plots.forEach((p, pi) => {
      const px = x + pi * (plotW + plotGap);
      const py = by;
      drawPlot(ctx, state, p, px, py, plotW, bedH, ui, bi, pi);
    });
  });
}

function drawPlot(ctx, state, p, px, py, w, h, ui, bi, pi) {
  const hovered = ui.cursor.bed === bi && ui.cursor.plot === pi;
  ctx.fillStyle = moistureColor(p.moisture);
  rr(ctx, px, py, w, h, 10);
  ctx.fill();
  // soil texture lines
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(px + 10, py + h - 18);
  ctx.lineTo(px + w - 10, py + h - 18);
  ctx.moveTo(px + 10, py + h - 10);
  ctx.lineTo(px + w - 10, py + h - 10);
  ctx.stroke();
  // moisture bar
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(px + 8, py + 6, w - 16, 5);
  ctx.fillStyle = p.moisture >= 30 ? '#4da6ff' : '#ff9d4d';
  ctx.fillRect(px + 8, py + 6, (w - 16) * (p.moisture / 100), 5);
  // fertility dots
  ctx.fillStyle = p.fertility < 30 ? '#ff6b6b' : '#c9e39a';
  ctx.font = '10px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`♥${Math.round(p.fertility)}`, px + w - 6, py + 24);
  ctx.textAlign = 'left';

  if (p.crop) {
    const crop = cropById(p.crop);
    const stage = growthStage(p, crop);
    ctx.font = '30px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(crop.emoji[stage], px + w / 2, py + 48);
    ctx.textAlign = 'left';
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText(crop.name, px + 6, py + 72);
    if (stage === 3) {
      ctx.fillStyle = '#ffe066';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.fillText('✓ RIPE!', px + 6, py + 34);
    }
    if (stage === 4) {
      ctx.fillStyle = '#ffb3b3';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.fillText('🥀 overripe', px + 6, py + 34);
    }
    if (p.pest) {
      ctx.font = '18px system-ui, sans-serif';
      ctx.fillText('🐛', px + w - 24, py + 40);
    }
    if (p.beeBoost) {
      ctx.font = '16px system-ui, sans-serif';
      ctx.fillText('🐝', px + w - 24, py + 58);
    }
    // growth pips
    const frac = Math.min(1, p.growth / crop.days);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(px + 6, py + h - 5, w - 12, 3);
    ctx.fillStyle = '#8dff6e';
    ctx.fillRect(px + 6, py + h - 5, (w - 12) * frac, 3);
  } else {
    ctx.font = '22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillText('·', px + w / 2, py + h / 2 + 8);
    ctx.textAlign = 'left';
  }
  if (hovered) {
    ctx.strokeStyle = '#ffe066';
    ctx.lineWidth = 3;
    rr(ctx, px - 2, py - 2, w + 4, h + 4, 12);
    ctx.stroke();
  }
}

function drawShopPanel(ctx, state, ui) {
  const { x, w } = RIGHT;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  rr(ctx, x, 150, w, 470, 12);
  ctx.fill();
  ctx.fillStyle = '#2e4a20';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText('🌱 Seed Inventory', x + 14, 176);
  let sy = 188;
  for (const crop of CROPS) {
    const owned = state.seeds[crop.id] || 0;
    const locked = crop.unlockLevel > state.level;
    const selected = state.selectedCrop === crop.id;
    ctx.fillStyle = selected ? '#ffe9a8' : '#f3ead6';
    rr(ctx, x + 10, sy, w - 20, 32, 7);
    ctx.fill();
    if (selected) { ctx.strokeStyle = '#2e4a20'; ctx.lineWidth = 2; rr(ctx, x + 10, sy, w - 20, 32, 7); ctx.stroke(); }
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText(locked ? '🔒' : crop.emoji[2], x + 18, sy + 17);
    ctx.fillStyle = locked ? '#999' : '#2e4a20';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText(locked ? `${crop.name} (Lv ${crop.unlockLevel})` : crop.name, x + 42, sy + 13);
    ctx.font = '10px system-ui, sans-serif';
    ctx.fillStyle = '#6b5636';
    ctx.fillText(`${crop.days}d • 🪙${crop.seedCost} → ${crop.sell}${crop.bestSeason ? ` • ${crop.bestSeason} ×${crop.bonus}` : ''}`, x + 42, sy + 26);
    ctx.fillStyle = '#2e4a20';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`×${owned}`, x + w - 16, sy + 19);
    ctx.textAlign = 'left';
    sy += 34;
  }
  // harvest inventory (2 columns, max 2 rows; overflow noted in the header)
  const hy = sy + 6;
  const items = CROPS.filter((c) => (state.harvest[c.id] || 0) > 0);
  ctx.fillStyle = '#2e4a20';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText(items.length > 4 ? `🧺 Harvest Basket (+${items.length - 4} more)` : '🧺 Harvest Basket', x + 14, hy);
  let hyy = hy + 12;
  if (items.length === 0) {
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillStyle = '#8a7a5a';
    ctx.fillText('Empty — harvest ripe crops!', x + 16, hyy + 14);
  } else {
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillStyle = '#2e4a20';
    const shown = items.slice(0, 4);
    shown.forEach((crop, i) => {
      const colX = x + 16 + (i % 2) * 124;
      const rowY = hyy + Math.floor(i / 2) * 18;
      ctx.fillText(`${crop.emoji[3]} ${crop.name} ×${state.harvest[crop.id]}`, colX, rowY + 14);
    });
  }
  // sell button
  const sellY = 520;
  ctx.fillStyle = items.length > 0 ? '#2e7d32' : '#b9b09a';
  rr(ctx, x + 10, sellY, w - 20, 36, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('💰 SELL ALL HARVEST  [Enter]', x + w / 2, sellY + 24);
  ctx.textAlign = 'left';
  // next day button
  const nextY = 564;
  ctx.fillStyle = '#2e4a20';
  rr(ctx, x + 10, nextY, w - 20, 36, 8);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌙 END DAY  [N]', x + w / 2, nextY + 24);
  ctx.textAlign = 'left';
  if (state.trader) {
    ctx.fillStyle = '#7b4a00';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`🧑‍🌾 Trader: 1.5× for ${cropById(state.trader.buys).name} today!`, x + w / 2, nextY + 52);
    ctx.textAlign = 'left';
  }
}

function drawLog(ctx, state) {
  ctx.fillStyle = 'rgba(46, 74, 32, 0.92)';
  rr(ctx, 12, 632, 1256, 156, 12);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText('📜 Garden log', 28, 656);
  if (state.lastEvent) {
    ctx.fillStyle = '#fff';
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText(state.lastEvent.text, 28, 678);
  }
  ctx.fillStyle = '#d8f3c0';
  ctx.font = '13px system-ui, sans-serif';
  state.log.slice(-3).forEach((line, i) => ctx.fillText('• ' + line, 28, 700 + i * 20));
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(`Planted ${state.stats.planted} • Watered ${state.stats.watered} • Harvested ${state.stats.harvested} • Earned ${state.stats.earned} coins`, 1248, 656);
  ctx.fillText('Goal: 600 coins + level 5 by day 60', 1248, 678);
  ctx.textAlign = 'left';
}

function drawEndOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(20, 30, 15, 0.72)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = '#fff8e6';
  rr(ctx, 340, 240, 600, 320, 16);
  ctx.fill();
  ctx.fillStyle = '#2e4a20';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.won ? '🏆 MASTER GARDENER!' : '🍂 Season Over', 640, 310);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText(`60 days • ${state.coins} coins • level ${state.level}`, 640, 352);
  ctx.fillText(`Harvested ${state.stats.harvested} crops • earned ${state.stats.earned} coins`, 640, 382);
  ctx.fillText(state.won ? 'The hollow blooms because of you.' : 'Short of 600 coins + level 5. The soil remembers — try again!', 640, 412);
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('Press R to play again', 640, 470);
  ctx.fillText('Press S to save your garden', 640, 500);
  ctx.textAlign = 'left';
}

function drawHelpOverlay(ctx) {
  ctx.fillStyle = 'rgba(20, 30, 15, 0.78)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = '#fff8e6';
  rr(ctx, 320, 140, 640, 520, 16);
  ctx.fill();
  ctx.fillStyle = '#2e4a20';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌻 How to play Emberroot Hollow', 640, 190);
  ctx.font = '16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  const lines = [
    '1. Pick a seed in the Seed Inventory (click it).',
    '2. Click a plot with the Trowel 🪏 to plant.',
    '3. Water it with the Watering Can 🚿 — crops only',
    '    grow while moisture is 30 or more.',
    '4. Harvest ripe crops with the Basket 🧺, then',
    '    SELL ALL to earn coins.',
    '5. Press N (or END DAY) to sleep and grow a day.',
    '',
    '• Rain waters for free. Heatwaves dry the soil.',
    '• Aphids 🐛 halve growth — spray them off.',
    '• Compost 🪱 restores tired soil after harvests.',
    '• Each season pays extra for its favourite crop.',
    '• Level up to unlock beds, crops and the sprinkler.',
    '• Win: 600 coins and level 5 by the end of day 60.',
  ];
  lines.forEach((l, i) => ctx.fillText(l, 360, 230 + i * 26));
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Press H to close', 640, 620);
  ctx.textAlign = 'left';
}

export function plotAtPoint(mx, my) {
  const { x, y, bedH, bedGap, plotW, plotGap } = GARDEN;
  for (let bi = 0; bi < 5; bi++) {
    const by = y + bi * (bedH + bedGap);
    if (my < by || my > by + bedH) continue;
    for (let pi = 0; pi < 8; pi++) {
      const px = x + pi * (plotW + plotGap);
      if (mx >= px && mx <= px + plotW && my >= by && my <= by + bedH) return { bed: bi, plot: pi };
    }
  }
  return null;
}

export function seedRowAtPoint(mx, my) {
  const { x, w } = RIGHT;
  let sy = 188;
  for (let i = 0; i < CROPS.length; i++) {
    if (mx >= x + 10 && mx <= x + w - 10 && my >= sy && my <= sy + 32) return i;
    sy += 34;
  }
  return -1;
}

export function toolRowAtPoint(mx, my) {
  const { x, w } = LEFT;
  for (let i = 0; i < TOOLS.length; i++) {
    const ty = 190 + i * 52;
    if (mx >= x + 10 && mx <= x + w - 10 && my >= ty && my <= ty + 44) return i;
  }
  return -1;
}

export function sellButtonAtPoint(mx, my) {
  const { x, w } = RIGHT;
  const sellY = 520;
  return mx >= x + 10 && mx <= x + w - 10 && my >= sellY && my <= sellY + 36;
}

export function nextDayButtonAtPoint(mx, my) {
  const { x, w } = RIGHT;
  const nextY = 564;
  return mx >= x + 10 && mx <= x + w - 10 && my >= nextY && my <= nextY + 36;
}
