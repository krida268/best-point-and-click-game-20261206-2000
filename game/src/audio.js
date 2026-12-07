let audioContext = null;
let rainGain = null;
let mutedFlag = false;

function ensureContext() {
  if (audioContext) return audioContext;
  try {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    audioContext = new AudioCtor();
    startRainLoop(audioContext);
  } catch {
    audioContext = null;
  }
  return audioContext;
}

function startRainLoop(ctx) {
  const seconds = 2;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i += 1) {
    const white = Math.random() * 2 - 1;
    last = last * 0.72 + white * 0.28;
    data[i] = last * 0.5;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 900;
  rainGain = ctx.createGain();
  rainGain.gain.value = mutedFlag ? 0 : 0.035;
  source.connect(filter).connect(rainGain).connect(ctx.destination);
  source.start();
}

function tone(frequency, duration, type = 'sine', volume = 0.08, delay = 0) {
  const ctx = ensureContext();
  if (!ctx || mutedFlag) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function playSound(name) {
  if (mutedFlag) return;
  if (name === 'click') tone(660, 0.07, 'triangle', 0.05);
  if (name === 'splash') { tone(240, 0.16, 'sine', 0.07); tone(180, 0.2, 'sine', 0.05, 0.05); }
  if (name === 'clank') { tone(190, 0.12, 'square', 0.045); tone(320, 0.08, 'square', 0.03, 0.03); }
  if (name === 'thud') tone(110, 0.18, 'sine', 0.09);
  if (name === 'page') tone(880, 0.05, 'triangle', 0.035);
  if (name === 'purr') { tone(82, 0.35, 'sine', 0.06); tone(98, 0.3, 'sine', 0.045, 0.08); }
  if (name === 'beep') tone(740, 0.12, 'sine', 0.06);
  if (name === 'chime') { tone(784, 0.16, 'sine', 0.06); tone(1046, 0.22, 'sine', 0.055, 0.09); tone(1318, 0.3, 'sine', 0.04, 0.18); }
}

export function setMuted(muted) {
  mutedFlag = muted;
  if (rainGain) rainGain.gain.value = muted ? 0 : 0.035;
  if (!muted) ensureContext();
}

export function wakeAudio() {
  const ctx = ensureContext();
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}
