// Hotspot definitions for The Midnight Greenhouse: where things are, what they are called, what a click does.

import { ITEM_NAMES, hasItem } from './state.js';

export const SCENE_NAMES = {
  entry: 'The Entry Hall',
  vault: 'The Seed Vault',
  pond: 'The Lily Pond',
  dome: 'The Orchid Dome',
  roof: 'The Glass Roof',
};

export const HOTSPOTS = [
  // --- Entry hall ---
  {
    id: 'vaultDoor', scene: 'entry', x: 8, y: 196, w: 64, h: 244, walkX: 60,
    label: (state) => (state.flags.vaultUnlocked ? 'Seed vault door — open' : 'Seed vault door — locked'),
    action: () => ({ type: 'take', target: 'vaultDoor' }),
  },
  {
    id: 'desk', scene: 'entry', x: 96, y: 252, w: 210, h: 168, walkX: 216,
    label: () => "Keeper's desk and log",
    action: () => ({ type: 'take', target: 'desk' }),
  },
  {
    id: 'drawer', scene: 'entry', x: 112, y: 336, w: 84, h: 62, walkX: 176,
    label: () => 'Desk drawer',
    action: () => ({ type: 'take', target: 'drawer' }),
  },
  {
    id: 'window', scene: 'entry', x: 386, y: 58, w: 196, h: 168, walkX: 484,
    label: () => 'Moonlit window',
    action: () => ({ type: 'examine', target: 'window' }),
  },
  {
    id: 'coat', scene: 'entry', x: 618, y: 196, w: 76, h: 150, walkX: 656,
    label: (state) => {
      if (state.flags.tookKey) return "Old keeper's coat";
      if (state.flags.readLog) return "Old keeper's coat — the pocket";
      return "Old keeper's coat";
    },
    action: () => ({ type: 'take', target: 'coat' }),
  },
  {
    id: 'hook', scene: 'entry', x: 706, y: 176, w: 82, h: 130, walkX: 748,
    label: (state) => (state.flags.tookCrank ? 'Empty hook' : 'Iron crank on its hook'),
    action: () => ({ type: 'take', target: 'hook' }),
  },
  {
    id: 'lanternStand', scene: 'entry', x: 806, y: 296, w: 84, h: 136, walkX: 848,
    label: (state) => (state.flags.tookLantern ? 'Lantern stand' : 'Brass lantern'),
    action: () => ({ type: 'take', target: 'lanternStand' }),
  },
  {
    id: 'oilFlask', scene: 'entry', x: 866, y: 356, w: 48, h: 64, walkX: 888,
    label: (state) => (state.flags.tookOil ? 'Oil flask ring' : 'Oil flask'),
    action: () => ({ type: 'take', target: 'oilFlask' }),
  },
  {
    id: 'doorPond', scene: 'entry', x: 922, y: 176, w: 92, h: 264, walkX: 940,
    label: () => 'Glass door to the pond',
    action: () => ({ type: 'goto', scene: 'pond', line: 'The pond air is cool and green. A frog is watching you.' }),
  },

  // --- Seed vault ---
  {
    id: 'vaultDoorBack', scene: 'vault', x: 8, y: 196, w: 64, h: 244, walkX: 60,
    label: () => 'Door to the entry hall',
    action: () => ({ type: 'goto', scene: 'entry', line: 'Back in the entry hall, the candle on the desk still burns.' }),
  },
  {
    id: 'seedDrawers', scene: 'vault', x: 150, y: 150, w: 300, h: 240, walkX: 300,
    label: () => 'Seed drawers',
    action: () => ({ type: 'examine', target: 'seedDrawers' }),
  },
  {
    id: 'seedDrawer', scene: 'vault', x: 372, y: 156, w: 72, h: 74, walkX: 408,
    label: (state) => (state.flags.tookPacket ? 'Drawer marked LATER — empty' : 'Drawer marked LATER'),
    action: () => ({ type: 'take', target: 'seedDrawer' }),
  },
  {
    id: 'saltJar', scene: 'vault', x: 540, y: 210, w: 150, h: 110, walkX: 615,
    label: (state) => (state.flags.tookSalt ? 'Vault shelf' : 'Vault shelf — moon-salt'),
    action: () => ({ type: 'take', target: 'saltJar' }),
  },
  {
    id: 'ledger', scene: 'vault', x: 730, y: 300, w: 110, h: 120, walkX: 785,
    label: () => "Ansel's seed ledger",
    action: () => ({ type: 'examine', target: 'ledger' }),
  },
  {
    id: 'herbBundle', scene: 'vault', x: 880, y: 120, w: 90, h: 140, walkX: 925,
    label: () => 'Dried herbs',
    action: () => ({ type: 'examine', target: 'herbBundle' }),
  },

  // --- Lily pond ---
  {
    id: 'pathEntry', scene: 'pond', x: 8, y: 196, w: 64, h: 244, walkX: 60,
    label: () => 'Path to the entry hall',
    action: () => ({ type: 'goto', scene: 'entry', line: 'Back in the entry hall, the candle on the desk still burns.' }),
  },
  {
    id: 'pump', scene: 'pond', x: 92, y: 238, w: 140, h: 194, walkX: 196,
    label: (state) => {
      if (state.flags.pumpFixed) return 'The pump, running clear';
      if (state.flags.valveOpen) return 'The pump — water runs brown';
      if (state.flags.crankFitted) return 'Valve wheel — open it';
      return 'The old pump';
    },
    action: () => ({ type: 'examine', target: 'pump' }),
  },
  {
    id: 'spout', scene: 'pond', x: 196, y: 282, w: 66, h: 64, walkX: 232,
    label: (state) => (state.flags.pumpFixed ? 'Pump spout — fill the can' : 'Pump spout'),
    action: (state) => (hasItem(state, 'can') ? { type: 'use', item: 'can', target: 'spout' } : { type: 'examine', target: 'spout' }),
  },
  {
    id: 'grate', scene: 'pond', x: 244, y: 398, w: 84, h: 52, walkX: 286,
    label: (state) => (state.flags.grateCleared ? 'Intake grate — clear' : 'Intake grate — choked with leaves'),
    action: () => ({ type: 'take', target: 'grate' }),
  },
  {
    id: 'canStand', scene: 'pond', x: 298, y: 362, w: 72, h: 70, walkX: 334,
    label: () => 'Watering can',
    visibleWhen: (state) => !hasItem(state, 'can'),
    action: () => ({ type: 'take', target: 'canStand' }),
  },
  {
    id: 'frog', scene: 'pond', x: 452, y: 322, w: 110, h: 82, walkX: 470,
    label: () => 'Pell the frog',
    action: () => ({ type: 'talk', target: 'frog' }),
  },
  {
    id: 'pond', scene: 'pond', x: 392, y: 396, w: 340, h: 84, walkX: 560,
    label: () => 'Lily pond',
    action: () => ({ type: 'examine', target: 'pond' }),
  },
  {
    id: 'shelf', scene: 'pond', x: 764, y: 198, w: 176, h: 104, walkX: 850,
    label: () => 'Bottle shelf',
    action: () => ({ type: 'examine', target: 'shelf' }),
  },
  {
    id: 'pathDome', scene: 'pond', x: 950, y: 196, w: 66, h: 244, walkX: 950,
    label: () => 'Path to the orchid dome',
    action: () => ({ type: 'goto', scene: 'dome', line: 'The dome is hushed. The orchid waits on its pedestal, one leaf black as ink.' }),
  },

  // --- Orchid dome ---
  {
    id: 'exitPond', scene: 'dome', x: 8, y: 196, w: 64, h: 244, walkX: 60,
    label: () => 'Path back to the pond',
    action: () => ({ type: 'goto', scene: 'pond', line: 'The pond again. Pell pretends he was not listening.' }),
  },
  {
    id: 'domeGlass', scene: 'dome', x: 306, y: 26, w: 412, h: 150, walkX: 512,
    label: () => 'Dome glass and the moon',
    action: () => ({ type: 'examine', target: 'domeGlass' }),
  },
  {
    id: 'orchid', scene: 'dome', x: 438, y: 176, w: 156, h: 256, walkX: 470,
    label: (state) => {
      if (state.flags.bloomed) return 'Pale Lantern Orchid, in bloom';
      if (state.selectedItem === 'shears' && !state.flags.pruned) return 'Blackened leaf';
      if (state.selectedItem === 'can') return 'Orchid roots';
      return 'Pale Lantern Orchid';
    },
    action: () => ({ type: 'examine', target: 'orchid' }),
  },
  {
    id: 'plaque', scene: 'dome', x: 474, y: 402, w: 88, h: 40, walkX: 512,
    label: () => 'Brass plaque',
    action: () => ({ type: 'examine', target: 'plaque' }),
  },
  {
    id: 'emptyPot', scene: 'dome', x: 620, y: 330, w: 90, h: 100, walkX: 665,
    label: (state) => {
      if (state.flags.goldenBloomed) return 'Star flower, in bloom';
      if (state.flags.seedWatered) return 'Star seed shoot';
      if (state.flags.seedPlanted) return 'Small pot — star seed';
      return 'Small empty pot';
    },
    action: () => ({ type: 'examine', target: 'emptyPot' }),
  },
  {
    id: 'domeCrank', scene: 'dome', x: 782, y: 298, w: 102, h: 134, walkX: 820,
    label: (state) => (state.flags.domeOiled ? 'Dome crank wheel' : 'Dome crank wheel — rusted stiff'),
    action: () => ({ type: 'turn', target: 'domeCrank' }),
  },
  {
    id: 'ladderRoof', scene: 'dome', x: 922, y: 170, w: 86, h: 270, walkX: 940,
    label: () => 'Ladder to the glass roof',
    action: () => ({ type: 'goto', scene: 'roof', line: 'Up the iron ladder, past the dome ribs, to where the water clock drips and an owl keeps watch.' }),
  },

  // --- Glass roof ---
  {
    id: 'ladderDown', scene: 'roof', x: 8, y: 196, w: 64, h: 244, walkX: 60,
    label: () => 'Ladder down to the dome',
    action: () => ({ type: 'goto', scene: 'dome', line: 'Down the ladder, back into the hush of the dome.' }),
  },
  {
    id: 'waterClock', scene: 'roof', x: 150, y: 180, w: 110, h: 220, walkX: 205,
    label: () => 'The water clock',
    action: () => ({ type: 'examine', target: 'waterClock' }),
  },
  {
    id: 'owl', scene: 'roof', x: 452, y: 210, w: 120, h: 110, walkX: 512,
    label: () => 'Sable the owl',
    action: () => ({ type: 'talk', target: 'owl' }),
  },
  {
    id: 'hatch', scene: 'roof', x: 640, y: 90, w: 150, h: 110, walkX: 715,
    label: (state) => (state.flags.hatchOpen ? 'Roof hatch — open' : 'Roof hatch — shut'),
    action: () => ({ type: 'take', target: 'hatch' }),
  },
  {
    id: 'roofGlass', scene: 'roof', x: 830, y: 150, w: 150, h: 180, walkX: 905,
    label: () => 'The glasshouse below',
    action: () => ({ type: 'examine', target: 'roofGlass' }),
  },
];

