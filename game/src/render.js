// render.js — one frame of Gullrock: scene, hotspot glints, hover pill,
// dialogue box, inventory strip and overlays. One job: draw, never decide.

import { STAGE, SCENE_H, INVENTORY_Y, HOTSPOTS, ITEMS, PALETTE } from './config.js';
import { paintScene } from './scene.js';
import { verbLabel } from './story.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawGlint(ctx, x, y, t, phase) {
  const pulse = 0.65 + Math.sin(t * 3 + phase) * 0.35;
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.moveTo(x, y - 11); ctx.lineTo(x + 3, y - 3); ctx.lineTo(x + 11, y); ctx.lineTo(x + 3, y + 3);
  ctx.lineTo(x, y + 11); ctx.lineTo(x - 3, y + 3); ctx.lineTo(x - 11, y); ctx.lineTo(x - 3, y - 3);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,233,168,0.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

export function usableHotspots(state) {
  return HOTSPOTS[state.scene] || [];
}

function drawHotspotHints(ctx, state, hover, t) {
  usableHotspots(state).forEach((h, i) => {
    drawGlint(ctx, h.glintX, h.glintY, t, i * 1.3);
    if (hover && hover.id === h.id) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,233,168,0.95)'; ctx.lineWidth = 3;
      roundRect(ctx, h.x, h.y, h.w, h.h, 10); ctx.stroke();
      ctx.fillStyle = 'rgba(255,233,168,0.14)';
      roundRect(ctx, h.x, h.y, h.w, h.h, 10); ctx.fill();
      ctx.restore();
    }
  });
}

function drawHoverPill(ctx, state, hover) {
  if (!hover) return;
  const label = verbLabel(state, hover.id);
  ctx.font = 'bold 17px Georgia, serif';
  const w = ctx.measureText(label).width + 30;
  const x = Math.max(10, Math.min(STAGE.w - w - 10, hover.x + hover.w / 2 - w / 2));
  const y = Math.max(12, hover.y - 44);
  ctx.fillStyle = 'rgba(16,19,36,0.92)';
  roundRect(ctx, x, y, w, 34, 17); ctx.fill();
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, 34, 17); ctx.stroke();
  ctx.fillStyle = PALETTE.lampGlow; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + 18);
  ctx.textBaseline = 'alphabetic';
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) { lines.push(line); line = word; }
    else line = trial;
  }
  if (line) lines.push(line);
  return lines;
}

function drawDialogue(ctx, view) {
  const d = view.state.dialogue;
  const y = SCENE_H + 8;
  ctx.fillStyle = '#171c30';
  roundRect(ctx, 12, y, STAGE.w - 24, 78, 10); ctx.fill();
  ctx.strokeStyle = '#4a5178'; ctx.lineWidth = 2;
  roundRect(ctx, 12, y, STAGE.w - 24, 78, 10); ctx.stroke();
  ctx.fillStyle = PALETTE.gold; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText(d.speaker.toUpperCase(), 28, y + 24);
  ctx.fillStyle = PALETTE.paper; ctx.font = '17px Georgia, serif';
  const shown = d.text.slice(0, view.typewriter);
  wrapText(ctx, shown, STAGE.w - 70).slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, 28, y + 48 + i * 21);
  });
  if (d.choices) {
    d.choices.forEach((choice, i) => {
      const cx = 60;
      const cy = 140 + i * 52;
      const active = view.hoverChoice === i;
      ctx.fillStyle = active ? '#3a2c14' : 'rgba(16,19,36,0.94)';
      roundRect(ctx, cx, cy, 470, 42, 10); ctx.fill();
      ctx.strokeStyle = active ? PALETTE.gold : '#7a82ad'; ctx.lineWidth = 2;
      roundRect(ctx, cx, cy, 470, 42, 10); ctx.stroke();
      ctx.fillStyle = PALETTE.paper; ctx.font = '16px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText(choice.label, cx + 235, cy + 27);
    });
    ctx.fillStyle = PALETTE.gold; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'left';
    ctx.fillText('CHOOSE:', 60, 132);
  }
}

