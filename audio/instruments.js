/**
 * audio/instruments.js
 * 100% procedural Web Audio API synthesizers for every era, SFX, and
 * the OfflineAudioContext-rendered 151.2 BPM 80s smooth-jazz Vaporwave tape master.
 *
 * ZERO external audio files. ZERO Math.random().
 */

import {
  TONIC_MIDI,
  VAPORWAVE_SRC_BEAT_SEC,
  VAPORWAVE_TRANSPOSE,
  VAPORWAVE_SRC_BARS,
  VAPORWAVE_EXACT_CHORDS,
  VAPORWAVE_SAX_LINE,
  createSeededNoiseBuffer,
  createDeterministicReverbIR,
  midiToFreq,
} from './melody.js';

const EPS = 0.0001;

// ─── Shared cached waves & curves per AudioContext ───────────────────────────

const waveCache = new WeakMap();
function getWaveMap(ctx) {
  let map = waveCache.get(ctx);
  if (!map) {
    map = new Map();
    waveCache.set(ctx, map);
  }
  return map;
}

function getPulseWave(ctx, duty = 0.25) {
  const map = getWaveMap(ctx);
  const key = `pulse_${duty}`;
  if (map.has(key)) return map.get(key);
  const harmonics = 32;
  const real = new Float32Array(harmonics + 1);
  const imag = new Float32Array(harmonics + 1);
  for (let n = 1; n <= harmonics; n++) {
    imag[n] = (2 / (n * Math.PI)) * Math.sin(n * Math.PI * duty);
  }
  const wave = ctx.createPeriodicWave(real, imag, { disableNormalization: false });
  map.set(key, wave);
  return wave;
}

function getSteppedTriangleWave(ctx) {
  const map = getWaveMap(ctx);
  const key = 'tri_nes';
  if (map.has(key)) return map.get(key);
  const harmonics = 21;
  const real = new Float32Array(harmonics + 1);
  const imag = new Float32Array(harmonics + 1);
  for (let n = 1; n <= harmonics; n += 2) {
    const sign = ((n - 1) / 2) % 2 === 0 ? 1 : -1;
    imag[n] = (8 / (Math.PI * Math.PI * n * n)) * sign;
  }
  const wave = ctx.createPeriodicWave(real, imag, { disableNormalization: false });
  map.set(key, wave);
  return wave;
}

let sitarCurveCache = null;
function getSitarJawariCurve() {
  if (sitarCurveCache) return sitarCurveCache;
  const n = 512;
  const curve = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1;
    // Asymmetric bridge buzz adds unmistakable metallic jawari harmonics
    curve[i] = Math.tanh(x * 3.1) + 0.24 * Math.sin(x * 11.5) * Math.exp(-Math.abs(x) * 1.4);
  }
  sitarCurveCache = curve;
  return curve;
}

let softSatCurveCache = null;
export function getSoftSaturationCurve(drive = 1.6) {
  if (softSatCurveCache && drive === 1.6) return softSatCurveCache;
  const n = 256;
  const curve = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1;
    curve[i] = Math.tanh(x * drive) / Math.tanh(drive);
  }
  if (drive === 1.6) softSatCurveCache = curve;
  return curve;
}

function safeGain(v) {
  return Math.max(EPS, v);
}

function createNoiseSource(ctx, noiseBuf, t, dur, filterType, freq, q = 1.0, gainVal = 0.2, offset = 0) {
  if (!noiseBuf) return null;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const bufDur = noiseBuf.duration;
  const safeOffset = bufDur > 0.05 ? (Math.abs(offset) % Math.max(0.01, bufDur - 0.02)) : 0;
  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.setValueAtTime(Math.max(20, freq), t);
  filter.Q.setValueAtTime(Math.max(0.1, q), t);

  const g = ctx.createGain();
  g.gain.setValueAtTime(EPS, t);
  g.gain.linearRampToValueAtTime(safeGain(gainVal), t + Math.min(0.004, dur * 0.25));
  g.gain.exponentialRampToValueAtTime(EPS, t + dur);

  src.connect(filter);
  filter.connect(g);
  src.start(t, safeOffset, dur + 0.02);
  src.stop(t + dur + 0.03);
  return { src, filter, gain: g };
}

// ─── Shared SFX & Rhythm Accents ─────────────────────────────────────────────

/**
 * Iconic crisp metallic bicycle bell ("ding-ding!") with subtle double chime.
 */
export function playBicycleBell(ctx, dest, t, vel = 0.85, doubleDing = true, noiseBuf = null) {
  const hits = doubleDing ? [[0, 1.0, 2640], [0.115, 0.82, 2678]] : [[0, 1.0, 2640]];
  const partials = [
    [1.0, 0.55, 1.05],
    [2.756, 0.28, 0.55],
    [5.404, 0.14, 0.26],
    [8.93, 0.07, 0.14],
  ];

  for (const [dt, ampMul, baseFreq] of hits) {
    const start = t + dt;
    const master = ctx.createGain();
    master.gain.setValueAtTime(vel * ampMul * 0.28, start);
    master.connect(dest);

    for (const [ratio, pAmp, decay] of partials) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * ratio, start);
      const g = ctx.createGain();
      g.gain.setValueAtTime(EPS, start);
      g.gain.linearRampToValueAtTime(pAmp, start + 0.002);
      g.gain.exponentialRampToValueAtTime(EPS, start + decay);
      osc.connect(g);
      g.connect(master);
      osc.start(start);
      osc.stop(start + decay + 0.05);
    }

    if (noiseBuf) {
      const clink = createNoiseSource(ctx, noiseBuf, start, 0.018, 'highpass', 4200, 1.2, vel * ampMul * 0.16, dt * 7);
      if (clink) clink.gain.connect(master);
    }
  }
}

/**
 * Subtle crisp bicycle chain / freewheel tick accenting the cycling groove.
 */
export function playChainTick(ctx, dest, t, vel = 0.12, noiseBuf = null, seed = 1) {
  const start = t;
  const g = ctx.createGain();
  g.gain.setValueAtTime(EPS, start);
  g.gain.linearRampToValueAtTime(safeGain(vel * 0.22), start + 0.0012);
  g.gain.exponentialRampToValueAtTime(EPS, start + 0.022);
  g.connect(dest);

  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(2150 + (seed % 5) * 140, start);
  osc.frequency.exponentialRampToValueAtTime(780, start + 0.016);
  osc.connect(g);
  osc.start(start);
  osc.stop(start + 0.028);

  if (noiseBuf) {
    const click = createNoiseSource(ctx, noiseBuf, start, 0.014, 'bandpass', 5400, 4.5, vel * 0.14, seed * 0.17);
    if (click) click.gain.connect(dest);
  }
}

/**
 * Mechanical camera shutter click for Outro press-conference flashes.
 */
export function playCameraShutter(ctx, dest, t, vel = 0.5, noiseBuf = null, seed = 1) {
  const n1 = createNoiseSource(ctx, noiseBuf, t, 0.028, 'bandpass', 3200, 1.8, vel * 0.55, seed * 0.31);
  if (n1) n1.gain.connect(dest);
  const n2 = createNoiseSource(ctx, noiseBuf, t + 0.048, 0.036, 'bandpass', 2100, 2.2, vel * 0.42, seed * 0.73);
  if (n2) n2.gain.connect(dest);
  const body = ctx.createOscillator();
  body.type = 'triangle';
  body.frequency.setValueAtTime(340, t);
  body.frequency.exponentialRampToValueAtTime(95, t + 0.03);
  const bg = ctx.createGain();
  bg.gain.setValueAtTime(EPS, t);
  bg.gain.linearRampToValueAtTime(vel * 0.16, t + 0.002);
  bg.gain.exponentialRampToValueAtTime(EPS, t + 0.038);
  body.connect(bg);
  bg.connect(dest);
  body.start(t);
  body.stop(t + 0.045);
}

// ─── Intro & Strings (Intro, 12 Van Gogh, 13 Scream) ─────────────────────────

