// Game state for The Midnight Greenhouse: flags, inventory, steps, and the current objective.

export const ITEM_NAMES = {
  log: "Keeper's Log",
  shears: 'Silver Shears',
  crank: 'Iron Crank',
  can: 'Watering Can',
  salt: 'Moon-Salt Bottle',
  lantern: 'Brass Lantern',
};

export function createGameState() {
  return {
    scene: 'entry',
    started: false,
    finished: false,
    steps: 0,
    startedAt: 0,
    finishedAt: 0,
    inventory: [],
    selectedItem: null,
    canState: 'empty', // empty | filled | salted
    domePosition: 0, // 0..3, the moonbeam aligns at 2
    flags: {
      readLog: false,
      logPage: 0,
      tookShears: false,
      tookCrank: false,
      tookLantern: false,
      tookSalt: false,
      pruned: false,
      crankFitted: false,
      pumpFixed: false,
      watered: false,
      bloomed: false,
      metFrog: false,
      prunedBeforePump: null, // true/false once both pruned and pumpFixed are known
      heardFrogHint: false,
      readPlaque: false,
    },
  };
}

export function hasItem(state, item) {
  return state.inventory.includes(item);
}

export function addItem(state, item) {
  if (!hasItem(state, item)) state.inventory.push(item);
}

export function removeItem(state, item) {
  state.inventory = state.inventory.filter((held) => held !== item);
  if (state.selectedItem === item) state.selectedItem = null;
}

export function countStep(state) {
  state.steps += 1;
}

// The five remedy stages, in the order the keeper's log tells them.
export function remedyStage(state) {
  const f = state.flags;
  if (!f.readLog) return 0;
  if (!f.pruned) return 1;
  if (!f.pumpFixed) return 2;
  if (!f.watered) return 3;
  if (!f.bloomed) return 4;
  return 5;
}

export function currentObjective(state) {
  const f = state.flags;
  if (f.bloomed) return 'Objective: the Pale Lantern Orchid is in bloom.';
  if (!f.readLog) return "Objective: read the keeper's log on the desk.";
  if (!f.pruned) return 'Objective: cut the blackened leaf from the orchid in the dome.';
  if (!f.pumpFixed) return 'Objective: wake the pond pump — it wants its crank, and light to see by.';
  if (state.canState === 'empty') return 'Objective: fill the watering can at the pump spout.';
  if (state.canState === 'filled') return 'Objective: stir one pinch of moon-salt into the can.';
  if (!f.watered) return 'Objective: water the orchid with the salted water.';
  return 'Objective: turn the dome until the moonbeam rests on the orchid.';
}

export function keeperRating(steps) {
  if (steps <= 16) return 'Keeper of the First Light';
  if (steps <= 24) return 'Steady Hand of the Glasshouse';
  return 'Patient Gardener';
}
