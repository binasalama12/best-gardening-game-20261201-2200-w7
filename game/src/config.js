// Orchard Rows — central data table: crops, trees, seasons, palette.
export const CANVAS_W = 1280;
export const CANVAS_H = 720;

export const PALETTE = {
  leaf: '#4e9b47', leafDark: '#2f6b2f', leafLight: '#7ac74f',
  appleRed: '#d93a2b', appleLight: '#ff7a5c', pear: '#c9d94e',
  trunk: '#7a4a2b', trunkDark: '#5a3420',
  path: '#f2e3c1', pathEdge: '#d9c08a',
  soil: '#8a5a33', soilWet: '#5f3d22', soilDry: '#a9743f',
  skyTop: '#aee2ff', grass: '#8fd07a', cream: '#fff7e0',
  panel: '#fffdf4', ink: '#2b2b1f',
};

export const CROPS = {
  lettuce: { id: 'lettuce', name: 'Lettuce', seedCost: 4, sellPrice: 12, growDays: 3, bestSeason: 'Spring', color: '#6abe30', dark: '#3e7d1e', stages: ['Seed', 'Sprout', 'Leafy', 'Ready'] },
  bean:    { id: 'bean',    name: 'Bean',    seedCost: 6, sellPrice: 24, growDays: 5, bestSeason: 'Summer', color: '#2e8b57', dark: '#1d5c38', stages: ['Seed', 'Sprout', 'Vines', 'Pods', 'Ready'] },
  squash:  { id: 'squash',  name: 'Squash',  seedCost: 8, sellPrice: 38, growDays: 7, bestSeason: 'Autumn', color: '#e8a020', dark: '#9c6a10', stages: ['Seed', 'Sprout', 'Leaves', 'Flower', 'Fruit', 'Ready'] },
};
export const CROP_ORDER = ['lettuce', 'bean', 'squash'];

export const TREES = {
  apple: { id: 'apple', name: 'Apple Tree', fruitName: 'Apple', sellPrice: 30, fruitDays: 10, color: '#d93a2b' },
  pear:  { id: 'pear',  name: 'Pear Tree',  fruitName: 'Pear',  sellPrice: 26, fruitDays: 9,  color: '#c9d94e' },
};
// Tree visual stages, index 0..4
export const TREE_STAGES = ['Dormant', 'Buds', 'Blossom', 'Young Fruit', 'Ripe Fruit'];

export const SEASONS = [
  { name: 'Spring', sky: '#bfe8ff', grass: '#8fd07a', accent: '#ff9fc6' },
  { name: 'Summer', sky: '#8fd4ff', grass: '#6fbf5a', accent: '#ffd93b' },
  { name: 'Autumn', sky: '#ffd9a0', grass: '#b8a04e', accent: '#e07a2b' },
  { name: 'Winter', sky: '#dbe9f5', grass: '#cfe0d8', accent: '#ffffff' },
];
export const DAYS_PER_SEASON = 7;
export const SEASON_BONUS = 1.5; // sell multiplier in a crop's best season

export const TOOLS = [
  { id: 'seed', label: 'Seed', key: '1' },
  { id: 'can', label: 'Watering Can', key: '2' },
  { id: 'harvest', label: 'Harvest', key: '3' },
  { id: 'info', label: 'Info', key: '4' },
];

// Geometry tuned for 1280x720: orchard rows at the back, 3x2 beds in front,
// character lane on the right, and a compact bottom HUD (584..720) that holds
// tools, both inventories, the sell button and End Day — all on screen at once.
export const TREE_POS = [
  { x: 150, y: 282 }, { x: 370, y: 282 }, { x: 590, y: 282 }, { x: 810, y: 282 },
];
export const BED_POS = [];
for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) BED_POS.push({ x: 36 + c * 300, y: 348 + r * 112, w: 272, h: 92 });
export const CHARACTER_POS = { x: 1092, y: 468 };
export const HUD_Y = 584;
export const UI = {
  toolButtons: TOOLS.map((_, i) => ({ x: 16 + (i % 2) * 146, y: 622 + Math.floor(i / 2) * 44, w: 138, h: 38 })),
  seedRows: CROP_ORDER.map((_, i) => ({ x: 320, y: 616 + i * 32, w: 292, h: 28 })),
  sell: { x: 628, y: 664, w: 284, h: 40 },
  endDay: { x: 928, y: 664, w: 336, h: 40 },
  calendarBox: { x: 428, y: 5, w: 424, h: 50 },
};
