// audio.js — tiny WebAudio synth for Gullrock: clicks, a cat chirp, the
// lamp hum and soft surf. One job: sound. Starts only after first input.

let ctx = null;
let muted = false;
let surfNodes = null;

export function setMuted(value) {
  muted = value;
  if (ctx && surfNodes) surfNodes.gain.gain.value = muted ? 0 : 0.035;
}

export function isMuted() {
  return muted;
}

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  startSurf();
  return ctx;
}

function tone(freqFrom, freqTo, seconds, type, gainValue, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), t0 + seconds);
  gain.gain.setValueAtTime(gainValue, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + seconds + 0.02);
}

export function playClick() {
  tone(620, 420, 0.07, 'triangle', 0.12);
}

export function playPickup() {
  tone(520, 780, 0.12, 'sine', 0.14);
  tone(780, 1040, 0.1, 'sine', 0.1, 0.07);
}

export function playMeow() {
  tone(620, 940, 0.14, 'sawtooth', 0.05);
  tone(940, 540, 0.2, 'sawtooth', 0.045, 0.12);
}

export function playKeyTurn() {
  tone(240, 180, 0.1, 'square', 0.07);
  tone(880, 660, 0.12, 'triangle', 0.1, 0.09);
}

export function playLampHum() {
  tone(120, 120, 0.9, 'sine', 0.08);
  tone(240, 240, 0.9, 'sine', 0.035);
  tone(660, 990, 0.35, 'sine', 0.08, 0.1);
}

function startSurf() {
  if (!ctx || surfNodes) return;
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.96 + white * 0.04;
    data[i] = last * 2.4;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const gain = ctx.createGain();
  gain.gain.value = muted ? 0 : 0.035;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.14;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.018;
  lfo.connect(lfoGain).connect(gain.gain);
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start();
  lfo.start();
  surfNodes = { gain };
}