export function playCelloNote(ctx, dest, t, freq, dur, vel = 0.65, opts = {}) {
  const attack = opts.attack ?? Math.min(0.22, dur * 0.32);
  const release = opts.release ?? Math.min(0.32, dur * 0.4);
  const detuneCents = opts.detuneCents ?? 4;

  const out = ctx.createGain();
  out.gain.setValueAtTime(EPS, t);
  out.gain.linearRampToValueAtTime(safeGain(vel * 0.28), t + attack);
  out.gain.setValueAtTime(safeGain(vel * 0.24), Math.max(t + attack + 0.01, t + dur - release));
  out.gain.exponentialRampToValueAtTime(EPS, t + dur + 0.08);

  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(opts.cutoff ?? 760, t);
  lp.Q.setValueAtTime(1.1, t);

  const formant = ctx.createBiquadFilter();
  formant.type = 'peaking';
  formant.frequency.setValueAtTime(240, t);
  formant.Q.setValueAtTime(2.0, t);
  formant.gain.setValueAtTime(4.0, t);

  lp.connect(formant);
  formant.connect(out);
  out.connect(dest);

  const osc1 = ctx.createOscillator();
  osc1.type = 'sawtooth';
  osc1.frequency.setValueAtTime(freq, t);
  osc1.detune.setValueAtTime(-detuneCents, t);

  const osc2 = ctx.createOscillator();
  osc2.type = 'sawtooth';
  osc2.frequency.setValueAtTime(freq, t);
  osc2.detune.setValueAtTime(detuneCents, t);

  const sub = ctx.createOscillator();
  sub.type = 'triangle';
  sub.frequency.setValueAtTime(freq * 0.5, t);
  const subG = ctx.createGain();
  subG.gain.setValueAtTime(0.35, t);

  const lfo = ctx.createOscillator();
  lfo.frequency.setValueAtTime(4.8, t);
  const lfoG = ctx.createGain();
  lfoG.gain.setValueAtTime(opts.vibratoHz ?? freq * 0.006, t);
  lfo.connect(lfoG);
  lfoG.connect(osc1.frequency);
  lfoG.connect(osc2.frequency);

  osc1.connect(lp);
  osc2.connect(lp);
  sub.connect(subG);
  subG.connect(lp);

  osc1.start(t);
  osc2.start(t);
  sub.start(t);
  lfo.start(t);
  const stopAt = t + dur + 0.14;
  osc1.stop(stopAt);
  osc2.stop(stopAt);
  sub.stop(stopAt);
  lfo.stop(stopAt);
}

export function playLushString(ctx, dest, t, freq, dur, vel = 0.5, bright = 1.0) {
  const attack = Math.min(0.11, dur * 0.35);
  const g = ctx.createGain();
  g.gain.setValueAtTime(EPS, t);
  g.gain.linearRampToValueAtTime(safeGain(vel * 0.18), t + attack);
  g.gain.exponentialRampToValueAtTime(EPS, t + dur + 0.22);

  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(Math.min(5200, freq * 2.2 * bright), t);
  lp.frequency.exponentialRampToValueAtTime(Math.min(4000, freq * 4.2 * bright), t + attack + 0.05);
  lp.frequency.exponentialRampToValueAtTime(Math.max(400, freq * 1.8), t + dur + 0.18);
  lp.Q.setValueAtTime(0.8, t);

  lp.connect(g);
  g.connect(dest);

  for (const det of [-8, 0, 8]) {
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, t);
    osc.detune.setValueAtTime(det, t);
    const og = ctx.createGain();
    og.gain.setValueAtTime(det === 0 ? 0.42 : 0.29, t);
    osc.connect(og);
    og.connect(lp);
    osc.start(t);
    osc.stop(t + dur + 0.28);
  }
}

export function playStringTremolo(ctx, dest, t, freq, dur, vel = 0.55) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(EPS, t);
  g.gain.linearRampToValueAtTime(safeGain(vel * 0.22), t + 0.04);
  g.gain.setValueAtTime(safeGain(vel * 0.20), Math.max(t + 0.05, t + dur - 0.08));
  g.gain.exponentialRampToValueAtTime(EPS, t + dur + 0.06);

  const trem = ctx.createGain();
  trem.gain.setValueAtTime(0.65, t);
  const tremLfo = ctx.createOscillator();
  tremLfo.type = 'triangle';
  tremLfo.frequency.setValueAtTime(14.5, t);
  const tremDepth = ctx.createGain();
  tremDepth.gain.setValueAtTime(0.32, t);
  tremLfo.connect(tremDepth);
  tremDepth.connect(trem.gain);

  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(Math.max(400, freq * 2.1), t);
  bp.Q.setValueAtTime(1.1, t);

  bp.connect(trem);
  trem.connect(g);
  g.connect(dest);

  for (const det of [-11, 13]) {
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, t);
    osc.detune.setValueAtTime(det, t);
    osc.connect(bp);
    osc.start(t);
    osc.stop(t + dur + 0.12);
  }
  tremLfo.start(t);
  tremLfo.stop(t + dur + 0.12);
}

/**
 * Scream (13) Bar 2 gag: sudden dissonant detuned screeching glissando!
 */
export function playScreamScreech(ctx, dest, t, dur = 1.45, vel = 0.85, noiseBuf = null) {
  const freqs = [
    [680, 1490, 810],
    [725, 1588, 765], // agonizing minor-2nd clash!
    [972, 2110, 1080], // tritone scream overtone
  ];

  const master = ctx.createGain();
  master.gain.setValueAtTime(EPS, t);
  master.gain.linearRampToValueAtTime(safeGain(vel * 0.24), t + 0.06);
  master.gain.setValueAtTime(safeGain(vel * 0.22), t + dur * 0.52);
  master.gain.exponentialRampToValueAtTime(EPS, t + dur);

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1200, t);
  filter.frequency.exponentialRampToValueAtTime(3400, t + dur * 0.35);
  filter.frequency.exponentialRampToValueAtTime(980, t + dur);
  filter.Q.setValueAtTime(2.6, t);

  filter.connect(master);
  master.connect(dest);

  freqs.forEach(([f0, fPeak, fEnd], idx) => {
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(f0, t);
    osc.frequency.exponentialRampToValueAtTime(fPeak, t + dur * 0.28);
    osc.frequency.exponentialRampToValueAtTime(fPeak * (0.94 + idx * 0.045), t + dur * 0.55);
    osc.frequency.exponentialRampToValueAtTime(fEnd, t + dur);

    // Panic jitter vibrato
    const vib = ctx.createOscillator();
    vib.frequency.setValueAtTime(13 + idx * 3.1, t);
    const vg = ctx.createGain();
    vg.gain.setValueAtTime(38, t);
    vib.connect(vg);
    vg.connect(osc.frequency);

    osc.connect(filter);
    osc.start(t);
    vib.start(t);
    osc.stop(t + dur + 0.05);
    vib.stop(t + dur + 0.05);
  });

  if (noiseBuf) {
    const bowScrape = createNoiseSource(ctx, noiseBuf, t, dur * 0.85, 'highpass', 2400, 1.5, vel * 0.14, 0.2);
    if (bowScrape) bowScrape.gain.connect(master);
  }
}

// ─── 1 Sahara ────────────────────────────────────────────────────────────────

export function playHandDrum(ctx, dest, t, stroke = 'bass', vel = 0.8, noiseBuf = null, seed = 1) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  if (stroke === 'bass') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(132, t);
    osc.frequency.exponentialRampToValueAtTime(58, t + 0.18);
    g.gain.setValueAtTime(EPS, t);
    g.gain.linearRampToValueAtTime(safeGain(vel * 0.52), t + 0.006);
    g.gain.exponentialRampToValueAtTime(EPS, t + 0.34);
    osc.connect(g);
    g.connect(dest);
    osc.start(t);
    osc.stop(t + 0.38);
  } else if (stroke === 'tone') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(255, t);
    osc.frequency.exponentialRampToValueAtTime(165, t + 0.11);
    g.gain.setValueAtTime(EPS, t);
    g.gain.linearRampToValueAtTime(safeGain(vel * 0.34), t + 0.004);
    g.gain.exponentialRampToValueAtTime(EPS, t + 0.18);
    osc.connect(g);
    g.connect(dest);
    osc.start(t);
    osc.stop(t + 0.21);
  } else {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, t);
    osc.frequency.exponentialRampToValueAtTime(210, t + 0.055);
    g.gain.setValueAtTime(EPS, t);
    g.gain.linearRampToValueAtTime(safeGain(vel * 0.24), t + 0.002);
    g.gain.exponentialRampToValueAtTime(EPS, t + 0.085);
    osc.connect(g);
    g.connect(dest);
    osc.start(t);
    osc.stop(t + 0.10);
    const slap = createNoiseSource(ctx, noiseBuf, t, 0.065, 'bandpass', 1450, 1.5, vel * 0.28, seed * 0.19);
    if (slap) slap.gain.connect(dest);
  }
}

