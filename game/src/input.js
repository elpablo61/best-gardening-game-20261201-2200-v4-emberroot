// input.js — keyboard + mouse for Emberroot Hollow.
// Click a plot to use the tool in hand; click a seed or tool row to pick it;
// arrows/WASD move the cursor, Space applies, N ends the day.

import { CROPS, TOOLS } from './config.js';
import { nextDayButtonAtPoint, plotAtPoint, seedRowAtPoint, sellButtonAtPoint, toolRowAtPoint } from './render.js';

export function attachInput(canvas, handlers) {
  const toLocal = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
  };

  canvas.addEventListener('mousemove', (e) => {
    const p = toLocal(e);
    const hit = plotAtPoint(p.x, p.y);
    if (hit) handlers.onHover(hit.bed, hit.plot);
  });

  canvas.addEventListener('click', (e) => {
    const p = toLocal(e);
    const plot = plotAtPoint(p.x, p.y);
    if (plot) { handlers.onPlot(plot.bed, plot.plot); return; }
    const seed = seedRowAtPoint(p.x, p.y);
    if (seed >= 0) { handlers.onSeed(seed); return; }
    const tool = toolRowAtPoint(p.x, p.y);
    if (tool >= 0) { handlers.onTool(tool); return; }
    if (sellButtonAtPoint(p.x, p.y)) { handlers.onSellAll(); return; }
    if (nextDayButtonAtPoint(p.x, p.y)) { handlers.onNextDay(); return; }
  });

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'arrowup' || k === 'w') { handlers.onCursorMove(0, -1); e.preventDefault(); }
    else if (k === 'arrowdown' || k === 's') { handlers.onCursorMove(0, 1); e.preventDefault(); }
    else if (k === 'arrowleft' || k === 'a') { handlers.onCursorMove(-1, 0); e.preventDefault(); }
    else if (k === 'arrowright' || k === 'd') { handlers.onCursorMove(1, 0); e.preventDefault(); }
    else if (k === ' ' || k === 'enter') { handlers.onApply(); e.preventDefault(); }
    else if (k === 'n') handlers.onNextDay();
    else if (k === 'h') handlers.onHelp();
    else if (k === 'm') handlers.onMute();
    else if (k === 'r') handlers.onRestart();
    else if (k >= '1' && k <= '5') handlers.onTool(Number(k) - 1);
    else if (k === 'q') handlers.onSellAll();
  });
}

export { CROPS, TOOLS };
