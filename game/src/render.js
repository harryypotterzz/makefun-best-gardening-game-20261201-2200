// Harvest Haven — all canvas drawing. Original code, written for this entry.
import {
  W, H, COLS, ROWS, CROPS, CROP_KEYS, POND, WATER_MAX,
  GOAL_COINS, TOTAL_DAYS, SEASONS, seasonOf,
} from './config.js';
import { plotRect, stageOf, isInSeason } from './world.js';

const SKY = {
  Spring: ['#a8dcff', '#eafaff'],
  Summer: ['#7ec8ff', '#fff6c9'],
  Autumn: ['#ffc98a', '#ffefd2'],
};
const GRASS = { Spring: '#79c94f', Summer: '#5da93e', Autumn: '#b99a45' };

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align, weight) {
  ctx.fillStyle = color;
  ctx.font = `${weight || 'bold'} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function drawCrop(ctx, cropKey, stage, cx, cy, t) {
  const crop = CROPS[cropKey];
  ctx.save();
  ctx.translate(cx, cy);
  if (stage === 0) {
    // Seeds: three small dots in the soil.
    ctx.fillStyle = '#5b3a1e';
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.arc(dx, 4, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 1) {
    // Sprout: two fresh leaves.
    ctx.fillStyle = '#7ed957';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(s * 8, -4, 9, 5, s * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#4a9e35';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.lineTo(0, -2);
    ctx.stroke();
  } else if (stage === 2) {
    // Growing bush.
    ctx.fillStyle = crop.leaf;
    for (const [dx, dy, r] of [[-12, 2, 11], [12, 2, 11], [0, -6, 13], [-6, 8, 9], [7, 8, 9]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(-4, -8, 5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Mature plant with fruit, crop-specific.
    ctx.fillStyle = crop.leaf;
    for (const [dx, dy, r] of [[-14, 4, 12], [14, 4, 12], [0, -8, 14], [-7, 10, 10], [8, 10, 10]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = crop.fruit;
    if (cropKey === 'lettuce') {
      ctx.beginPath(); ctx.arc(-6, -2, 9, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(7, 2, 8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 8, 7, 0, Math.PI * 2); ctx.fill();
    } else if (cropKey === 'carrot') {
      for (const dx of [-12, 0, 12]) {
        ctx.beginPath();
        ctx.moveTo(dx - 5, 12);
        ctx.lineTo(dx + 5, 12);
        ctx.lineTo(dx, 24);
        ctx.closePath();
        ctx.fill();
      }
    } else if (cropKey === 'tomato') {
      for (const [dx, dy] of [[-10, -4], [9, -6], [0, 6]]) {
        ctx.beginPath(); ctx.arc(dx, dy, 7, 0, Math.PI * 2); ctx.fill();
      }
    } else if (cropKey === 'pumpkin') {
      ctx.beginPath(); ctx.arc(0, 6, 16, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(120,50,0,0.5)';
      ctx.lineWidth = 2;
      for (const dx of [-8, 0, 8]) {
        ctx.beginPath();
        ctx.moveTo(dx, -8);
        ctx.quadraticCurveTo(dx * 1.4, 6, dx, 20);
        ctx.stroke();
      }
      ctx.strokeStyle = '#3f7d2c';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(3, -16); ctx.stroke();
    }
    // Ready sparkle.
    const pulse = 0.6 + 0.4 * Math.sin(t * 4);
    ctx.fillStyle = `rgba(255, 215, 77, ${0.5 + 0.5 * pulse})`;
    for (const [dx, dy] of [[-20, -16], [20, -14]]) {
      ctx.beginPath();
      ctx.moveTo(dx, dy - 5); ctx.lineTo(dx + 2, dy - 1); ctx.lineTo(dx + 6, dy);
      ctx.lineTo(dx + 2, dy + 1); ctx.lineTo(dx, dy + 5); ctx.lineTo(dx - 2, dy + 1);
      ctx.lineTo(dx - 6, dy); ctx.lineTo(dx - 2, dy - 1);
      ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
}

function drawWeed(ctx, cx, cy) {
  ctx.strokeStyle = '#2f6b1e';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (const [dx, lean] of [[-12, -6], [-4, 2], [4, -3], [12, 5]]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx, cy + 10);
    ctx.quadraticCurveTo(cx + dx + lean, cy - 4, cx + dx + lean * 1.6, cy - 14);
    ctx.stroke();
  }
  ctx.fillStyle = '#2f6b1e';
  ctx.beginPath(); ctx.arc(cx, cy - 14, 3, 0, Math.PI * 2); ctx.fill();
}

function drawGardener(ctx, g, t) {
  const { x, y, facing, watering } = g.gardener;
  const bob = Math.sin(t * 8) * 1.5;
  ctx.save();
  ctx.translate(x, y + bob * 0.3);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(0, 26, 20, 7, 0, 0, Math.PI * 2); ctx.fill();
  // Legs.
  ctx.fillStyle = '#4a3b2a';
  ctx.fillRect(-11, 12, 8, 14);
  ctx.fillRect(3, 12, 8, 14);
  // Body: shirt + apron.
  ctx.fillStyle = '#e2574c';
  rr(ctx, -15, -8, 30, 22, 8);
  ctx.fill();
  ctx.fillStyle = '#3f7d2c';
  rr(ctx, -11, -2, 22, 16, 5);
  ctx.fill();
  // Head + straw hat.
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath(); ctx.arc(0, -18, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c15a';
  ctx.beginPath(); ctx.ellipse(0, -24, 17, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9a83c';
  ctx.beginPath(); ctx.arc(0, -25, 9, Math.PI, 0); ctx.fill();
  // Arm + watering can in hand (always visible — the brief wants it on screen).
  const canX = facing * 20;
  const tilt = watering > 0 ? 0.7 : 0.15;
  ctx.strokeStyle = '#e2574c';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(facing * 8, -2);
  ctx.lineTo(canX, 4);
  ctx.stroke();
  ctx.save();
  ctx.translate(canX, 6);
  ctx.rotate(facing * tilt);
  ctx.fillStyle = '#5b8fd6';
  rr(ctx, -9, -7, 20, 14, 4);
  ctx.fill();
  ctx.fillStyle = '#3f6fb0';
  ctx.fillRect(-13, -3, 5, 6); // spout
  ctx.fillStyle = '#7fb3e8';
  ctx.beginPath(); ctx.arc(8, -4, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Watering droplets.
  if (watering > 0) {
    ctx.fillStyle = 'rgba(95,183,232,0.9)';
    for (let i = 0; i < 5; i++) {
      const dx = canX + facing * (10 + i * 5);
      const dy = 12 + ((t * 260 + i * 13) % 26);
      ctx.beginPath(); ctx.arc(dx, dy, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

function drawCalendar(ctx, g) {
  const s = seasonOf(g.day);
  const x = 900;
  const y = 8;
  const w = 342;
  const h = 48;
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  rr(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 1;
  rr(ctx, x, y, w, h, 10);
  ctx.stroke();
  // Season chips.
  const chipW = 62;
  const chipH = 20;
  SEASONS.forEach((name, i) => {
    const cx = x + 10 + i * (chipW + 6);
    const cy = y + 8;
    const active = i === s.index;
    ctx.fillStyle = active ? (i === 0 ? '#69b34c' : i === 1 ? '#f0a832' : '#c96a2c') : '#e3e8dd';
    rr(ctx, cx, cy, chipW, chipH, 9);
    ctx.fill();
    text(ctx, name.slice(0, 3).toUpperCase(), cx + chipW / 2, cy + chipH / 2 + 0.5, 11, active ? '#fff' : '#6b7a5e', 'center');
  });
  // Day dots for the current season.
  const dotsX = x + 10;
  const dotsY = y + 36;
  for (let d = 0; d < 20; d++) {
    ctx.fillStyle = d < s.dayInSeason ? '#3f7d2c' : '#d5dcc9';
    ctx.beginPath();
    ctx.arc(dotsX + d * 9.5 + 3, dotsY, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  text(ctx, `Day ${g.day} / ${TOTAL_DAYS}`, x + 218, y + 18, 14, '#3a4a2f', 'left');
  text(ctx, `${s.name} · Day ${s.dayInSeason}`, x + 218, y + 38, 12, '#6b7a5e', 'left');
}

function drawTopBar(ctx, g) {
  ctx.fillStyle = 'rgba(46, 80, 32, 0.92)';
  ctx.fillRect(0, 0, W, 64);
  text(ctx, 'HARVEST HAVEN', 16, 32, 22, '#ffe9a8', 'left');
  // Coins + score + goal.
  text(ctx, `Coins: ${g.coins}`, 300, 24, 18, '#fff', 'left');
  text(ctx, `Score: ${g.score}`, 300, 46, 14, '#cdeac0', 'left');
  const pct = Math.min(1, g.coinsEarned / GOAL_COINS);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rr(ctx, 470, 20, 180, 16, 8);
  ctx.fill();
  ctx.fillStyle = pct >= 1 ? '#ffd94d' : '#8fd07a';
  rr(ctx, 470, 20, Math.max(16, 180 * pct), 16, 8);
  ctx.fill();
  text(ctx, `Goal ${g.coinsEarned}/${GOAL_COINS} coins`, 470, 48, 12, '#fff', 'left');
  drawCalendar(ctx, g);
}

function drawSeedPanel(ctx, g, hover) {
  const x = 764;
  const y = 150;
  const w = 486;
  const h = 182;
  ctx.fillStyle = 'rgba(255,255,255,0.94)';
  rr(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.1)';
  rr(ctx, x, y, w, h, 12);
  ctx.stroke();
  text(ctx, 'SEED POUCH  (1–4 select · B buy)', x + 14, y + 20, 14, '#3a4a2f', 'left');
  CROP_KEYS.forEach((key, i) => {
    const crop = CROPS[key];
    const ry = y + 38 + i * 34;
    const sel = g.selected === key;
    if (sel) {
      ctx.fillStyle = '#e6f4d8';
      rr(ctx, x + 8, ry - 2, w - 16, 30, 8);
      ctx.fill();
    }
    // Crop colour dot.
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.arc(x + 26, ry + 12, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(x + 26, ry + 12, 4.5, 0, Math.PI * 2); ctx.fill();
    text(ctx, `${i + 1}. ${crop.name}`, x + 44, ry + 13, 14, '#2c3a22', 'left');
    const inSeason = isInSeason(key, g.day);
    text(ctx, inSeason ? 'in season' : 'off-season', x + 190, ry + 13, 12, inSeason ? '#3f7d2c' : '#b06a2c', 'left');
    text(ctx, `${crop.growDays}d · ${crop.cost}c`, x + 290, ry + 13, 12, '#6b7a5e', 'left');
    text(ctx, `x${g.seeds[key]}`, x + 400, ry + 13, 15, g.seeds[key] > 0 ? '#2c3a22' : '#c0392b', 'left');
    text(ctx, '[+buy]', x + 448, ry + 13, 12, g.coins >= crop.cost ? '#2f6fb0' : '#9aa78d', 'left');
  });
}

function drawHarvestPanel(ctx, g) {
  const x = 764;
  const y = 342;
  const w = 486;
  const h = 128;
  ctx.fillStyle = 'rgba(255,255,255,0.94)';
  rr(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.1)';
  rr(ctx, x, y, w, h, 12);
  ctx.stroke();
  text(ctx, 'HARVEST BASKET  (S — sell all)', x + 14, y + 20, 14, '#3a4a2f', 'left');
  let total = 0;
  CROP_KEYS.forEach((key, i) => {
    const crop = CROPS[key];
    const n = g.harvest[key];
    total += n * crop.sell;
    const cx = x + 20 + i * 118;
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.arc(cx + 10, y + 52, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(cx + 10, y + 52, 4.5, 0, Math.PI * 2); ctx.fill();
    text(ctx, crop.name, cx + 26, y + 46, 13, '#2c3a22', 'left');
    text(ctx, `x${n}  = ${n * crop.sell}c`, cx + 26, y + 66, 12, '#6b7a5e', 'left');
  });
  // Sell button.
  const by = y + 88;
  ctx.fillStyle = total > 0 ? '#e8a13c' : '#c9d2bd';
  rr(ctx, x + 14, by, 200, 28, 8);
  ctx.fill();
  text(ctx, `SELL ALL — ${total} coins`, x + 114, by + 14, 13, '#fff', 'center');
  text(ctx, `Harvested: ${g.harvestedCount} crops`, x + 240, by + 14, 13, '#3a4a2f', 'left');
}

function drawWaterPanel(ctx, g) {
  const x = 764;
  const y = 480;
  const w = 486;
  const h = 64;
  ctx.fillStyle = 'rgba(255,255,255,0.94)';
  rr(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.1)';
  rr(ctx, x, y, w, h, 12);
  ctx.stroke();
  // Little can icon.
  ctx.fillStyle = '#5b8fd6';
  rr(ctx, x + 16, y + 14, 30, 20, 5);
  ctx.fill();
  ctx.fillStyle = '#3f6fb0';
  ctx.fillRect(x + 8, y + 20, 9, 8);
  text(ctx, 'WATERING CAN', x + 56, y + 16, 13, '#3a4a2f', 'left');
  text(ctx, `${Math.round(g.water)} / ${WATER_MAX}`, x + w - 14, y + 16, 13, '#3a4a2f', 'right');
  const pct = g.water / WATER_MAX;
  ctx.fillStyle = '#dce8f2';
  rr(ctx, x + 56, y + 28, w - 70, 12, 6);
  ctx.fill();
  ctx.fillStyle = pct > 0.25 ? '#5fb7e8' : '#e2574c';
  rr(ctx, x + 56, y + 28, Math.max(12, (w - 70) * pct), 12, 6);
  ctx.fill();
  text(ctx, 'Refill at the pond (R) · each watering costs 12', x + 56, y + 53, 11, '#6b7a5e', 'left');
}

function drawPond(ctx, t) {
  const { x, y, w, h } = POND;
  ctx.fillStyle = '#7cc7e8';
  rr(ctx, x, y, w, h, 24);
  ctx.fill();
  ctx.fillStyle = '#5fb7e8';
  rr(ctx, x + 8, y + 8, w - 16, h - 16, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const ry = y + 26 + i * 32 + Math.sin(t * 1.5 + i) * 3;
    ctx.beginPath();
    ctx.ellipse(x + w / 2, ry, 52 - i * 10, 7, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  text(ctx, 'POND — refill here', x + w / 2, y + h - 14, 12, '#1d4e6b', 'center');
}

function drawGarden(ctx, g, t, hoverPlot) {
  // Fence + soil beds.
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const rect = plotRect(c, r);
      const plot = g.plots[r * COLS + c];
      const wet = plot.moisture > 0.2;
      ctx.fillStyle = wet ? '#6b4423' : '#8a5f36';
      rr(ctx, rect.x - 3, rect.y - 3, rect.w + 6, rect.h + 6, 8);
      ctx.fill();
      ctx.fillStyle = wet ? '#7d5230' : '#9c6f42';
      rr(ctx, rect.x, rect.y, rect.w, rect.h, 6);
      ctx.fill();
      // Furrow lines.
      ctx.strokeStyle = 'rgba(0,0,0,0.15)';
      ctx.lineWidth = 2;
      for (let fy = rect.y + 16; fy < rect.y + rect.h - 4; fy += 16) {
        ctx.beginPath();
        ctx.moveTo(rect.x + 6, fy);
        ctx.lineTo(rect.x + rect.w - 6, fy);
        ctx.stroke();
      }
      // Dry cracks.
      if (!wet) {
        ctx.strokeStyle = 'rgba(60,35,10,0.5)';
        ctx.beginPath();
        ctx.moveTo(rect.x + 20, rect.y + 10);
        ctx.lineTo(rect.x + 34, rect.y + 26);
        ctx.lineTo(rect.x + 26, rect.y + 44);
        ctx.stroke();
      }
      if (plot.crop) {
        drawCrop(ctx, plot.crop, stageOf(plot), rect.x + rect.w / 2, rect.y + rect.h / 2 + 4, t);
        // Off-season warning.
        if (!isInSeason(plot.crop, g.day) && plot.growth < 1) {
          text(ctx, '½ speed', rect.x + rect.w / 2, rect.y + 10, 10, '#ffd94d', 'center');
        }
      }
      if (plot.weed) drawWeed(ctx, rect.x + rect.w / 2, rect.y + rect.h / 2);
      // Ready glow.
      if (plot.crop && plot.growth >= 1) {
        ctx.strokeStyle = `rgba(255, 215, 77, ${0.6 + 0.4 * Math.sin(t * 5)})`;
        ctx.lineWidth = 3;
        rr(ctx, rect.x - 2, rect.y - 2, rect.w + 4, rect.h + 4, 8);
        ctx.stroke();
      }
      // Hover highlight.
      if (hoverPlot && hoverPlot.col === c && hoverPlot.row === r) {
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = 2;
        rr(ctx, rect.x - 2, rect.y - 2, rect.w + 4, rect.h + 4, 8);
        ctx.stroke();
      }
    }
  }
  text(ctx, 'GARDEN BEDS — click a bed: plant · water · harvest · clear weeds', 30, 152, 13, '#2c4a1e', 'left');
}

function drawBackground(ctx, g, t) {
  const s = seasonOf(g.day);
  const sky = SKY[s.name];
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, sky[0]);
  grad.addColorStop(0.55, sky[1]);
  grad.addColorStop(0.551, GRASS[s.name]);
  grad.addColorStop(1, GRASS[s.name]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  // Sun.
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath(); ctx.arc(1180, 90, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,217,77,0.35)';
  ctx.beginPath(); ctx.arc(1180, 90, 48, 0, Math.PI * 2); ctx.fill();
  // Clouds.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 3; i++) {
    const cx = ((t * 12 + i * 420) % 1400) - 60;
    const cy = 84 + i * 26;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 46, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 30, cy + 4, 34, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Fence along the top of the grass.
  ctx.fillStyle = '#a9804f';
  ctx.fillRect(0, 128, W, 8);
  for (let x = 20; x < W; x += 64) {
    ctx.fillRect(x, 108, 8, 28);
  }
  // Autumn leaves drifting.
  if (s.name === 'Autumn') {
    ctx.fillStyle = 'rgba(220,120,40,0.8)';
    for (let i = 0; i < 6; i++) {
      const lx = ((t * 30 + i * 211) % 1300);
      const ly = 140 + ((t * 22 + i * 97) % 480);
      ctx.beginPath();
      ctx.ellipse(lx, ly, 5, 3, Math.sin(t * 3 + i), 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawParticles(ctx, g) {
  for (const p of g.particles) {
    ctx.globalAlpha = Math.max(0, p.life * 1.6);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of g.floats) {
    ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
    text(ctx, f.text, f.x, f.y, 15, f.color, 'center');
  }
  ctx.globalAlpha = 1;
}

function drawHints(ctx) {
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  rr(ctx, 16, H - 34, W - 32, 24, 8);
  ctx.fill();
  text(ctx, 'Move: WASD / Arrows  ·  Click bed: plant / water / harvest  ·  Space: act  ·  1–4 seeds  ·  B buy  ·  S sell  ·  R refill  ·  M mute  ·  P pause', W / 2, H - 22, 13, '#fff', 'center');
}

function drawTitle(ctx, g, t) {
  drawBackground(ctx, g, t);
  drawGarden(ctx, g, t, null);
  drawPond(ctx, t);
  ctx.fillStyle = 'rgba(20, 40, 12, 0.45)';
  ctx.fillRect(0, 0, W, H);
  text(ctx, 'HARVEST HAVEN', W / 2, 190, 64, '#ffe9a8', 'center');
  text(ctx, 'Grow a garden, beat the seasons, fill the basket.', W / 2, 250, 22, '#fff', 'center');
  text(ctx, 'Plant seeds · Water daily · Harvest · Sell · Earn 200 coins before Autumn ends', W / 2, 286, 17, '#cdeac0', 'center');
  const pulse = 0.6 + 0.4 * Math.sin(t * 3);
  ctx.globalAlpha = pulse;
  text(ctx, 'Press ENTER to start', W / 2, 350, 26, '#ffd94d', 'center');
  ctx.globalAlpha = 1;
  text(ctx, 'WASD / Arrows to walk · Click a bed to plant, water or harvest · 1–4 pick a seed · B buy seeds · S sell harvest · R refill at the pond', W / 2, 420, 15, '#fff', 'center');
  text(ctx, '3 seasons · 60 days · Lettuce, Carrot, Tomato and Pumpkin — each loves its own season', W / 2, 448, 15, '#e8f7d8', 'center');
}

function drawOver(ctx, g) {
  const st = g.stats;
  ctx.fillStyle = 'rgba(20, 40, 12, 0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fff8e6';
  rr(ctx, 340, 110, 600, 480, 18);
  ctx.fill();
  ctx.strokeStyle = '#d9a83c';
  ctx.lineWidth = 3;
  rr(ctx, 340, 110, 600, 480, 18);
  ctx.stroke();
  text(ctx, 'THE YEAR IS OVER', 640, 158, 34, '#3a4a2f', 'center');
  text(ctx, st.rank, 640, 198, 24, '#c96a2c', 'center');
  const rows = [
    ['Coins earned', `${st.coinsEarned}  (goal ${st.goal})`],
    ['Crops harvested', `${st.harvested}`],
    ['Seeds planted', `${st.planted}`],
    ['Beds watered', `${st.watered}`],
    ['Weeds cleared', `${st.weeds}`],
    ['Final score', `${st.score}`],
  ];
  rows.forEach(([k, v], i) => {
    const y = 244 + i * 36;
    text(ctx, k, 400, y, 17, '#5a6b4a', 'left');
    text(ctx, v, 880, y, 17, '#2c3a22', 'right');
  });
  text(ctx, st.goalMet ? 'Goal reached — a bumper harvest!' : 'Goal missed — the garden will try again next year.', 640, 478, 16, st.goalMet ? '#3f7d2c' : '#b06a2c', 'center');
  const pulse = 0.6 + 0.4 * Math.sin(Date.now() / 300);
  ctx.globalAlpha = pulse;
  text(ctx, 'Press R to play again', 640, 540, 20, '#2f6fb0', 'center');
  ctx.globalAlpha = 1;
}

export function draw(ctx, g, t, hoverPlot) {
  if (g.mode === 'title') { drawTitle(ctx, g, t); return; }
  drawBackground(ctx, g, t);
  drawGarden(ctx, g, t, hoverPlot);
  drawPond(ctx, t);
  drawGardener(ctx, g, t);
  drawTopBar(ctx, g);
  drawSeedPanel(ctx, g, hoverPlot);
  drawHarvestPanel(ctx, g);
  drawWaterPanel(ctx, g);
  drawParticles(ctx, g);
  drawHints(ctx);
  if (g.messageLife > 0 && g.message) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    const w = ctx.measureText(g.message).width + 36;
    rr(ctx, W / 2 - w / 2, 76, w, 30, 10);
    ctx.fill();
    text(ctx, g.message, W / 2, 91, 14, '#fff', 'center');
  }
  if (g.mode === 'paused') {
    ctx.fillStyle = 'rgba(20,40,12,0.5)';
    ctx.fillRect(0, 0, W, H);
    text(ctx, 'PAUSED', W / 2, 340, 48, '#fff', 'center');
    text(ctx, 'Press P to keep gardening', W / 2, 392, 20, '#ffe9a8', 'center');
  }
  if (g.mode === 'over') drawOver(ctx, g);
}
