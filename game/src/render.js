// Canvas renderer for Orchard Rows — everything is drawn, no images.
import { PALETTE, CROPS, CROP_ORDER, TREES, TREE_STAGES, TOOLS, BED_POS, CHARACTER_POS, HUD_Y, UI } from './config.js';
import { bedStage, bedReady } from './garden.js';
import { seasonOf, dayInSeason, yearOf } from './calendar.js';
import { makeRng } from './random.js';

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function txt(ctx, s, x, y, size = 15, color = PALETTE.ink, bold = false, align = 'left') {
  ctx.fillStyle = color; ctx.font = `${bold ? 'bold ' : ''}${size}px system-ui, sans-serif`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}
function circle(ctx, x, y, r, color) { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }

function drawTree(ctx, tree, seasonName, rng) {
  const { x, y } = tree; const def = TREES[tree.kind];
  ctx.fillStyle = PALETTE.trunkDark; ctx.fillRect(x - 9, y - 62, 18, 62);
  ctx.fillStyle = PALETTE.trunk; ctx.fillRect(x - 6, y - 62, 12, 62);
  ctx.strokeStyle = PALETTE.trunkDark; ctx.lineWidth = 6; ctx.beginPath();
  ctx.moveTo(x, y - 50); ctx.lineTo(x - 28, y - 82); ctx.moveTo(x, y - 54); ctx.lineTo(x + 30, y - 86); ctx.stroke();
  if (tree.stage === 0) { // bare branches, snow dusting in winter
    ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 4; ctx.beginPath();
    ctx.moveTo(x - 28, y - 82); ctx.lineTo(x - 44, y - 104); ctx.moveTo(x + 30, y - 86); ctx.lineTo(x + 48, y - 106); ctx.moveTo(x, y - 62); ctx.lineTo(x + 4, y - 108); ctx.stroke();
    if (seasonName === 'Winter') { ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fillRect(x - 48, y - 110, 30, 5); ctx.fillRect(x + 22, y - 112, 32, 5); ctx.fillRect(x - 14, y - 4, 30, 5); }
    txt(ctx, def.name, x, y + 14, 12, PALETTE.ink, true, 'center'); return;
  }
  const canopy = tree.stage === 1 ? 42 : 54;
  circle(ctx, x, y - 96, canopy, PALETTE.leafDark); circle(ctx, x - 34, y - 76, canopy * 0.7, PALETTE.leaf); circle(ctx, x + 34, y - 76, canopy * 0.7, PALETTE.leafLight);
  if (tree.stage === 1) for (let i = 0; i < 7; i++) circle(ctx, x - 36 + rng() * 72, y - 118 + rng() * 44, 4, '#8a5a2b');
  if (tree.stage === 2) for (let i = 0; i < 16; i++) circle(ctx, x - 44 + rng() * 88, y - 126 + rng() * 56, 6, '#ffc7dd');
  if (tree.stage >= 3) {
    const n = tree.stage === 4 ? 11 : 6, r = tree.stage === 4 ? 10 : 6;
    for (let i = 0; i < n; i++) {
      const fx = x - 42 + rng() * 84, fy = y - 124 + rng() * 54;
      circle(ctx, fx, fy, r, tree.kind === 'apple' ? (tree.stage === 4 ? PALETTE.appleRed : '#a8c256') : (tree.stage === 4 ? PALETTE.pear : '#a8c256'));
      if (tree.stage === 4 && tree.kind === 'apple') circle(ctx, fx - 3, fy - 3, 3, PALETTE.appleLight);
    }
  }
  // moisture pips + stage label
  txt(ctx, `${def.name} · ${TREE_STAGES[tree.stage]}`, x, y + 14, 12, PALETTE.ink, true, 'center');
  ctx.fillStyle = '#ddd'; ctx.fillRect(x - 30, y + 22, 60, 6);
  ctx.fillStyle = tree.moisture > 30 ? '#3a9ad9' : '#d9534f'; ctx.fillRect(x - 30, y + 22, 60 * tree.moisture / 100, 6);
}