export function playBoneFlute(ctx, dest, t, freq, dur, vel = 0.7, noiseBuf = null) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(EPS, t);
  g.gain.linearRampToValueAtTime(safeGain(vel * 0.26), t + 0.035);
  g.gain.setValueAtTime(safeGain(vel * 0.22), Math.max(t + 0.04, t + dur - 0.05));
  g.gain.exponentialRampToValueAtTime(EPS, t + dur + 0.04);
  g.connect(dest);

  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq * 0.985, t);
  osc.frequency.exponentialRampToValueAtTime(freq, t + 0.04);

  const h2 = ctx.createOscillator();
  h2.type = 'sine';
  h2.frequency.setValueAtTime(freq * 2, t);
  const h2g = ctx.createGain();
  h2g.gain.setValueAtTime(0.18, t);

  const vib = ctx.createOscillator();
  vib.frequency.setValueAtTime(5.2, t);
  const vg = ctx.createGain();
  vg.gain.setValueAtTime(freq * 0.011, t);
  vib.connect(vg);
  vg.connect(osc.frequency);
  vg.connect(h2.frequency);

  osc.connect(g);
  h2.connect(h2g);
  h2g.connect(g);
  osc.start(t);
  h2.start(t);
  vib.start(t);
  osc.stop(t + dur + 0.08);
  h2.stop(t + dur + 0.08);
  vib.stop(t + dur + 0.08);

  if (noiseBuf) {
    const breath = createNoiseSource(ctx, noiseBuf, t, Math.min(dur, 0.25), 'bandpass', freq * 1.4, 3.0, vel * 0.14, freq * 0.001);
    if (breath) breath.gain.connect(dest);
  }
}

export function playVocalChant(ctx, dest, t, freq, dur, vel = 0.45, vowel = 'oh') {
  const formants = vowel === 'ah'
    ? [[730, 6.0, 1.0], [1090, 7.0, 0.65], [2440, 8.0, 0.22]]
    : vowel === 'oo'
      ? [[300, 6.0, 1.0], [870, 7.0, 0.45], [2240, 8.0, 0.14]]
      : [[490, 6.0, 1.0], [880, 7.0, 0.60], [2350, 8.0, 0.18]];

  const osc = ctx.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(freq, t);

  const lfo = ctx.createOscillator();
  lfo.frequency.setValueAtTime(4.2, t);
  const lg = ctx.createGain();
  lg.gain.setValueAtTime(freq * 0.008, t);
  lfo.connect(lg);
  lg.connect(osc.frequency);

  const master = ctx.createGain();
  master.gain.setValueAtTime(EPS, t);
  master.gain.linearRampToValueAtTime(safeGain(vel * 0.26), t + Math.min(0.28, dur * 0.3));
  master.gain.setValueAtTime(safeGain(vel * 0.22), Math.max(t + 0.3, t + dur - 0.3));
  master.gain.exponentialRampToValueAtTime(EPS, t + dur + 0.08);
  master.connect(dest);

  for (const [ff, q, amp] of formants) {
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(ff, t);
    bp.Q.setValueAtTime(q, t);
    const fg = ctx.createGain();
    fg.gain.setValueAtTime(amp, t);
    osc.connect(bp);
    bp.connect(fg);
    fg.connect(master);
  }
  osc.start(t);
  lfo.start(t);
  osc.stop(t + dur + 0.14);
  lfo.stop(t + dur + 0.14);
}

// ─── 2 Egypt / Intro Harp ────────────────────────────────────────────────────

export function playEgyptianHarp(ctx, dest, t, freq, dur = 1.4, vel = 0.72, noiseBuf = null) {
  const master = ctx.createGain();
  master.gain.setValueAtTime(vel * 0.34, t);
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(Math.min(5400, freq * 6.5), t);
  lp.frequency.exponentialRampToValueAtTime(Math.max(480, freq * 1.6), t + dur * 0.7);
  lp.connect(master);
  master.connect(dest);

  const partials = [[1, 0.75, 1.0], [2, 0.36, 0.62], [3, 0.18, 0.38], [4, 0.09, 0.22]];
  for (const [ratio, amp, mul] of partials) {
    const d = dur * mul;
    const osc = ctx.createOscillator();
    osc.type = ratio === 1 ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq * ratio, t);
    const g = ctx.createGain();
    g.gain.setValueAtTime(EPS, t);
    g.gain.linearRampToValueAtTime(amp, t + 0.004);
    g.gain.exponentialRampToValueAtTime(EPS, t + d);
    osc.connect(g);
    g.connect(lp);
    osc.start(t);
    osc.stop(t + d + 0.04);
  }
  if (noiseBuf) {
    const pluck = createNoiseSource(ctx, noiseBuf, t, 0.02, 'bandpass', freq * 2.5, 2.0, vel * 0.08, freq * 0.01);
    if (pluck) pluck.gain.connect(master);
  }
}

export const playWarmHarp = playEgyptianHarp;

// ─── 3 Han Bianzhong Bronze Chimes ───────────────────────────────────────────

export function playBianzhong(ctx, dest, t, freq, dur = 2.6, vel = 0.78, noiseBuf = null) {
  const master = ctx.createGain();
  master.gain.setValueAtTime(vel * 0.28, t);
  master.connect(dest);

  // Almond-section bronze chime: strong fundamental + authentic shimmering off-harmonic partials
  const partials = [
    [1.0, 0.72, dur],
    [1.0035, 0.28, dur * 0.92], // gentle bronze shimmer beating
    [2.02, 0.28, dur * 0.68],
    [2.41, 0.22, dur * 0.56],
    [3.01, 0.14, dur * 0.42],
    [4.18, 0.09, dur * 0.24],
  ];
  for (const [ratio, amp, d] of partials) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * ratio, t);
    const g = ctx.createGain();
    g.gain.setValueAtTime(EPS, t);
    g.gain.linearRampToValueAtTime(amp, t + 0.005);
    g.gain.exponentialRampToValueAtTime(EPS, t + d);
    osc.connect(g);
    g.connect(master);
    osc.start(t);
    osc.stop(t + d + 0.05);
  }
  if (noiseBuf) {
    const mallet = createNoiseSource(ctx, noiseBuf, t, 0.028, 'bandpass', freq * 3.0, 1.4, vel * 0.16, freq * 0.007);
    if (mallet) mallet.gain.connect(master);
  }
}

// ─── 4 Tang Pipa ─────────────────────────────────────────────────────────────

export function playPipaPluck(ctx, dest, t, freq, dur = 0.75, vel = 0.72, noiseBuf = null) {
  const master = ctx.createGain();
  master.gain.setValueAtTime(vel * 0.3, t);
  const bp = ctx.createBiquadFilter();
  bp.type = 'peaking';
  bp.frequency.setValueAtTime(1400, t);
  bp.Q.setValueAtTime(1.8, t);
  bp.gain.setValueAtTime(4.5, t);
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(Math.min(7200, freq * 9), t);
  lp.frequency.exponentialRampToValueAtTime(Math.max(850, freq * 2.1), t + dur * 0.75);
  bp.connect(lp);
  lp.connect(master);
  master.connect(dest);

  const osc = ctx.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(freq * 1.008, t); // crisp fingernail tension pitch drop
  osc.frequency.exponentialRampToValueAtTime(freq, t + 0.025);
  const g = ctx.createGain();
  g.gain.setValueAtTime(EPS, t);
  g.gain.linearRampToValueAtTime(0.75, t + 0.0025);
  g.gain.exponentialRampToValueAtTime(EPS, t + dur);
  osc.connect(g);
  g.connect(bp);
  osc.start(t);
  osc.stop(t + dur + 0.04);

  if (noiseBuf) {
    const pick = createNoiseSource(ctx, noiseBuf, t, 0.016, 'highpass', 2600, 1.5, vel * 0.14, t * 1.3);
    if (pick) pick.gain.connect(master);
  }
}

export function playPipaLunzhi(ctx, dest, t, freq, dur = 0.5, vel = 0.7, noiseBuf = null) {
  const step = 0.044; // ~22.7 Hz rolling five-finger lunzhi tremolo
  const count = Math.max(2, Math.floor(dur / step));
  for (let i = 0; i < count; i++) {
    const shape = 0.76 + 0.24 * Math.sin((i / count) * Math.PI);
    playPipaPluck(ctx, dest, t + i * step, freq, step * 3.8, vel * shape * 0.72, noiseBuf);
  }
}

// ─── 5 Song Guqin & Xiao / 9 Bada Xiao ───────────────────────────────────────

export function playGuqinHarmonic(ctx, dest, t, freq, dur = 2.6, vel = 0.72, noiseBuf = null) {
  const master = ctx.createGain();
  master.gain.setValueAtTime(vel * 0.30, t);
  master.connect(dest);

  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, t);
  const g = ctx.createGain();
  g.gain.setValueAtTime(EPS, t);
  g.gain.linearRampToValueAtTime(0.85, t + 0.008);
  g.gain.exponentialRampToValueAtTime(EPS, t + dur);
  osc.connect(g);
  g.connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.05);

  const over = ctx.createOscillator();
  over.type = 'sine';
  over.frequency.setValueAtTime(freq * 2, t);
  const og = ctx.createGain();
  og.gain.setValueAtTime(EPS, t);
  og.gain.linearRampToValueAtTime(0.22, t + 0.004);
  og.gain.exponentialRampToValueAtTime(EPS, t + dur * 0.45);
  over.connect(og);
  og.connect(master);
  over.start(t);
  over.stop(t + dur * 0.5 + 0.04);

  if (noiseBuf) {
    const silk = createNoiseSource(ctx, noiseBuf, t, 0.045, 'bandpass', freq * 2.2, 3.0, vel * 0.08, freq * 0.013);
    if (silk) silk.gain.connect(master);
  }
}

