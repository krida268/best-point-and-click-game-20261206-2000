// Soundscape for The Midnight Greenhouse: synthesized wind, water drops, frog croaks, owl hoots, and puzzle sounds.

export function createSoundscape() {
  let ctx = null;
  let master = null;
  let windGain = null;
  let muted = false;
  let ambienceStarted = false;
  let scene = 'entry';

  // Each scene breathes differently: wind strength and drip pace follow the room.
  const SCENE_AIR = {
    entry: { wind: 0.05, dripMs: 2600 },
    vault: { wind: 0.015, dripMs: 1500 },
    pond: { wind: 0.045, dripMs: 2100 },
    dome: { wind: 0.035, dripMs: 3000 },
    roof: { wind: 0.1, dripMs: 4200 },
  };

  function ensureContext() {
    if (ctx) return ctx;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    ctx = new AudioCtor();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    return ctx;
  }

  function noiseBuffer(seconds) {
    const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  function startAmbience() {
    if (!ensureContext() || ambienceStarted) return;
    ambienceStarted = true;
    // Wind: looped filtered noise with a slow breathing gain.
    const wind = ctx.createBufferSource();
    wind.buffer = noiseBuffer(3);
    wind.loop = true;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'lowpass';
    windFilter.frequency.value = 320;
    windGain = ctx.createGain();
    windGain.gain.value = SCENE_AIR[scene].wind;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.025;
    lfo.connect(lfoGain);
    lfoGain.connect(windGain.gain);
    wind.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(master);
    wind.start();
    lfo.start();
    scheduleDrops();
    scheduleCroaks();
    scheduleHoots();
  }

  function scheduleDrops() {
    const drop = () => {
      if (ctx && !muted) playWaterDrop();
      setTimeout(drop, SCENE_AIR[scene].dripMs * (0.5 + Math.random()));
    };
    setTimeout(drop, 900);
  }

  function scheduleCroaks() {
    const croak = () => {
      if (ctx && !muted && scene === 'pond') playFrogCroak();
      setTimeout(croak, 5000 + Math.random() * 7000);
    };
    setTimeout(croak, 2600);
  }

  function scheduleHoots() {
    const hoot = () => {
      if (ctx && !muted && scene === 'roof') playOwlHoot();
      setTimeout(hoot, 7000 + Math.random() * 9000);
    };
    setTimeout(hoot, 3800);
  }

  function tone(freq, { type = 'sine', dur = 0.2, gain = 0.15, slideTo = null, delay = 0 } = {}) {
    if (!ensureContext() || muted) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noiseBurst({ dur = 0.15, gain = 0.12, freq = 1200, type = 'bandpass', delay = 0 } = {}) {
    if (!ensureContext() || muted) return;
    const t0 = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(dur + 0.05);
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(master);
    src.start(t0);
    src.stop(t0 + dur + 0.05);
  }

  function playWaterDrop() {
    const base = 900 + Math.random() * 500;
    tone(base, { dur: 0.16, gain: 0.05, slideTo: base * 0.55 });
    tone(base * 1.5, { dur: 0.1, gain: 0.02, slideTo: base * 0.8, delay: 0.03 });
  }

  function playFrogCroak() {
    tone(140, { type: 'sawtooth', dur: 0.16, gain: 0.05, slideTo: 95 });
    tone(140, { type: 'sawtooth', dur: 0.13, gain: 0.04, slideTo: 100, delay: 0.22 });
  }

  function playOwlHoot() {
    tone(392, { type: 'sine', dur: 0.28, gain: 0.05, slideTo: 340 });
    tone(370, { type: 'sine', dur: 0.4, gain: 0.045, slideTo: 310, delay: 0.36 });
  }

  function playPumpRush() {
    noiseBurst({ dur: 0.9, gain: 0.1, freq: 700, type: 'lowpass' });
    tone(90, { type: 'triangle', dur: 0.8, gain: 0.06, slideTo: 120 });
  }

  function playBloomArpeggio() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, i) => tone(n, { dur: 1.1, gain: 0.09, delay: i * 0.16 }));
    tone(261.63, { dur: 2.2, gain: 0.05, delay: 0.1 });
  }

  function playGoldenArpeggio() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568, 2093];
    notes.forEach((n, i) => tone(n, { dur: 1.3, gain: 0.09, delay: i * 0.15 }));
    tone(261.63, { dur: 2.6, gain: 0.05, delay: 0.1 });
    tone(392, { dur: 2.6, gain: 0.04, delay: 0.25 });
  }

  const sounds = {
    click: () => tone(660, { dur: 0.05, gain: 0.04 }),
    take: () => { tone(880, { dur: 0.12, gain: 0.06 }); tone(1174, { dur: 0.16, gain: 0.05, delay: 0.07 }); },
    page: () => noiseBurst({ dur: 0.18, gain: 0.05, freq: 2400, type: 'highpass' }),
    clunk: () => { tone(140, { type: 'triangle', dur: 0.18, gain: 0.14, slideTo: 70 }); noiseBurst({ dur: 0.08, gain: 0.06, freq: 500 }); },
    unlock: () => { tone(196, { type: 'triangle', dur: 0.2, gain: 0.12, slideTo: 130 }); tone(1318, { dur: 0.3, gain: 0.05, delay: 0.12 }); },
    grate: () => { noiseBurst({ dur: 0.5, gain: 0.08, freq: 900, type: 'bandpass' }); noiseBurst({ dur: 0.3, gain: 0.05, freq: 500, delay: 0.18 }); },
    oil: () => { tone(740, { type: 'sawtooth', dur: 0.22, gain: 0.03, slideTo: 420 }); tone(880, { dur: 0.3, gain: 0.04, delay: 0.24 }); },
    plant: () => { tone(220, { type: 'triangle', dur: 0.18, gain: 0.08, slideTo: 165 }); tone(1568, { dur: 0.4, gain: 0.04, delay: 0.1 }); },
    hatch: () => { tone(98, { type: 'sawtooth', dur: 0.45, gain: 0.035, slideTo: 82 }); noiseBurst({ dur: 0.3, gain: 0.03, freq: 380, type: 'lowpass' }); },
    pump: () => playPumpRush(),
    fill: () => { noiseBurst({ dur: 0.7, gain: 0.07, freq: 900, type: 'lowpass' }); playWaterDrop(); },
    chime: () => { tone(1568, { dur: 0.5, gain: 0.05 }); tone(2093, { dur: 0.6, gain: 0.035, delay: 0.09 }); },
    snip: () => { noiseBurst({ dur: 0.06, gain: 0.12, freq: 3200, type: 'highpass' }); tone(1900, { dur: 0.05, gain: 0.05 }); },
    pour: () => { noiseBurst({ dur: 1.0, gain: 0.06, freq: 1100, type: 'bandpass' }); playWaterDrop(); },
    dome: () => { tone(110, { type: 'sawtooth', dur: 0.5, gain: 0.03, slideTo: 88 }); noiseBurst({ dur: 0.4, gain: 0.03, freq: 300, type: 'lowpass' }); },
    frog: () => playFrogCroak(),
    hoot: () => playOwlHoot(),
    bloom: () => playBloomArpeggio(),
    golden: () => playGoldenArpeggio(),
  };

  return {
    start: startAmbience,
    setScene(next) {
      scene = next;
      if (windGain && ctx) {
        windGain.gain.setTargetAtTime(SCENE_AIR[next].wind, ctx.currentTime, 0.8);
      }
    },
    play(name) {
      if (sounds[name]) sounds[name]();
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    isMuted: () => muted,
  };
}
