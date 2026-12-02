// Harvest Haven — garden state, economy, seasons and rules. Original code.
import {
  COLS, ROWS, DAY_MS, DAYS_PER_SEASON, SEASONS, TOTAL_DAYS, GOAL_COINS,
  WATER_MAX, WATER_PER_USE, CROPS, CROP_KEYS, WEED_CHANCE, POND, seasonOf,
  GARDEN_X, GARDEN_Y, PLOT_W, PLOT_H, PLOT_GAP_X, PLOT_GAP_Y,
} from './config.js';
import { mulberry32 } from './random.js';
import { sfx } from './audio.js';

export function plotAt(col, row) {
  return {
    col, row,
    crop: null,      // crop key or null
    growth: 0,       // 0..1, harvestable at 1
    moisture: 0.4,   // 0..1, growth needs moisture > 0.2
    weed: false,
  };
}

export function newGame(seed) {
  const rng = mulberry32(seed);
  const plots = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) plots.push(plotAt(c, r));
  }
  return {
    mode: 'title', // title | playing | paused | over
    seed,
    rng,
    plots,
    gardener: { x: 640, y: 620, speed: 260, watering: 0, facing: 1 },
    day: 1,
    dayClock: 0, // ms into the current day
    coins: 40,
    coinsEarned: 0,
    score: 0,
    seeds: { lettuce: 6, carrot: 3, tomato: 0, pumpkin: 0 },
    harvest: { lettuce: 0, carrot: 0, tomato: 0, pumpkin: 0 },
    harvestedCount: 0,
    plantedCount: 0,
    wateredCount: 0,
    water: WATER_MAX,
    selected: 'lettuce',
    timeScale: 1,
    floats: [], // {x, y, text, color, life}
    particles: [], // {x, y, vx, vy, life, color, size}
    weedsCleared: 0,
    message: '',
    messageLife: 0,
    stats: null,
  };
}

export function plotIndex(col, row) { return row * COLS + col; }

export function plotRect(col, row) {
  return {
    x: GARDEN_X + col * (PLOT_W + PLOT_GAP_X),
    y: GARDEN_Y + row * (PLOT_H + PLOT_GAP_Y),
    w: PLOT_W,
    h: PLOT_H,
  };
}

export function stageOf(plot) {
  if (!plot.crop) return -1;
  if (plot.growth >= 1) return 3;
  if (plot.growth >= 0.66) return 2;
  if (plot.growth >= 0.33) return 1;
  return 0;
}

export function isInSeason(cropKey, day) {
  return CROPS[cropKey].seasons.includes(seasonOf(day).name);
}

export function growthRate(plot, day) {
  if (!plot.crop) return 0;
  if (plot.moisture <= 0.2) return 0;
  const base = 1 / CROPS[plot.crop].growDays;
  return isInSeason(plot.crop, day) ? base : base * 0.5;
}

function addFloat(g, x, y, text, color) {
  g.floats.push({ x, y, text, color: color || '#fff', life: 1 });
}

function burst(g, x, y, color, n) {
  for (let i = 0; i < (n || 10); i++) {
    const a = g.rng() * Math.PI * 2;
    const sp = 40 + g.rng() * 90;
    g.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
      life: 0.5 + g.rng() * 0.4, color, size: 2 + g.rng() * 3,
    });
  }
}

export function say(g, text) {
  g.message = text;
  g.messageLife = 2.5;
}

export function plantSeed(g, plot) {
  const key = g.selected;
  if (plot.crop) return false;
  if (plot.weed) return false;
  if ((g.seeds[key] || 0) <= 0) {
    say(g, `No ${CROPS[key].name} seeds left — buy more (B)!`);
    sfx.error();
    return false;
  }
  g.seeds[key]--;
  plot.crop = key;
  plot.growth = 0;
  plot.moisture = Math.max(plot.moisture, 0.5);
  g.plantedCount++;
  const r = plotRect(plot.col, plot.row);
  burst(g, r.x + r.w / 2, r.y + r.h / 2, '#8fd07a', 8);
  addFloat(g, r.x + r.w / 2, r.y + 8, `Planted ${CROPS[key].name}`, '#cdeac0');
  sfx.plant();
  return true;
}

export function waterPlot(g, plot) {
  if (g.water < WATER_PER_USE) {
    say(g, 'Can is empty — refill at the pond (R)!');
    sfx.error();
    return false;
  }
  if (!plot.crop && !plot.weed) {
    // Watering bare soil still helps: it pre-wets the bed.
    plot.moisture = 1;
  } else {
    plot.moisture = 1;
  }
  g.water -= WATER_PER_USE;
  g.wateredCount++;
  g.gardener.watering = 0.45;
  const r = plotRect(plot.col, plot.row);
  for (let i = 0; i < 8; i++) {
    g.particles.push({
      x: r.x + 10 + g.rng() * (r.w - 20), y: r.y + 6,
      vx: (g.rng() - 0.5) * 20, vy: 90 + g.rng() * 60,
      life: 0.5, color: '#5fb7e8', size: 2.5,
    });
  }
  sfx.water();
  return true;
}

export function harvestPlot(g, plot) {
  if (!plot.crop || plot.growth < 1) return false;
  if (plot.weed) {
    say(g, 'Clear the weeds first!');
    sfx.error();
    return false;
  }
  const key = plot.crop;
  g.harvest[key]++;
  g.harvestedCount++;
  g.score += 10;
  const r = plotRect(plot.col, plot.row);
  burst(g, r.x + r.w / 2, r.y + r.h / 2, CROPS[key].fruit, 12);
  addFloat(g, r.x + r.w / 2, r.y + 8, `+1 ${CROPS[key].name}`, '#ffe9a8');
  plot.crop = null;
  plot.growth = 0;
  plot.moisture = 0.4;
  sfx.harvest();
  return true;
}