export function hotspotsForScene(scene) {
  return HOTSPOTS.filter((h) => h.scene === scene);
}

export function hotspotAt(state, scene, x, y) {
  const list = hotspotsForScene(scene).filter((h) => !h.visibleWhen || h.visibleWhen(state));
  // Later entries win overlaps (drawer over desk, spout over pump, plaque over orchid).
  for (let i = list.length - 1; i >= 0; i--) {
    const h = list[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

export function cursorLabel(state, hotspot) {
  if (!hotspot) return null;
  const base = hotspot.label(state);
  if (state.selectedItem) {
    if (hotspot.id === 'orchid' && state.selectedItem === 'shears' && !state.flags.pruned) return 'Cut the blackened leaf';
    if (hotspot.id === 'orchid' && state.selectedItem === 'can') return 'Water the orchid';
    if (hotspot.id === 'pump' && state.selectedItem === 'crank') return 'Fit the crank to the pump';
    if (hotspot.id === 'spout' && state.selectedItem === 'can') return 'Fill the can at the spout';
    if (hotspot.id === 'vaultDoor' && state.selectedItem === 'key') return 'Unlock the seed vault';
    if (hotspot.id === 'domeCrank' && state.selectedItem === 'oil') return 'Oil the dome crank';
    if (hotspot.id === 'emptyPot' && state.selectedItem === 'seed') return 'Plant the star seed';
    if (hotspot.id === 'emptyPot' && state.selectedItem === 'can') return 'Water the star seed';
    if (hotspot.id === 'grate' && state.selectedItem === 'lantern') return 'Look at the intake grate';
    return `Use ${ITEM_NAMES[state.selectedItem]} on ${base}`;
  }
  return base;
}