export function playXiaoFlute(ctx, dest, t, freq, dur = 1.6, vel = 0.65, noiseBuf = null, lonely = false) {
  const attack = lonely ? Math.min(0.26, dur * 0.3) : Math.min(0.14, dur * 0.25);
  const g = ctx.createGain();
  g.gain.setValueAtTime(EPS, t);
  g.gain.linearRampToValueAtTime(safeGain(vel * (lonely ? 0.28 : 0.22)), t + attack);
  g.gain.setValueAtTime(safeGain(vel * (lonely ? 0.22 : 0.18)), Math.max(t + attack + 0.02, t + dur - 0.18));
  g.gain.exponentialRampToValueAtTime(EPS, t + dur + 0.08);
  g.connect(dest);

  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq * (lonely ? 0.96 : 0.985), t);
  osc.frequency.exponentialRampToValueAtTime(freq, t + attack * 0.9);
  if (lonely) {
    osc.frequency.exponentialRampToValueAtTime(freq * 0.992, t + dur);
  }

  const h2 = ctx.createOscillator();
  h2.type = 'triangle';
  h2.frequency.setValueAtTime(freq * 2, t);
  const h2g = ctx.createGain();
  h2g.gain.setValueAtTime(lonely ? 0.07 : 0.11, t);

  const vib = ctx.createOscillator();
  vib.frequency.setValueAtTime(lonely ? 4.1 : 4.9, t);
  const vg = ctx.createGain();
  vg.gain.setValueAtTime(freq * (lonely ? 0.008 : 0.006), t);
  vib.connect(vg);
  vg.connect(osc.frequency);

  osc.connect(g);
  h2.connect(h2g);
  h2g.connect(g);
  osc.start(t);
  h2.start(t);
  vib.start(t);
  osc.stop(t + dur + 0.12);
  h2.stop(t + dur + 0.12);
  vib.stop(t + dur + 0.12);

  if (noiseBuf) {
    const breath = createNoiseSource(ctx, noiseBuf, t, dur * 0.95, 'bandpass', freq * 1.5, 2.4, vel * (lonely ? 0.14 : 0.09), freq * 0.02);
    if (breath) {
      breath.gain.connect(dest);
    }
  }
}

// ─── 6 Qingming Dizi, Gong & Woodblock ───────────────────────────────────────

export function playDiziFlute(ctx, dest, t, freq, dur = 0.35, vel = 0.72, noiseBuf = null) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(EPS, t);
  g.gain.linearRampToValueAtTime(safeGain(vel * 0.23), t + 0.02);
  g.gain.setValueAtTime(safeGain(vel * 0.20), Math.max(t + 0.025, t + dur - 0.035));
  g.gain.exponentialRampToValueAtTime(EPS, t + dur + 0.03);

  // Subtle dimo membrane buzz harmonic resonance
  const peak = ctx.createBiquadFilter();
  peak.type = 'peaking';
  peak.frequency.setValueAtTime(Math.min(4800, freq * 3.0), t);
  peak.Q.setValueAtTime(3.2, t);
  peak.gain.setValueAtTime(6.0, t);
  peak.connect(g);
  g.connect(dest);

  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, t);

  const buzz = ctx.createOscillator();
  buzz.type = 'sawtooth';
  buzz.frequency.setValueAtTime(freq, t);
  const bg = ctx.createGain();
  bg.gain.setValueAtTime(0.18, t);

  const vib = ctx.createOscillator();
  vib.frequency.setValueAtTime(6.3, t);
  const vg = ctx.createGain();
  vg.gain.setValueAtTime(freq * 0.009, t);
  vib.connect(vg);
  vg.connect(osc.frequency);
  vg.connect(buzz.frequency);

  osc.connect(peak);
  buzz.connect(bg);
  bg.connect(peak);
  osc.start(t);
  buzz.start(t);
  vib.start(t);
  osc.stop(t + dur + 0.06);
  buzz.stop(t + dur + 0.06);
  vib.stop(t + dur + 0.06);

  if (noiseBuf) {
    const chiff = createNoiseSource(ctx, noiseBuf, t, 0.045, 'bandpass', freq * 2.2, 2.0, vel * 0.14, freq * 0.003);
    if (chiff) chiff.gain.connect(dest);
  }
}

export function playMarketGong(ctx, dest, t, freq = 240, dur = 1.6, vel = 0.72, noiseBuf = null) {
  const master = ctx.createGain();
  master.gain.setValueAtTime(vel * 0.24, t);
  master.connect(dest);

  const ratios = [1.0, 1.48, 2.13, 2.89, 3.74];
  ratios.forEach((r, idx) => {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    // Classic Chinese brass luo subtle upward pitch bend on strike
    osc.frequency.setValueAtTime(freq * r * 0.94, t);
    osc.frequency.exponentialRampToValueAtTime(freq * r * 1.03, t + 0.18);
    osc.frequency.exponentialRampToValueAtTime(freq * r * 1.01, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(EPS, t);
    g.gain.linearRampToValueAtTime(0.45 / (idx + 1), t + 0.008);
    g.gain.exponentialRampToValueAtTime(EPS, t + dur * (1 - idx * 0.12));
    osc.connect(g);
    g.connect(master);
    osc.start(t);
    osc.stop(t + dur + 0.06);
  });

  if (noiseBuf) {
    const wash = createNoiseSource(ctx, noiseBuf, t, dur * 0.55, 'bandpass', 2600, 1.0, vel * 0.18, 0.4);
    if (wash) wash.gain.connect(master);
  }
}

export function playWoodblock(ctx, dest, t, freq = 920, vel = 0.65, noiseBuf = null) {
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq * 1.15, t);
  osc.frequency.exponentialRampToValueAtTime(freq, t + 0.015);
  const g = ctx.createGain();
  g.gain.setValueAtTime(EPS, t);
  g.gain.linearRampToValueAtTime(safeGain(vel * 0.36), t + 0.002);
  g.gain.exponentialRampToValueAtTime(EPS, t + 0.075);
  osc.connect(g);
  g.connect(dest);
  osc.start(t);
  osc.stop(t + 0.09);

  if (noiseBuf) {
    const hit = createNoiseSource(ctx, noiseBuf, t, 0.018, 'bandpass', freq * 1.8, 3.0, vel * 0.16, freq * 0.001);
    if (hit) hit.gain.connect(dest);
  }
}

// ─── 7 Maya Ocarina & Teponaztli ─────────────────────────────────────────────

export function playOcarina(ctx, dest, t, freq, dur = 0.5, vel = 0.72, noiseBuf = null) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(EPS, t);
  g.gain.linearRampToValueAtTime(safeGain(vel * 0.28), t + 0.04);
  g.gain.setValueAtTime(safeGain(vel * 0.24), Math.max(t + 0.05, t + dur - 0.06));
  g.gain.exponentialRampToValueAtTime(EPS, t + dur + 0.05);
  g.connect(dest);

  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq * 0.97, t);
  osc.frequency.exponentialRampToValueAtTime(freq, t + 0.045);

  const vib = ctx.createOscillator();
  vib.frequency.setValueAtTime(5.1, t);
  const vg = ctx.createGain();
  vg.gain.setValueAtTime(freq * 0.008, t);
  vib.connect(vg);
  vg.connect(osc.frequency);

  osc.connect(g);
  osc.start(t);
  vib.start(t);
  osc.stop(t + dur + 0.08);
  vib.stop(t + dur + 0.08);

  if (noiseBuf) {
    const air = createNoiseSource(ctx, noiseBuf, t, Math.min(dur, 0.22), 'bandpass', freq * 1.15, 4.0, vel * 0.11, freq * 0.004);
    if (air) air.gain.connect(dest);
  }
}

export function playTeponaztli(ctx, dest, t, freq = 220, vel = 0.78, noiseBuf = null) {
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq * 1.12, t);
  osc.frequency.exponentialRampToValueAtTime(freq, t + 0.03);
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(freq * 3.2, t);
  const g = ctx.createGain();
  g.gain.setValueAtTime(EPS, t);
  g.gain.linearRampToValueAtTime(safeGain(vel * 0.42), t + 0.004);
  g.gain.exponentialRampToValueAtTime(EPS, t + 0.24);
  osc.connect(lp);
  lp.connect(g);
  g.connect(dest);
  osc.start(t);
  osc.stop(t + 0.28);

  if (noiseBuf) {
    const knock = createNoiseSource(ctx, noiseBuf, t, 0.025, 'bandpass', freq * 3.5, 2.5, vel * 0.16, freq * 0.005);
    if (knock) knock.gain.connect(dest);
  }
}

