// Pack item icons for The Midnight Greenhouse, drawn on small canvases.

export function drawItemIcon(ctx, item, state) {
  ctx.clearRect(0, 0, 30, 30);
  ctx.lineCap = 'round';
  if (item === 'log') drawLogIcon(ctx);
  else if (item === 'shears') drawShearsIcon(ctx);
  else if (item === 'crank') drawCrankIcon(ctx);
  else if (item === 'can') drawCanIcon(ctx, state);
  else if (item === 'salt') drawSaltIcon(ctx);
  else if (item === 'lantern') drawLanternIcon(ctx);
  else if (item === 'key') drawKeyIcon(ctx);
  else if (item === 'oil') drawOilIcon(ctx);
  else if (item === 'packet') drawPacketIcon(ctx);
  else if (item === 'seed') drawSeedIcon(ctx);
}

function drawLogIcon(ctx) {
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath();
  ctx.roundRect(5, 4, 20, 22, 2);
  ctx.fill();
  ctx.fillStyle = '#e8dfc4';
  ctx.fillRect(8, 7, 14, 16);
  ctx.strokeStyle = '#8a7a52';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(10, 11 + i * 3.4);
    ctx.lineTo(20, 11 + i * 3.4);
    ctx.stroke();
  }
}

function drawShearsIcon(ctx) {
  ctx.strokeStyle = '#cfd6e2';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(9, 24);
  ctx.lineTo(22, 6);
  ctx.moveTo(21, 24);
  ctx.lineTo(8, 6);
  ctx.stroke();
  ctx.strokeStyle = '#8a94a8';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(8, 25, 3.4, 0, Math.PI * 2);
  ctx.arc(22, 25, 3.4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath();
  ctx.arc(15, 15, 1.8, 0, Math.PI * 2);
  ctx.fill();
}

function drawCrankIcon(ctx) {
  ctx.strokeStyle = '#aab4c4';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(15, 5);
  ctx.lineTo(15, 19);
  ctx.lineTo(25, 19);
  ctx.stroke();
  ctx.fillStyle = '#6e7684';
  ctx.beginPath();
  ctx.arc(15, 5, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5a3d';
  ctx.beginPath();
  ctx.roundRect(22, 16, 6, 7, 2);
  ctx.fill();
}

function drawCanIcon(ctx, state) {
  ctx.fillStyle = '#5a7a8a';
  ctx.beginPath();
  ctx.roundRect(8, 12, 15, 13, 3);
  ctx.fill();
  ctx.strokeStyle = '#42586a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(8, 15);
  ctx.lineTo(3, 9);
  ctx.moveTo(23, 14);
  ctx.quadraticCurveTo(28, 11, 26, 6);
  ctx.stroke();
  if (state && state.canState !== 'empty') {
    ctx.fillStyle = state.canState === 'salted' ? '#bfe3f2' : '#7ab5cc';
    ctx.fillRect(10, 14, 11, 3.4);
  }
  if (state && state.canState === 'salted') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(13, 15.5, 0.9, 0, Math.PI * 2);
    ctx.arc(18, 15.2, 0.7, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSaltIcon(ctx) {
  ctx.fillStyle = '#7a8ab0';
  ctx.beginPath();
  ctx.roundRect(10, 9, 11, 16, 3);
  ctx.fill();
  ctx.fillStyle = '#5a6a8a';
  ctx.fillRect(13, 5, 5, 5);
  ctx.fillStyle = '#f4f1d8';
  ctx.beginPath();
  ctx.arc(15.5, 17, 3.6, 0.6, Math.PI * 2 - 0.6);
  ctx.fill();
  ctx.fillStyle = '#7a8ab0';
  ctx.beginPath();
  ctx.arc(17, 16, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawLanternIcon(ctx) {
  const glow = ctx.createRadialGradient(15, 16, 2, 15, 16, 14);
  glow.addColorStop(0, 'rgba(255, 205, 110, 0.55)');
  glow.addColorStop(1, 'rgba(255, 180, 80, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(15, 16, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6a33';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(15, 8, 4, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#3a2f1a';
  ctx.fillRect(9, 9, 12, 3);
  ctx.fillStyle = '#ffc860';
  ctx.fillRect(11, 12, 8, 10);
  ctx.fillStyle = '#3a2f1a';
  ctx.fillRect(9, 22, 12, 3);
}

function drawKeyIcon(ctx) {
  ctx.strokeStyle = '#e8c96a';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(10, 10, 5.4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(13.5, 13.5);
  ctx.lineTo(25, 25);
  ctx.stroke();
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(20, 20);
  ctx.lineTo(24, 16.5);
  ctx.moveTo(23, 23);
  ctx.lineTo(27, 19.5);
  ctx.stroke();
}

function drawOilIcon(ctx) {
  ctx.fillStyle = '#7a5a2e';
  ctx.beginPath();
  ctx.roundRect(9, 13, 12, 13, 3);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(15, 13);
  ctx.lineTo(23, 5);
  ctx.stroke();
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath();
  ctx.arc(15, 20, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(232, 201, 106, 0.9)';
  ctx.beginPath();
  ctx.ellipse(24.5, 7.5, 1.4, 2.2, 0.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawPacketIcon(ctx) {
  ctx.fillStyle = '#d8cdb0';
  ctx.beginPath();
  ctx.roundRect(6, 8, 18, 15, 2);
  ctx.fill();
  ctx.strokeStyle = '#8a7a52';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(6, 8, 18, 15);
  ctx.beginPath();
  ctx.moveTo(6, 13);
  ctx.lineTo(24, 13);
  ctx.stroke();
  ctx.fillStyle = '#8a3a2e';
  ctx.beginPath();
  ctx.arc(15, 17.5, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8dfc4';
  ctx.font = '5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('LATER', 15, 11.5);
}

function drawSeedIcon(ctx) {
  const glow = ctx.createRadialGradient(15, 15, 1, 15, 15, 13);
  glow.addColorStop(0, 'rgba(255, 240, 170, 0.65)');
  glow.addColorStop(1, 'rgba(255, 240, 170, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(15, 15, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f7e3b0';
  ctx.beginPath();
  ctx.ellipse(15, 16, 5.4, 7.4, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff8e0';
  ctx.beginPath();
  ctx.ellipse(13.4, 13.4, 1.8, 2.8, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#4a9a58';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(16.5, 9.5);
  ctx.quadraticCurveTo(19, 6, 22, 6.5);
  ctx.stroke();
}