function drawCrop(ctx, bed, pos, rng) {
  if (!bed.cropId) { txt(ctx, 'empty bed — plant here', pos.x + pos.w / 2, pos.y + pos.h / 2, 13, '#6b543a', false, 'center'); return; }
  const crop = CROPS[bed.cropId]; const stage = bedStage(bed); const ready = bedReady(bed);
  for (let i = 0; i < 5; i++) {
    const cx = pos.x + 28 + i * 54, cy = pos.y + pos.h / 2 + 6;
    if (stage === 0) { circle(ctx, cx, cy, 5, '#e8dcc0'); }
    else if (stage === 1) { ctx.strokeStyle = crop.dark; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, cy + 8); ctx.lineTo(cx, cy - 8); ctx.stroke(); circle(ctx, cx - 5, cy - 8, 5, crop.color); circle(ctx, cx + 5, cy - 8, 5, crop.color); }
    else {
      const h = 14 + stage * 7;
      ctx.strokeStyle = crop.dark; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx, cy + 12); ctx.lineTo(cx, cy + 12 - h); ctx.stroke();
      for (let l = 0; l < 2 + stage; l++) circle(ctx, cx - 10 + rng() * 20, cy + 8 - rng() * h, 6 + stage, crop.color);
      if (bed.cropId === 'bean' && stage >= 3) for (let p = 0; p < 3; p++) { ctx.fillStyle = '#7ac74f'; rr(ctx, cx - 8 + p * 7, cy - 4, 5, 13, 3); ctx.fill(); }
      if (bed.cropId === 'squash' && stage >= 3) circle(ctx, cx + 8, cy + 6, stage >= 4 ? 11 : 7, stage >= 4 ? crop.color : '#f6c453');
      if (bed.cropId === 'lettuce' && stage >= 2) circle(ctx, cx, cy - 2, 9 + stage * 2, crop.color);
    }
  }
  txt(ctx, `${crop.name} · ${ready ? 'READY!' : crop.stages[stage]} · ${Math.floor(bed.growth)}/${crop.growDays}d`, pos.x + pos.w / 2, pos.y + 13, 12, ready ? '#b02020' : PALETTE.ink, true, 'center');
}

function drawCharacter(ctx, state) {
  const { x, y } = CHARACTER_POS;
  circle(ctx, x, y - 92, 17, '#f2c184'); // head
  ctx.fillStyle = '#3a2a1a'; ctx.beginPath(); ctx.arc(x, y - 98, 17, Math.PI, Math.PI * 2); ctx.fill(); // hair
  ctx.fillStyle = '#ffd93b'; rr(ctx, x - 20, y - 104, 40, 9, 4); ctx.fill(); // straw hat brim
  ctx.fillStyle = '#2f6b2f'; rr(ctx, x - 15, y - 74, 30, 42, 6); ctx.fill(); // shirt
  ctx.fillStyle = '#4a6fa5'; ctx.fillRect(x - 14, y - 32, 12, 32); ctx.fillRect(x + 3, y - 32, 12, 32); // legs
  ctx.strokeStyle = '#f2c184'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x + 13, y - 66); ctx.lineTo(x + 36, y - 46); ctx.stroke(); // arm
  if (state.tool === 'can') { // watering can clearly in hand
    ctx.fillStyle = '#3a9ad9'; rr(ctx, x + 32, y - 52, 30, 22, 4); ctx.fill();
    ctx.strokeStyle = '#2b78a8'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + 62, y - 46); ctx.lineTo(x + 76, y - 36); ctx.stroke();
    circle(ctx, x + 78, y - 34, 6, '#2b78a8');
    ctx.strokeStyle = '#7ec8f2'; ctx.lineWidth = 2; for (let d = 0; d < 3; d++) { ctx.beginPath(); ctx.moveTo(x + 78, y - 26); ctx.lineTo(x + 70 + d * 8, y - 12); ctx.stroke(); }
    txt(ctx, 'watering can', x + 48, y - 60, 11, '#1d5c80', true, 'center');
  } else if (state.tool === 'seed') { ctx.fillStyle = '#c98a3d'; rr(ctx, x + 28, y - 50, 20, 16, 3); ctx.fill(); txt(ctx, 'seed', x + 38, y - 42, 9, '#fff', true, 'center'); }
  else if (state.tool === 'harvest') { ctx.fillStyle = '#a9743f'; rr(ctx, x + 26, y - 48, 28, 18, 3); ctx.fill(); txt(ctx, 'crate', x + 40, y - 39, 9, '#fff', true, 'center'); }
  txt(ctx, 'You', x, y + 14, 12, PALETTE.ink, true, 'center');
}