// ─── 8 Mughal Sitar & Tabla ──────────────────────────────────────────────────

export function playSitar(ctx, dest, t, freq, dur = 0.65, vel = 0.72, noiseBuf = null, bendSemis = 0) {
  const master = ctx.createGain();
  master.gain.setValueAtTime(vel * 0.26, t);

  const shaper = ctx.createWaveShaper();
  shaper.curve = getSitarJawariCurve();

  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(Math.min(4800, freq * 4.2), t);
  bp.Q.setValueAtTime(1.15, t);

  shaper.connect(bp);
  bp.connect(master);
  master.connect(dest);

  const osc = ctx.createOscillator();
  osc.type = 'sawtooth';
  const startFreq = bendSemis !== 0 ? freq * Math.pow(2, -bendSemis / 12) : freq;
  osc.frequency.setValueAtTime(startFreq, t);
  if (bendSemis !== 0) {
    osc.frequency.exponentialRampToValueAtTime(freq, t + Math.min(0.11, dur * 0.35));
  }

  // Sympathetic drone shimmer string (octave)
  const taraf = ctx.createOscillator();
  taraf.type = 'sine';
  taraf.frequency.setValueAtTime(freq * 2, t);
  const tg = ctx.createGain();
  tg.gain.setValueAtTime(0.18, t);

  const env = ctx.createGain();
  env.gain.setValueAtTime(EPS, t);
  env.gain.linearRampToValueAtTime(0.75, t + 0.005);
  env.gain.exponentialRampToValueAtTime(EPS, t + dur);

  osc.connect(env);
  taraf.connect(tg);
  tg.connect(env);
  env.connect(shaper);

  osc.start(t);
  taraf.start(t);
  osc.stop(t + dur + 0.06);
  taraf.stop(t + dur + 0.06);

  if (noiseBuf) {
    const mizrab = createNoiseSource(ctx, noiseBuf, t, 0.018, 'highpass', 3000, 1.8, vel * 0.12, t * 0.7);
    if (mizrab) mizrab.gain.connect(master);
  }
}

export function playTabla(ctx, dest, t, stroke = 'dha', vel = 0.75, noiseBuf = null) {
  // Bayan (left bass drum with pitch bend)
  if (stroke === 'dha' || stroke === 'dhin' || stroke === 'ge') {
    const bOsc = ctx.createOscillator();
    bOsc.type = 'sine';
    bOsc.frequency.setValueAtTime(102, t);
    bOsc.frequency.exponentialRampToValueAtTime(128, t + 0.07);
    bOsc.frequency.exponentialRampToValueAtTime(76, t + 0.28);
    const bg = ctx.createGain();
    bg.gain.setValueAtTime(EPS, t);
    bg.gain.linearRampToValueAtTime(safeGain(vel * 0.36), t + 0.006);
    bg.gain.exponentialRampToValueAtTime(EPS, t + 0.31);
    bOsc.connect(bg);
    bg.connect(dest);
    bOsc.start(t);
    bOsc.stop(t + 0.34);
  }
  // Dayan (right tuned treble drum tuned to D4 = 293.66 Hz)
  if (stroke !== 'ge') {
    const dFreq = stroke === 'tin' ? 392 : 293.66;
    const dOsc = ctx.createOscillator();
    dOsc.type = 'sine';
    dOsc.frequency.setValueAtTime(dFreq * 1.06, t);
    dOsc.frequency.exponentialRampToValueAtTime(dFreq, t + 0.025);
    const dg = ctx.createGain();
    dg.gain.setValueAtTime(EPS, t);
    dg.gain.linearRampToValueAtTime(safeGain(vel * (stroke === 'ka' ? 0.14 : 0.28)), t + 0.003);
    dg.gain.exponentialRampToValueAtTime(EPS, t + (stroke === 'ka' ? 0.055 : 0.22));
    dOsc.connect(dg);
    dg.connect(dest);
    dOsc.start(t);
    dOsc.stop(t + 0.25);

    const ring = createNoiseSource(ctx, noiseBuf, t, stroke === 'ka' ? 0.04 : 0.08, 'bandpass', dFreq * 3.1, 4.5, vel * 0.18, dFreq * 0.01);
    if (ring) ring.gain.connect(dest);
  }
}

// ─── 10 Wayang Kulit Gamelan (Ombak paired detuning) ─────────────────────────

export function playGamelanMetal(ctx, dest, t, freq, dur = 1.6, vel = 0.72) {
  const master = ctx.createGain();
  master.gain.setValueAtTime(vel * 0.25, t);
  master.connect(dest);

  // Authentic paired bronze bars detuned ~5.5 Hz apart create shimmering "ombak" waves!
  const ombakHz = 5.4;
  for (const offsetHz of [-ombakHz * 0.5, ombakHz * 0.5]) {
    const f = freq + offsetHz;
    const partials = [[1.0, 0.55, dur], [2.71, 0.22, dur * 0.45], [4.95, 0.10, dur * 0.22]];
    for (const [r, a, d] of partials) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f * r, t);
      const g = ctx.createGain();
      g.gain.setValueAtTime(EPS, t);
      g.gain.linearRampToValueAtTime(a, t + 0.003);
      g.gain.exponentialRampToValueAtTime(EPS, t + d);
      osc.connect(g);
      g.connect(master);
      osc.start(t);
      osc.stop(t + d + 0.05);
    }
  }
}

export function playGamelanGong(ctx, dest, t, freq = 73.42, dur = 3.2, vel = 0.78) {
  const master = ctx.createGain();
  master.gain.setValueAtTime(vel * 0.34, t);
  master.connect(dest);

  for (const det of [-2.0, 2.0]) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq + det, t);
    const g = ctx.createGain();
    g.gain.setValueAtTime(EPS, t);
    g.gain.linearRampToValueAtTime(0.42, t + 0.06);
    g.gain.exponentialRampToValueAtTime(EPS, t + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(t);
    osc.stop(t + dur + 0.08);
  }
  const h = ctx.createOscillator();
  h.type = 'sine';
  h.frequency.setValueAtTime(freq * 2.04, t);
  const hg = ctx.createGain();
  hg.gain.setValueAtTime(EPS, t);
  hg.gain.linearRampToValueAtTime(0.16, t + 0.03);
  hg.gain.exponentialRampToValueAtTime(EPS, t + dur * 0.55);
  h.connect(hg);
  hg.connect(master);
  h.start(t);
  h.stop(t + dur * 0.6);
}

// ─── 11 Ukiyo-e Shamisen & Hyoshigi ──────────────────────────────────────────

export function playShamisen(ctx, dest, t, freq, dur = 0.42, vel = 0.78, noiseBuf = null) {
  const master = ctx.createGain();
  master.gain.setValueAtTime(vel * 0.48, t);

  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(Math.min(4200, freq * 2.4), t);
  bp.Q.setValueAtTime(0.75, t);
  bp.connect(master);
  master.connect(dest);

  const osc = ctx.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(freq * 1.015, t);
  osc.frequency.exponentialRampToValueAtTime(freq, t + 0.018);

  const g = ctx.createGain();
  g.gain.setValueAtTime(EPS, t);
  g.gain.linearRampToValueAtTime(0.85, t + 0.002);
  g.gain.exponentialRampToValueAtTime(EPS, t + dur);
  osc.connect(g);
  g.connect(bp);
  osc.start(t);
  osc.stop(t + dur + 0.05);

  // Snappy bachi plectrum striking taut skin (signature shamisen percussive snap!)
  if (noiseBuf) {
    const snap = createNoiseSource(ctx, noiseBuf, t, 0.028, 'bandpass', 2400, 1.3, vel * 0.34, t * 2.1);
    if (snap) snap.gain.connect(master);
  }
}

export function playHyoshigi(ctx, dest, t, vel = 0.68, noiseBuf = null) {
  for (const [f, a] of [[2180, 0.25], [3290, 0.16]]) {
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(f, t);
    const g = ctx.createGain();
    g.gain.setValueAtTime(EPS, t);
    g.gain.linearRampToValueAtTime(safeGain(vel * a), t + 0.0015);
    g.gain.exponentialRampToValueAtTime(EPS, t + 0.048);
    osc.connect(g);
    g.connect(dest);
    osc.start(t);
    osc.stop(t + 0.06);
  }
  if (noiseBuf) {
    const clack = createNoiseSource(ctx, noiseBuf, t, 0.02, 'highpass', 3000, 1.5, vel * 0.2, 0.55);
    if (clack) clack.gain.connect(dest);
  }
}

