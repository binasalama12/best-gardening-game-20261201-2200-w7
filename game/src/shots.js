// Deterministic screenshot scenes for ?shot=1..4 — seeded, fixed layouts.
import { setDay } from './calendar.js';

function plant(state, bedIdx, cropId, growth, moisture) {
  const b = state.beds[bedIdx]; b.cropId = cropId; b.growth = growth; b.moisture = moisture; b.watered = moisture > 60;
}
function tree(state, idx, stage, moisture, harvests = 0) {
  const t = state.trees[idx]; t.stage = stage; t.moisture = moisture; t.harvests = harvests; t.progress = 0;
}

export function applyShot(state, cal, n) {
  state.tool = 'can';
  if (n === 1) { // Spring cover: blossom trees, mixed bed stages, can in hand
    setDay(cal, 3);
    tree(state, 0, 2, 80); tree(state, 1, 2, 75); tree(state, 2, 1, 70); tree(state, 3, 2, 85);
    plant(state, 0, 'lettuce', 3, 85); plant(state, 1, 'bean', 2, 70); plant(state, 2, 'squash', 1, 60);
    plant(state, 3, 'lettuce', 1, 90); plant(state, 4, 'bean', 4, 65);
    state.seeds = { lettuce: 2, bean: 1, squash: 2 }; state.coins = 46;
    state.message = 'Spring in Orchard Rows — blossom overhead, beds at every stage below.';
  } else if (n === 2) { // Summer: young fruit, lush beds, inventory visible
    setDay(cal, 10);
    tree(state, 0, 3, 85); tree(state, 1, 3, 80); tree(state, 2, 2, 70); tree(state, 3, 3, 90);
    plant(state, 0, 'bean', 5, 85); plant(state, 1, 'squash', 4, 75); plant(state, 2, 'lettuce', 3, 80);
    plant(state, 3, 'bean', 3, 70); plant(state, 4, 'squash', 6, 65); plant(state, 5, 'lettuce', 2, 88);
    state.produce = { lettuce: 2, bean: 0, squash: 0, apple: 0, pear: 0 };
    state.seeds = { lettuce: 1, bean: 2, squash: 1 }; state.coins = 68;
    state.message = 'Summer — young fruit swelling on the trees, beds lush and green.';
  } else if (n === 3) { // Autumn harvest: ripe red fruit, full harvest inventory
    setDay(cal, 17);
    tree(state, 0, 4, 80, 1); tree(state, 1, 4, 75, 1); tree(state, 2, 4, 85, 2); tree(state, 3, 3, 70, 1);
    plant(state, 0, 'squash', 7, 80); plant(state, 1, 'bean', 5, 70); plant(state, 2, 'squash', 5, 75);
    plant(state, 3, 'lettuce', 3, 85);
    state.produce = { lettuce: 4, bean: 2, squash: 4, apple: 6, pear: 3 };
    state.seeds = { lettuce: 1, bean: 1, squash: 0 }; state.coins = 124; state.totalHarvested = 21;
    state.tool = 'harvest';
    state.message = 'Autumn harvest — trees heavy with red apples, crates full. Sell for coins!';
  } else if (n === 4) { // Winter: bare snowy trees, calendar prominent
    setDay(cal, 24);
    tree(state, 0, 0, 40); tree(state, 1, 0, 35); tree(state, 2, 0, 45); tree(state, 3, 0, 38);
    plant(state, 4, 'lettuce', 1, 50);
    state.produce = { lettuce: 0, bean: 0, squash: 2, apple: 3, pear: 0 };
    state.seeds = { lettuce: 2, bean: 2, squash: 1 }; state.coins = 152;
    state.message = 'Winter — the orchard rests under a dusting of snow. Plan next Spring!';
  }
}
