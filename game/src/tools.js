// Player actions: planting, watering, harvesting, buying and selling.
import { CROPS, TREES, SEASON_BONUS } from './config.js';
import { bedReady, emptyBed } from './garden.js';
import { sfx } from './sound.js';

export function plantBed(state, idx) {
  const bed = state.beds[idx];
  if (bed.cropId) { state.message = 'That bed is already planted.'; sfx.error(); return; }
  const id = state.selectedSeed;
  if (state.seeds[id] <= 0) { state.message = `No ${CROPS[id].name} seeds left — buy more in the seed panel.`; sfx.error(); return; }
  state.seeds[id] -= 1;
  bed.cropId = id; bed.growth = 0;
  state.message = `Planted ${CROPS[id].name}. Water it, then End Day to grow.`;
  sfx.plant();
}
export function waterBed(state, idx) {
  const bed = state.beds[idx];
  bed.moisture = 100; bed.watered = true;
  state.message = bed.cropId ? `Watered the ${CROPS[bed.cropId].name} bed.` : 'Watered the soil — nice and moist for planting.';
  sfx.water();
}
export function waterTree(state, idx) {
  const t = state.trees[idx]; t.moisture = 100; t.watered = true;
  state.message = `Watered the ${TREES[t.kind].name}. Trees are slow, but fruit pays well — again and again.`;
  sfx.water();
}
export function harvestBed(state, idx, seasonName) {
  const bed = state.beds[idx];
  if (!bed.cropId) { state.message = 'Nothing planted here yet.'; sfx.error(); return; }
  if (!bedReady(bed)) { state.message = `${CROPS[bed.cropId].name} is not ready yet — keep watering.`; sfx.error(); return; }
  state.produce[bed.cropId] += 2;
  state.totalHarvested += 2;
  const bonus = seasonName === CROPS[bed.cropId].bestSeason;
  state.message = `Harvested 2× ${CROPS[bed.cropId].name}!${bonus ? ' In-season bonus at sale time!' : ''} Sell from the harvest panel.`;
  Object.assign(bed, emptyBed()); bed.moisture = 45;
  sfx.harvest();
}
export function harvestTree(state, idx) {
  const t = state.trees[idx];
  if (t.stage !== 4) { state.message = `${TREES[t.kind].name}: fruit is not ripe yet (stage: needs ripe fruit). Keep watering.`; sfx.error(); return; }
  state.produce[t.kind] += 3; state.totalHarvested += 3; t.harvests += 1;
  t.stage = 2; t.progress = 0; // back to blossom — trees fruit again next cycle
  state.message = `Picked 3× ${TREES[t.kind].fruitName}! The tree will fruit again — a long-term investment.`;
  sfx.harvest();
}
export function buySeed(state, id) {
  const c = CROPS[id];
  if (state.coins < c.seedCost) { state.message = `Not enough coins for ${c.name} seeds (${c.seedCost}c).`; sfx.error(); return; }
  state.coins -= c.seedCost; state.seeds[id] += 1;
  state.message = `Bought 1× ${c.name} seed for ${c.seedCost} coins.`;
  sfx.coin();
}
export function sellAll(state, seasonName) {
  let earned = 0, sold = 0;
  for (const id of Object.keys(state.produce)) {
    const n = state.produce[id]; if (!n) continue;
    const base = CROPS[id] ? CROPS[id].sellPrice : TREES[id].sellPrice;
    const inSeason = CROPS[id] && seasonName === CROPS[id].bestSeason;
    earned += Math.round(n * base * (inSeason ? SEASON_BONUS : 1)); sold += n;
    state.produce[id] = 0;
  }
  if (!sold) { state.message = 'No harvest to sell yet.'; sfx.error(); return; }
  state.coins += earned; state.totalEarned += earned;
  state.message = `Sold ${sold} produce for ${earned} coins!`;
  sfx.coin();
}
export function describeBed(state, idx) {
  const bed = state.beds[idx];
  if (!bed.cropId) return `Bed ${idx + 1}: empty. Moisture ${Math.round(bed.moisture)}%. Plant a seed here.`;
  const c = CROPS[bed.cropId];
  return `Bed ${idx + 1}: ${c.name} — growth ${Math.floor(bed.growth)}/${c.growDays} days, moisture ${Math.round(bed.moisture)}%, sells ${c.sellPrice}c, best in ${c.bestSeason}.`;
}
export function describeTree(state, idx) {
  const t = state.trees[idx], d = TREES[t.kind];
  return `${d.name}: stage ${t.stage}/4, moisture ${Math.round(t.moisture)}%, fruit sells ${d.sellPrice}c, picked ${t.harvests}× so far. Needs ~${d.fruitDays} watered days per fruiting.`;
}