// ─── 14 Bauhaus Xylophone, Upright Bass, Brush Snare ─────────────────────────

export function playXylophone(ctx, dest, t, freq, dur = 0.28, vel = 0.78) {
  const master = ctx.createGain();
  master.gain.setValueAtTime(vel * 0.32, t);
  master.connect(dest);

  const partials = [[1.0, 0.72, dur], [3.0, 0.34, dur * 0.42], [6.0, 0.12, dur * 0.18]];
  for (const [r, a, d] of partials) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * r, t);
    const g = ctx.createGain();
    g.gain.setValueAtTime(EPS, t);
    g.gain.linearRampToValueAtTime(a, t + 0.0018);
    g.gain.exponentialRampToValueAtTime(EPS, t + Math.max(0.03, d));
    osc.connect(g);
    g.connect(master);
    osc.start(t);
    osc.stop(t + d + 0.04);
  }
}

export function playUprightBass(ctx, dest, t, freq, dur = 0.48, vel = 0.72) {
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq * 1.015, t);
  osc.frequency.exponentialRampToValueAtTime(freq, t + 0.025);
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(520, t);
  lp.frequency.exponentialRampToValueAtTime(190, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(EPS, t);
  g.gain.linearRampToValueAtTime(safeGain(vel * 0.42), t + 0.008);
  g.gain.exponentialRampToValueAtTime(EPS, t + dur);
  osc.connect(lp);
  lp.connect(g);
  g.connect(dest);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function playBrushSnare(ctx, dest, t, vel = 0.42, noiseBuf = null, sweep = false) {
  const dur = sweep ? 0.18 : 0.065;
  const f = sweep ? 2800 : 3800;
  const n = createNoiseSource(ctx, noiseBuf, t, dur, 'bandpass', f, sweep ? 1.2 : 1.8, vel * 0.24, t * 0.9);
  if (n) n.gain.connect(dest);
}

// ─── 15 Nosferatu Silent Piano & Cathedral Pipe Organ ────────────────────────

export function playSilentPiano(ctx, dest, t, freq, dur = 0.36, vel = 0.68, detuneCents = -7) {
  const master = ctx.createGain();
  master.gain.setValueAtTime(vel * 0.25, t);
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(Math.min(4800, freq * 6.5), t);
  lp.frequency.exponentialRampToValueAtTime(Math.max(480, freq * 2.0), t + dur);
  lp.connect(master);
  master.connect(dest);

  for (const d of [detuneCents, -detuneCents * 0.7]) {
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, t);
    osc.detune.setValueAtTime(d, t);
    const g = ctx.createGain();
    g.gain.setValueAtTime(EPS, t);
    g.gain.linearRampToValueAtTime(0.45, t + 0.004);
    g.gain.exponentialRampToValueAtTime(EPS, t + dur);
    osc.connect(g);
    g.connect(lp);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }
}

export function playPipeOrgan(ctx, dest, t, freq, dur = 2.0, vel = 0.55) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(EPS, t);
  g.gain.linearRampToValueAtTime(safeGain(vel * 0.24), t + 0.09);
  g.gain.setValueAtTime(safeGain(vel * 0.21), Math.max(t + 0.1, t + dur - 0.14));
  g.gain.exponentialRampToValueAtTime(EPS, t + dur + 0.12);

  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(1150, t);
  lp.connect(g);
  g.connect(dest);

  // Classic Gothic organ drawbars: 16', 8', 4', 2 2/3'
  const pipes = [[0.5, 0.42, 'triangle'], [1.0, 0.35, 'sawtooth'], [2.0, 0.18, 'sawtooth'], [3.0, 0.09, 'sine']];
  for (const [r, amp, type] of pipes) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq * r, t);
    const pg = ctx.createGain();
    pg.gain.setValueAtTime(amp, t);
    osc.connect(pg);
    pg.connect(lp);
    osc.start(t);
    osc.stop(t + dur + 0.16);
  }
}

// ─── 16 Oscilloscope Sine Beep & Vacuum Tube Hum ───────────────────────────────

export function playOscSine(ctx, dest, t, freq, dur = 0.22, vel = 0.7, warp = null) {
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, t);

  const g = ctx.createGain();
  g.gain.setValueAtTime(EPS, t);
  g.gain.linearRampToValueAtTime(safeGain(vel * 0.26), t + 0.008);
  g.gain.setValueAtTime(safeGain(vel * 0.22), Math.max(t + 0.01, t + dur - 0.025));
  g.gain.exponentialRampToValueAtTime(EPS, t + dur + 0.03);

  osc.connect(g);
  g.connect(dest);

  if (warp) {
    // Dramatic Lissajous knob-twist FM distortion & pitch glide!
    const mod = ctx.createOscillator();
    mod.type = 'sine';
    mod.frequency.setValueAtTime(warp.modHz ?? 17.5, t);
    mod.frequency.exponentialRampToValueAtTime((warp.modHz ?? 17.5) * 3.8, t + dur * 0.7);
    const mg = ctx.createGain();
    mg.gain.setValueAtTime(warp.depthHz ?? freq * 0.55, t);
    mod.connect(mg);
    mg.connect(osc.frequency);
    osc.frequency.exponentialRampToValueAtTime(freq * (warp.pitchMul ?? 1.48), t + dur * 0.55);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.74, t + dur);
    mod.start(t);
    mod.stop(t + dur + 0.05);
  }

  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function playTubeHum(ctx, dest, t, dur = 6.0, vel = 0.16) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(EPS, t);
  g.gain.linearRampToValueAtTime(safeGain(vel * 0.26), t + 0.2);
  g.gain.setValueAtTime(safeGain(vel * 0.26), Math.max(t + 0.22, t + dur - 0.2));
  g.gain.exponentialRampToValueAtTime(EPS, t + dur);
  g.connect(dest);

  for (const [f, a] of [[60, 0.55], [120, 0.34], [180, 0.12]]) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f, t);
    const og = ctx.createGain();
    og.gain.setValueAtTime(a, t);
    osc.connect(og);
    og.connect(g);
    osc.start(t);
    osc.stop(t + dur + 0.04);
  }
}

// ─── 17 8-bit Chiptune (2 pulse, 1 triangle, 1 LFSR noise) ───────────────────

export function playChipPulse(ctx, dest, t, freq, dur = 0.22, vel = 0.65, duty = 0.25) {
  const osc = ctx.createOscillator();
  osc.setPeriodicWave(getPulseWave(ctx, duty));
  osc.frequency.setValueAtTime(freq, t);

  const g = ctx.createGain();
  g.gain.setValueAtTime(EPS, t);
  g.gain.linearRampToValueAtTime(safeGain(vel * 0.16), t + 0.004);
  g.gain.setValueAtTime(safeGain(vel * 0.12), Math.max(t + 0.006, t + dur - 0.02));
  g.gain.exponentialRampToValueAtTime(EPS, t + dur + 0.015);
  osc.connect(g);
  g.connect(dest);
  osc.start(t);
  osc.stop(t + dur + 0.03);
}

