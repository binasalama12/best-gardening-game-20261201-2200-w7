// Bootstrap + input for Orchard Rows.
import { BED_POS, TREE_POS, UI, CROP_ORDER } from './config.js';
import { createGarden, growOvernight } from './garden.js';
import { createCalendar, advanceDay, seasonOf } from './calendar.js';
import { plantBed, waterBed, waterTree, harvestBed, harvestTree, buySeed, sellAll, describeBed, describeTree } from './tools.js';
import { render } from './render.js';
import { applyShot } from './shots.js';
import { sfx } from './sound.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = createGarden();
const cal = createCalendar(1);
const shot = Number(new URLSearchParams(location.search).get('shot') || 0);
if (shot >= 1 && shot <= 4) applyShot(state, cal, shot);

function draw() { render(ctx, state, cal); }
function endDay() {
  const before = seasonOf(cal).name;
  growOvernight(state, before);
  advanceDay(cal);
  const now = seasonOf(cal).name;
  state.message = now !== before ? `A new season begins: ${now}! (Day ${cal.totalDay})` : `Day ${cal.totalDay} — ${now}. Moisture carried over; dry beds grew slowly.`;
  state.infoText = ''; sfx.day(); draw();
}
function actOnBed(i) {
  state.infoText = '';
  if (state.tool === 'seed') plantBed(state, i);
  else if (state.tool === 'can') waterBed(state, i);
  else if (state.tool === 'harvest') harvestBed(state, i, seasonOf(cal).name);
  else state.infoText = describeBed(state, i);
  draw();
}
function actOnTree(i) {
  state.infoText = '';
  if (state.tool === 'can') waterTree(state, i);
  else if (state.tool === 'harvest') harvestTree(state, i);
  else if (state.tool === 'info') state.infoText = describeTree(state, i);
  else { state.tool = 'can'; state.message = 'Trees are already planted — switch to the watering can (key 2) to care for them.'; waterTree(state, i); }
  draw();
}
function inside(x, y, r) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }

canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (canvas.width / rect.width);
  const y = (e.clientY - rect.top) * (canvas.height / rect.height);
  if (inside(x, y, UI.endDay)) return endDay();
  if (inside(x, y, UI.sell)) { sellAll(state, seasonOf(cal).name); draw(); return; }
  for (let i = 0; i < UI.toolButtons.length; i++) if (inside(x, y, UI.toolButtons[i])) { state.tool = ['seed', 'can', 'harvest', 'info'][i]; sfx.click(); draw(); return; }
  for (let i = 0; i < UI.seedRows.length; i++) if (inside(x, y, UI.seedRows[i])) {
    const id = CROP_ORDER[i];
    if (x > UI.seedRows[i].x + UI.seedRows[i].w - 72) buySeed(state, id); else { state.selectedSeed = id; state.tool = 'seed'; state.message = `${id} selected — click an empty bed to plant.`; sfx.click(); }
    draw(); return;
  }
  for (let i = 0; i < BED_POS.length; i++) if (inside(x, y, BED_POS[i])) return actOnBed(i);
  for (let i = 0; i < TREE_POS.length; i++) { const t = TREE_POS[i]; if (Math.hypot(x - t.x, y - (t.y - 70)) < 78 || Math.hypot(x - t.x, y - t.y) < 42) return actOnTree(i); }
});
window.addEventListener('keydown', (e) => {
  const map = { 1: 'seed', 2: 'can', 3: 'harvest', 4: 'info' };
  if (map[e.key]) { state.tool = map[e.key]; sfx.click(); draw(); }
  if (e.key === 'Enter' || e.key.toLowerCase() === 'e') endDay();
});
draw();
