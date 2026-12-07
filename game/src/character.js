// Characters for The Midnight Greenhouse: Wren the night keeper, Pell the frog, and Sable the owl, drawn by silhouette.

export function drawKeeperWren(ctx, x, groundY, facing, walkPhase, time, carryingLantern) {
  const bob = walkPhase > 0 ? Math.abs(Math.sin(walkPhase * 9)) * 3 : Math.sin(time * 1.6) * 1.2;
  const swing = walkPhase > 0 ? Math.sin(walkPhase * 9) * 7 : 0;
  const hipY = groundY - 34 - bob;
  const shoulderY = hipY - 30;
  const headY = shoulderY - 13;

  ctx.save();
  ctx.translate(x, 0);
  ctx.scale(facing, 1);

  // Soft shadow on the ground.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, groundY + 4, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs in dark trousers, swinging with the walk.
  ctx.strokeStyle = '#1d2438';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, hipY);
  ctx.lineTo(swing, groundY - bob);
  ctx.moveTo(0, hipY);
  ctx.lineTo(-swing, groundY - bob);
  ctx.stroke();

  // Teal cloak: a tapered silhouette with a warm rim of lantern/moon light on one edge.
  const cloak = ctx.createLinearGradient(-14, shoulderY, 16, hipY + 8);
  cloak.addColorStop(0, '#2e5f5a');
  cloak.addColorStop(0.55, '#1d403e');
  cloak.addColorStop(1, '#12282b');
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(-11, shoulderY);
  ctx.quadraticCurveTo(-17, hipY - 6, -14, hipY + 10);
  ctx.quadraticCurveTo(0, hipY + 15, 14, hipY + 10);
  ctx.quadraticCurveTo(17, hipY - 6, 11, shoulderY);
  ctx.quadraticCurveTo(0, shoulderY - 5, -11, shoulderY);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 214, 140, 0.75)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(11, shoulderY);
  ctx.quadraticCurveTo(17, hipY - 6, 14, hipY + 10);
  ctx.stroke();

  // Arm reaching forward, holding the lantern when carried.
  ctx.strokeStyle = '#1d403e';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(8, shoulderY + 6);
  ctx.lineTo(19, shoulderY + 16 - bob * 0.4);
  ctx.stroke();

  // Head with a night-keeper's cap and a pale face turned toward the work.
  ctx.fillStyle = '#e8c9a0';
  ctx.beginPath();
  ctx.arc(2, headY, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#274b47';
  ctx.beginPath();
  ctx.arc(1, headY - 2.5, 9, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  ctx.fillRect(-8, headY - 4, 18, 3);
  ctx.fillStyle = '#22304a';
  ctx.beginPath();
  ctx.arc(6.5, headY + 0.5, 1.3, 0, Math.PI * 2);
  ctx.fill();

  if (carryingLantern) drawHandLantern(ctx, 23, shoulderY + 22 - bob * 0.4, time);
  ctx.restore();
}

export function drawHandLantern(ctx, x, y, time) {
  const flicker = 0.85 + Math.sin(time * 11) * 0.06 + Math.sin(time * 23 + 1.7) * 0.05;
  const glow = ctx.createRadialGradient(x, y, 2, x, y, 90 * flicker);
  glow.addColorStop(0, 'rgba(255, 205, 110, 0.5)');
  glow.addColorStop(0.4, 'rgba(255, 180, 80, 0.18)');
  glow.addColorStop(1, 'rgba(255, 170, 70, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, 90 * flicker, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#8a6a33';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(x, y - 8, 5, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#3a2f1a';
  ctx.fillRect(x - 5, y - 8, 10, 3);
  ctx.fillStyle = `rgba(255, ${Math.round(196 * flicker)}, 96, 0.95)`;
  ctx.fillRect(x - 4, y - 5, 8, 10);
  ctx.fillStyle = '#3a2f1a';
  ctx.fillRect(x - 5, y + 5, 10, 3);
}

export function drawFrogPell(ctx, x, y, time, talking) {
  const blink = (time % 4.3) < 0.12;
  const puff = talking ? 1 + Math.sin(time * 7) * 0.16 : 1 + Math.sin(time * 1.8) * 0.05;

  ctx.save();
  ctx.translate(x, y);

  // Lily pad shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 12, 30, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Body: a plump green silhouette with a pale throat.
  const body = ctx.createLinearGradient(0, -18, 0, 12);
  body.addColorStop(0, '#5d8a4a');
  body.addColorStop(1, '#33512a');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, 0, 24, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cfe0b0';
  ctx.beginPath();
  ctx.ellipse(0, 5, 13 * puff, 8 * puff, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs folded at the sides.
  ctx.strokeStyle = '#33512a';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-18, 6);
  ctx.quadraticCurveTo(-28, 10, -24, 14);
  ctx.moveTo(18, 6);
  ctx.quadraticCurveTo(28, 10, 24, 14);
  ctx.stroke();

  // Eyes on stalks, blinking; a knowing half-smile.
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#5d8a4a';
    ctx.beginPath();
    ctx.arc(side * 10, -14, 5.5, 0, Math.PI * 2);
    ctx.fill();
    if (blink) {
      ctx.strokeStyle = '#22331c';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(side * 10 - 3.5, -14);
      ctx.lineTo(side * 10 + 3.5, -14);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#f5e9b8';
      ctx.beginPath();
      ctx.arc(side * 10, -14, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1c2416';
      ctx.beginPath();
      ctx.arc(side * 10, -14, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.strokeStyle = '#22331c';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, -4, 9, 0.25, Math.PI - 0.25);
  ctx.stroke();

  ctx.restore();
}

// Sable the owl on her roof beam: a round silhouette, ear tufts, and eyes that miss nothing.
export function drawOwlSable(ctx, x, y, time, talking) {
  const blink = (time % 5.1) < 0.14;
  const headTilt = talking ? Math.sin(time * 3.2) * 0.09 : Math.sin(time * 0.7) * 0.05;
  const breathe = 1 + Math.sin(time * 1.5) * 0.02;

  ctx.save();
  ctx.translate(x, y);

  // Shadow on the beam.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 34, 30, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Body: a plump teardrop of dusk-brown feathers.
  const body = ctx.createLinearGradient(0, -34, 0, 34);
  body.addColorStop(0, '#5a4a3a');
  body.addColorStop(1, '#33281e');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, 2, 27 * breathe, 33, 0, 0, Math.PI * 2);
  ctx.fill();

  // Folded wings, darker at the edges.
  ctx.fillStyle = '#453625';
  ctx.beginPath();
  ctx.ellipse(-22, 6, 9, 24, 0.16, 0, Math.PI * 2);
  ctx.ellipse(22, 6, 9, 24, -0.16, 0, Math.PI * 2);
  ctx.fill();

  // Pale chest with scalloped feather marks.
  ctx.fillStyle = '#d8cdb0';
  ctx.beginPath();
  ctx.ellipse(0, 12, 15, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120, 100, 70, 0.55)';
  ctx.lineWidth = 1.3;
  for (let row = 0; row < 3; row++) {
    for (let col = -1; col <= 1; col++) {
      ctx.beginPath();
      ctx.arc(col * 8, 4 + row * 8, 4.2, 0.3, Math.PI - 0.3);
      ctx.stroke();
    }
  }

  // Head with ear tufts, tilting as she talks.
  ctx.save();
  ctx.translate(0, -28);
  ctx.rotate(headTilt);
  ctx.fillStyle = '#5a4a3a';
  ctx.beginPath();
  ctx.arc(0, 0, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-16, -12);
  ctx.lineTo(-20, -24);
  ctx.lineTo(-8, -17);
  ctx.moveTo(16, -12);
  ctx.lineTo(20, -24);
  ctx.lineTo(8, -17);
  ctx.fill();
  // Facial discs.
  ctx.fillStyle = '#e8dfc4';
  ctx.beginPath();
  ctx.arc(-8, -2, 8.4, 0, Math.PI * 2);
  ctx.arc(8, -2, 8.4, 0, Math.PI * 2);
  ctx.fill();
  for (const side of [-1, 1]) {
    if (blink) {
      ctx.strokeStyle = '#33281e';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(side * 8 - 4, -2);
      ctx.lineTo(side * 8 + 4, -2);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#e8a04c';
      ctx.beginPath();
      ctx.arc(side * 8, -2, 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1c1408';
      ctx.beginPath();
      ctx.arc(side * 8, -2, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.arc(side * 8 - 1.2, -3.4, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Small hooked beak.
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath();
  ctx.moveTo(-3, 4);
  ctx.lineTo(3, 4);
  ctx.lineTo(0, 9);
  ctx.fill();
  ctx.restore();

  // Talons gripping the beam.
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 10, 30);
    ctx.lineTo(side * 10 - 4, 36);
    ctx.moveTo(side * 10, 30);
    ctx.lineTo(side * 10 + 1, 37);
    ctx.moveTo(side * 10, 30);
    ctx.lineTo(side * 10 + 5, 35);
    ctx.stroke();
  }

  ctx.restore();
}
