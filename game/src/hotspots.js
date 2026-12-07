// Hotspot definitions for The Midnight Greenhouse: where things are, what they are called, what a click does.

import { ITEM_NAMES, hasItem } from './state.js';

export const SCENE_NAMES = {
  entry: 'The Entry Hall',
  pond: 'The Lily Pond',
  dome: 'The Orchid Dome',
};

export const HOTSPOTS = [
  // --- Entry hall ---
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
    label: () => "Old keeper's coat",
    action: () => ({ type: 'examine', target: 'coat' }),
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
    id: 'doorPond', scene: 'entry', x: 922, y: 176, w: 92, h: 264, walkX: 940,
    label: () => 'Glass door to the pond',
    action: () => ({ type: 'goto', scene: 'pond', line: 'The pond air is cool and green. A frog is watching you.' }),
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
      if (state.flags.pumpFixed) return 'The pump, running';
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
    label: (state) => (state.flags.tookSalt ? 'Bottle shelf' : 'Bottle shelf — moon-salt'),
    action: () => ({ type: 'take', target: 'shelf' }),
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
    id: 'domeCrank', scene: 'dome', x: 782, y: 298, w: 102, h: 134, walkX: 820,
    label: () => 'Dome crank wheel',
    action: () => ({ type: 'turn', target: 'domeCrank' }),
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
    return `Use ${ITEM_NAMES[state.selectedItem]} on ${base}`;
  }
  return base;
}