export function render(ctx, state, cal) {
  const season = seasonOf(cal); const rng = makeRng(1234 + cal.totalDay);
  ctx.fillStyle = season.sky; ctx.fillRect(0, 0, 1280, 720);
  circle(ctx, 70, 92, 26, season.name === 'Winter' ? '#eef4fa' : '#ffd93b');
  ctx.fillStyle = season.grass; ctx.fillRect(0, 130, 1280, HUD_Y - 130);
  if (season.name === 'Winter') { ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(0, 130, 1280, HUD_Y - 130); }
  if (season.name === 'Autumn') for (let i = 0; i < 12; i++) circle(ctx, 60 + rng() * 1100, 150 + rng() * 380, 5, i % 2 ? '#e07a2b' : '#c94f2b');
  // cream paths: horizontal lane behind trees + vertical lane to character
  ctx.fillStyle = PALETTE.path; ctx.fillRect(0, 288, 1280, 26); ctx.fillRect(948, 314, 26, 250);
  ctx.fillStyle = PALETTE.pathEdge; ctx.fillRect(0, 288, 1280, 3); ctx.fillRect(0, 311, 1280, 3);
  txt(ctx, 'ORCHARD ROWS — apple & pear trees (slow, pricey, repeat harvests)', 640, 142, 15, '#2f5b24', true, 'center');
  state.trees.forEach((t) => drawTree(ctx, t, season.name, rng));
  state.beds.forEach((bed, i) => {
    const p = BED_POS[i];
    ctx.fillStyle = bed.moisture > 45 ? PALETTE.soilWet : PALETTE.soil; rr(ctx, p.x, p.y, p.w, p.h, 10); ctx.fill();
    ctx.strokeStyle = PALETTE.trunk; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.16)'; for (let row = 0; row < 3; row++) ctx.fillRect(p.x + 10, p.y + 24 + row * 24, p.w - 20, 4);
    drawCrop(ctx, bed, p, rng);
    ctx.fillStyle = '#ddd'; ctx.fillRect(p.x + 8, p.y + p.h - 11, 70, 6); ctx.fillStyle = bed.moisture > 30 ? '#3a9ad9' : '#d9534f'; ctx.fillRect(p.x + 8, p.y + p.h - 11, 70 * bed.moisture / 100, 6);
    txt(ctx, `moisture ${Math.round(bed.moisture)}%`, p.x + 120, p.y + p.h - 8, 10, '#fff');
  });
  drawCharacter(ctx, state);
  // ---- top HUD ----
  ctx.fillStyle = 'rgba(20,30,16,.88)'; ctx.fillRect(0, 0, 1280, 58);
  txt(ctx, '🌳 Orchard Rows', 16, 29, 24, '#fff', true);
  const cb = UI.calendarBox; ctx.fillStyle = season.name === 'Winter' ? '#ffffff' : '#fff3c4'; rr(ctx, cb.x, cb.y, cb.w, cb.h, 10); ctx.fill();
  txt(ctx, `📅 ${season.name} — Day ${dayInSeason(cal)} of 7 · Year ${yearOf(cal)} · Total Day ${cal.totalDay}`, cb.x + cb.w / 2, cb.y + 17, 17, PALETTE.ink, true, 'center');
  for (let d = 0; d < 7; d++) { circle(ctx, cb.x + 148 + d * 20, cb.y + 38, 6, d < dayInSeason(cal) ? '#d93a2b' : '#cbbf9a'); }
  txt(ctx, `🪙 ${state.coins} coins`, 1270, 20, 19, '#ffd93b', true, 'right');
  txt(ctx, `harvested ${state.totalHarvested} · earned ${state.totalEarned}c`, 1270, 42, 12, '#fff', false, 'right');
  // ---- message strip ----
  ctx.fillStyle = '#fffdf4'; ctx.fillRect(0, HUD_Y, 1280, 26);
  txt(ctx, state.infoText || state.message, 12, HUD_Y + 13, 14, PALETTE.ink);
  // ---- bottom HUD panels ----
  ctx.fillStyle = '#2e4423'; ctx.fillRect(0, 610, 1280, 110);
  txt(ctx, 'TOOLS (keys 1-4)', 16, 618, 12, '#cfe8bf', true);
  TOOLS.forEach((tool, i) => { const r = UI.toolButtons[i]; ctx.fillStyle = state.tool === tool.id ? '#ffd93b' : '#e8e2cc'; rr(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill(); txt(ctx, `${tool.key} ${tool.id === 'can' ? '💧 Can' : tool.id === 'seed' ? '🌱 Seed' : tool.id === 'harvest' ? '🧺 Harvest' : 'ℹ Info'}`, r.x + r.w / 2, r.y + r.h / 2, 14, PALETTE.ink, true, 'center'); });
  txt(ctx, 'SEED INVENTORY — click row to select, BUY to restock', 320, 618, 12, '#cfe8bf', true);
  CROP_ORDER.forEach((id, i) => { const r = UI.seedRows[i]; const c = CROPS[id]; ctx.fillStyle = state.selectedSeed === id ? '#ffe9a8' : '#f4efdb'; rr(ctx, r.x, r.y, r.w, r.h, 6); ctx.fill(); txt(ctx, `${id === 'lettuce' ? '🥬' : id === 'bean' ? '🫘' : '🎃'} ${c.name} ×${state.seeds[id]} · ${c.growDays}d · sell ${c.sellPrice}c · best ${c.bestSeason}`, r.x + 8, r.y + r.h / 2, 12, PALETTE.ink); txt(ctx, `BUY ${c.seedCost}c`, r.x + r.w - 34, r.y + r.h / 2, 12, '#1d5c38', true, 'center'); });
  txt(ctx, 'HARVEST INVENTORY', 628, 618, 12, '#cfe8bf', true);
  txt(ctx, `🥬 Lettuce ×${state.produce.lettuce}   🫘 Bean ×${state.produce.bean}   🎃 Squash ×${state.produce.squash}`, 628, 636, 13, '#fff');
  txt(ctx, `🍎 Apple ×${state.produce.apple} (${TREES.apple.sellPrice}c)   🍐 Pear ×${state.produce.pear} (${TREES.pear.sellPrice}c)`, 628, 654, 13, '#fff');
  ctx.fillStyle = '#7ac74f'; rr(ctx, UI.sell.x, UI.sell.y, UI.sell.w, UI.sell.h, 8); ctx.fill(); txt(ctx, '💰 SELL ALL HARVEST', UI.sell.x + UI.sell.w / 2, UI.sell.y + 20, 15, '#17300f', true, 'center');
  txt(ctx, `Season: ${season.name} — in-season crops sell ×1.5`, 928, 636, 13, '#fff', true);
  ctx.fillStyle = '#ff9f43'; rr(ctx, UI.endDay.x, UI.endDay.y, UI.endDay.w, UI.endDay.h, 8); ctx.fill(); txt(ctx, '☀ END DAY →', UI.endDay.x + UI.endDay.w / 2, UI.endDay.y + 20, 16, '#3a2405', true, 'center');
}
