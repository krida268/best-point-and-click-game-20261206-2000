// Game state for The Midnight Greenhouse: items, flags, the night clock, and the current objective.

export const ITEM_NAMES = {
  log: "Keeper's Log",
  shears: 'Silver Shears',
  crank: 'Iron Crank',
  lantern: 'Brass Lantern',
  can: 'Watering Can',
  salt: 'Moon-Salt Bottle',
  key: 'Vault Key',
  oil: 'Oil Flask',
  packet: 'Seed Packet',
  seed: 'Star Seed',
};

export function createGameState() {
  return {
    scene: 'entry',
    started: false,
    finished: false,
    steps: 0,
    nightMinutes: 0,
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
      tookOil: false,
      tookKey: false,
      vaultUnlocked: false,
      tookSalt: false,
      tookPacket: false,
      packetOpened: false,
      pruned: false,
      prunedAtStep: 0,
      crankFitted: false,
      valveOpen: false,
      grateCleared: false,
      pumpFixed: false,
      pumpAtStep: 0,
      watered: false,
      domeOiled: false,
      bloomed: false,
      seedPlanted: false,
      seedWatered: false,
      seedInTime: false,
      goldenBloomed: false,
      metFrog: false,
      prunedBeforePump: null, // true/false once both pruned and pumpFixed are known
      readPlaque: false,
      readLedger: false,
      metOwl: false,
      owlPromise: false,
      owlToldKey: false,
      hatchOpen: false,
      hatchOpenedOnce: false,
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

// One counted action: a score step, and one minute of the night gone.
export function countStep(state) {
  state.steps += 1;
  state.nightMinutes += 1;
}

// Walking between scenes burns night minutes without adding score steps.
export function burnNightMinutes(state, minutes) {
  state.nightMinutes += minutes;
}

// The remedy stages, in the order the keeper's log tells them.
export function remedyStage(state) {
  const f = state.flags;
  if (!f.readLog) return 0;
  if (!f.pruned && !f.pumpFixed) return 1;
  if (!f.pumpFixed) return 2;
  if (!f.pruned) return 3;
  if (state.canState === 'empty' && !f.watered) return 4;
  if (state.canState === 'filled') return 5;
  if (!f.watered) return 6;
  if (!f.domeOiled) return 7;
  if (!f.bloomed) return 8;
  return 9;
}

export function currentObjective(state) {
  const f = state.flags;
  if (f.goldenBloomed) return 'Objective: two flowers open in the first light.';
  if (f.bloomed) return 'Objective: the Pale Lantern Orchid is in bloom.';
  if (!f.readLog) return "Objective: read the keeper's log on the desk — all four pages.";
  const seedHint = f.tookPacket && !f.seedPlanted
    ? ' The star seed wants the empty pot by the orchid, watered before the golden mark.'
    : '';
  if (!f.pruned && !f.pumpFixed) {
    return 'Objective: cut the blackened leaf in the dome — the log says leaf first, then the pump.' + seedHint;
  }
  if (!f.crankFitted && !f.pumpFixed) {
    if (!f.tookCrank || !f.tookLantern) return 'Objective: take the iron crank and the brass lantern by the door.';
    return 'Objective: fit the crank to the pump at the pond, by lantern light.' + seedHint;
  }
  if (!f.valveOpen) return 'Objective: open the pump valve wheel.' + seedHint;
  if (!f.grateCleared) return 'Objective: the water runs brown — clear the pump intake grate of wet leaves.' + seedHint;
  if (!f.pruned) return 'Objective: now the blackened leaf — silver shears, a clean cut, before any water.' + seedHint;
  if (state.canState === 'empty' && !f.watered) {
    if (!hasItem(state, 'can')) return 'Objective: take the watering can by the pond path.' + seedHint;
    return 'Objective: fill the watering can at the pump spout.' + seedHint;
  }
  if (state.canState === 'filled') {
    if (!f.tookSalt) {
      if (!f.tookKey) return "Objective: the moon-salt sleeps in the seed vault — its key is in the old keeper's coat.";
      if (!f.vaultUnlocked) return 'Objective: unlock the seed vault door with the vault key.' + seedHint;
      return 'Objective: take the moon-salt bottle from the seed vault.' + seedHint;
    }
    return 'Objective: stir one pinch of moon-salt into the can.' + seedHint;
  }
  if (!f.watered) return 'Objective: water the orchid roots with the salted water.' + seedHint;
  if (!f.domeOiled) {
    if (!f.tookOil) return 'Objective: the dome crank is stiff — the oil flask stands with the lantern in the entry hall.' + seedHint;
    return 'Objective: oil the dome crank wheel in the dome.' + seedHint;
  }
  return 'Objective: turn the dome until the moonbeam rests on the orchid and the moths settle.' + seedHint;
}
