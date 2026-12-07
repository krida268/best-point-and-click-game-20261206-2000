// Scene painting for The Midnight Greenhouse: layered night glasshouse art on canvas.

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
  ctx.strokeStyle = 'rgba(255, 217, 138, 0.9)';
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 5]);
  ctx.beginPath();
  ctx.roundRect(hotspot.x + 2, hotspot.y + 2, hotspot.w - 4, hotspot.h - 4, 10);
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
  paintNightSky(ctx);
  paintStars(ctx, time, 11);
  paintMoon(ctx, 484, 128, 30);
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

  // Coat on its peg.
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

  // Lantern stand.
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
  const valveTurn = f.pumpFixed ? time * 0.8 : 0;
  ctx.save();
  ctx.translate(154, 300);
  ctx.rotate(valveTurn);
  ctx.strokeStyle = f.pumpFixed ? '#c96a5a' : '#8a5a4a';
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
    ctx.rotate(f.pumpFixed ? time * 2.4 : 0.6);
    ctx.strokeStyle = '#9aa4b5';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 26);
    ctx.lineTo(20, 26);
    ctx.stroke();
    ctx.restore();
  }
  // Running water from the spout.
  if (f.pumpFixed) {
    ctx.strokeStyle = 'rgba(170, 220, 255, 0.85)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(240, 328);
    ctx.quadraticCurveTo(252, 380, 246, 428);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(200, 235, 255, 0.5)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(236, 328);
    ctx.quadraticCurveTo(246, 378, 240, 426);
    ctx.stroke();
    ctx.fillStyle = 'rgba(200, 235, 255, 0.5)';
    ctx.beginPath();
    ctx.ellipse(243, 430, 16, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function paintLilyPond(ctx, state, time, view) {
  paintNightSky(ctx);
  paintStars(ctx, time, 13);
  paintMoon(ctx, 560, 110, 34);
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

  // Bottle shelf with the moon-salt bottle.
  ctx.fillStyle = '#4a3626';
  ctx.fillRect(768, 284, 168, 10);
  ctx.fillRect(776, 294, 8, 18);
  ctx.fillRect(920, 294, 8, 18);
  const bottles = [[786, 40, '#3d6b5a'], [818, 52, '#5a6b8a'], [884, 44, '#6b5a3d'], [912, 36, '#4a5a6b']];
  for (const [bx, bh, color] of bottles) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(bx, 284 - bh, 20, bh, 5);
    ctx.fill();
    ctx.fillRect(bx + 6, 284 - bh - 8, 8, 9);
  }
  if (!state.flags.tookSalt) {
    ctx.fillStyle = '#7a8ab0';
    ctx.beginPath();
    ctx.roundRect(850, 240, 22, 44, 6);
    ctx.fill();
    ctx.fillRect(857, 232, 8, 9);
    ctx.fillStyle = '#f4f1d8';
    ctx.beginPath();
    ctx.arc(861, 260, 6, 0.6, Math.PI * 2 - 0.6);
    ctx.fill();
    ctx.fillStyle = '#7a8ab0';
    ctx.beginPath();
    ctx.arc(864, 258, 5, 0, Math.PI * 2);
    ctx.fill();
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
  paintNightSky(ctx, bloomT);
  if (bloomT < 0.7) paintStars(ctx, time, 17);

  // The moon travels with the dome notches; notch 3 (position 2) rests over the orchid.
  const moonX = 392 + state.domePosition * 80;
  paintMoon(ctx, moonX, 96, 30);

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

  // The moonbeam shaft when the dome is aligned.
  if (state.domePosition === 2) {
    const beam = ctx.createLinearGradient(moonX, 110, 516, 330);
    beam.addColorStop(0, 'rgba(245, 242, 210, 0.30)');
    beam.addColorStop(1, 'rgba(245, 242, 210, 0.05)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(moonX - 26, 116);
    ctx.lineTo(moonX + 26, 116);
    ctx.lineTo(560, 340);
    ctx.lineTo(472, 340);
    ctx.fill();
  }

  paintLeafCluster(ctx, 20, 320, 170, '#1c3550', 1);
  paintLeafCluster(ctx, 1004, 310, 170, '#1c3550', -1);
  paintFern(ctx, 240, 452, 140, '#24455a', Math.sin(time * 0.6) * 2);
  paintFern(ctx, 700, 452, 120, '#24455a', Math.cos(time * 0.7) * 2);

  paintStoneFloor(ctx);

  // The orchid on its pedestal — the scene's focal point.
  paintOrchid(ctx, 516, 408, state, time, bloomT);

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

  // Dome crank wheel on its post.
  ctx.fillStyle = '#39465c';
  ctx.fillRect(824, 372, 12, 62);
  ctx.save();
  ctx.translate(830, 348);
  ctx.rotate(state.domePosition * (Math.PI / 2) + (view.domeSpin || 0));
  ctx.strokeStyle = '#9aa4b5';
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

  // Exit path glow at the left.
  ctx.fillStyle = 'rgba(120, 160, 120, 0.14)';
  ctx.fillRect(0, 200, 70, 248);
  paintLeafCluster(ctx, 8, 440, 90, '#2a5240', 1);

  paintMoths(ctx, 516, 250, time, state.domePosition === 2);
  paintFern(ctx, 130, 478, 110, '#16283e');
  paintFern(ctx, 920, 478, 120, '#16283e');
  paintFireflies(ctx, time, 53);
  paintHoverGlow(ctx, view.hover);
}
