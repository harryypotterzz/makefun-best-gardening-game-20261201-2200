// Harvest Haven — shared constants. Original code, written for this entry.
export const W = 1280;
export const H = 720;

// Garden grid: 6 columns x 4 rows of beds.
export const COLS = 6;
export const ROWS = 4;
export const PLOT_W = 104;
export const PLOT_H = 64;
export const PLOT_GAP_X = 16;
export const PLOT_GAP_Y = 16;
export const GARDEN_X = 30;
export const GARDEN_Y = 168;

// Pond (water refill) bottom-right of the garden area.
export const POND = { x: 1060, y: 566, w: 190, h: 100 };

// Time: one in-game day lasts 6 seconds; a season is 20 days; a year is 3 seasons.
export const DAY_MS = 6000;
export const DAYS_PER_SEASON = 20;
export const SEASONS = ['Spring', 'Summer', 'Autumn'];
export const TOTAL_DAYS = DAYS_PER_SEASON * SEASONS.length; // 60
export const GOAL_COINS = 200;

// Watering can: 100 units, one watering costs 12, refill only at the pond.
export const WATER_MAX = 100;
export const WATER_PER_USE = 12;

// Crops. growDays = days of watering needed in-season; out of season growth is halved.
export const CROPS = {
  lettuce: {
    key: 'lettuce', name: 'Lettuce', leaf: '#69b34c', fruit: '#8fd07a',
    cost: 2, sell: 6, growDays: 2, seasons: ['Spring', 'Autumn'],
    blurb: 'Fast and cheap. Loves cool weather.',
  },
  carrot: {
    key: 'carrot', name: 'Carrot', leaf: '#3f9e4d', fruit: '#ed8936',
    cost: 3, sell: 9, growDays: 3, seasons: ['Spring', 'Summer', 'Autumn'],
    blurb: 'Steady all year round.',
  },
  tomato: {
    key: 'tomato', name: 'Tomato', leaf: '#2f8f3a', fruit: '#e23b3b',
    cost: 4, sell: 14, growDays: 4, seasons: ['Summer'],
    blurb: 'Sun-lover. Big payout in summer.',
  },
  pumpkin: {
    key: 'pumpkin', name: 'Pumpkin', leaf: '#2e7d32', fruit: '#f08c1a',
    cost: 6, sell: 24, growDays: 6, seasons: ['Autumn'],
    blurb: 'Slow giant. Worth the wait.',
  },
};
export const CROP_KEYS = ['lettuce', 'carrot', 'tomato', 'pumpkin'];

// Weed spawn chance per plot per day (0..1), rolled with the seeded RNG.
export const WEED_CHANCE = 0.06;

export function seasonOf(day) {
  const idx = Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
  return { name: SEASONS[idx], index: idx, dayInSeason: day - idx * DAYS_PER_SEASON };
}
