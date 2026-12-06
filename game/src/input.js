// input.js — mouse and keyboard for Gullrock, translated into intents.
// One job: turn raw events into {type:'hotspot'|'item'|'choice'|'walk'|...}
// for main.js. Holds no story state of its own.

import { STAGE, hotspotAt } from './config.js';
import { inventorySlotAt } from './render.js';

export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * (STAGE.w / rect.width);
  const y = (event.clientY - rect.top) * (STAGE.h / rect.height);
  return { x, y };
}

export function choiceAt(state, px, py) {
  const choices = state.dialogue.choices;
  if (!choices) return -1;
  if (px < 60 || px > 530) return -1;
  for (let i = 0; i < choices.length; i++) {
    const y = 140 + i * 52;
    if (py >= y && py <= y + 42) return i;
  }
  return -1;
}

export function playAgainAt(px, py) {
  return px >= 300 && px <= 500 && py >= 168 && py <= 210;
}

export function attachInput(canvas, handlers) {
  canvas.addEventListener('pointermove', (event) => {
    const p = canvasPoint(canvas, event);
    handlers.onMove(p.x, p.y);
  });
  canvas.addEventListener('pointerdown', (event) => {
    canvas.focus();
    const p = canvasPoint(canvas, event);
    handlers.onPress(p.x, p.y);
  });
  canvas.addEventListener('pointerleave', () => handlers.onMove(-1, -1));
  canvas.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    const walkKeys = ['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'w', 'a', 's', 'd'];
    if (walkKeys.includes(key) || key === ' ') event.preventDefault();
    handlers.onKey(key, event);
  });
  canvas.addEventListener('keyup', (event) => {
    handlers.onKeyUp(event.key.toLowerCase());
  });
}

export function intentAt(state, px, py) {
  const ci = choiceAt(state, px, py);
  if (ci >= 0) return { type: 'choice', index: ci };
  const slot = inventorySlotAt(px, py);
  if (slot >= 0 && state.inventory[slot]) return { type: 'item', id: state.inventory[slot] };
  const hot = hotspotAt(state.scene, px, py);
  if (hot) return { type: 'hotspot', hotspot: hot };
  if (py < 470) return { type: 'walk', x: px, y: Math.max(400, Math.min(452, py)) };
  return { type: 'dialogue' };
}

export function nearestHotspot(state, hotspots, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const h of hotspots) {
    const d = Math.hypot(h.walkX - x, h.walkY - y);
    if (d < bestDist) { bestDist = d; best = h; }
  }
  return bestDist <= 190 ? best : null;
}
