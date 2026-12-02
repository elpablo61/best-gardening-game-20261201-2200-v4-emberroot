# 🌻 Emberroot Hollow — a gardening game

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/elpablo61/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![entries](https://make.fun/badge/best-gardening-game-20261201-2200/elpablo61/best-gardening-game-20261201-2200/entries.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/elpablo61/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

**Emberroot Hollow** is a complete, original gardening game that runs offline in a desktop browser from static files. 60 days, 4 seasons, 5 beds × 8 plots, 8 crops on different schedules — plant, water, harvest, sell, and become the Master Gardener.

## How to play

1. **Pick a seed** in the Seed Inventory (click it), then plant it with the Trowel 🪏.
2. **Water** with the Watering Can 🚿 — crops only grow while soil moisture is 30 or more.
3. **Harvest** ripe crops with the Basket 🧺, then **SELL ALL** to earn coins.
4. Press **N** (or END DAY) to sleep and grow a day.

## Depth

- **Water & soil carry between days** — moisture dries at a different rate each season; fertility drops with every harvest and needs compost 🪱.
- **Seasons reward choices** — Spring loves Pippea, Summer loves Sunmelon and Ember Pepper, Autumn loves Auricorn and Glowshroom, Winter loves Frost Turnip.
- **Random events** — rain waters everything free, heatwaves dry the soil, frost stalls growth, aphids 🐛 halve growth until sprayed, bees 🐝 double growth, and a travelling trader pays 1.5× for one crop each week.
- **Progression** — XP and levels unlock beds 4–5, Frost Turnip, Moonberry, Glowshroom, Ember Pepper and a sprinkler (auto-water every morning).
- **Win / lose** — reach **600 coins and level 5 by the end of day 60** to become Master Gardener; go bankrupt with nothing left and the hollow goes quiet. Overripe crops sell for half price, so harvest on time.

## Controls

- **Mouse:** click a plot to use the tool in hand; click a seed or tool row to pick it; click SELL ALL / END DAY.
- **Keyboard:** `1–5` tools, arrows/WASD move the cursor, `Space`/`Enter` applies the tool, `N` next day, `H` help, `M` sound, `R` restart.

## Play it

```sh
node serve.ts   # then open http://localhost:8080
```

Or open `game/index.html` from any static server. No network requests, no libraries — just canvas, emoji art and WebAudio blips. `?shot=1..3` stages a scene for screenshots.

## Layout

- `game/index.html` — the page and its buttons
- `game/src/config.js` — crops, seasons, tools, prices
- `game/src/random.js` — deterministic seeded RNG
- `game/src/state.js` — garden state (beds, plots, inventories)
- `game/src/simulation.js` — planting, growth, events, market, win/lose
- `game/src/render.js` — the whole garden on one canvas
- `game/src/input.js` — mouse + keyboard
- `game/src/audio.js` — WebAudio synth sounds
- `game/src/shots.js` — deterministic screenshot scenes
- `game/src/main.js` — bootstrap, game loop, save/load
- `main.ts` — hands the game in (copies `game/` + `screenshots/`, writes `dossier.json`)
- `screenshots/` — three real renders of the game's own code

## License

MIT — see `LICENSE`.
