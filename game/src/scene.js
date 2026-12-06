// scene.js — paints the two Gullrock stages with Canvas 2D gradients.
// One job: background, props, Mara and Miso. No state changes, no input.
// Every painter takes a frozen time `t` (seconds) so screenshot mode is stable.

import { STAGE, SCENE_H, PALETTE } from './config.js';

function seeded(n) {
  let x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function skyGradient(ctx, top, mid, low) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STAGE.w, SCENE_H);
}

function drawSea(ctx, t, horizonY) {
  const g = ctx.createLinearGradient(0, horizonY, 0, SCENE_H);
  g.addColorStop(0, '#22385c');
  g.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, horizonY, STAGE.w, SCENE_H - horizonY);
  ctx.strokeStyle = 'rgba(127,179,200,0.55)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 5; row++) {
    const y = horizonY + 14 + row * 16;
    ctx.beginPath();
    for (let x = 0; x <= STAGE.w; x += 16) {
      const yy = y + Math.sin(x * 0.02 + t * 1.4 + row * 1.7) * 2.4;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // whitecaps near the reef
  ctx.fillStyle = 'rgba(243,234,216,0.8)';
  for (let i = 0; i < 14; i++) {
    const x = 40 + seeded(i * 3 + 1) * 920;
    const y = horizonY + 30 + seeded(i * 5 + 2) * 40;
    ctx.beginPath();
    ctx.ellipse(x, y, 12 + seeded(i) * 10, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawShip(ctx, x, y, lit, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#10182b';
  ctx.beginPath();
  ctx.moveTo(-46, 0); ctx.lineTo(46, 0); ctx.lineTo(34, 12); ctx.lineTo(-34, 12); ctx.closePath(); ctx.fill();
  ctx.fillRect(-8, -18, 20, 18);
  ctx.fillRect(16, -12, 6, 12);
  ctx.fillStyle = lit ? '#ffe9a8' : '#ffd27a';
  ctx.beginPath(); ctx.arc(-40, -2, 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff7a6b';
  ctx.beginPath(); ctx.arc(40, -2, 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,233,168,0.9)';
  ctx.fillRect(-4, -14, 4, 4); ctx.fillRect(3, -14, 4, 4);
  ctx.restore();
}

function drawLighthouse(ctx, lit, t) {
  // focal point: striped tower right of centre, lamp room at its crown
  const baseX = 700, baseY = 430, topY = 120;
  ctx.fillStyle = '#232842';
  ctx.beginPath();
  ctx.moveTo(baseX - 120, baseY); ctx.lineTo(baseX + 170, baseY); ctx.lineTo(baseX + 120, baseY - 26); ctx.lineTo(baseX - 70, baseY - 26); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 6; i++) {
    const y0 = baseY - i * 44, y1 = y0 - 44;
    const w0 = 62 - i * 4, w1 = 62 - (i + 1) * 4;
    ctx.fillStyle = i % 2 === 0 ? '#e8ddc4' : '#8e3b3b';
    ctx.beginPath();
    ctx.moveTo(baseX - w0, y0); ctx.lineTo(baseX + w0, y0); ctx.lineTo(baseX + w1, y1); ctx.lineTo(baseX - w1, y1); ctx.closePath(); ctx.fill();
  }
  // gallery + lamp room
  ctx.fillStyle = '#1c2138';
  ctx.fillRect(baseX - 52, topY + 38, 104, 10);
  ctx.fillRect(baseX - 34, topY - 2, 68, 42);
  ctx.fillStyle = lit ? PALETTE.lampGlow : '#3a4060';
  ctx.fillRect(baseX - 26, topY + 4, 52, 30);
  ctx.fillStyle = '#14182b';
  ctx.beginPath(); ctx.moveTo(baseX - 42, topY - 2); ctx.lineTo(baseX, topY - 26); ctx.lineTo(baseX + 42, topY - 2); ctx.closePath(); ctx.fill();
  if (lit) {
    const sweep = Math.sin(t * 0.7) * 0.35;
    ctx.save();
    ctx.translate(baseX, topY + 18);
    ctx.rotate(sweep);
    const beam = ctx.createLinearGradient(0, 0, -640, 0);
    beam.addColorStop(0, 'rgba(255,233,168,0.55)');
    beam.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(-640, -70); ctx.lineTo(-640, 90); ctx.lineTo(0, 8); ctx.closePath(); ctx.fill();
    ctx.restore();
    const glow = ctx.createRadialGradient(baseX, topY + 18, 4, baseX, topY + 18, 90);
    glow.addColorStop(0, 'rgba(255,233,168,0.85)');
    glow.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(baseX, topY + 18, 90, 0, Math.PI * 2); ctx.fill();
  }
  // door (hotspot)
  ctx.fillStyle = '#4a2f28';
  ctx.fillRect(726, 318, 52, 100);
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 3;
  ctx.strokeRect(726, 318, 52, 100);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.arc(770, 372, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f3ead8';
  ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('LAMP ROOM', 752, 436);
}

function drawYardProps(ctx, state) {
  const f = state.flags;
  // dock + bucket
  ctx.fillStyle = '#3d2c1e';
  ctx.fillRect(96, 402, 180, 16);
  ctx.fillRect(110, 418, 14, 34); ctx.fillRect(238, 418, 14, 34);
  ctx.fillStyle = '#5b6b82';
  ctx.beginPath(); ctx.moveTo(140, 366); ctx.lineTo(196, 366); ctx.lineTo(188, 404); ctx.lineTo(148, 404); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#8fa3bd'; ctx.lineWidth = 3; ctx.stroke();
  if (!f.fishTaken) {
    ctx.fillStyle = '#bcd6e8';
    ctx.beginPath(); ctx.ellipse(168, 364, 22, 7, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(188, 364); ctx.lineTo(202, 356); ctx.lineTo(202, 372); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#14182b'; ctx.beginPath(); ctx.arc(156, 362, 2.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#f3ead8'; ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('DOCK BUCKET', 168, 438);
  // shed + oil can
  ctx.fillStyle = '#4f3a26'; ctx.fillRect(282, 318, 128, 112);
  ctx.fillStyle = '#2e2118'; ctx.beginPath(); ctx.moveTo(272, 318); ctx.lineTo(346, 282); ctx.lineTo(420, 318); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#191008'; ctx.fillRect(322, 342, 52, 88);
  if (!f.oilTaken) {
    ctx.fillStyle = '#8e3b3b'; ctx.fillRect(338, 376, 26, 34);
    ctx.fillStyle = PALETTE.brass; ctx.fillRect(346, 366, 10, 12);
  }
  ctx.fillStyle = '#f3ead8'; ctx.fillText('OIL SHED', 346, 448);
  // radio table
  ctx.fillStyle = '#3d2c1e'; ctx.fillRect(838, 392, 96, 12); ctx.fillRect(848, 404, 12, 30); ctx.fillRect(912, 404, 12, 30);
  ctx.fillStyle = '#274b5c'; ctx.fillRect(856, 348, 62, 44);
  ctx.strokeStyle = '#9fd8e8'; ctx.lineWidth = 2; ctx.strokeRect(856, 348, 62, 44);
  ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(874, 370, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#14182b'; ctx.beginPath(); ctx.arc(902, 362, 4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#cfc4a8'; ctx.beginPath(); ctx.moveTo(912, 348); ctx.lineTo(942, 310); ctx.stroke();
  ctx.fillStyle = '#f3ead8'; ctx.fillText('RADIO', 887, 448);
  // brass key on the ground once Miso moves
  if (f.catMoved && !f.keyTaken) {
    ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(622, 428, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(630, 434); ctx.lineTo(650, 446); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(644, 440); ctx.lineTo(650, 432); ctx.stroke();
  }
}

function drawRain(ctx, t) {
  ctx.strokeStyle = 'rgba(188,214,232,0.45)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 0; i < 90; i++) {
    const x = ((seeded(i * 7) * STAGE.w + t * 140) % (STAGE.w + 40)) - 20;
    const y = (seeded(i * 11 + 3) * SCENE_H + t * 340) % SCENE_H;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 7, y + 16);
  }
  ctx.stroke();
}

export function drawMara(ctx, x, y, facing, walking, t) {
  const bob = walking ? Math.sin(t * 10) * 2.2 : Math.sin(t * 1.6) * 0.8;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(facing, 1);
  // legs
  ctx.fillStyle = '#232842';
  const step = walking ? Math.sin(t * 10) * 7 : 0;
  ctx.fillRect(-11 + step * 0.4, -26, 9, 26);
  ctx.fillRect(3 - step * 0.4, -26, 9, 26);
  // yellow raincoat silhouette
  ctx.fillStyle = PALETTE.raincoat;
  ctx.beginPath();
  ctx.moveTo(-16, -24); ctx.lineTo(-13, -78); ctx.quadraticCurveTo(0, -88, 13, -78);
  ctx.lineTo(17, -24); ctx.quadraticCurveTo(0, -18, -16, -24); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d9a41f'; ctx.fillRect(-13, -46, 27, 5);
  // hood + face
  ctx.fillStyle = PALETTE.raincoat;
  ctx.beginPath(); ctx.arc(1, -84, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f0c8a0';
  ctx.beginPath(); ctx.arc(4, -83, 8.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#14182b';
  ctx.beginPath(); ctx.arc(7, -84, 1.6, 0, Math.PI * 2); ctx.fill();
  // arm + lantern
  ctx.strokeStyle = PALETTE.raincoat; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(10, -68); ctx.lineTo(24, -50); ctx.stroke();
  const lg = ctx.createRadialGradient(28, -42, 2, 28, -42, 34);
  lg.addColorStop(0, 'rgba(255,233,168,0.9)'); lg.addColorStop(1, 'rgba(255,233,168,0)');
  ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(28, -42, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2c14'; ctx.fillRect(22, -52, 12, 18);
  ctx.fillStyle = PALETTE.lampGlow; ctx.fillRect(25, -48, 6, 10);
  ctx.restore();
  ctx.fillStyle = '#f3ead8'; ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('MARA', x, y + 16);
}

export function drawMiso(ctx, x, y, fed, t) {
  ctx.save();
  ctx.translate(x, y);
  const tail = Math.sin(t * 2.2) * 5;
  ctx.fillStyle = PALETTE.catOrange;
  ctx.beginPath(); ctx.ellipse(0, -14, 26, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(24, -26, 13, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(14, -36); ctx.lineTo(18, -48); ctx.lineTo(24, -37); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(26, -37); ctx.lineTo(34, -48); ctx.lineTo(36, -34); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = PALETTE.catOrange; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-24, -16); ctx.quadraticCurveTo(-40, -26 + tail, -36, -42 + tail); ctx.stroke();
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath(); ctx.ellipse(6, -8, 13, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#14182b';
  ctx.beginPath(); ctx.arc(28, -27, 2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#14182b'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(33, -22, 3, 0.2, 1.8); ctx.stroke();
  if (fed) {
    ctx.fillStyle = '#e86a8a';
    ctx.beginPath(); ctx.moveTo(24, -18); ctx.lineTo(28, -13); ctx.lineTo(32, -18); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = '#f3ead8'; ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('MISO', x, y + 16);
}

export function paintYard(ctx, state, actors, t) {
  skyGradient(ctx, '#2b2f55', '#6b4a63', '#c97b4a');
  ctx.fillStyle = 'rgba(255,210,122,0.85)';
  ctx.beginPath(); ctx.arc(150, 96, 26, 0, Math.PI * 2); ctx.fill();
  drawSea(ctx, t, 268);
  drawShip(ctx, state.flags.won ? 300 : 430, 258, state.flags.won, 1);
  ctx.fillStyle = '#f3ead8'; ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('KESTREL', state.flags.won ? 300 : 430, 238);
  // rocky shore
  ctx.fillStyle = PALETTE.rock;
  ctx.beginPath();
  ctx.moveTo(0, SCENE_H); ctx.lineTo(0, 400); ctx.lineTo(120, 382); ctx.lineTo(330, 396); ctx.lineTo(560, 384); ctx.lineTo(760, 398); ctx.lineTo(STAGE.w, 388); ctx.lineTo(STAGE.w, SCENE_H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#39406b';
  ctx.fillRect(0, 424, STAGE.w, 6);
  drawLighthouse(ctx, state.flags.lampLit, t);
  drawYardProps(ctx, state);
  const catX = state.flags.catMoved ? 668 : 620;
  drawMiso(ctx, catX, 428, state.flags.catFed, t);
  drawMara(ctx, actors.mara.x, actors.mara.y, actors.mara.facing, actors.mara.walking, t);
  drawRain(ctx, t);
}

export function paintLampRoom(ctx, state, actors, t) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, '#5c3a2e'); g.addColorStop(0.6, '#3f2a24'); g.addColorStop(1, '#241a1c');
  ctx.fillStyle = g; ctx.fillRect(0, 0, STAGE.w, SCENE_H);
  // riveted iron bands + floor
  ctx.fillStyle = '#2b1e1a'; ctx.fillRect(0, 420, STAGE.w, SCENE_H - 420);
  ctx.strokeStyle = 'rgba(217,164,65,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 120); ctx.lineTo(STAGE.w, 120); ctx.stroke();
  ctx.fillStyle = '#d9a441';
  for (let x = 24; x < STAGE.w; x += 48) { ctx.beginPath(); ctx.arc(x, 120, 3, 0, Math.PI * 2); ctx.fill(); }
  // round window with the ship
  ctx.save();
  ctx.beginPath(); ctx.arc(235, 225, 82, 0, Math.PI * 2); ctx.clip();
  skyGradient(ctx, '#2b2f55', '#6b4a63', '#c97b4a');
  drawSea(ctx, t, 240);
  drawShip(ctx, state.flags.won ? 210 : 268, 232, state.flags.won, 0.85);
  if (state.flags.lampLit) {
    ctx.fillStyle = 'rgba(255,233,168,0.35)';
    ctx.beginPath(); ctx.moveTo(310, 180); ctx.lineTo(150, 250); ctx.lineTo(320, 280); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(235, 225, 82, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#f3ead8'; ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('KESTREL', 235, 132);
  // great lamp: Fresnel rings
  const lit = state.flags.lampLit;
  if (lit) {
    const glow = ctx.createRadialGradient(515, 235, 10, 515, 235, 260);
    glow.addColorStop(0, 'rgba(255,233,168,0.75)'); glow.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(515, 235, 260, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#1c2138'; ctx.fillRect(452, 330, 126, 96);
  ctx.fillStyle = '#2e3554'; ctx.fillRect(462, 160, 106, 176);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = lit ? (i % 2 ? '#ffd27a' : '#ffe9a8') : (i % 2 ? '#46507a' : '#59648f');
    ctx.fillRect(470, 168 + i * 27, 90, 18);
  }
  ctx.fillStyle = lit ? '#fff6d8' : '#39406b';
  ctx.beginPath(); ctx.ellipse(515, 248, 20, 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#14182b'; ctx.beginPath(); ctx.moveTo(448, 162); ctx.lineTo(515, 122); ctx.lineTo(582, 162); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f3ead8'; ctx.fillText('GREAT LAMP', 515, 448);
  // oil reservoir + wick wheel
  ctx.fillStyle = '#5b6b82'; ctx.fillRect(476, 356, 78, 30);
  ctx.fillStyle = state.flags.oilPoured ? '#d9a441' : '#39406b';
  ctx.fillRect(480, state.flags.oilPoured ? 360 : 380, 70, state.flags.oilPoured ? 22 : 3);
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(692, 368, 26, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(692, 342); ctx.lineTo(692, 394); ctx.moveTo(666, 368); ctx.lineTo(718, 368); ctx.stroke();
  ctx.fillStyle = '#f3ead8'; ctx.fillText('WICK WHEEL', 692, 448);
  drawMiso(ctx, 840, 428, state.flags.catFed, t);
  drawMara(ctx, actors.mara.x, actors.mara.y, actors.mara.facing, actors.mara.walking, t);
  if (lit) {
    ctx.fillStyle = 'rgba(255,233,168,0.12)';
    ctx.fillRect(0, 0, STAGE.w, SCENE_H);
  }
}

export function paintScene(ctx, state, actors, t) {
  if (state.scene === 'lamp') paintLampRoom(ctx, state, actors, t);
  else paintYard(ctx, state, actors, t);
  // vignette
  const v = ctx.createRadialGradient(512, 235, 320, 512, 235, 640);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(8,10,20,0.42)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, STAGE.w, SCENE_H);
}
