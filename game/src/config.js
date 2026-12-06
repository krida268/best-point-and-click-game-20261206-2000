// config.js — stage size, palette, item and hotspot tables for Gullrock.
// One job: every number and label the painters and the input layer share.

export const STAGE = { w: 1024, h: 640 };
export const SCENE_H = 470; // painted scene height; dialogue + inventory live below it
export const INVENTORY_Y = 560;

export const PALETTE = {
  ink: '#14182b',
  paper: '#f3ead8',
  gold: '#f2c14e',
  lampGlow: '#ffe9a8',
  raincoat: '#f7c948',
  catOrange: '#e8913a',
  seaDeep: '#16263f',
  seaFoam: '#7fb3c8',
  rock: '#2b3048',
  wood: '#6b4a2f',
  brass: '#d9a441',
  warmWall: '#4a2f28',
};

export const ITEMS = {
  fish: { id: 'fish', name: 'Salt herring', short: 'Fish' },
  oil: { id: 'oil', name: 'Oil can', short: 'Oil can' },
  key: { id: 'key', name: 'Brass lamp-room key', short: 'Brass key' },
};

// Hotspots per scene. x/y/w/h are stage pixels; walkX/walkY is where Mara
// stands to use the spot. `verb` builds the hover pill ("Take the fish").
export const HOTSPOTS = {
  yard: [
    { id: 'bucket', x: 120, y: 352, w: 96, h: 74, walkX: 196, walkY: 438, verb: 'Take', noun: 'the fish', glintX: 168, glintY: 368 },
    { id: 'shed', x: 268, y: 300, w: 150, h: 132, walkX: 340, walkY: 442, verb: 'Take', noun: 'the oil can', glintX: 356, glintY: 352 },
    { id: 'cat', x: 560, y: 360, w: 120, h: 84, walkX: 540, walkY: 444, verb: 'Talk to', noun: 'Miso', glintX: 624, glintY: 378 },
    { id: 'door', x: 712, y: 250, w: 92, h: 168, walkX: 712, walkY: 438, verb: 'Unlock', noun: 'the lamp-room door', glintX: 770, glintY: 330 },
    { id: 'radio', x: 830, y: 330, w: 104, h: 84, walkX: 842, walkY: 442, verb: 'Listen to', noun: 'the weather radio', glintX: 878, glintY: 348 },
  ],
  lamp: [
    { id: 'lamp', x: 430, y: 150, w: 170, h: 210, walkX: 515, walkY: 428, verb: 'Tend', noun: 'the great lamp', glintX: 515, glintY: 232 },
    { id: 'wick', x: 636, y: 330, w: 110, h: 80, walkX: 648, walkY: 436, verb: 'Turn', noun: 'the wick wheel', glintX: 692, glintY: 352 },
    { id: 'window', x: 130, y: 150, w: 210, h: 150, walkX: 238, walkY: 430, verb: 'Watch', noun: 'the ship', glintX: 232, glintY: 222 },
    { id: 'catLamp', x: 780, y: 356, w: 118, h: 84, walkX: 756, walkY: 442, verb: 'Talk to', noun: 'Miso', glintX: 840, glintY: 376 },
  ],
};

export function hotspotById(scene, id) {
  return (HOTSPOTS[scene] || []).find((h) => h.id === id) || null;
}

export function hotspotAt(scene, px, py) {
  const list = HOTSPOTS[scene] || [];
  for (let i = list.length - 1; i >= 0; i--) {
    const h = list[i];
    if (px >= h.x && px <= h.x + h.w && py >= h.y && py <= h.y + h.h) return h;
  }
  return null;
}
