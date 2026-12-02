// Garden state: six vegetable beds plus four orchard trees.
import { CROPS, TREES, BED_POS, TREE_POS } from './config.js';

export function emptyBed() { return { cropId: null, growth: 0, moisture: 55, watered: false }; }
export function makeTree(kind, i) {
  return { kind, stage: 0, progress: 0, moisture: 50, watered: false, harvests: 0, x: TREE_POS[i].x, y: TREE_POS[i].y };
}
export function createGarden() {
  return {
    beds: BED_POS.map(() => emptyBed()),
    trees: [makeTree('apple', 0), makeTree('pear', 1), makeTree('apple', 2), makeTree('pear', 3)],
    coins: 40,
    seeds: { lettuce: 3, bean: 2, squash: 2 },
    produce: { lettuce: 0, bean: 0, squash: 0, apple: 0, pear: 0 },
    selectedSeed: 'lettuce',
    tool: 'seed',
    message: 'Welcome to Orchard Rows! Pick a seed, click a bed to plant.',
    infoText: '',
    totalHarvested: 0, totalEarned: 0,
  };
}
export function bedStage(bed) {
  if (!bed.cropId) return -1;
  const crop = CROPS[bed.cropId];
  const frac = bed.growth / crop.growDays;
  return Math.min(crop.stages.length - 1, Math.floor(frac * crop.stages.length));
}
export function bedReady(bed) { return !!bed.cropId && bed.growth >= CROPS[bed.cropId].growDays; }
export function treeReady(tree) { return tree.stage === 4; }

// Overnight growth: moisture carries over, dry plants stall.
export function growOvernight(state, seasonName) {
  for (const bed of state.beds) {
    if (bed.cropId && !bedReady(bed)) {
      if (bed.moisture >= 30) bed.growth += bed.watered ? 1 : 0.6;
      else if (bed.moisture >= 12) bed.growth += 0.3;
    }
    bed.moisture = Math.max(0, bed.moisture - (bed.watered ? 18 : 28));
    bed.watered = false;
  }
  for (const tree of state.trees) {
    const def = TREES[tree.kind];
    if (seasonName === 'Winter') { tree.stage = 0; tree.progress = 0; }
    else if (tree.moisture >= 25) {
      tree.progress += tree.watered ? 1 : 0.5;
      const perStage = def.fruitDays / 4;
      while (tree.progress >= perStage && tree.stage < 4) { tree.progress -= perStage; tree.stage += 1; }
      if (tree.stage === 4) tree.progress = 0;
    }
    tree.moisture = Math.max(0, tree.moisture - (tree.watered ? 15 : 24));
    tree.watered = false;
  }
}
