// Scene painting for The Midnight Greenhouse: five layered night glasshouse scenes on canvas.

import { GOLDEN_MARK_MINUTE, NIGHT_MINUTES_TOTAL, dawnLightT, moonArcPosition } from './dawn.js';

export const SCENE_W = 1024;
export const SCENE_H = 520;
export const GROUND_Y = 448;

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function paintNightSky(ctx, dawnT = 0) {
  const sky = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  if (dawnT <= 0) {
    sky.addColorStop(0, '#0a1130');
    sky.addColorStop(0.45, '#16264a');
    sky.addColorStop(0.78, '#1f3d4a');
    sky.addColorStop(1, '#27463f');
  } else {
    sky.addColorStop(0, '#2c3a66');
    sky.addColorStop(0.4, '#7a6a8a');
    sky.addColorStop(0.75, '#d99a6c');
    sky.addColorStop(1, '#f2c98a');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
}

export function paintStars(ctx, time, seed = 7) {
  const rand = seededRandom(seed);
  for (let i = 0; i < 90; i++) {
    const x = rand() * SCENE_W;
    const y = rand() * 300;
    const r = 0.6 + rand() * 1.5;
    const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(time * (0.6 + rand()) + i));
    ctx.fillStyle = `rgba(230, 238, 255, ${0.75 * twinkle})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function paintMoon(ctx, x, y, r) {
  const glow = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 4.2);
  glow.addColorStop(0, 'rgba(240, 244, 210, 0.35)');
  glow.addColorStop(1, 'rgba(240, 244, 210, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, r * 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4f1d8';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(190, 196, 170, 0.5)';
  for (const [cx, cy, cr] of [[-0.3, -0.2, 0.18], [0.25, 0.3, 0.13], [0.1, -0.45, 0.1]]) {
    ctx.beginPath();
    ctx.arc(x + cx * r, y + cy * r, cr * r, 0, Math.PI * 2);
    ctx.fill();
  }
}

// The moon climbs its arc as the night minutes pass.
export function paintArcingMoon(ctx, state, baseX, baseY, r) {
  const arc = moonArcPosition(state);
  paintMoon(ctx, baseX + arc * 190, baseY - arc * 46, r);
}

export function paintGlassPanes(ctx, tint = 'rgba(160, 200, 230, 0.10)') {
  ctx.strokeStyle = tint;
  ctx.lineWidth = 2;
  for (let x = 64; x < SCENE_W; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x - 40, 300);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 96);
  ctx.quadraticCurveTo(SCENE_W / 2, 40, SCENE_W, 96);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, 210);
  ctx.quadraticCurveTo(SCENE_W / 2, 150, SCENE_W, 210);
  ctx.stroke();
}

export function paintFern(ctx, x, groundY, height, color, sway = 0) {
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  const fronds = 7;
  for (let i = 0; i < fronds; i++) {
    const spread = (i / (fronds - 1) - 0.5) * 1.5;
    const tipX = x + Math.sin(spread) * height * 0.62 + sway;
    const tipY = groundY - Math.cos(spread) * height;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x, groundY);
    ctx.quadraticCurveTo(x + Math.sin(spread) * height * 0.3, groundY - height * 0.55, tipX, tipY);
    ctx.stroke();
    ctx.lineWidth = 1.3;
    for (let t = 0.35; t < 1; t += 0.16) {
      const px = x + (tipX - x) * t;
      const py = groundY + (tipY - groundY) * t;
      const leaf = height * 0.09 * (1 - t * 0.5);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px - leaf, py + leaf * 0.5);
      ctx.moveTo(px, py);
      ctx.lineTo(px + leaf, py + leaf * 0.5);
      ctx.stroke();
    }
  }
}

export function paintLeafCluster(ctx, x, y, scale, color, flip = 1) {
  ctx.fillStyle = color;
  for (let i = 0; i < 6; i++) {
    const angle = (-0.9 + i * 0.36) * flip;
    const len = scale * (0.7 + (i % 3) * 0.22);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.4, -len * 0.16, len, 0);
    ctx.quadraticCurveTo(len * 0.4, len * 0.16, 0, 0);
    ctx.fill();
    ctx.restore();
  }
}

export function paintFireflies(ctx, time, seed = 21) {
  const rand = seededRandom(seed);
  for (let i = 0; i < 16; i++) {
    const bx = rand() * SCENE_W;
    const by = 240 + rand() * 220;
    const x = bx + Math.sin(time * 0.4 + i * 1.7) * 22;
    const y = by + Math.cos(time * 0.55 + i * 2.3) * 12;
    const pulse = 0.35 + 0.65 * Math.abs(Math.sin(time * 0.9 + i * 1.3));
    const glow = ctx.createRadialGradient(x, y, 0, x, y, 9);
    glow.addColorStop(0, `rgba(255, 240, 160, ${0.85 * pulse})`);
    glow.addColorStop(1, 'rgba(255, 240, 160, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Dew beading on leaves and glass, twinkling as the night deepens.
export function paintDewSparkles(ctx, time, seed = 61) {
  const rand = seededRandom(seed);
  for (let i = 0; i < 42; i++) {
    const x = rand() * SCENE_W;
    const y = 120 + rand() * 320;
    const twinkle = Math.abs(Math.sin(time * (0.8 + rand()) + i * 2.1));
    if (twinkle < 0.55) continue;
    ctx.fillStyle = `rgba(220, 240, 255, ${0.75 * twinkle})`;
    ctx.beginPath();
    ctx.arc(x, y, 1.1 + twinkle, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function paintStoneFloor(ctx, topY = 430) {
  const floor = ctx.createLinearGradient(0, topY, 0, SCENE_H);
  floor.addColorStop(0, '#2c3550');
  floor.addColorStop(1, '#161d31');
  ctx.fillStyle = floor;
  ctx.fillRect(0, topY, SCENE_W, SCENE_H - topY);
  ctx.strokeStyle = 'rgba(120, 140, 180, 0.16)';
  ctx.lineWidth = 1.5;
  for (let x = -40; x < SCENE_W + 40; x += 86) {
    ctx.beginPath();
    ctx.moveTo(x, topY);
    ctx.lineTo(x - 26, SCENE_H);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, topY + 34);
  ctx.lineTo(SCENE_W, topY + 34);
  ctx.stroke();
}

function paintHoverGlow(ctx, hotspot) {
  if (!hotspot) return;
  ctx.save();
  ctx.fillStyle = 'rgba(255, 217, 138, 0.05)';
  ctx.beginPath();
  ctx.roundRect(hotspot.x + 4, hotspot.y + 4, hotspot.w - 8, hotspot.h - 8, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 217, 138, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.roundRect(hotspot.x + 4, hotspot.y + 4, hotspot.w - 8, hotspot.h - 8, 10);
  ctx.stroke();
  ctx.restore();
}

function paintCandleGlow(ctx, x, y, time) {
  const flicker = 0.85 + Math.sin(time * 9) * 0.07;
  const glow = ctx.createRadialGradient(x, y, 2, x, y, 120 * flicker);
  glow.addColorStop(0, 'rgba(255, 200, 110, 0.42)');
  glow.addColorStop(1, 'rgba(255, 180, 80, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, 120 * flicker, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f7e3b0';
  ctx.beginPath();
  ctx.ellipse(x, y, 3.2, 6 * flicker, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function paintEntryHall(ctx, state, time, view) {
  paintNightSky(ctx, dawnLightT(state));
  paintStars(ctx, time, 11);
  paintArcingMoon(ctx, state, 484, 128, 30);
  paintGlassPanes(ctx);

  // Arched window frame around the moon.
  ctx.strokeStyle = '#3d4d73';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(392, 64, 184, 156, 36);
  ctx.stroke();
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(484, 64);
  ctx.lineTo(484, 220);
  ctx.moveTo(392, 142);
  ctx.lineTo(576, 142);
  ctx.stroke();

  // Back wall plants in silhouette layers.
  paintLeafCluster(ctx, 30, 300, 130, '#1c3550', 1);
  paintLeafCluster(ctx, 994, 290, 140, '#1c3550', -1);
  paintFern(ctx, 350, 452, 120, '#24455a', Math.sin(time * 0.7) * 2);
  paintFern(ctx, 690, 452, 105, '#24455a', Math.cos(time * 0.6) * 2);

  paintStoneFloor(ctx);

  // The stone seed-vault door, locked or standing open.
  ctx.fillStyle = '#2a3247';
  ctx.beginPath();
  ctx.roundRect(10, 200, 58, 236, 8);
  ctx.fill();
  ctx.strokeStyle = '#46598a';
  ctx.lineWidth = 3;
  ctx.stroke();
  if (state.flags.vaultUnlocked) {
    ctx.fillStyle = '#0d1426';
    ctx.fillRect(16, 208, 34, 220);
    const cold = ctx.createLinearGradient(16, 0, 68, 0);
    cold.addColorStop(0, 'rgba(140, 170, 220, 0.35)');
    cold.addColorStop(1, 'rgba(140, 170, 220, 0)');
    ctx.fillStyle = cold;
    ctx.fillRect(16, 208, 52, 220);
    ctx.fillStyle = '#39465c';
    ctx.fillRect(50, 208, 16, 220);
  } else {
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(52, 320, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath();
    ctx.arc(40, 352, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(38.5, 352, 3, 9);
  }

  // The keeper's desk with log, candle, and drawer.
  ctx.fillStyle = '#4a3626';
  ctx.fillRect(100, 302, 202, 14);
  ctx.fillStyle = '#3a2a1e';
  ctx.fillRect(108, 316, 186, 104);
  ctx.fillStyle = '#2c2016';
  ctx.fillRect(116, 340, 76, 54);
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  ctx.strokeRect(116, 340, 76, 54);
  ctx.beginPath();
  ctx.arc(154, 367, 6, 0, Math.PI * 2);
  ctx.stroke();
  if (state.flags.tookShears) {
    ctx.fillStyle = '#241a10';
    ctx.fillRect(116, 392, 76, 10);
  }
  // The log book, open, with a candle beside it.
  ctx.fillStyle = '#e8dfc4';
  ctx.beginPath();
  ctx.moveTo(196, 300);
  ctx.quadraticCurveTo(222, 292, 246, 300);
  ctx.lineTo(246, 290);
  ctx.quadraticCurveTo(222, 283, 196, 290);
  ctx.fill();
  ctx.strokeStyle = '#8a7a52';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(221, 288);
  ctx.lineTo(221, 298);
  ctx.stroke();
  ctx.fillStyle = '#d8cdb0';
  ctx.fillRect(262, 288, 7, 14);
  paintCandleGlow(ctx, 265, 284, time);

  // Coat on its peg; the pocket glints once the log has told you where the key sleeps.
  ctx.fillStyle = '#2c3a55';
  ctx.beginPath();
  ctx.moveTo(648, 204);
  ctx.quadraticCurveTo(622, 230, 626, 300);
  ctx.quadraticCurveTo(628, 336, 640, 342);
  ctx.lineTo(672, 342);
  ctx.quadraticCurveTo(684, 300, 680, 232);
  ctx.quadraticCurveTo(672, 208, 648, 204);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(652, 196);
  ctx.lineTo(652, 208);
  ctx.stroke();
  if (state.flags.readLog && !state.flags.tookKey) {
    const glint = 0.5 + 0.5 * Math.abs(Math.sin(time * 2.2));
    ctx.fillStyle = `rgba(255, 226, 150, ${0.9 * glint})`;
    ctx.beginPath();
    ctx.arc(656, 302, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(255, 226, 150, ${0.6 * glint})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(656, 294);
    ctx.lineTo(656, 310);
    ctx.moveTo(648, 302);
    ctx.lineTo(664, 302);
    ctx.stroke();
  }

  // Hook with the iron crank.
  ctx.strokeStyle = '#6a5636';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(746, 182);
  ctx.quadraticCurveTo(746, 196, 758, 198);
  ctx.stroke();
  if (!state.flags.tookCrank) {
    ctx.strokeStyle = '#9aa4b5';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(758, 198);
    ctx.lineTo(758, 232);
    ctx.lineTo(782, 232);
    ctx.stroke();
    ctx.fillStyle = '#6e7684';
    ctx.beginPath();
    ctx.arc(758, 198, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lantern stand, with the oil flask beside it.
  ctx.strokeStyle = '#4a3a24';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(848, 340);
  ctx.lineTo(848, 432);
  ctx.moveTo(828, 432);
  ctx.lineTo(868, 432);
  ctx.stroke();
  if (!state.flags.tookLantern) {
    const glow = ctx.createRadialGradient(848, 316, 4, 848, 316, 110);
    glow.addColorStop(0, 'rgba(255, 205, 110, 0.45)');
    glow.addColorStop(1, 'rgba(255, 180, 80, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(848, 316, 110, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2f1a';
    ctx.fillRect(838, 300, 20, 6);
    ctx.fillStyle = '#ffc860';
    ctx.fillRect(840, 306, 16, 22);
    ctx.fillStyle = '#3a2f1a';
    ctx.fillRect(838, 328, 20, 6);
  }
  if (!state.flags.tookOil) {
    ctx.fillStyle = '#7a5a2e';
    ctx.beginPath();
    ctx.roundRect(878, 386, 16, 22, 4);
    ctx.fill();
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(886, 386);
    ctx.lineTo(898, 372);
    ctx.stroke();
    ctx.fillStyle = '#e8c96a';
    ctx.beginPath();
    ctx.arc(886, 397, 3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(120, 100, 60, 0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(886, 410, 12, 3.4, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Glass door to the pond, glowing green beyond.
  const doorGlow = ctx.createLinearGradient(922, 0, 1014, 0);
  doorGlow.addColorStop(0, 'rgba(70, 120, 90, 0.25)');
  doorGlow.addColorStop(1, 'rgba(120, 180, 130, 0.4)');
  ctx.fillStyle = doorGlow;
  ctx.fillRect(926, 182, 84, 252);
  ctx.strokeStyle = '#3d4d73';
  ctx.lineWidth = 4;
  ctx.strokeRect(926, 182, 84, 252);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(968, 182);
  ctx.lineTo(968, 434);
  ctx.moveTo(926, 308);
  ctx.lineTo(1010, 308);
  ctx.stroke();
  paintLeafCluster(ctx, 1006, 420, 90, '#2a5240', -1);

  paintFern(ctx, 60, 470, 130, '#16283e');
  paintFern(ctx, 330, 478, 95, '#16283e');
  paintFireflies(ctx, time, 31);
  paintDewSparkles(ctx, time, 71);
  paintHoverGlow(ctx, view.hover);
}

export function paintSeedVault(ctx, state, time, view) {
  const f = state.flags;
  const lit = state.inventory.includes('lantern');

  // Stone room, colder and darker than the glasshouse.
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  wall.addColorStop(0, '#131a2c');
  wall.addColorStop(0.6, '#1a2338');
  wall.addColorStop(1, '#232f47');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
  ctx.strokeStyle = 'rgba(110, 130, 170, 0.14)';
  ctx.lineWidth = 2;
  for (let y = 60; y < 430; y += 62) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(SCENE_W, y);
    ctx.stroke();
  }
  for (let x = 40; x < SCENE_W; x += 120) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 430);
    ctx.stroke();
  }
  // Vaulted ceiling ribs.
  ctx.strokeStyle = 'rgba(140, 165, 205, 0.22)';
  ctx.lineWidth = 4;
  for (const rx of [180, 420, 660, 900]) {
    ctx.beginPath();
    ctx.moveTo(rx, 0);
    ctx.quadraticCurveTo(rx + 60, 90, rx + 120, 130);
    ctx.stroke();
  }

  paintStoneFloor(ctx);

  // The way back: entry-hall light through the open door.
  const doorLight = ctx.createLinearGradient(0, 0, 90, 0);
  doorLight.addColorStop(0, 'rgba(255, 205, 120, 0.4)');
  doorLight.addColorStop(1, 'rgba(255, 205, 120, 0)');
  ctx.fillStyle = doorLight;
  ctx.fillRect(0, 200, 90, 236);
  ctx.strokeStyle = '#46598a';
  ctx.lineWidth = 3;
  ctx.strokeRect(10, 200, 58, 236);

  // The wall of seed drawers, each labelled in Ansel's hand.
  const labels = ['MARIGOLD', 'NIGHT STOCK', 'MOONFLOWER', 'LATER', 'SWEET PEA', 'FOXGLOVE', 'LARKSPUR', 'POPPY', 'VIOLET', 'SNOWDROP', 'ASTER', 'IRIS'];
  ctx.fillStyle = '#3a2c1e';
  ctx.fillRect(150, 150, 300, 240);
  ctx.strokeStyle = '#6a5636';
  ctx.lineWidth = 3;
  ctx.strokeRect(150, 150, 300, 240);
  for (let i = 0; i < 12; i++) {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const dx = 160 + col * 72;
    const dy = 160 + row * 76;
    const isLater = labels[i] === 'LATER';
    const open = isLater && f.tookPacket;
    ctx.fillStyle = open ? '#241a10' : '#4a3626';
    ctx.fillRect(dx, dy, 64, 66);
    ctx.strokeStyle = isLater ? '#e8c96a' : '#8a6a42';
    ctx.lineWidth = isLater ? 2.4 : 1.4;
    ctx.strokeRect(dx, dy, 64, 66);
    if (open) {
      ctx.fillStyle = '#5a4630';
      ctx.fillRect(dx, dy + 52, 64, 14);
    }
    ctx.fillStyle = '#e8dfc4';
    ctx.fillRect(dx + 8, dy + 8, 48, 15);
    ctx.fillStyle = '#4a3a20';
    ctx.font = '7.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(labels[i], dx + 32, dy + 18.5);
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(dx + 32, dy + 42, 4.4, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (!f.tookPacket) {
    const glint = 0.5 + 0.5 * Math.abs(Math.sin(time * 2.4));
    ctx.fillStyle = `rgba(255, 226, 150, ${0.85 * glint})`;
    ctx.beginPath();
    ctx.arc(408, 202, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // The vault shelf with jars and the moon-salt bottle.
  ctx.fillStyle = '#4a3626';
  ctx.fillRect(540, 292, 160, 10);
  ctx.fillRect(548, 302, 8, 16);
  ctx.fillRect(684, 302, 8, 16);
  const jars = [[556, 46, '#3d6b5a'], [588, 58, '#5a6b8a'], [652, 40, '#6b5a3d'], [678, 34, '#4a5a6b']];
  for (const [jx, jh, color] of jars) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(jx, 292 - jh, 20, jh, 5);
    ctx.fill();
    ctx.fillRect(jx + 6, 292 - jh - 8, 8, 9);
  }
  if (!f.tookSalt) {
    ctx.fillStyle = '#7a8ab0';
    ctx.beginPath();
    ctx.roundRect(618, 246, 22, 46, 6);
    ctx.fill();
    ctx.fillRect(625, 238, 8, 9);
    ctx.fillStyle = '#f4f1d8';
    ctx.beginPath();
    ctx.arc(629, 267, 6, 0.6, Math.PI * 2 - 0.6);
    ctx.fill();
    ctx.fillStyle = '#7a8ab0';
    ctx.beginPath();
    ctx.arc(632, 265, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ansel's seed ledger on its stand.
  ctx.strokeStyle = '#4a3a24';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(785, 372);
  ctx.lineTo(785, 436);
  ctx.moveTo(758, 436);
  ctx.lineTo(812, 436);
  ctx.stroke();
  ctx.fillStyle = '#e8dfc4';
  ctx.beginPath();
  ctx.moveTo(742, 340);
  ctx.quadraticCurveTo(785, 330, 828, 340);
  ctx.lineTo(828, 368);
  ctx.quadraticCurveTo(785, 358, 742, 368);
  ctx.fill();
  ctx.strokeStyle = '#8a7a52';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(785, 334);
  ctx.lineTo(785, 362);
  ctx.stroke();
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(750, 344 + i * 6);
    ctx.lineTo(778, 342 + i * 6);
    ctx.moveTo(792, 342 + i * 6);
    ctx.lineTo(820, 344 + i * 6);
    ctx.stroke();
  }

  // Herb bundles hanging from the beam.
  for (const hx of [896, 926, 956]) {
    ctx.strokeStyle = '#6a5636';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(hx, 96);
    ctx.lineTo(hx, 132);
    ctx.stroke();
    paintLeafCluster(ctx, hx, 170, 34, '#3d5a3a', hx % 2 ? 1 : -1);
    paintLeafCluster(ctx, hx, 150, 26, '#4a6b42', hx % 2 ? -1 : 1);
  }

  // Dust motes drifting in the lantern light; darkness swallows the room without it.
  if (lit) {
    const keeperX = view.keeperX ?? 512;
    const glow = ctx.createRadialGradient(keeperX, 380, 20, keeperX, 380, 340);
    glow.addColorStop(0, 'rgba(255, 205, 120, 0.22)');
    glow.addColorStop(1, 'rgba(255, 205, 120, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, SCENE_W, SCENE_H);
    const rand = seededRandom(97);
    ctx.fillStyle = 'rgba(240, 230, 200, 0.5)';
    for (let i = 0; i < 26; i++) {
      const x = rand() * SCENE_W;
      const y = 140 + rand() * 300 + Math.sin(time * 0.5 + i) * 6;
      ctx.beginPath();
      ctx.arc(x, y, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = 'rgba(3, 5, 14, 0.8)';
    ctx.fillRect(0, 0, SCENE_W, SCENE_H);
    const doorGlow = ctx.createRadialGradient(30, 320, 6, 30, 320, 160);
    doorGlow.addColorStop(0, 'rgba(255, 205, 120, 0.3)');
    doorGlow.addColorStop(1, 'rgba(255, 205, 120, 0)');
    ctx.fillStyle = doorGlow;
    ctx.fillRect(0, 0, SCENE_W, SCENE_H);
  }

  paintHoverGlow(ctx, view.hover);
}

function paintPump(ctx, state, time) {
  const f = state.flags;
  // Cast-iron body.
  const iron = ctx.createLinearGradient(110, 250, 210, 430);
  iron.addColorStop(0, '#4d5a6e');
  iron.addColorStop(1, '#232c3d');
  ctx.fillStyle = iron;
  ctx.beginPath();
  ctx.roundRect(112, 262, 84, 168, 12);
  ctx.fill();
  ctx.fillStyle = '#39465c';
  ctx.beginPath();
  ctx.roundRect(104, 250, 100, 22, 8);
  ctx.fill();
  // Spout.
  ctx.fillStyle = '#4d5a6e';
  ctx.beginPath();
  ctx.moveTo(196, 292);
  ctx.quadraticCurveTo(240, 296, 246, 322);
  ctx.lineTo(232, 330);
  ctx.quadraticCurveTo(226, 312, 196, 308);
  ctx.fill();
  // Valve wheel.
  const valveTurn = f.valveOpen ? time * 0.8 : 0;
  ctx.save();
  ctx.translate(154, 300);
  ctx.rotate(valveTurn);
  ctx.strokeStyle = f.valveOpen ? '#c96a5a' : '#8a5a4a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 17, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(i * 2.1) * 17, Math.sin(i * 2.1) * 17);
    ctx.stroke();
  }
  ctx.restore();
  // Crank socket and fitted crank.
  ctx.fillStyle = '#141a28';
  ctx.fillRect(146, 356, 16, 16);
  if (f.crankFitted) {
    ctx.save();
    ctx.translate(154, 364);
    ctx.rotate(f.valveOpen ? time * 2.4 : 0.6);
    ctx.strokeStyle = '#9aa4b5';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 26);
    ctx.lineTo(20, 26);
    ctx.stroke();
    ctx.restore();
  }
  // Water from the spout: brown until the grate is cleared, then clear.
  if (f.valveOpen) {
    const clear = f.grateCleared;
    ctx.strokeStyle = clear ? 'rgba(170, 220, 255, 0.85)' : 'rgba(165, 125, 70, 0.85)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(240, 328);
    ctx.quadraticCurveTo(252, 380, 246, 428);
    ctx.stroke();
    ctx.strokeStyle = clear ? 'rgba(200, 235, 255, 0.5)' : 'rgba(190, 150, 90, 0.5)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(236, 328);
    ctx.quadraticCurveTo(246, 378, 240, 426);
    ctx.stroke();
    ctx.fillStyle = clear ? 'rgba(200, 235, 255, 0.5)' : 'rgba(190, 150, 90, 0.5)';
    ctx.beginPath();
    ctx.ellipse(243, 430, 16, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// The intake grate at the pond's edge: choked with leaves until cleared.
function paintGrate(ctx, state) {
  const f = state.flags;
  ctx.fillStyle = '#2c3547';
  ctx.fillRect(246, 404, 80, 40);
  ctx.strokeStyle = '#5a6a82';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(256 + i * 16, 404);
    ctx.lineTo(256 + i * 16, 444);
    ctx.stroke();
  }
  ctx.strokeRect(246, 404, 80, 40);
  if (!f.grateCleared) {
    const rand = seededRandom(43);
    for (let i = 0; i < 14; i++) {
      const x = 250 + rand() * 72;
      const y = 402 + rand() * 34;
      ctx.fillStyle = i % 3 ? '#4a5a2e' : '#6b5a2e';
      ctx.beginPath();
      ctx.ellipse(x, y, 7 + rand() * 5, 3.4, rand() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.strokeStyle = 'rgba(170, 220, 255, 0.45)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(252, 412 + i * 10);
      ctx.quadraticCurveTo(286, 408 + i * 10, 322, 412 + i * 10);
      ctx.stroke();
    }
  }
}

export function paintLilyPond(ctx, state, time, view) {
  paintNightSky(ctx, dawnLightT(state));
  paintStars(ctx, time, 13);
  paintArcingMoon(ctx, state, 560, 110, 34);
  paintGlassPanes(ctx);

  paintLeafCluster(ctx, 24, 280, 150, '#1c3550', 1);
  paintLeafCluster(ctx, 1000, 270, 150, '#1c3550', -1);
  paintFern(ctx, 300, 450, 130, '#24455a', Math.sin(time * 0.6) * 2);
  paintFern(ctx, 720, 450, 115, '#24455a', Math.cos(time * 0.5) * 2);

  paintStoneFloor(ctx, 452);

  // The pond: a still ellipse holding the moon's reflection.
  const pondGrad = ctx.createRadialGradient(562, 428, 30, 562, 428, 240);
  pondGrad.addColorStop(0, '#2a5a66');
  pondGrad.addColorStop(0.6, '#1d4250');
  pondGrad.addColorStop(1, '#142c38');
  ctx.fillStyle = pondGrad;
  ctx.beginPath();
  ctx.ellipse(562, 430, 196, 52, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(160, 200, 210, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(562, 430, 196, 52, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Moon reflection, shimmering.
  ctx.fillStyle = 'rgba(244, 241, 216, 0.5)';
  for (let i = 0; i < 7; i++) {
    const w = 26 - i * 2.4 + Math.sin(time * 2 + i) * 3;
    ctx.beginPath();
    ctx.ellipse(560 + Math.sin(time * 1.4 + i * 1.3) * 4, 404 + i * 7, w, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Ripples.
  ctx.strokeStyle = 'rgba(190, 225, 235, 0.3)';
  for (let i = 0; i < 3; i++) {
    const phase = (time * 0.25 + i / 3) % 1;
    ctx.beginPath();
    ctx.ellipse(500, 428, 14 + phase * 60, 3 + phase * 12, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Lily pads and one lotus.
  const pads = [[470, 414, 30], [640, 440, 36], [560, 452, 26], [700, 416, 22]];
  for (const [px, py, pr] of pads) {
    ctx.fillStyle = '#2f6b3e';
    ctx.beginPath();
    ctx.ellipse(px, py, pr, pr * 0.36, 0, 0.3, Math.PI * 2 - 0.3);
    ctx.fill();
    ctx.fillStyle = '#3d8450';
    ctx.beginPath();
    ctx.ellipse(px - pr * 0.2, py - 2, pr * 0.55, pr * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#e8a7c3';
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.translate(648, 432);
    ctx.rotate(-0.7 + i * 0.35);
    ctx.beginPath();
    ctx.ellipse(0, -8, 4.5, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Reeds at the pond edge.
  ctx.strokeStyle = '#2a5240';
  ctx.lineWidth = 3;
  for (const rx of [398, 410, 724, 736]) {
    ctx.beginPath();
    ctx.moveTo(rx, 448);
    ctx.quadraticCurveTo(rx + Math.sin(time + rx) * 3, 400, rx + Math.sin(time * 0.8 + rx) * 5, 372);
    ctx.stroke();
  }

  paintPump(ctx, state, time);
  paintGrate(ctx, state);

  // Watering can waiting by the path.
  if (!state.inventory.includes('can')) {
    ctx.fillStyle = '#5a7a8a';
    ctx.beginPath();
    ctx.roundRect(312, 392, 40, 34, 6);
    ctx.fill();
    ctx.strokeStyle = '#42586a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(312, 400);
    ctx.lineTo(296, 386);
    ctx.moveTo(352, 398);
    ctx.quadraticCurveTo(366, 390, 362, 376);
    ctx.stroke();
  }

  // Bottle shelf: tonic and rainwater. The moon-salt sleeps in the vault now.
  ctx.fillStyle = '#4a3626';
  ctx.fillRect(768, 284, 168, 10);
  ctx.fillRect(776, 294, 8, 18);
  ctx.fillRect(920, 294, 8, 18);
  const bottles = [[786, 40, '#3d6b5a'], [818, 52, '#5a6b8a'], [852, 36, '#6b5a3d'], [884, 44, '#4a5a6b'], [912, 36, '#5a4a6b']];
  for (const [bx, bh, color] of bottles) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(bx, 284 - bh, 20, bh, 5);
    ctx.fill();
    ctx.fillRect(bx + 6, 284 - bh - 8, 8, 9);
  }

  // Paths at both edges.
  ctx.fillStyle = 'rgba(120, 160, 120, 0.14)';
  ctx.fillRect(0, 200, 70, 248);
  ctx.fillRect(954, 200, 70, 248);
  paintLeafCluster(ctx, 8, 440, 90, '#2a5240', 1);
  paintLeafCluster(ctx, 1016, 440, 90, '#2a5240', -1);

  paintFern(ctx, 120, 478, 100, '#16283e');
  paintFern(ctx, 900, 478, 110, '#16283e');
  paintFireflies(ctx, time, 41);
  paintDewSparkles(ctx, time, 83);
  paintHoverGlow(ctx, view.hover);
}

// The orchid itself, in its four states: blackening, pruned, watered, and in bloom.
export function paintOrchid(ctx, x, baseY, state, time, bloomT = 0) {
  const f = state.flags;
  ctx.save();
  ctx.translate(x, baseY);

  // Stone pedestal and terracotta pot.
  ctx.fillStyle = '#39465c';
  ctx.beginPath();
  ctx.roundRect(-52, -6, 104, 14, 4);
  ctx.fill();
  ctx.fillRect(-40, 8, 80, 26);
  const pot = ctx.createLinearGradient(-30, 0, 30, 0);
  pot.addColorStop(0, '#8a5a3d');
  pot.addColorStop(1, '#5f3d28');
  ctx.fillStyle = pot;
  ctx.beginPath();
  ctx.moveTo(-30, -34);
  ctx.lineTo(30, -34);
  ctx.lineTo(22, -6);
  ctx.lineTo(-22, -6);
  ctx.fill();
  ctx.fillStyle = '#2c2016';
  ctx.beginPath();
  ctx.ellipse(0, -34, 30, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  if (f.watered) {
    ctx.fillStyle = 'rgba(90, 60, 40, 0.9)';
    ctx.beginPath();
    ctx.ellipse(0, -34, 26, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Leaves: broad green blades, one blackened and drooping until pruned.
  const leaf = (angle, len, color, droop = 0) => {
    ctx.save();
    ctx.translate(0, -36);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.45, -len * 0.22 + droop, len, droop * 2.2);
    ctx.quadraticCurveTo(len * 0.45, len * 0.1 + droop, 0, 0);
    ctx.fill();
    ctx.restore();
  };
  leaf(-2.5, 74, '#2f6b3e');
  leaf(-1.9, 88, '#3d8450');
  leaf(-0.5, 84, '#357a46');
  leaf(0.15, 66, '#2f6b3e');
  if (!f.pruned) leaf(-0.95, 92, '#241a2e', 16);
  else leaf(-0.95, 40, '#3d8450', 2);

  // Flower spike with five buds.
  ctx.strokeStyle = '#3d8450';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(0, -36);
  ctx.quadraticCurveTo(6, -110, 2, -168);
  ctx.stroke();
  const budSpots = [[2, -168], [-16, -140], [18, -132], [-12, -108], [14, -100]];
  for (let i = 0; i < budSpots.length; i++) {
    const [bx, by] = budSpots[i];
    const open = Math.max(0, Math.min(1, bloomT * 1.6 - i * 0.16));
    if (open > 0.05) paintOrchidFlower(ctx, bx, by, open, time, i);
    else {
      const swell = f.watered ? 1.25 : 1;
      ctx.fillStyle = f.watered ? '#a8b87a' : '#7a8a6a';
      ctx.beginPath();
      ctx.ellipse(bx, by, 7 * swell, 10 * swell, bx * 0.02, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(240, 230, 190, 0.5)';
      ctx.beginPath();
      ctx.ellipse(bx - 2, by - 3, 2.4, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // A faint inner glow, stronger as bloom approaches.
  const glowStrength = 0.1 + bloomT * 0.5 + (f.watered ? 0.08 : 0);
  const glow = ctx.createRadialGradient(0, -110, 6, 0, -110, 130);
  glow.addColorStop(0, `rgba(255, 230, 160, ${glowStrength})`);
  glow.addColorStop(1, 'rgba(255, 230, 160, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, -110, 130, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function paintOrchidFlower(ctx, x, y, open, time, seed) {
  ctx.save();
  ctx.translate(x, y);
  const sway = Math.sin(time * 1.2 + seed * 1.9) * 0.05;
  ctx.rotate(sway);
  const r = 21 * open;
  for (let p = 0; p < 5; p++) {
    ctx.save();
    ctx.rotate((p / 5) * Math.PI * 2 - Math.PI / 2);
    const petal = ctx.createLinearGradient(0, 0, 0, -r);
    petal.addColorStop(0, '#f7e3b0');
    petal.addColorStop(1, '#f2c9d8');
    ctx.fillStyle = petal;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(r * 0.42, -r * 0.5, 0, -r);
    ctx.quadraticCurveTo(-r * 0.42, -r * 0.5, 0, 0);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#e8a04c';
  ctx.beginPath();
  ctx.arc(0, 0, 3.4 * open + 0.6, 0, Math.PI * 2);
  ctx.fill();
  const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, r * 2.4);
  glow.addColorStop(0, `rgba(255, 235, 170, ${0.55 * open})`);
  glow.addColorStop(1, 'rgba(255, 235, 170, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, r * 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// The small pot beside the orchid: empty soil, planted seed, green shoot, star flower.
export function paintStarPot(ctx, x, baseY, state, time, goldenT = 0) {
  const f = state.flags;
  ctx.save();
  ctx.translate(x, baseY);

  ctx.fillStyle = '#39465c';
  ctx.beginPath();
  ctx.roundRect(-34, -4, 68, 10, 4);
  ctx.fill();
  const pot = ctx.createLinearGradient(-20, 0, 20, 0);
  pot.addColorStop(0, '#6b7a8a');
  pot.addColorStop(1, '#42586a');
  ctx.fillStyle = pot;
  ctx.beginPath();
  ctx.moveTo(-20, -24);
  ctx.lineTo(20, -24);
  ctx.lineTo(15, -4);
  ctx.lineTo(-15, -4);
  ctx.fill();
  ctx.fillStyle = f.seedWatered ? '#3a2a1c' : '#2c2016';
  ctx.beginPath();
  ctx.ellipse(0, -24, 20, 4.4, 0, 0, Math.PI * 2);
  ctx.fill();

  if (f.seedPlanted && !f.seedWatered) {
    ctx.fillStyle = '#f4f1d8';
    ctx.beginPath();
    ctx.arc(0, -25, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  if (f.seedWatered) {
    const sway = Math.sin(time * 1.4) * 2;
    ctx.strokeStyle = '#3d8450';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.quadraticCurveTo(sway, -40, sway * 1.4, -52);
    ctx.stroke();
    ctx.fillStyle = '#4a9a58';
    ctx.beginPath();
    ctx.ellipse(sway * 1.4 - 7, -50, 8, 3.6, -0.5, 0, Math.PI * 2);
    ctx.ellipse(sway * 1.4 + 7, -54, 8, 3.6, 0.5, 0, Math.PI * 2);
    ctx.fill();
    if (goldenT > 0.05) {
      paintStarFlower(ctx, sway * 1.4, -62, goldenT, time);
    } else {
      ctx.fillStyle = '#cfe0a8';
      ctx.beginPath();
      ctx.ellipse(sway * 1.4, -58, 4.4, 6.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

function paintStarFlower(ctx, x, y, open, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(time * 1.1) * 0.06);
  const r = 17 * open;
  for (let p = 0; p < 5; p++) {
    ctx.save();
    ctx.rotate((p / 5) * Math.PI * 2 - Math.PI / 2);
    const petal = ctx.createLinearGradient(0, 0, 0, -r);
    petal.addColorStop(0, '#fff3c8');
    petal.addColorStop(1, '#f7d774');
    ctx.fillStyle = petal;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(r * 0.36, -r * 0.5, 0, -r);
    ctx.quadraticCurveTo(-r * 0.36, -r * 0.5, 0, 0);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#fff8e0';
  ctx.beginPath();
  ctx.arc(0, 0, 3 * open + 0.5, 0, Math.PI * 2);
  ctx.fill();
  const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, r * 3);
  glow.addColorStop(0, `rgba(255, 240, 170, ${0.6 * open})`);
  glow.addColorStop(1, 'rgba(255, 240, 170, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, r * 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintMoths(ctx, cx, cy, time, settled) {
  for (let i = 0; i < 7; i++) {
    const orbit = settled ? 26 + (i % 3) * 9 : 90 + (i % 4) * 26;
    const speed = settled ? 0.5 : 1.1;
    const a = time * speed + i * 2.4;
    const x = cx + Math.cos(a) * orbit;
    const y = cy + Math.sin(a * 1.3) * orbit * 0.42;
    const flap = Math.abs(Math.sin(time * 14 + i * 2));
    ctx.fillStyle = 'rgba(240, 232, 200, 0.9)';
    ctx.beginPath();
    ctx.ellipse(x - 3, y, 4.4, 2 + flap * 2.4, -0.5, 0, Math.PI * 2);
    ctx.ellipse(x + 3, y, 4.4, 2 + flap * 2.4, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a7a52';
    ctx.fillRect(x - 0.8, y - 2.4, 1.6, 4.8);
  }
}

export function paintOrchidDome(ctx, state, time, view) {
  const bloomT = view.bloomT || 0;
  paintNightSky(ctx, Math.max(bloomT, dawnLightT(state)));
  if (bloomT < 0.7) paintStars(ctx, time, 17);

  // The moon travels with the dome notches; notch 3 (position 2) rests over the orchid.
  const moonX = 392 + state.domePosition * 80;
  paintMoon(ctx, moonX, 96 - moonArcPosition(state) * 14, 30);

  // Dome ribs of glass.
  ctx.strokeStyle = 'rgba(150, 190, 225, 0.28)';
  ctx.lineWidth = 3;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(512 + i * 150, 448);
    ctx.quadraticCurveTo(512 + i * 60, 60, 512, 26);
    ctx.stroke();
  }
  ctx.lineWidth = 2;
  for (const ry of [110, 200, 300]) {
    ctx.beginPath();
    ctx.moveTo(120, ry + 60);
    ctx.quadraticCurveTo(512, ry - 60, 904, ry + 60);
    ctx.stroke();
  }

  // The moonbeam shaft: it lands beside the orchid until notch 3 rests it on the buds.
  {
    const aligned = state.domePosition === 2;
    const landX = 516 + (2 - state.domePosition) * 110;
    const beam = ctx.createLinearGradient(moonX, 110, landX, 340);
    beam.addColorStop(0, aligned ? 'rgba(245, 242, 210, 0.32)' : 'rgba(245, 242, 210, 0.18)');
    beam.addColorStop(1, aligned ? 'rgba(245, 242, 210, 0.06)' : 'rgba(245, 242, 210, 0.03)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(moonX - 26, 116);
    ctx.lineTo(moonX + 26, 116);
    ctx.lineTo(landX + 44, 340);
    ctx.lineTo(landX - 44, 340);
    ctx.fill();
    // A pool of moonlight where the shaft lands.
    const pool = ctx.createRadialGradient(landX, 344, 4, landX, 344, 66);
    pool.addColorStop(0, aligned ? 'rgba(245, 242, 210, 0.22)' : 'rgba(245, 242, 210, 0.12)');
    pool.addColorStop(1, 'rgba(245, 242, 210, 0)');
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(landX, 344, 66, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  paintLeafCluster(ctx, 20, 320, 170, '#1c3550', 1);
  paintLeafCluster(ctx, 1004, 310, 170, '#1c3550', -1);
  paintFern(ctx, 240, 452, 140, '#24455a', Math.sin(time * 0.6) * 2);
  paintFern(ctx, 700, 452, 120, '#24455a', Math.cos(time * 0.7) * 2);

  paintStoneFloor(ctx);

  // The orchid on its pedestal — the scene's focal point.
  paintOrchid(ctx, 516, 408, state, time, bloomT);

  // The small pot that has waited forty years for the star seed.
  paintStarPot(ctx, 665, 434, state, time, view.goldenT || 0);

  // Brass plaque on the pedestal.
  ctx.fillStyle = '#a8874a';
  ctx.beginPath();
  ctx.roundRect(482, 410, 68, 26, 3);
  ctx.fill();
  ctx.fillStyle = '#5a4620';
  ctx.font = '9px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('PALE LANTERN', 516, 421);
  ctx.fillText('EST. LONG FROST', 516, 431);

  // Dome crank wheel on its post; rust until oiled.
  ctx.fillStyle = '#39465c';
  ctx.fillRect(824, 372, 12, 62);
  ctx.save();
  ctx.translate(830, 348);
  ctx.rotate(state.domePosition * (Math.PI / 2) + (view.domeSpin || 0));
  ctx.strokeStyle = state.flags.domeOiled ? '#c9a86a' : '#8a6a52';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(i * Math.PI / 2) * 30, Math.sin(i * Math.PI / 2) * 30);
    ctx.stroke();
  }
  ctx.fillStyle = '#6e7684';
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#c9a86a';
  ctx.font = '11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`notch ${state.domePosition + 1} of 4`, 830, 446);

  // The iron ladder up to the glass roof.
  ctx.strokeStyle = '#5a6a82';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(946, 448);
  ctx.lineTo(946, 190);
  ctx.moveTo(982, 448);
  ctx.lineTo(982, 190);
  ctx.stroke();
  ctx.lineWidth = 3;
  for (let ry = 210; ry < 448; ry += 26) {
    ctx.beginPath();
    ctx.moveTo(946, ry);
    ctx.lineTo(982, ry);
    ctx.stroke();
  }

  // Exit path glow at the left.
  ctx.fillStyle = 'rgba(120, 160, 120, 0.14)';
  ctx.fillRect(0, 200, 70, 248);
  paintLeafCluster(ctx, 8, 440, 90, '#2a5240', 1);

  paintMoths(ctx, 516, 250, time, state.domePosition === 2);
  paintFern(ctx, 130, 478, 110, '#16283e');
  paintFern(ctx, 920, 478, 120, '#16283e');
  paintFireflies(ctx, time, 53);
  paintDewSparkles(ctx, time, 59);
  paintHoverGlow(ctx, view.hover);
}

// The water clock: a glass vessel dripping the night away, golden mark at minute forty.
function paintWaterClock(ctx, state, time) {
  const x = 205;
  const topY = 190;
  const bottomY = 392;
  // Frame and vessel.
  ctx.fillStyle = '#39465c';
  ctx.fillRect(x - 44, topY - 14, 88, 10);
  ctx.fillRect(x - 44, bottomY, 88, 10);
  ctx.fillRect(x - 44, topY - 14, 8, bottomY - topY + 24);
  ctx.fillRect(x + 36, topY - 14, 8, bottomY - topY + 24);
  ctx.fillStyle = 'rgba(160, 200, 230, 0.10)';
  ctx.fillRect(x - 36, topY, 72, bottomY - topY);
  // Water level rises as the night minutes pass.
  const level = Math.min(1, state.nightMinutes / NIGHT_MINUTES_TOTAL);
  const waterY = bottomY - level * (bottomY - topY - 8);
  const water = ctx.createLinearGradient(0, waterY, 0, bottomY);
  water.addColorStop(0, 'rgba(150, 210, 240, 0.75)');
  water.addColorStop(1, 'rgba(70, 130, 180, 0.85)');
  ctx.fillStyle = water;
  ctx.fillRect(x - 36, waterY, 72, bottomY - waterY);
  // Minute ticks and the golden mark.
  ctx.strokeStyle = 'rgba(230, 238, 255, 0.4)';
  ctx.lineWidth = 1.4;
  for (let m = 10; m < NIGHT_MINUTES_TOTAL; m += 10) {
    const ty = bottomY - (m / NIGHT_MINUTES_TOTAL) * (bottomY - topY - 8);
    ctx.beginPath();
    ctx.moveTo(x + 28, ty);
    ctx.lineTo(x + 36, ty);
    ctx.stroke();
  }
  const goldenY = bottomY - (GOLDEN_MARK_MINUTE / NIGHT_MINUTES_TOTAL) * (bottomY - topY - 8);
  ctx.strokeStyle = '#f2c94c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 36, goldenY);
  ctx.lineTo(x + 36, goldenY);
  ctx.stroke();
  ctx.fillStyle = '#f2c94c';
  ctx.font = '11px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('40', x + 40, goldenY + 4);
  // The drip, falling on a slow loop.
  const dripPhase = (time * 0.7) % 1;
  const dripY = topY + 6 + dripPhase * Math.max(8, waterY - topY - 10);
  ctx.fillStyle = 'rgba(200, 235, 255, 0.9)';
  ctx.beginPath();
  ctx.ellipse(x, dripY, 2.2, 3.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9a86a';
  ctx.font = '12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`minute ${state.nightMinutes}`, x, topY - 26);
}

export function paintGlassRoof(ctx, state, time, view) {
  const f = state.flags;
  paintNightSky(ctx, dawnLightT(state));
  paintStars(ctx, time, 23);
  paintArcingMoon(ctx, state, 330, 130, 38);

  // Roof beams and glass panes, seen from inside the top of the glasshouse.
  ctx.strokeStyle = 'rgba(150, 190, 225, 0.20)';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 200, 0);
    ctx.lineTo(i * 200 + 130, 300);
    ctx.stroke();
  }
  ctx.strokeStyle = '#2c3a55';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, 60);
  ctx.lineTo(SCENE_W, 60);
  ctx.moveTo(0, 300);
  ctx.lineTo(SCENE_W, 300);
  ctx.stroke();

  // The roof hatch: shut pane, or open to the stars with a shaft of night air.
  if (f.hatchOpen) {
    ctx.fillStyle = '#060b1e';
    ctx.fillRect(646, 96, 138, 98);
    paintStars(ctx, time, 37);
    ctx.fillStyle = 'rgba(140, 170, 220, 0.10)';
    ctx.beginPath();
    ctx.moveTo(646, 194);
    ctx.lineTo(784, 194);
    ctx.lineTo(830, 400);
    ctx.lineTo(600, 400);
    ctx.fill();
    ctx.strokeStyle = '#46598a';
    ctx.lineWidth = 4;
    ctx.strokeRect(646, 96, 138, 98);
    ctx.fillStyle = '#39465c';
    ctx.fillRect(784, 96, 12, 98);
  } else {
    ctx.fillStyle = 'rgba(120, 160, 210, 0.16)';
    ctx.fillRect(646, 96, 138, 98);
    ctx.strokeStyle = '#46598a';
    ctx.lineWidth = 4;
    ctx.strokeRect(646, 96, 138, 98);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(715, 96);
    ctx.lineTo(715, 194);
    ctx.moveTo(646, 145);
    ctx.lineTo(784, 145);
    ctx.stroke();
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath();
    ctx.arc(715, 168, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  paintWaterClock(ctx, state, time);

  // Sable's perch beam across the roof.
  ctx.fillStyle = '#3a2c1e';
  ctx.fillRect(400, 306, 240, 12);
  ctx.fillRect(420, 318, 10, 30);
  ctx.fillRect(610, 318, 10, 30);
  paintLeafCluster(ctx, 400, 318, 60, '#24455a', 1);
  paintLeafCluster(ctx, 640, 318, 60, '#24455a', -1);

  // The glasshouse glowing below, through the floor glass.
  const belowGlow = ctx.createRadialGradient(905, 250, 10, 905, 250, 130);
  belowGlow.addColorStop(0, 'rgba(150, 220, 160, 0.35)');
  belowGlow.addColorStop(1, 'rgba(150, 220, 160, 0)');
  ctx.fillStyle = belowGlow;
  ctx.fillRect(770, 120, 270, 260);
  ctx.strokeStyle = 'rgba(150, 190, 225, 0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(836, 156, 138, 168);
  ctx.beginPath();
  ctx.moveTo(905, 156);
  ctx.lineTo(905, 324);
  ctx.moveTo(836, 240);
  ctx.lineTo(974, 240);
  ctx.stroke();
  // A tiny orchid silhouette far below.
  ctx.strokeStyle = 'rgba(220, 240, 210, 0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(905, 310);
  ctx.quadraticCurveTo(908, 280, 905, 262);
  ctx.stroke();
  ctx.fillStyle = f.bloomed ? 'rgba(255, 235, 170, 0.95)' : 'rgba(200, 220, 190, 0.7)';
  ctx.beginPath();
  ctx.arc(905, 258, f.bloomed ? 7 : 4, 0, Math.PI * 2);
  ctx.fill();

  // Roof floor planks and the ladder down.
  const floor = ctx.createLinearGradient(0, 430, 0, SCENE_H);
  floor.addColorStop(0, '#33291d');
  floor.addColorStop(1, '#1c150e');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 430, SCENE_W, SCENE_H - 430);
  ctx.strokeStyle = 'rgba(160, 130, 90, 0.25)';
  ctx.lineWidth = 2;
  for (let x = 30; x < SCENE_W; x += 92) {
    ctx.beginPath();
    ctx.moveTo(x, 430);
    ctx.lineTo(x - 14, SCENE_H);
    ctx.stroke();
  }
  ctx.strokeStyle = '#5a6a82';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(26, 448);
  ctx.lineTo(26, 250);
  ctx.moveTo(58, 448);
  ctx.lineTo(58, 250);
  ctx.stroke();
  ctx.lineWidth = 3;
  for (let ry = 268; ry < 448; ry += 26) {
    ctx.beginPath();
    ctx.moveTo(26, ry);
    ctx.lineTo(58, ry);
    ctx.stroke();
  }

  paintMoths(ctx, 715, 240, time, f.hatchOpen);
  paintDewSparkles(ctx, time, 67);
  paintHoverGlow(ctx, view.hover);
}