export function clearWeed(g, plot) {
  if (!plot.weed) return false;
  plot.weed = false;
  g.weedsCleared++;
  g.score += 2;
  const r = plotRect(plot.col, plot.row);
  burst(g, r.x + r.w / 2, r.y + r.h / 2, '#7a9e4f', 8);
  sfx.weed();
  return true;
}

export function buySeed(g, key) {
  const crop = CROPS[key];
  if (g.coins < crop.cost) {
    say(g, `Need ${crop.cost} coins for ${crop.name} seeds.`);
    sfx.error();
    return false;
  }
  g.coins -= crop.cost;
  g.seeds[key]++;
  sfx.coin();
  return true;
}

export function sellHarvest(g) {
  let total = 0;
  let count = 0;
  for (const key of CROP_KEYS) {
    const n = g.harvest[key];
    if (n > 0) {
      total += n * CROPS[key].sell;
      count += n;
      g.harvest[key] = 0;
    }
  }
  if (count === 0) {
    say(g, 'Harvest basket is empty — pick something first!');
    sfx.error();
    return false;
  }
  g.coins += total;
  g.coinsEarned += total;
  g.score += total;
  addFloat(g, 640, 120, `Sold ${count} crops for ${total} coins!`, '#ffd94d');
  burst(g, 640, 120, '#ffd94d', 16);
  sfx.coin();
  return true;
}

export function refillCan(g) {
  if (g.water >= WATER_MAX) {
    say(g, 'Can is already full.');
    return false;
  }
  g.water = WATER_MAX;
  say(g, 'Watering can refilled!');
  sfx.refill();
  return true;
}

export function nearestPlot(g, x, y, maxDist) {
  let best = null;
  let bestD = maxDist || 90;
  for (const p of g.plots) {
    const r = plotRect(p.col, p.row);
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    const d = Math.hypot(cx - x, cy - y);
    if (d < bestD) { bestD = d; best = p; }
  }
  return best;
}

export function plotAtPoint(x, y) {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const rect = plotRect(c, r);
      if (x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h) {
        return { col: c, row: r };
      }
    }
  }
  return null;
}

export function inPond(x, y) {
  return x >= POND.x && x <= POND.x + POND.w && y >= POND.y && y <= POND.y + POND.h;
}

// Context action on a plot: weed -> clear, mature -> harvest, empty -> plant, else water.
export function actOnPlot(g, plot) {
  if (!plot) return false;
  if (plot.weed) return clearWeed(g, plot);
  if (plot.crop && plot.growth >= 1) return harvestPlot(g, plot);
  if (!plot.crop) return plantSeed(g, plot);
  return waterPlot(g, plot);
}

function endDay(g) {
  // Growth advances on watered plots; moisture dries; weeds may sprout.
  for (const p of g.plots) {
    if (p.crop) {
      p.growth = Math.min(1, p.growth + growthRate(p, g.day));
      p.moisture = Math.max(0, p.moisture - 0.45);
    } else {
      p.moisture = Math.max(0, p.moisture - 0.2);
    }
    if (!p.weed && g.rng() < WEED_CHANCE) p.weed = true;
  }
  g.day++;
  if (g.day > TOTAL_DAYS) {
    finishYear(g);
    return;
  }
  const s = seasonOf(g.day);
  if (s.dayInSeason === 1) {
    say(g, `${s.name} has arrived!`);
    sfx.season();
  }
}

function finishYear(g) {
  g.mode = 'over';
  // Auto-sell whatever is left in the basket at year end.
  let bonus = 0;
  for (const key of CROP_KEYS) {
    bonus += g.harvest[key] * CROPS[key].sell;
    g.harvest[key] = 0;
  }
  g.coins += bonus;
  g.coinsEarned += bonus;
  g.score += bonus;
  const rank = g.coinsEarned >= GOAL_COINS ? 'Master Gardener'
    : g.coinsEarned >= 120 ? 'Seasoned Grower'
    : g.coinsEarned >= 60 ? 'Sprouting Talent'
    : 'First-Time Gardener';
  g.stats = {
    coinsEarned: g.coinsEarned,
    harvested: g.harvestedCount,
    planted: g.plantedCount,
    watered: g.wateredCount,
    weeds: g.weedsCleared,
    score: g.score,
    goal: GOAL_COINS,
    goalMet: g.coinsEarned >= GOAL_COINS,
    rank,
    bonus,
  };
  sfx.gameover();
}

export function update(g, dtMs) {
  // Particles and floating text always animate.
  const dt = dtMs / 1000;
  for (const p of g.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 160 * dt;
    p.life -= dt;
  }
  g.particles = g.particles.filter((p) => p.life > 0);
  for (const f of g.floats) {
    f.y -= 28 * dt;
    f.life -= dt * 0.8;
  }
  g.floats = g.floats.filter((f) => f.life > 0);
  if (g.messageLife > 0) g.messageLife -= dt;
  if (g.gardener.watering > 0) g.gardener.watering -= dt;

  if (g.mode !== 'playing') return;

  // Day clock.
  g.dayClock += dtMs * g.timeScale;
  while (g.dayClock >= DAY_MS) {
    g.dayClock -= DAY_MS;
    endDay(g);
    if (g.mode !== 'playing') break;
  }
}
