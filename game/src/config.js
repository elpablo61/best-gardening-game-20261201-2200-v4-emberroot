// config.js — Emberroot Hollow: every number that defines the garden.
// Crops pay off on different schedules; water and soil carry between days;
// each season rewards different crops, so what to plant now is a real choice.

export const GAME_NAME = 'Emberroot Hollow';
export const DAYS_PER_SEASON = 15;
export const TOTAL_DAYS = 60;
export const WIN_COINS = 600;
export const WIN_LEVEL = 5;
export const START_COINS = 40;

export const SEASONS = [
  { id: 'spring', name: 'Spring', emoji: '🌸', tint: '#b8e6a0', dry: 25, rain: 0.22 },
  { id: 'summer', name: 'Summer', emoji: '☀️', tint: '#ffe9a8', dry: 35, rain: 0.12 },
  { id: 'autumn', name: 'Autumn', emoji: '🍂', tint: '#f2c48d', dry: 25, rain: 0.18 },
  { id: 'winter', name: 'Winter', emoji: '❄️', tint: '#cfe8f5', dry: 15, rain: 0.10 },
];

// stage: 0 seed, 1 sprout, 2 growing, 3 mature, 4 overripe
export const CROPS = [
  { id: 'pippea', name: 'Pippea', emoji: ['🌱', '🌿', '🫛', '🫛', '🥀'], days: 3, seedCost: 4, sell: 9, bestSeason: 'spring', bonus: 1.5, unlockLevel: 1, blurb: 'Fast and friendly. Spring loves it.' },
  { id: 'starcarrot', name: 'Star Carrot', emoji: ['🌱', '🌿', '🥕', '🥕', '🥀'], days: 4, seedCost: 6, sell: 14, bestSeason: null, bonus: 1, unlockLevel: 1, blurb: 'Steady all year round.' },
  { id: 'sunmelon', name: 'Sunmelon', emoji: ['🌱', '🌿', '🍈', '🍉', '🥀'], days: 5, seedCost: 10, sell: 26, bestSeason: 'summer', bonus: 1.5, unlockLevel: 1, blurb: 'Big summer payoff.' },
  { id: 'auricorn', name: 'Auricorn', emoji: ['🌱', '🌿', '🌽', '🌽', '🥀'], days: 6, seedCost: 12, sell: 30, bestSeason: 'autumn', bonus: 1.4, unlockLevel: 1, blurb: 'Golden ears, autumn gold.' },
  { id: 'frosturnip', name: 'Frost Turnip', emoji: ['🌱', '🌿', '🥔', '🥔', '🥀'], days: 6, seedCost: 9, sell: 24, bestSeason: 'winter', bonus: 1.5, unlockLevel: 2, blurb: 'Sweetens after frost.' },
  { id: 'moonberry', name: 'Moonberry', emoji: ['🌱', '🌿', '🫐', '🫐', '🥀'], days: 7, seedCost: 15, sell: 40, bestSeason: null, bonus: 1, unlockLevel: 2, blurb: 'Slow, rare, worth it.' },
  { id: 'glowshroom', name: 'Glowshroom', emoji: ['🌱', '🍄', '🍄', '✨', '🥀'], days: 8, seedCost: 18, sell: 48, bestSeason: 'autumn', bonus: 1.5, unlockLevel: 3, blurb: 'Glows in the shade. Hates a soaking.' },
  { id: 'emberpepper', name: 'Ember Pepper', emoji: ['🌱', '🌿', '🌶️', '🌶️', '🥀'], days: 9, seedCost: 22, sell: 60, bestSeason: 'summer', bonus: 2.0, unlockLevel: 4, blurb: 'Nine days of heat for the biggest purse.' },
];

export const TOOLS = [
  { id: 'plant', name: 'Trowel', emoji: '🪏', key: '1', blurb: 'Plant the selected seed' },
  { id: 'water', name: 'Watering Can', emoji: '🚿', key: '2', blurb: 'Water a plot (+60 moisture)' },
  { id: 'harvest', name: 'Basket', emoji: '🧺', key: '3', blurb: 'Harvest a mature crop' },
  { id: 'spray', name: 'Pest Spray', emoji: '🧴', key: '4', blurb: 'Clear aphids off a plot' },
  { id: 'compost', name: 'Compost', emoji: '🪱', key: '5', blurb: 'Restore soil fertility (+50)' },
];

export const COMPOST_COST = 8;
export const SPRAY_COST = 3;
export const SPRINKLER_COST = 60;
export const WATER_PER_CAN = 60;
export const MOISTURE_MIN_GROW = 30;
export const FERTILITY_PER_HARVEST = 20;
export const LEVEL_XP = [0, 60, 150, 300, 500, 800]; // xp needed to reach level i+1
export const BED_UNLOCK_LEVEL = [1, 1, 1, 2, 3]; // bed index -> level needed
export const EVENT_CHANCES = { rain: 0.18, heatwave: 0.10, frost: 0.08, aphids: 0.15, bees: 0.12 };
export const TRADER_EVERY_DAYS = 7;

export function cropById(id) {
  return CROPS.find((c) => c.id === id);
}

export function seasonOfDay(day) {
  const idx = Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
  return SEASONS[idx];
}

export function levelForXp(xp) {
  let level = 1;
  for (let i = 0; i < LEVEL_XP.length; i++) {
    if (xp >= LEVEL_XP[i]) level = i + 1;
  }
  return level;
}

export function seasonBonus(crop, seasonId) {
  return crop.bestSeason === seasonId ? crop.bonus : 1;
}