function drawItemIcon(ctx, id, cx, cy) {
  ctx.save(); ctx.translate(cx, cy);
  if (id === 'fish') {
    ctx.fillStyle = '#bcd6e8';
    ctx.beginPath(); ctx.ellipse(-2, 0, 17, 7, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(22, -7); ctx.lineTo(22, 7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#14182b'; ctx.beginPath(); ctx.arc(-11, -1, 2, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'oil') {
    ctx.fillStyle = '#8e3b3b'; ctx.fillRect(-9, -8, 18, 24);
    ctx.fillStyle = PALETTE.brass; ctx.fillRect(-4, -15, 8, 8);
    ctx.fillStyle = '#f3ead8'; ctx.font = 'bold 8px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('OIL', 0, 6);
  } else if (id === 'key') {
    ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(-8, -4, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-3, 1); ctx.lineTo(14, 13); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(9, 8); ctx.lineTo(15, 3); ctx.stroke();
  }
  ctx.restore();
}

export function inventorySlotAt(px, py) {
  if (py < INVENTORY_Y + 8 || py > INVENTORY_Y + 64) return -1;
  for (let i = 0; i < 3; i++) {
    const x = 352 + i * 112;
    if (px >= x && px <= x + 96) return i;
  }
  return -1;
}

function drawInventory(ctx, state) {
  ctx.fillStyle = '#10131f'; ctx.fillRect(0, SCENE_H + 90, STAGE.w, STAGE.h - SCENE_H - 90);
  ctx.fillStyle = '#cfc4a8'; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 28, INVENTORY_Y + 34);
  ctx.font = '13px Georgia, serif';
  ctx.fillText(state.selected ? `Using: ${ITEMS[state.selected].name} — click a hotspot` : 'Click an item, then a hotspot', 28, INVENTORY_Y + 54);
  for (let i = 0; i < 3; i++) {
    const x = 352 + i * 112;
    const id = state.inventory[i];
    const selected = id && state.selected === id;
    ctx.fillStyle = selected ? '#3a2c14' : '#1d2338';
    roundRect(ctx, x, INVENTORY_Y + 8, 96, 56, 9); ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.gold : '#4a5178'; ctx.lineWidth = selected ? 3 : 2;
    roundRect(ctx, x, INVENTORY_Y + 8, 96, 56, 9); ctx.stroke();
    if (id) {
      drawItemIcon(ctx, id, x + 48, INVENTORY_Y + 28);
      ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 12px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText(ITEMS[id].short, x + 48, INVENTORY_Y + 56);
    } else {
      ctx.fillStyle = '#59648f'; ctx.font = '12px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('— empty —', x + 48, INVENTORY_Y + 40);
    }
  }
  ctx.fillStyle = '#cfc4a8'; ctx.font = '13px Georgia, serif'; ctx.textAlign = 'right';
  ctx.fillText('H help · M mute · Esc close', STAGE.w - 24, INVENTORY_Y + 34);
  ctx.fillText(`Steps ${state.steps}`, STAGE.w - 24, INVENTORY_Y + 54);
}

function drawTitle(ctx) {
  ctx.fillStyle = 'rgba(10,12,24,0.72)'; ctx.fillRect(0, 0, STAGE.w, SCENE_H);
  ctx.fillStyle = PALETTE.paper; ctx.textAlign = 'center';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('The Last Light of Gullrock', 512, 190);
  ctx.font = '19px Georgia, serif'; ctx.fillStyle = '#e8ddc4';
  ctx.fillText('The light is out. The ship is coming. The cat has the key.', 512, 228);
  ctx.font = 'bold 22px Georgia, serif'; ctx.fillStyle = PALETTE.gold;
  ctx.fillText('Click to begin', 512, 286);
  ctx.font = '15px Georgia, serif'; ctx.fillStyle = '#cfc4a8';
  ctx.fillText('A point and click tale of fish, brass, and lamp oil', 512, 318);
}

function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(10,12,24,0.88)';
  roundRect(ctx, 232, 90, 560, 320, 14); ctx.fill();
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 2;
  roundRect(ctx, 232, 90, 560, 320, 14); ctx.stroke();
  ctx.fillStyle = PALETTE.paper; ctx.textAlign = 'left';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('How to keep the light', 272, 138);
  ctx.font = '17px Georgia, serif';
  const lines = [
    'Click a glowing hotspot — Mara walks there and uses it.',
    'Hover tells you the verb: Take, Give, Unlock, Light.',
    'Click an inventory item, then a hotspot, to combine them.',
    'Keys: arrows / WASD walk · E use nearest · 1–3 items.',
    'H closes this help · M mute · Esc closes dialogue.',
    '',
    'The radio knows the way. Miso knows the rest.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 272, 178 + i * 28));
}

function drawWin(ctx, view) {
  ctx.fillStyle = 'rgba(10,12,24,0.72)';
  roundRect(ctx, 150, 30, 500, 196, 16); ctx.fill();
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 3;
  roundRect(ctx, 150, 30, 500, 196, 16); ctx.stroke();
  ctx.fillStyle = PALETTE.paper; ctx.textAlign = 'center';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('Kestrel is safe', 400, 88);
  ctx.font = '17px Georgia, serif';
  ctx.fillText('The beam turns. The reef lets go. Gullrock keeps its promise.', 400, 120);
  ctx.font = 'bold 20px Georgia, serif'; ctx.fillStyle = PALETTE.gold;
  ctx.fillText(`Finished in ${view.state.steps} steps · ${view.elapsedText}`, 400, 154);
  ctx.fillStyle = '#2e3554';
  roundRect(ctx, 300, 168, 200, 42, 12); ctx.fill();
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 2;
  roundRect(ctx, 300, 168, 200, 42, 12); ctx.stroke();
  ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('Play again', 400, 195);
}

export function drawFrame(ctx, view) {
  ctx.fillStyle = '#10131f';
  ctx.fillRect(0, 0, STAGE.w, STAGE.h);
  paintScene(ctx, view.state, view.actors, view.t);
  drawHotspotHints(ctx, view.state, view.hover, view.t);
  drawHoverPill(ctx, view.state, view.hover);
  drawDialogue(ctx, view);
  drawInventory(ctx, view.state);
  if (view.showTitle) drawTitle(ctx);
  if (view.showHelp) drawHelp(ctx);
  if (view.state.flags.won && view.showWin) drawWin(ctx, view);
}
