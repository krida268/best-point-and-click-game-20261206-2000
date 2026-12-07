import { hotspotsForScene } from './hotspots.js';
import { LENS_TARGET } from './state.js';

const W = 1024;
const H = 520;

function seeded(index, salt) {
  const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function label(ctx, text, x, y) {
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(5,8,15,0.72)';
  const w = ctx.measureText(text).width + 14;
  roundRect(ctx, x - w / 2, y - 13, w, 20, 9);
  ctx.fill();
  ctx.fillStyle = '#ffe9ad';
  ctx.fillText(text, x, y + 2);
}

function drawRain(ctx, timeMs, count, area) {
  ctx.strokeStyle = 'rgba(190,215,255,0.5)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 0; i < count; i += 1) {
    const speed = 0.28 + seeded(i, 3) * 0.2;
    const x = area.x + ((seeded(i, 1) * area.w + timeMs * 0.03) % area.w);
    const y = area.y + ((seeded(i, 2) * area.h + timeMs * speed) % area.h);
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + 13);
  }
  ctx.stroke();
}

function drawMara(ctx, x, groundY, facing, lit) {
  const bob = Math.sin(performance.now() / 240) * 1.5;
  ctx.save();
  ctx.translate(x, groundY + bob);
  ctx.scale(facing, 1);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 4, 30, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8b34b';
  ctx.beginPath();
  ctx.moveTo(-16, 0); ctx.lineTo(-11, -58); ctx.quadraticCurveTo(0, -66, 11, -58); ctx.lineTo(16, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c98f2e';
  ctx.fillRect(-16, -18, 32, 5);
  ctx.fillStyle = '#f2c99a';
  ctx.beginPath(); ctx.arc(0, -72, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a5a1d';
  ctx.beginPath(); ctx.arc(0, -78, 12, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(-13, -79, 26, 4);
  ctx.strokeStyle = '#c98f2e';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(10, -48); ctx.lineTo(24, -34); ctx.stroke();
  const glow = ctx.createRadialGradient(28, -30, 2, 28, -30, lit ? 90 : 55);
  glow.addColorStop(0, 'rgba(255,233,173,0.85)');
  glow.addColorStop(1, 'rgba(255,233,173,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(28, -30, lit ? 90 : 55, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2b1c08';
  ctx.fillRect(22, -40, 12, 16);
  ctx.fillStyle = '#ffe9ad';
  ctx.fillRect(25, -36, 6, 8);
  ctx.restore();
}

function drawMiso(ctx, x, groundY, fed) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 3, 34, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e07b39';
  ctx.beginPath(); ctx.ellipse(0, -14, 30, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(24, -26, 13, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(15, -36); ctx.lineTo(18, -48); ctx.lineTo(24, -37);
  ctx.moveTo(27, -37); ctx.lineTo(34, -47); ctx.lineTo(36, -34);
  ctx.fill();
  ctx.strokeStyle = '#e07b39';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-28, -16); ctx.quadraticCurveTo(-44, -30, -36, -44); ctx.stroke();
  ctx.strokeStyle = '#b85a24';
  ctx.lineWidth = 3;
  for (const dx of [-12, 0, 12]) { ctx.beginPath(); ctx.moveTo(dx, -27); ctx.lineTo(dx + 3, -6); ctx.stroke(); }
  ctx.fillStyle = '#241806';
  ctx.beginPath(); ctx.arc(28, -27, 2, 0, Math.PI * 2); ctx.fill();
  if (!fed) {
    ctx.fillStyle = '#e8b34b';
    ctx.beginPath(); ctx.arc(8, -8, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(11, -10, 8, 3);
  }
  ctx.restore();
}

function drawShip(ctx, x, y, timeMs, safe) {
  const bob = Math.sin(timeMs / 700) * 3;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = '#0d1626';
  ctx.beginPath();
  ctx.moveTo(-62, 0); ctx.lineTo(62, 0); ctx.lineTo(46, 16); ctx.lineTo(-46, 16); ctx.closePath(); ctx.fill();
  ctx.fillRect(-8, -26, 30, 26);
  ctx.fillRect(28, -16, 8, 16);
  ctx.fillStyle = '#ffe9ad';
  for (const dx of [-2, 8, 18]) ctx.fillRect(dx, -20, 5, 5);
  ctx.fillStyle = safe ? '#8dffb0' : '#ffdf7e';
  ctx.beginPath(); ctx.arc(-52, -6, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(54, -6, 4, 0, Math.PI * 2); ctx.fill();
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#dbe7ff';
  ctx.fillText('KESTREL', 0, -32);
  ctx.restore();
}

function drawDockScene(ctx, state, timeMs) {
  const dawn = state.finished ? 1 : 0;
  const sky = ctx.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, dawn ? '#5b6fa8' : '#1d2447');
  sky.addColorStop(0.55, dawn ? '#c98a6b' : '#4a3560');
  sky.addColorStop(1, dawn ? '#f2c184' : '#7a4a52');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 300);
  ctx.fillStyle = '#f4d98c';
  ctx.beginPath(); ctx.arc(150, 78, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(244,217,140,0.18)';
  ctx.beginPath(); ctx.arc(150, 78, 58, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(20,26,48,0.75)';
  for (let i = 0; i < 5; i += 1) {
    const cx = 120 + i * 210 + Math.sin(timeMs / 3000 + i) * 8;
    ctx.beginPath(); ctx.ellipse(cx, 52 + (i % 2) * 26, 95, 20, 0, 0, Math.PI * 2); ctx.fill();
  }
  const sea = ctx.createLinearGradient(0, 255, 0, 440);
  sea.addColorStop(0, dawn ? '#3d6d8f' : '#1c3d5c');
  sea.addColorStop(1, '#0d2038');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 255, W, 190);
  ctx.strokeStyle = 'rgba(190,220,255,0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 5; row += 1) {
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const y = 285 + row * 30 + Math.sin(x / 55 + timeMs / 500 + row) * 4;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(244,217,140,0.25)';
  for (let i = 0; i < 14; i += 1) {
    const x = 110 + seeded(i, 7) * 90;
    ctx.fillRect(x, 268 + i * 11, 26 + seeded(i, 8) * 22, 3);
  }
  drawShip(ctx, state.finished ? 470 : 405, 238, timeMs, state.finished);
  ctx.fillStyle = '#141c2e';
  ctx.fillRect(0, 420, W, 100);
  ctx.fillStyle = '#23314d';
  for (let x = 0; x < W; x += 64) ctx.fillRect(x, 420, 4, 100);
  ctx.fillStyle = '#2e3d5e';
  ctx.fillRect(0, 420, W, 8);
  ctx.fillStyle = '#5a4028';
  ctx.fillRect(300, 330, 150, 95);
  ctx.fillStyle = '#3d2a18';
  ctx.beginPath(); ctx.moveTo(288, 332); ctx.lineTo(375, 292); ctx.lineTo(462, 332); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#241806';
  ctx.fillRect(355, 360, 42, 65);
  ctx.fillStyle = '#ffdf7e';
  ctx.fillRect(318, 352, 22, 18);
  ctx.strokeStyle = '#241806'; ctx.lineWidth = 2; ctx.strokeRect(318, 352, 22, 18);
  label(ctx, 'OIL SHED', 375, 448);
  ctx.fillStyle = '#7d8aa5';
  ctx.beginPath(); ctx.moveTo(105, 355); ctx.lineTo(190, 355); ctx.lineTo(180, 405); ctx.lineTo(115, 405); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#aebbd2';
  ctx.fillRect(105, 350, 85, 8);
  if (!state.fishTaken) {
    ctx.fillStyle = '#d7e6ff';
    ctx.beginPath(); ctx.ellipse(147, 348, 20, 7, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(165, 342); ctx.lineTo(178, 336); ctx.lineTo(176, 350); ctx.closePath(); ctx.fill();
  }
  label(ctx, 'DOCK BUCKET', 147, 448);
  ctx.fillStyle = '#f3ead8';
  ctx.beginPath(); ctx.moveTo(735, 425); ctx.lineTo(755, 150); ctx.lineTo(805, 150); ctx.lineTo(825, 425); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b3402f';
  ctx.beginPath(); ctx.moveTo(745, 330); ctx.lineTo(815, 330); ctx.lineTo(820, 385); ctx.lineTo(740, 385); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(752, 205); ctx.lineTo(808, 205); ctx.lineTo(812, 255); ctx.lineTo(748, 255); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#101827';
  ctx.fillRect(748, 118, 64, 34);
  ctx.beginPath(); ctx.moveTo(740, 120); ctx.lineTo(780, 92); ctx.lineTo(820, 120); ctx.closePath(); ctx.fill();
  if (state.lampLit) {
    const beam = ctx.createLinearGradient(780, 135, 120, 220);
    beam.addColorStop(0, 'rgba(255,233,173,0.75)');
    beam.addColorStop(1, 'rgba(255,233,173,0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(780, 128); ctx.lineTo(90, 190); ctx.lineTo(90, 265); ctx.lineTo(780, 145); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe9ad';
    ctx.fillRect(758, 124, 44, 24);
  } else {
    ctx.fillStyle = '#22314d';
    ctx.fillRect(758, 124, 44, 24);
  }
  ctx.fillStyle = state.doorOpen ? '#0d1626' : '#4a2f18';
  ctx.fillRect(752, 335, 56, 90);
  ctx.fillStyle = '#e8b34b';
  ctx.beginPath(); ctx.arc(798, 382, 4, 0, Math.PI * 2); ctx.fill();
  label(ctx, 'LAMP ROOM', 780, 448);
  drawMiso(ctx, 660, 428, state.catFed);
  label(ctx, 'MISO', 660, 448);
  drawMara(ctx, state.maraX, 428, state.facing, state.lampLit);
  label(ctx, 'MARA', state.maraX, 448);
  drawRain(ctx, timeMs, state.finished ? 35 : 110, { x: 0, y: 0, w: W, h: 430 });
}

function drawWindow(ctx, x, y, w, h, timeMs, finished) {
  ctx.fillStyle = '#0d2038';
  roundRect(ctx, x, y, w, h, 46); ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, finished ? '#7d93c4' : '#26365e');
  g.addColorStop(0.6, '#3d5d7d');
  g.addColorStop(1, '#173d5c');
  ctx.fillStyle = g;
  roundRect(ctx, x + 6, y + 6, w - 12, h - 12, 40); ctx.fill();
  ctx.strokeStyle = 'rgba(190,220,255,0.4)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row += 1) {
    ctx.beginPath();
    for (let px = x + 10; px < x + w - 10; px += 12) {
      const py = y + h - 55 + row * 16 + Math.sin(px / 30 + timeMs / 450) * 3;
      if (px === x + 10) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.strokeStyle = '#3d2a18';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 4); ctx.lineTo(x + w / 2, y + h - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 4, y + h / 2); ctx.lineTo(x + w - 4, y + h / 2); ctx.stroke();
  drawRain(ctx, timeMs, 26, { x: x + 8, y: y + 8, w: w - 16, h: h - 16 });
}

function drawLens(ctx, state, timeMs) {
  const cx = 512;
  const cy = 232;
  if (state.lampLit) {
    const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 260);
    glow.addColorStop(0, 'rgba(255,233,173,0.8)');
    glow.addColorStop(1, 'rgba(255,233,173,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(cx, cy, 260, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#8a5a1d';
  ctx.beginPath(); ctx.ellipse(cx, 392, 78, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(cx - 16, 350, 32, 42);
  ctx.strokeStyle = '#e8b34b';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(cx, 108, 105, 18, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(cx, 356, 105, 18, 0, 0, Math.PI * 2); ctx.stroke();
  const segColors = ['#bcd7ea', '#9fc3dd', '#cfe4f2', '#8fb4cf'];
  for (let i = 0; i < 4; i += 1) {
    const start = -Math.PI / 2 + i * (Math.PI / 2) + 0.04;
    const end = start + Math.PI / 2 - 0.08;
    const trueTooth = state.lensTeeth[i] === LENS_TARGET[i];
    ctx.fillStyle = state.lampLit ? '#ffe9ad' : segColors[i];
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.ellipse(cx, cy, 96, 122, 0, start, end);
    ctx.closePath();
    ctx.fill();
    if (trueTooth && state.crankInstalled && state.oilPoured) {
      ctx.fillStyle = 'rgba(255,233,173,0.55)';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.ellipse(cx, cy, 96, 122, 0, start, end);
      ctx.closePath();
      ctx.fill();
    }
    const mid = (start + end) / 2;
    const tx = cx + Math.cos(mid) * 62;
    const ty = cy + Math.sin(mid) * 80;
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(state.lensTeeth[i] * (Math.PI / 2));
    ctx.fillStyle = trueTooth && state.crankInstalled && state.oilPoured ? '#ffe9ad' : '#33506e';
    ctx.beginPath();
    ctx.moveTo(0, -13); ctx.lineTo(8, 4); ctx.lineTo(2, 4); ctx.lineTo(2, 12); ctx.lineTo(-2, 12); ctx.lineTo(-2, 4); ctx.lineTo(-8, 4);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.strokeStyle = 'rgba(51,80,110,0.65)';
  ctx.lineWidth = 1.5;
  for (let r = 24; r <= 110; r += 18) {
    ctx.beginPath(); ctx.ellipse(cx, cy, r * 0.78, r, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = state.lampLit ? '#fff3c4' : '#101827';
  ctx.beginPath(); ctx.ellipse(cx, cy, 17, 27, 0, 0, Math.PI * 2); ctx.fill();
  if (state.lampLit) {
    ctx.fillStyle = '#e8b34b';
    ctx.beginPath(); ctx.ellipse(cx, cy + 8, 6, 12, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#2b1c08';
  roundRect(ctx, 330, 392, 90, 58, 8); ctx.fill();
  ctx.fillStyle = state.crankInstalled ? '#e8b34b' : '#5a6b85';
  ctx.fillRect(366, 410, 18, 18);
  if (state.crankInstalled) {
    ctx.strokeStyle = '#e8b34b'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(375, 419); ctx.lineTo(398, 402); ctx.stroke();
    ctx.beginPath(); ctx.arc(402, 400, 6, 0, Math.PI * 2); ctx.stroke();
  }
  label(ctx, 'CRANK SOCKET', 375, 472);
  ctx.fillStyle = '#2b1c08';
  roundRect(ctx, 605, 392, 90, 58, 8); ctx.fill();
  ctx.fillStyle = state.oilPoured ? '#e8b34b' : '#33455f';
  ctx.beginPath(); ctx.ellipse(650, 412, 26, 9, 0, 0, Math.PI * 2); ctx.fill();
  label(ctx, 'RESERVOIR', 650, 472);
  ctx.fillStyle = '#2b1c08';
  roundRect(ctx, 702, 332, 66, 104, 8); ctx.fill();
  ctx.strokeStyle = state.lampLit ? '#ffe9ad' : '#8a5a1d';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(735, 420);
  ctx.lineTo(state.lampLit ? 758 : 716, state.lampLit ? 356 : 368);
  ctx.stroke();
  ctx.fillStyle = state.lampLit ? '#ffe9ad' : '#b3402f';
  ctx.beginPath(); ctx.arc(state.lampLit ? 758 : 716, state.lampLit ? 356 : 368, 9, 0, Math.PI * 2); ctx.fill();
  label(ctx, 'IGNITION', 735, 472);
  label(ctx, state.lensAligned ? 'FRESNEL LENS · TRUE' : 'FRESNEL LENS', cx, 88);
}

function drawLampScene(ctx, state, timeMs) {
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#4a3520';
  for (let x = 0; x < W; x += 86) ctx.fillRect(x, 0, 3, H);
  ctx.fillStyle = 'rgba(255,214,140,0.08)';
  ctx.fillRect(0, 0, W, 120);
  drawWindow(ctx, 70, 60, 170, 300, timeMs, state.finished);
  drawWindow(ctx, 790, 60, 170, 300, timeMs, state.finished);
  drawShip(ctx, 875, 148, timeMs, state.finished);
  const hangGlow = ctx.createRadialGradient(300, 74, 4, 300, 74, 110);
  hangGlow.addColorStop(0, 'rgba(255,214,140,0.5)');
  hangGlow.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = hangGlow;
  ctx.beginPath(); ctx.arc(300, 74, 110, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#241806'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(300, 0); ctx.lineTo(300, 52); ctx.stroke();
  ctx.fillStyle = '#2b1c08';
  ctx.fillRect(288, 52, 24, 30);
  ctx.fillStyle = '#ffe9ad';
  ctx.fillRect(293, 58, 14, 16);
  ctx.fillStyle = '#d8c9a3';
  ctx.fillRect(254, 120, 102, 64);
  ctx.strokeStyle = '#8a5a1d'; ctx.lineWidth = 3; ctx.strokeRect(254, 120, 102, 64);
  ctx.strokeStyle = '#33506e'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(262, 168); ctx.quadraticCurveTo(292, 140, 314, 158); ctx.quadraticCurveTo(326, 168, 342, 150);
  ctx.stroke();
  ctx.fillStyle = '#b3402f';
  ctx.beginPath(); ctx.arc(314, 158, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#33506e';
  ctx.font = 'bold 9px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('GULLROCK CHART', 305, 134);
  ctx.fillStyle = '#5a4028';
  ctx.fillRect(58, 112, 150, 8);
  ctx.fillStyle = '#c9a24b';
  ctx.beginPath(); ctx.arc(120, 98, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(150, 88, 26, 22);
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath(); ctx.arc(196, 100, 9, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.translate(160, 330);
  ctx.rotate(-0.5);
  ctx.fillStyle = '#c9a24b';
  ctx.fillRect(-70, -9, 140, 18);
  ctx.fillStyle = '#8a5a1d';
  ctx.fillRect(52, -11, 22, 22);
  ctx.restore();
  ctx.strokeStyle = '#8a5a1d'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(160, 340); ctx.lineTo(130, 420); ctx.moveTo(160, 340); ctx.lineTo(192, 420); ctx.stroke();
  label(ctx, 'TELESCOPE', 160, 448);
  ctx.fillStyle = '#101827';
  roundRect(ctx, 800, 205, 130, 85, 8); ctx.fill();
  ctx.fillStyle = '#22314d';
  ctx.fillRect(812, 218, 106, 34);
  ctx.fillStyle = '#ffe9ad';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.morseSent ? 'K ✓' : (state.morseBuffer || '· − ·'), 865, 241);
  ctx.fillStyle = '#e8b34b';
  ctx.beginPath(); ctx.arc(828, 270, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(865, 270, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(902, 270, 8, 0, Math.PI * 2); ctx.fill();
  label(ctx, 'RADIO', 865, 308);
  ctx.fillStyle = '#5a4028';
  ctx.fillRect(790, 392, 180, 16);
  ctx.fillRect(800, 408, 14, 42);
  ctx.fillRect(946, 408, 14, 42);
  ctx.fillStyle = '#f3e5bd';
  ctx.save();
  ctx.translate(862, 384); ctx.rotate(-0.06);
  ctx.fillRect(-34, -12, 68, 24);
  ctx.strokeStyle = '#8a5a1d'; ctx.strokeRect(-34, -12, 68, 24);
  ctx.fillStyle = '#8a5a1d';
  ctx.fillRect(-26, -6, 52, 3); ctx.fillRect(-26, 0, 44, 3); ctx.fillRect(-26, 6, 48, 3);
  ctx.restore();
  ctx.fillStyle = '#d8c9a3';
  ctx.fillRect(812, 356, 44, 30);
  ctx.strokeStyle = '#8a5a1d'; ctx.strokeRect(812, 356, 44, 30);
  label(ctx, "KEEPER'S DESK", 880, 448);
  ctx.fillStyle = '#f5f5f5';
  ctx.beginPath(); ctx.ellipse(872, 330, 24, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(892, 322, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8b34b';
  ctx.beginPath(); ctx.moveTo(899, 322); ctx.lineTo(910, 325); ctx.lineTo(899, 328); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#241806';
  ctx.beginPath(); ctx.arc(894, 320, 1.8, 0, Math.PI * 2); ctx.fill();
  label(ctx, 'BISCUIT', 875, 362);
  ctx.fillStyle = '#241806';
  ctx.fillRect(42, 330, 76, 120);
  ctx.fillStyle = '#e8b34b';
  ctx.beginPath(); ctx.arc(104, 392, 4, 0, Math.PI * 2); ctx.fill();
  label(ctx, 'TO DOCK', 80, 472);
  drawLens(ctx, state, timeMs);
  drawMiso(ctx, 285, 452, state.catFed);
  label(ctx, 'MISO', 285, 492);
  drawMara(ctx, state.maraX, 452, state.facing, state.lampLit);
  label(ctx, 'MARA', state.maraX, 492);
  ctx.fillStyle = 'rgba(255,214,140,0.10)';
  ctx.beginPath(); ctx.arc(512, 232, 300, 0, Math.PI * 2); ctx.fill();
}

function drawHotspotMarkers(ctx, state, timeMs) {
  const pulse = 0.55 + Math.sin(timeMs / 280) * 0.25;
  for (const spot of hotspotsForScene(state)) {
    const cx = spot.x + spot.w / 2;
    const cy = spot.y + spot.h / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = `rgba(255,233,173,${pulse})`;
    ctx.fillRect(-5, -5, 10, 10);
    ctx.strokeStyle = 'rgba(36,24,6,0.8)';
    ctx.strokeRect(-5, -5, 10, 10);
    ctx.restore();
  }
}

export function drawScene(ctx, state, timeMs) {
  ctx.clearRect(0, 0, W, H);
  if (state.scene === 'dock') drawDockScene(ctx, state, timeMs);
  else drawLampScene(ctx, state, timeMs);
  drawHotspotMarkers(ctx, state, timeMs);
  if (state.finished) {
    ctx.fillStyle = 'rgba(255,214,140,0.10)';
    ctx.fillRect(0, 0, W, H);
  }
}
