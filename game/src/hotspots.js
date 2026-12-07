export const DOCK_HOTSPOTS = [
  { id: 'kestrel', label: 'Kestrel, riding the swell', x: 330, y: 205, w: 150, h: 52, walkX: 400 },
  { id: 'bucket', label: 'Dock bucket', x: 92, y: 330, w: 110, h: 92, walkX: 150 },
  { id: 'oil-shed', label: 'Oil shed', x: 300, y: 270, w: 150, h: 150, walkX: 375 },
  { id: 'miso', label: 'Miso, keeper of the key', x: 610, y: 345, w: 105, h: 80, walkX: 655 },
  { id: 'lamp-door', label: 'Lamp-room door', x: 725, y: 275, w: 105, h: 150, walkX: 775 },
];

export const LAMP_HOTSPOTS = [
  { id: 'telescope', label: 'Brass telescope', x: 92, y: 250, w: 150, h: 150, walkX: 165 },
  { id: 'gull', label: 'Biscuit the gull', x: 830, y: 285, w: 90, h: 70, walkX: 860 },
  { id: 'desk', label: "Keeper's desk and log", x: 790, y: 350, w: 170, h: 95, walkX: 850 },
  { id: 'radio', label: 'Radio set', x: 800, y: 205, w: 130, h: 85, walkX: 850 },
  { id: 'crank-socket', label: 'Crank socket', x: 330, y: 390, w: 90, h: 70, walkX: 420 },
  { id: 'reservoir', label: 'Oil reservoir', x: 605, y: 390, w: 90, h: 70, walkX: 620 },
  { id: 'lamp-switch', label: 'Ignition lever', x: 700, y: 330, w: 70, h: 90, walkX: 700 },
  { id: 'lamp-door', label: 'Door to the dock', x: 40, y: 330, w: 80, h: 120, walkX: 120 },
  { id: 'miso', label: 'Miso, supervising', x: 240, y: 385, w: 95, h: 70, walkX: 300 },
];

export const LENS_HOTSPOTS = [
  { id: 'lens-0', label: 'Lens tooth · north', x: 462, y: 105, w: 100, h: 78, walkX: 512 },
  { id: 'lens-1', label: 'Lens tooth · east', x: 560, y: 180, w: 78, h: 100, walkX: 580 },
  { id: 'lens-2', label: 'Lens tooth · south', x: 462, y: 282, w: 100, h: 78, walkX: 512 },
  { id: 'lens-3', label: 'Lens tooth · west', x: 386, y: 180, w: 78, h: 100, walkX: 450 },
];

export function hotspotsForScene(state) {
  if (state.scene === 'dock') return DOCK_HOTSPOTS;
  return [...LENS_HOTSPOTS, ...LAMP_HOTSPOTS];
}

export function hotspotAt(state, x, y) {
  const spots = hotspotsForScene(state);
  for (let i = spots.length - 1; i >= 0; i -= 1) {
    const spot = spots[i];
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) return spot;
  }
  return null;
}

import { ITEM_DEFS } from './state.js';

export function hoverLabelFor(state, spot) {
  if (!spot) return '';
  if (state.selectedItem) return `Use ${ITEM_DEFS[state.selectedItem].name} on ${spot.label}`;
  return spot.label;
}