export function playChipTriangle(ctx, dest, t, freq, dur = 0.24, vel = 0.72) {
  const osc = ctx.createOscillator();
  osc.setPeriodicWave(getSteppedTriangleWave(ctx));
  osc.frequency.setValueAtTime(freq, t);
  const g = ctx.createGain();
  g.gain.setValueAtTime(EPS, t);
  g.gain.linearRampToValueAtTime(safeGain(vel * 0.28), t + 0.003);
  g.gain.setValueAtTime(safeGain(vel * 0.25), Math.max(t + 0.005, t + dur - 0.015));
  g.gain.exponentialRampToValueAtTime(EPS, t + dur + 0.01);
  osc.connect(g);
  g.connect(dest);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export function playChipNoise(ctx, dest, t, lfsrBuf, dur = 0.08, vel = 0.5, playbackRate = 1.0) {
  if (!lfsrBuf) return;
  const src = ctx.createBufferSource();
  src.buffer = lfsrBuf;
  src.playbackRate.setValueAtTime(playbackRate, t);
  const g = ctx.createGain();
  g.gain.setValueAtTime(safeGain(vel * 0.18), t);
  g.gain.exponentialRampToValueAtTime(EPS, t + dur);
  src.connect(g);
  g.connect(dest);
  src.start(t, 0, dur + 0.01);
  src.stop(t + dur + 0.02);
}

/**
 * Original 8-bit coin pickup sparkle arpeggio (D6 -> F#6 -> A6).
 */
export function playCoinSFX(ctx, dest, t, vel = 0.75) {
  const notes = [[0, 1174.66, 0.055], [0.05, 1479.98, 0.055], [0.1, 1760.0, 0.18]];
  for (const [dt, f, d] of notes) {
    playChipPulse(ctx, dest, t + dt, f, d, vel * 0.85, 0.125);
  }
}

/**
 * Original 8-bit "1UP" extra-life fanfare (bright ascending D major arpeggio).
 */
export function play1UpSFX(ctx, dest, t, vel = 0.8) {
  const notes = [
    [0.00, 587.33, 0.08],  // D5
    [0.075, 739.99, 0.08], // F#5
    [0.15, 880.00, 0.08],  // A5
    [0.225, 1174.66, 0.09],// D6
    [0.305, 1479.98, 0.28],// F#6
  ];
  for (const [dt, f, d] of notes) {
    playChipPulse(ctx, dest, t + dt, f, d, vel, 0.25);
  }
}

// ─── 18 Early Chat MIDI Ringtone & Original IM SFX ───────────────────────────

export function playMidiTone(ctx, dest, t, freq, dur = 0.22, vel = 0.65) {
  const mod = ctx.createOscillator();
  mod.type = 'sine';
  mod.frequency.setValueAtTime(freq * 2, t);
  const mg = ctx.createGain();
  mg.gain.setValueAtTime(freq * 1.4, t);
  mg.gain.exponentialRampToValueAtTime(freq * 0.12, t + dur * 0.7);
  mod.connect(mg);

  const car = ctx.createOscillator();
  car.type = 'triangle';
  car.frequency.setValueAtTime(freq, t);
  mg.connect(car.frequency);

  const g = ctx.createGain();
  g.gain.setValueAtTime(EPS, t);
  g.gain.linearRampToValueAtTime(safeGain(vel * 0.22), t + 0.006);
  g.gain.exponentialRampToValueAtTime(EPS, t + dur + 0.05);

  car.connect(g);
  g.connect(dest);
  mod.start(t);
  car.start(t);
  mod.stop(t + dur + 0.07);
  car.stop(t + dur + 0.07);
}

/**
 * Original fictional early-2000s IM pop / chime / window-nudge SFX (zero ICQ/MSN copies!).
 */
export function playChatPopSFX(ctx, dest, t, kind = 'pop', vel = 0.62) {
  if (kind === 'pop') {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, t);
    osc.frequency.exponentialRampToValueAtTime(980, t + 0.055);
    const g = ctx.createGain();
    g.gain.setValueAtTime(EPS, t);
    g.gain.linearRampToValueAtTime(safeGain(vel * 0.26), t + 0.004);
    g.gain.exponentialRampToValueAtTime(EPS, t + 0.09);
    osc.connect(g);
    g.connect(dest);
    osc.start(t);
    osc.stop(t + 0.11);
  } else if (kind === 'nudge') {
    // Playful rapid metallic buzz matching the chat window shake!
    for (let i = 0; i < 4; i++) {
      const s = t + i * 0.036;
      const osc = ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.setValueAtTime(i % 2 === 0 ? 190 : 255, s);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(950, s);
      const g = ctx.createGain();
      g.gain.setValueAtTime(EPS, s);
      g.gain.linearRampToValueAtTime(safeGain(vel * 0.18), s + 0.003);
      g.gain.exponentialRampToValueAtTime(EPS, s + 0.03);
      osc.connect(lp);
      lp.connect(g);
      g.connect(dest);
      osc.start(s);
      osc.stop(s + 0.035);
    }
  } else {
    // Fictional two-note cheerful IM ping (E5 -> A5)
    playMidiTone(ctx, dest, t, 659.25, 0.09, vel * 0.72);
    playMidiTone(ctx, dest, t + 0.075, 880.0, 0.18, vel * 0.65);
  }
}

// ─── 19 Vaporwave: 80s Smooth Jazz / Mallsoft OfflineAudioContext Tape Master ─

function playFmEpiano(ctx, dest, t, freq, dur, vel = 0.5) {
  const mod = ctx.createOscillator();
  mod.type = 'sine';
  mod.frequency.setValueAtTime(freq * 1.0, t);
  const mg = ctx.createGain();
  // DX7 bell tine transient fading to warm Rhodes sine
  mg.gain.setValueAtTime(freq * 2.1, t);
  mg.gain.exponentialRampToValueAtTime(freq * 0.28, t + Math.min(0.28, dur * 0.6));
  mod.connect(mg);

  const tine = ctx.createOscillator();
  tine.type = 'sine';
  tine.frequency.setValueAtTime(freq * 7.0, t);
  const tineG = ctx.createGain();
  tineG.gain.setValueAtTime(EPS, t);
  tineG.gain.linearRampToValueAtTime(vel * 0.04, t + 0.004);
  tineG.gain.exponentialRampToValueAtTime(EPS, t + 0.16);

  const car = ctx.createOscillator();
  car.type = 'sine';
  car.frequency.setValueAtTime(freq, t);
  mg.connect(car.frequency);

  const g = ctx.createGain();
  g.gain.setValueAtTime(EPS, t);
  g.gain.linearRampToValueAtTime(safeGain(vel * 0.14), t + 0.014);
  g.gain.exponentialRampToValueAtTime(EPS, t + dur + 0.25);

  car.connect(g);
  tine.connect(tineG);
  tineG.connect(dest);
  g.connect(dest);

  mod.start(t);
  car.start(t);
  tine.start(t);
  const end = t + dur + 0.3;
  mod.stop(end);
  car.stop(end);
  tine.stop(t + 0.2);
}

function playFretlessBass(ctx, dest, t, freq, dur, vel = 0.65) {
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq * 0.94, t); // smooth upward fretless slide
  osc.frequency.exponentialRampToValueAtTime(freq, t + 0.06);

  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(480, t);
  lp.frequency.exponentialRampToValueAtTime(220, t + dur);
  lp.Q.setValueAtTime(2.6, t); // characteristic fretless "mwah"

  const g = ctx.createGain();
  g.gain.setValueAtTime(EPS, t);
  g.gain.linearRampToValueAtTime(safeGain(vel * 0.36), t + 0.018);
  g.gain.setValueAtTime(safeGain(vel * 0.28), Math.max(t + 0.03, t + dur - 0.08));
  g.gain.exponentialRampToValueAtTime(EPS, t + dur + 0.06);

  osc.connect(lp);
  lp.connect(g);
  g.connect(dest);
  osc.start(t);
  osc.stop(t + dur + 0.1);
}

function playFmSax(ctx, dest, t, freq, dur, vel = 0.72) {
  const mod = ctx.createOscillator();
  mod.type = 'sine';
  mod.frequency.setValueAtTime(freq * 2.0, t);
  const mg = ctx.createGain();
  mg.gain.setValueAtTime(freq * 0.35, t);
  mg.gain.linearRampToValueAtTime(freq * 1.15, t + Math.min(0.08, dur * 0.3));
  mg.gain.exponentialRampToValueAtTime(freq * 0.45, t + dur);
  mod.connect(mg);

  const car = ctx.createOscillator();
  car.type = 'sawtooth';
  car.frequency.setValueAtTime(freq * 0.975, t);
  car.frequency.exponentialRampToValueAtTime(freq, t + 0.045);
  mg.connect(car.frequency);

  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(2600, t);
  lp.Q.setValueAtTime(1.4, t);

  const vib = ctx.createOscillator();
  vib.frequency.setValueAtTime(5.6, t);
  const vg = ctx.createGain();
  vg.gain.setValueAtTime(0, t);
  vg.gain.linearRampToValueAtTime(freq * 0.011, t + Math.min(0.18, dur * 0.45));
  vib.connect(vg);
  vg.connect(car.frequency);

  const g = ctx.createGain();
  g.gain.setValueAtTime(EPS, t);
  g.gain.linearRampToValueAtTime(safeGain(vel * 0.22), t + 0.032);
  g.gain.setValueAtTime(safeGain(vel * 0.19), Math.max(t + 0.04, t + dur - 0.06));
  g.gain.exponentialRampToValueAtTime(EPS, t + dur + 0.08);

  car.connect(lp);
  lp.connect(g);
  g.connect(dest);
  mod.start(t);
  car.start(t);
  vib.start(t);
  const end = t + dur + 0.12;
  mod.stop(end);
  car.stop(end);
  vib.stop(end);
}

/**
 * Render the original 151.2 BPM / +4 semitones (F# major) 80s smooth-jazz
 * mallsoft clip into an AudioBuffer via OfflineAudioContext.
 * Deterministic, fast (~7.15s stereo buffer).
 */
