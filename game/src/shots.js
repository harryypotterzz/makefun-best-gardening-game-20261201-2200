// Deterministic screenshot scenes for Harvest Haven (?shot=N&seed=S).
// Each scene sets the world up directly so the same seed replays the same frame.
// Original code, written for this entry.
import { CROP_KEYS } from './config.js';
import { plotIndex } from './world.js';

function setPlot(g, col, row, crop, growth, moisture, weed) {
  const p = g.plots[plotIndex(col, row)];
  p.crop = crop;
  p.growth = growth;
  p.moisture = moisture;
  p.weed = !!weed;
}

// Scene 2: Spring day 8 — beds at every growth stage, gardener mid-garden, can in hand.
function scenePlay(g) {
  g.mode = 'playing';
  g.day = 8;
  g.dayClock = 3000;
  g.coins = 86;
  g.coinsEarned = 74;
  g.score = 210;
  g.water = 72;
  g.selected = 'tomato';
  g.seeds = { lettuce: 4, carrot: 5, tomato: 3, pumpkin: 1 };
  g.harvest = { lettuce: 3, carrot: 2, tomato: 0, pumpkin: 0 };
  g.harvestedCount = 5;
  g.plantedCount = 14;
  g.wateredCount = 22;
  const layout = [
    // col, row, crop, growth, moisture, weed
    [0, 0, 'lettuce', 1.0, 0.8, false], [1, 0, 'lettuce', 0.5, 0.7, false],
    [2, 0, 'carrot', 0.8, 0.9, false], [3, 0, 'carrot', 0.3, 0.6, false],
    [4, 0, 'lettuce', 0.15, 0.5, false], [5, 0, null, 0.4, 0.5, true],
    [0, 1, 'carrot', 1.0, 0.9, false], [1, 1, 'lettuce', 0.7, 0.4, false],
    [2, 1, 'carrot', 0.45, 0.8, false], [3, 1, null, 0, 0.3, false],
    [4, 1, 'lettuce', 1.0, 0.7, false], [5, 1, 'carrot', 0.2, 0.6, false],
    [0, 2, null, 0, 0.5, false], [1, 2, 'lettuce', 0.9, 0.8, false],
    [2, 2, 'carrot', 0.6, 0.2, false], [3, 2, 'carrot', 1.0, 0.9, false],
    [4, 2, 'lettuce', 0.35, 0.7, false], [5, 2, null, 0, 0.4, true],
    [0, 3, 'lettuce', 0.55, 0.6, false], [1, 3, null, 0, 0.5, false],
    [2, 3, 'carrot', 0.75, 0.8, false], [3, 3, 'lettuce', 1.0, 0.9, false],
    [4, 3, 'carrot', 0.1, 0.5, false], [5, 3, null, 0, 0.3, false],
  ];
  for (const [c, r, crop, growth, moist, weed] of layout) setPlot(g, c, r, crop, growth, moist, weed);
  g.gardener.x = 380;
  g.gardener.y = 560;
  g.gardener.facing = 1;
  g.gardener.watering = 0.4;
}

// Scene 3: Summer day 34 — tomatoes ripe, pumpkins growing, basket fuller.
function sceneSummer(g) {
  g.mode = 'playing';
  g.day = 34;
  g.dayClock = 2500;
  g.coins = 154;
  g.coinsEarned = 148;
  g.score = 480;
  g.water = 88;
  g.selected = 'pumpkin';
  g.seeds = { lettuce: 2, carrot: 3, tomato: 4, pumpkin: 2 };
  g.harvest = { lettuce: 4, carrot: 6, tomato: 5, pumpkin: 0 };
  g.harvestedCount = 15;
  g.plantedCount = 31;
  g.wateredCount = 57;
  const layout = [
    [0, 0, 'tomato', 1.0, 0.9, false], [1, 0, 'tomato', 1.0, 0.8, false],
    [2, 0, 'tomato', 0.7, 0.8, false], [3, 0, 'pumpkin', 0.4, 0.7, false],
    [4, 0, 'pumpkin', 0.55, 0.6, false], [5, 0, 'carrot', 1.0, 0.9, false],
    [0, 1, 'carrot', 1.0, 0.8, false], [1, 1, 'tomato', 0.85, 0.7, false],
    [2, 1, 'tomato', 0.4, 0.9, false], [3, 1, 'pumpkin', 0.3, 0.5, false],
    [4, 1, null, 0, 0.4, false], [5, 1, 'tomato', 1.0, 0.8, false],
    [0, 2, 'lettuce', 1.0, 0.9, false], [1, 2, 'tomato', 0.6, 0.7, false],
    [2, 2, 'carrot', 0.5, 0.6, false], [3, 2, 'pumpkin', 0.65, 0.8, false],
    [4, 2, 'tomato', 1.0, 0.9, false], [5, 2, null, 0, 0.3, true],
    [0, 3, 'tomato', 0.3, 0.6, false], [1, 3, 'carrot', 1.0, 0.8, false],
    [2, 3, 'tomato', 0.9, 0.7, false], [3, 3, 'pumpkin', 0.2, 0.5, false],
    [4, 3, 'lettuce', 0.8, 0.7, false], [5, 3, 'tomato', 1.0, 0.9, false],
  ];
  for (const [c, r, crop, growth, moist, weed] of layout) setPlot(g, c, r, crop, growth, moist, weed);
  g.gardener.x = 470;
  g.gardener.y = 590;
  g.gardener.facing = -1;
  g.gardener.watering = 0.4;
}

// Scene 4: year-end results screen with final stats.
function sceneOver(g) {
  sceneSummer(g);
  g.mode = 'over';
  g.stats = {
    coinsEarned: 214,
    harvested: 42,
    planted: 58,
    watered: 121,
    weeds: 9,
    score: 864,
    goal: 200,
    goalMet: true,
    rank: 'Master Gardener',
    bonus: 0,
  };
  g.coins = 214;
  g.coinsEarned = 214;
  g.score = 864;
}

export function applyShot(g, shot) {
  if (shot === 2) scenePlay(g);
  else if (shot === 3) sceneSummer(g);
  else if (shot === 4) sceneOver(g);
  // shot 1 (or anything else) stays on the title screen.
}
