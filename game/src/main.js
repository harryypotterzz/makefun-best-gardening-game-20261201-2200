// Harvest Haven — main loop, input wiring and the playtest snapshot hook.
// Original code, written for this entry.
import { W, H, CROP_KEYS, POND, GARDEN_X, GARDEN_Y, PLOT_W, PLOT_H, PLOT_GAP_X, PLOT_GAP_Y, COLS, ROWS } from './config.js';
import { hashSeed } from './random.js';
import { createInput } from './input.js';
import { newGame, update, actOnPlot, buySeed, sellHarvest, refillCan, nearestPlot, plotAtPoint, inPond, plotRect, say } from './world.js';
import { draw } from './render.js';
import { applyShot } from './shots.js';
import { sfx, setMuted, isMuted } from './audio.js';

const params = new URLSearchParams(location.search);
const seed = hashSeed(params.get('seed') || 'harvest-haven-1');
const shot = parseInt(params.get('shot') || '0', 10);
const ff = parseFloat(params.get('ff') || '1');

const canvas = document.getElementById('game');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');
const input = createInput(canvas);

const g = newGame(seed);
g.timeScale = ff;
if (shot > 0) applyShot(g, shot);
// Title-screen backdrop: a lived-in garden behind the title text.
if (shot === 0 || shot === 1) {
  const demo = newGame(seed);
  applyShot(demo, 2);
  g.plots = demo.plots;
}

function seedPanelHit(x, y) {
  // Returns crop key if the click landed on a seed row, else null.
  if (x < 764 || x > 1250 || y < 188 || y > 188 + 4 * 34) return null;
  const i = Math.floor((y - 188) / 34);
  if (i < 0 || i >= CROP_KEYS.length) return null;
  return { key: CROP_KEYS[i], buy: x > 1200 };
}

function sellButtonHit(x, y) {
  return x >= 778 && x <= 978 && y >= 430 && y <= 458;
}

function clampGardener() {
  g.gardener.x = Math.max(40, Math.min(W - 40, g.gardener.x));
  g.gardener.y = Math.max(560, Math.min(H - 50, g.gardener.y));
}

function handleClick(c) {
  if (g.mode === 'title') return;
  if (g.mode === 'over') return;
  if (g.mode === 'paused') return;
  if (inPond(c.x, c.y)) { refillCan(g); return; }
  const seedHit = seedPanelHit(c.x, c.y);
  if (seedHit) {
    if (seedHit.buy) buySeed(g, seedHit.key);
    else { g.selected = seedHit.key; sfx.click(); }
    return;
  }
  if (sellButtonHit(c.x, c.y)) { sellHarvest(g); return; }
  const hit = plotAtPoint(c.x, c.y);
  if (hit) {
    const plot = g.plots[hit.row * COLS + hit.col];
    actOnPlot(g, plot);
    return;
  }
  // Clicked open grass: walk the gardener toward it (simple teleport-free nudge).
  g.gardener.x = Math.max(40, Math.min(W - 40, c.x));
  g.gardener.y = Math.max(560, Math.min(H - 50, c.y));
}

function stepKeys() {
  const p = input.pressed;
  if (p.Enter) {
    if (g.mode === 'title') {
      // The title screen shows a demo garden as its backdrop; a real game
      // always starts with empty beds.
      const fresh = newGame(seed);
      g.plots = fresh.plots;
      g.mode = 'playing';
      sfx.click();
    }
  }
  if (p.KeyR) {
    if (g.mode === 'over') {
      const fresh = newGame(seed);
      Object.assign(g, fresh);
      g.timeScale = ff;
      if (shot > 0) applyShot(g, shot);
      sfx.click();
    } else if (g.mode === 'playing') {
      refillCan(g);
    }
  }
  if (p.KeyP) {
    if (g.mode === 'playing') { g.mode = 'paused'; sfx.click(); }
    else if (g.mode === 'paused') { g.mode = 'playing'; sfx.click(); }
  }
  if (p.KeyM) { setMuted(!isMuted()); say(g, isMuted() ? 'Sound off' : 'Sound on'); }
  if (g.mode !== 'playing') return;
  if (p.Space) {
    const plot = nearestPlot(g, g.gardener.x, g.gardener.y - 20, 110);
    if (plot) actOnPlot(g, plot);
  }
  if (p.KeyH) {
    const plot = nearestPlot(g, g.gardener.x, g.gardener.y - 20, 110);
    if (plot && plot.crop && plot.growth >= 1) actOnPlot(g, plot);
  }
  if (p.KeyB) buySeed(g, g.selected);
  if (p.KeyS) sellHarvest(g);
  const idx = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].findIndex((k) => p[k]);
  if (idx >= 0) { g.selected = CROP_KEYS[idx]; sfx.click(); }
}

let last = performance.now();
let elapsed = 0;

function frame(now) {
  const dt = Math.min(100, now - last);
  last = now;
  elapsed += dt / 1000;

  stepKeys();
  const click = input.takeClick();
  if (click) handleClick(click);

  // Movement (playing only).
  if (g.mode === 'playing') {
    const a = input.axis();
    if (a.x !== 0 || a.y !== 0) {
      g.gardener.x += a.x * g.gardener.speed * (dt / 1000);
      g.gardener.y += a.y * g.gardener.speed * (dt / 1000);
      if (a.x !== 0) g.gardener.facing = a.x > 0 ? 1 : -1;
      clampGardener();
    }
  }
  input.endFrame();

  update(g, dt);

  // Hover plot for the highlight.
  let hoverPlot = null;
  if (g.mode === 'playing') {
    const m = input.mouse;
    const hit = plotAtPoint(m.x, m.y);
    if (hit) hoverPlot = hit;
  }

  draw(ctx, g, elapsed, hoverPlot);
  requestAnimationFrame(frame);
}

// Read-only snapshot for playtesting (mode/score/state, no cheats, no control).
window.__game = function () {
  const plots = g.plots.map((p) => ({
    crop: p.crop, growth: Math.round(p.growth * 100) / 100,
    moisture: Math.round(p.moisture * 100) / 100, weed: p.weed,
  }));
  return {
    mode: g.mode,
    day: g.day,
    coins: g.coins,
    coinsEarned: g.coinsEarned,
    score: g.score,
    water: Math.round(g.water),
    seeds: { ...g.seeds },
    harvest: { ...g.harvest },
    harvested: g.harvestedCount,
    planted: g.plantedCount,
    watered: g.wateredCount,
    weedsCleared: g.weedsCleared,
    selected: g.selected,
    gardener: { x: Math.round(g.gardener.x), y: Math.round(g.gardener.y) },
    stats: g.stats,
    plots,
  };
};

requestAnimationFrame(frame);