export async function renderVaporwaveTapeBuffer(sampleRate = 48000) {
  const beat = VAPORWAVE_SRC_BEAT_SEC; // ~0.396825s
  const totalBeats = VAPORWAVE_SRC_BARS * 4; // 16 beats = 6.349s
  const tailSec = 0.85;
  const totalDur = totalBeats * beat + tailSec;
  const length = Math.ceil(totalDur * sampleRate);

  const OfflineCtor = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
  if (!OfflineCtor) return null;
  const octx = new OfflineCtor(2, length, sampleRate);

  const noiseBuf = createSeededNoiseBuffer(octx, 1.5, 'vw_src_noise', 'white');
  const gateIR = createDeterministicReverbIR(octx, 0.22, 1.1, 'vw_gate_ir', { lpAlpha: 0.45, preDelaySec: 0.004 });

  const master = octx.createGain();
  master.gain.setValueAtTime(0.88, 0);
  master.connect(octx.destination);

  // Subtle short gated reverb bus for authentic 80s snare feel
  const gateVerb = octx.createConvolver();
  gateVerb.buffer = gateIR;
  const gateGain = octx.createGain();
  gateGain.gain.setValueAtTime(0.45, 0);
  gateVerb.connect(gateGain);
  gateGain.connect(master);

  const srcTonic = TONIC_MIDI + VAPORWAVE_TRANSPOSE; // 66 = F#4

  // 1. FM Electric Piano chords & Fretless Bass
  for (const ch of VAPORWAVE_EXACT_CHORDS) {
    const t0 = ch.beat * beat;
    const d = ch.dur * beat;
    // Slight romantic rolled attack across keys
    ch.notes.forEach((semi, idx) => {
      playFmEpiano(octx, master, t0 + idx * 0.014, midiToFreq(srcTonic + semi), d * 0.96, 0.46);
    });
    // Smooth syncopated bass groove
    const bassFreq = midiToFreq(srcTonic + ch.bass);
    playFretlessBass(octx, master, t0, bassFreq, beat * 1.4, 0.72);
    if (ch.dur >= 2) {
      playFretlessBass(octx, master, t0 + 1.5 * beat, bassFreq * 1.498, beat * 0.48, 0.48); // fifth bounce
    }
    if (ch.dur >= 4) {
      playFretlessBass(octx, master, t0 + 2.5 * beat, bassFreq, beat * 0.9, 0.64);
      playFretlessBass(octx, master, t0 + 3.5 * beat, bassFreq * 1.26, beat * 0.45, 0.50);
    }
  }

  // 2. FM Saxophone playing the main motif variation in F# major
  for (const n of VAPORWAVE_SAX_LINE) {
    playFmSax(octx, master, n.beat * beat, midiToFreq(srcTonic + n.semi), n.dur * beat, n.vel * 0.85);
  }

  // 3. Soft gated-reverb 80s drum machine
  for (let b = 0; b < totalBeats; b++) {
    const t0 = b * beat;
    // Soft punchy kick on 0, 2 (and gentle push on 2.5)
    if (b % 2 === 0) {
      playPopKick(octx, master, t0, 0.52);
    }
    if (b % 4 === 2) {
      playPopKick(octx, master, t0 + 0.5 * beat, 0.34);
    }
    // Gated-reverb snare on backbeats 1, 3
    if (b % 2 === 1) {
      const sn = createNoiseSource(octx, noiseBuf, t0, 0.14, 'bandpass', 1800, 0.9, 0.24, b * 0.31);
      if (sn) {
        sn.gain.connect(master);
        sn.gain.connect(gateVerb);
      }
      const body = octx.createOscillator();
      body.type = 'triangle';
      body.frequency.setValueAtTime(195, t0);
      body.frequency.exponentialRampToValueAtTime(115, t0 + 0.08);
      const bg = octx.createGain();
      bg.gain.setValueAtTime(EPS, t0);
      bg.gain.linearRampToValueAtTime(0.18, t0 + 0.004);
      bg.gain.exponentialRampToValueAtTime(EPS, t0 + 0.12);
      body.connect(bg);
      bg.connect(master);
      body.start(t0);
      body.stop(t0 + 0.14);
    }
    // Silky 8th-note closed hats
    for (const sub of [0, 0.5]) {
      const hat = createNoiseSource(octx, noiseBuf, t0 + sub * beat, 0.04, 'highpass', 7200, 1.0, sub === 0 ? 0.07 : 0.048, b + sub);
      if (hat) hat.gain.connect(master);
    }
  }

  return await octx.startRendering();
}

// ─── 20 Short Video Modern Pop ───────────────────────────────────────────────

export function playPopKick(ctx, dest, t, vel = 0.85) {
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(158, t);
  osc.frequency.exponentialRampToValueAtTime(48, t + 0.085);
  const g = ctx.createGain();
  g.gain.setValueAtTime(EPS, t);
  g.gain.linearRampToValueAtTime(safeGain(vel * 0.54), t + 0.003);
  g.gain.exponentialRampToValueAtTime(EPS, t + 0.24);
  osc.connect(g);
  g.connect(dest);
  osc.start(t);
  osc.stop(t + 0.27);
}

export function playPopClap(ctx, dest, t, vel = 0.68, noiseBuf = null) {
  const offsets = [0, 0.011, 0.022];
  for (let i = 0; i < offsets.length; i++) {
    const d = i === 2 ? 0.14 : 0.022;
    const n = createNoiseSource(ctx, noiseBuf, t + offsets[i], d, 'bandpass', 1550, 1.3, vel * (i === 2 ? 0.28 : 0.22), t + i * 0.13);
    if (n) n.gain.connect(dest);
  }
}

export function playPopHat(ctx, dest, t, dur = 0.045, vel = 0.42, noiseBuf = null, seed = 1) {
  const n = createNoiseSource(ctx, noiseBuf, t, dur, 'highpass', 7800, 1.2, vel * 0.22, seed * 0.21);
  if (n) n.gain.connect(dest);
}

export function playModernPluck(ctx, dest, t, freq, dur = 0.28, vel = 0.72) {
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(Math.min(9000, freq * 10), t);
  lp.frequency.exponentialRampToValueAtTime(Math.max(420, freq * 1.4), t + Math.min(0.18, dur));
  lp.Q.setValueAtTime(2.1, t);

  const g = ctx.createGain();
  g.gain.setValueAtTime(EPS, t);
  g.gain.linearRampToValueAtTime(safeGain(vel * 0.22), t + 0.005);
  g.gain.exponentialRampToValueAtTime(EPS, t + dur + 0.05);
  lp.connect(g);
  g.connect(dest);

  for (const det of [-6, 6]) {
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, t);
    osc.detune.setValueAtTime(det, t);
    osc.connect(lp);
    osc.start(t);
    osc.stop(t + dur + 0.08);
  }
}

export function playLikePopSFX(ctx, dest, t, vel = 0.55) {
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(660, t);
  osc.frequency.exponentialRampToValueAtTime(1320, t + 0.048);
  const g = ctx.createGain();
  g.gain.setValueAtTime(EPS, t);
  g.gain.linearRampToValueAtTime(safeGain(vel * 0.2), t + 0.003);
  g.gain.exponentialRampToValueAtTime(EPS, t + 0.08);
  osc.connect(g);
  g.connect(dest);
  osc.start(t);
  osc.stop(t + 0.095);
}

// ─── 21 Minimalist SVG Synth Pulse & Clean Modern Piano ──────────────────────

export function playMinimalPulse(ctx, dest, t, freq, dur = 0.16, vel = 0.45) {
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, t);
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(Math.min(4200, freq * 5.2), t);
  lp.frequency.exponentialRampToValueAtTime(Math.max(320, freq * 1.6), t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(EPS, t);
  g.gain.linearRampToValueAtTime(safeGain(vel * 0.16), t + 0.005);
  g.gain.exponentialRampToValueAtTime(EPS, t + dur + 0.04);
  osc.connect(lp);
  lp.connect(g);
  g.connect(dest);
  osc.start(t);
  osc.stop(t + dur + 0.06);
}

export function playCleanPiano(ctx, dest, t, freq, dur = 0.9, vel = 0.72) {
  const master = ctx.createGain();
  master.gain.setValueAtTime(vel * 0.26, t);
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(Math.min(8200, freq * 8.5), t);
  lp.frequency.exponentialRampToValueAtTime(Math.max(600, freq * 2.2), t + dur * 0.85);
  lp.connect(master);
  master.connect(dest);

  const partials = [[1.0, 0.72, 1.0], [2.0, 0.26, 0.65], [3.0, 0.11, 0.42], [4.0, 0.05, 0.25]];
  for (const [r, a, mul] of partials) {
    const d = Math.max(0.08, dur * mul);
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * r, t);
    const g = ctx.createGain();
    g.gain.setValueAtTime(EPS, t);
    g.gain.linearRampToValueAtTime(a, t + 0.004);
    g.gain.exponentialRampToValueAtTime(EPS, t + d);
    osc.connect(g);
    g.connect(lp);
    osc.start(t);
    osc.stop(t + d + 0.05);
  }
}
