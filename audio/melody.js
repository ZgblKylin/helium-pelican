/**
 * audio/melody.js
 * Deterministic PRNG, seeded noise/reverb IR builders, musical scales,
 * harmonic progressions, and the original 3-bar "Pelican Stride" main motif
 * shared across all 21 eras, Intro, Outro, and the Vaporwave tape master.
 *
 * ZERO Math.random() anywhere in this module.
 */

import {
  BPM,
  BEAT_SEC,
  BAR_SEC,
  INTRO_DUR,
  SCENE_DUR,
  OUTRO_DUR,
  SCENE_COUNT,
  TOTAL_DUR,
  getCrossingTimes,
} from '../src/beat.js';

export {
  BPM,
  BEAT_SEC,
  BAR_SEC,
  INTRO_DUR,
  SCENE_DUR,
  OUTRO_DUR,
  SCENE_COUNT,
  TOTAL_DUR,
  getCrossingTimes,
};

// Tonic: D4 (MIDI 62) — bright, singable, rings across acoustic chimes, flutes,
// strings, sitar, chiptune, FM sax, and modern piano.
export const TONIC_MIDI = 62;

// Vaporwave source tape spec: 151.2 BPM, +4 semitones above main key (F# major).
// Playing back at 0.7937× drops speed to 120.0 BPM and pitch back to D major.
export const VAPORWAVE_SRC_BPM = 151.2;
export const VAPORWAVE_SRC_BEAT_SEC = 60 / VAPORWAVE_SRC_BPM;
export const VAPORWAVE_TRANSPOSE = 4; // +4 semitones -> F# major
export const VAPORWAVE_TAPE_RATE = 0.7937; // 2^(-4/12) ≈ 0.7937005, 120/151.2 ≈ 0.7936508
export const VAPORWAVE_SRC_BARS = 4; // 16 beats (~6.35s audio + tail)

// ─── Deterministic PRNG & hashing ────────────────────────────────────────────

export function hashSeed(input) {
  if (typeof input === 'number' && Number.isFinite(input)) {
    return (Math.imul(input | 0, 0x9e3779b1) ^ 0x85ebca6b) >>> 0;
  }
  const str = String(input);
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed) {
  let a = hashSeed(seed);
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Create a deterministic AudioBuffer filled with white, pink, or brown noise.
 */
export function createSeededNoiseBuffer(ctx, durationSec = 2.0, seed = 'noise', type = 'white') {
  const sampleRate = ctx.sampleRate || 48000;
  const length = Math.max(1, Math.floor(durationSec * sampleRate));
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  const rand = mulberry32(seed);

  if (type === 'pink') {
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = rand() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }
  } else if (type === 'brown') {
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = rand() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.5;
    }
  } else {
    for (let i = 0; i < length; i++) {
      data[i] = rand() * 2 - 1;
    }
  }
  return buffer;
}

/**
 * Create a deterministic 1-bit 15-stage LFSR noise buffer for authentic 8-bit drums.
 */
export function createLfsrNoiseBuffer(ctx, durationSec = 0.5, periodSamples = 8, seed = 0x5a31, shortMode = false) {
  const sampleRate = ctx.sampleRate || 48000;
  const length = Math.max(1, Math.floor(durationSec * sampleRate));
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  let lfsr = (hashSeed(seed) & 0x7fff) || 1;
  const step = Math.max(1, Math.round(periodSamples));
  let sample = 1;
  const tap = shortMode ? 6 : 1;
  for (let i = 0; i < length; i++) {
    if (i % step === 0) {
      const bit = (lfsr ^ (lfsr >> tap)) & 1;
      lfsr = (lfsr >> 1) | (bit << 14);
      sample = (lfsr & 1) ? 0.85 : -0.85;
    }
    data[i] = sample;
  }
  return buffer;
}

/**
 * Create a silky, stereo-decorrelated, deterministic algorithmic reverb IR.
 */
export function createDeterministicReverbIR(
  ctx,
  durationSec = 2.4,
  decay = 2.6,
  seed = 'hall',
  opts = {}
) {
  const sampleRate = ctx.sampleRate || 48000;
  const preDelaySec = opts.preDelaySec ?? 0.012;
  const lpAlpha = opts.lpAlpha ?? 0.35; // smaller = darker tail
  const stereoWidth = opts.stereoWidth ?? 1.0;
  const earlyReflections = opts.earlyReflections !== false;

  const totalLen = Math.max(64, Math.floor((durationSec + preDelaySec) * sampleRate));
  const preSamples = Math.floor(preDelaySec * sampleRate);
  const ir = ctx.createBuffer(2, totalLen, sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const out = ir.getChannelData(ch);
    const rand = mulberry32(`${seed}_ch${ch}`);
    let lp = 0;
    const len = totalLen - preSamples;
    for (let i = 0; i < len; i++) {
      const tNorm = i / len;
      const env = Math.pow(1 - tNorm, decay) * Math.min(1, i / (sampleRate * 0.008));
      const raw = (rand() * 2 - 1) * env;
      // Progressive high-frequency damping simulates air absorption
      const alpha = lpAlpha * (1 - 0.55 * tNorm);
      lp += alpha * (raw - lp);
      out[preSamples + i] = lp * (ch === 0 ? 1 : stereoWidth);
    }

    if (earlyReflections) {
      const taps = ch === 0
        ? [[0.007, 0.24], [0.019, 0.19], [0.031, 0.14], [0.047, 0.10]]
        : [[0.011, 0.23], [0.023, 0.18], [0.037, 0.13], [0.053, 0.09]];
      for (const [dt, amp] of taps) {
        const idx = preSamples + Math.floor(dt * sampleRate);
        if (idx >= 0 && idx < totalLen) {
          out[idx] += amp * (rand() > 0.5 ? 1 : -1);
        }
      }
    }
  }
  return ir;
}

// ─── Pitch helpers ───────────────────────────────────────────────────────────

export function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function freqShiftSemis(freq, semitones) {
  return freq * Math.pow(2, semitones / 12);
}

// ─── Modal scales (semitone offsets from tonic D, allowing fractional Slendro) ─

export const SCALES = {
  major: [0, 2, 4, 5, 7, 9, 11],
  pentatonic: [0, 2, 4, 7, 9],           // D major pentatonic (Han, Tang, Song, Qingming, Egypt)
  egyptian: [0, 2, 5, 7, 9],             // Bright suspended ancient harp pentatonic
  yo: [0, 2, 5, 7, 9],                   // Japanese Yo scale (Ukiyo-e shamisen)
  slendro: [0, 2.4, 4.8, 7.2, 9.6],      // Near-equidistant Javanese gamelan tuning
  raga: [0, 1, 4, 5, 7, 8, 11],          // Bhairav-inflected sitar raga
  minorPent: [0, 3, 5, 7, 10],           // D minor pentatonic (Sahara, Maya, Bada)
  minor: [0, 2, 3, 5, 7, 8, 10],         // D natural minor (Scream)
  harmonicMinor: [0, 2, 3, 5, 7, 8, 11], // Gothic Nosferatu minor
};

// Map diatonic degree (0..6) cleanly onto 5-tone or 7-tone scales while preserving
// melodic contour and avoiding awkward clumping.
const PENT_MAP = [0, 1, 2, 2, 3, 4, 4]; // 0->0, 1->1, 2->2, 3->2(or 3), 4->3, 5->4, 6->4

export function degreeToMidi(deg, oct = 0, scaleKey = 'major', tonicMidi = TONIC_MIDI) {
  const scale = SCALES[scaleKey] || SCALES.major;
  let sIdx;
  let extraOct = 0;

  if (scale.length === 5) {
    const wrapped = ((deg % 7) + 7) % 7;
    extraOct = Math.floor(deg / 7);
    sIdx = PENT_MAP[wrapped];
  } else {
    sIdx = ((deg % scale.length) + scale.length) % scale.length;
    extraOct = Math.floor(deg / scale.length);
  }
  return tonicMidi + (oct + extraOct) * 12 + scale[sIdx];
}

// ─── The Original Main Motif ("The Pelican Stride") ─────────────────────────
// Exactly 3 bars (12 beats = 6.0s at 120 BPM).
// Bar 0 (0..4): Buoyant pedaling leap into the era (I: Dmaj7)
// Bar 1 (4..8): Playful call & crest matching the era's gag (vi -> IV: Bm7 -> Gmaj7)
// Bar 2 (8..12): Descending skip & dominant turnaround driving into the crossing bell (ii -> V7: Em7 -> A7)
export const MAIN_MOTIF = [
  // Bar 0: DA-da-da-da | da-da-DAA-da
  { beat: 0.0,  dur: 0.5,  deg: 0, oct: 1, vel: 1.00, accent: true }, // D5
  { beat: 0.5,  dur: 0.5,  deg: 5, oct: 0, vel: 0.80 },               // B4
  { beat: 1.0,  dur: 0.5,  deg: 4, oct: 0, vel: 0.88 },               // A4
  { beat: 1.5,  dur: 0.5,  deg: 2, oct: 0, vel: 0.78 },               // F#4
  { beat: 2.0,  dur: 0.5,  deg: 0, oct: 0, vel: 0.90, accent: true }, // D4
  { beat: 2.5,  dur: 0.5,  deg: 1, oct: 0, vel: 0.76 },               // E4
  { beat: 3.0,  dur: 0.75, deg: 2, oct: 0, vel: 0.92 },               // F#4
  { beat: 3.75, dur: 0.25, deg: 4, oct: 0, vel: 0.74 },               // A4

  // Bar 1: DAAA-da da-da | da-da DAAA
  { beat: 4.0,  dur: 0.75, deg: 5, oct: 0, vel: 0.96, accent: true }, // B4
  { beat: 4.75, dur: 0.25, deg: 0, oct: 1, vel: 0.78 },               // D5
  { beat: 5.0,  dur: 0.5,  deg: 5, oct: 0, vel: 0.84 },               // B4
  { beat: 5.5,  dur: 0.5,  deg: 4, oct: 0, vel: 0.76 },               // A4
  { beat: 6.0,  dur: 0.5,  deg: 3, oct: 0, vel: 0.88, accent: true }, // G4 (or 3rd/5th in pent)
  { beat: 6.5,  dur: 0.5,  deg: 4, oct: 0, vel: 0.80 },               // A4
  { beat: 7.0,  dur: 1.0,  deg: 0, oct: 1, vel: 0.98 },               // D5

  // Bar 2: da-da-da-da | da-da-da-DA -> lands cleanly on D5 of next bar!
  { beat: 8.0,  dur: 0.5,  deg: 1, oct: 1, vel: 0.90, accent: true }, // E5
  { beat: 8.5,  dur: 0.5,  deg: 0, oct: 1, vel: 0.82 },               // D5
  { beat: 9.0,  dur: 0.5,  deg: 5, oct: 0, vel: 0.86 },               // B4
  { beat: 9.5,  dur: 0.5,  deg: 4, oct: 0, vel: 0.78 },               // A4
  { beat: 10.0, dur: 0.5,  deg: 2, oct: 0, vel: 0.88, accent: true }, // F#4
  { beat: 10.5, dur: 0.5,  deg: 4, oct: 0, vel: 0.82 },               // A4
  { beat: 11.0, dur: 0.5,  deg: 1, oct: 0, vel: 0.86 },               // E4
  { beat: 11.5, dur: 0.5,  deg: 4, oct: 0, vel: 0.96 },               // A4 (pickup into D5!)
];

// Sparse meditative contour derived from the main motif (for Song guqin & Bada xiao).
export const SPARSE_MOTIF = [
  { beat: 0.0,  dur: 1.9, deg: 0, oct: 1, vel: 0.95, accent: true },
  { beat: 2.0,  dur: 1.8, deg: 4, oct: 0, vel: 0.78 },
  { beat: 4.5,  dur: 1.5, deg: 5, oct: 0, vel: 0.82 },
  { beat: 6.5,  dur: 1.5, deg: 0, oct: 1, vel: 0.90 },
  { beat: 8.5,  dur: 1.5, deg: 4, oct: 0, vel: 0.72 },
  { beat: 10.5, dur: 1.5, deg: 1, oct: 0, vel: 0.76 },
];

// 3-bar chord progression (in diatonic degrees of the era's scale, plus bass oct)
export const CHORD_PROGRESSION = [
  { beat: 0,  dur: 4, name: 'I',   rootDeg: 0, tones: [0, 2, 4, 6] }, // Dmaj7
  { beat: 4,  dur: 2, name: 'vi',  rootDeg: 5, tones: [5, 7, 9, 11] }, // Bm7
  { beat: 6,  dur: 2, name: 'IV',  rootDeg: 3, tones: [3, 5, 7, 9] },  // Gmaj7
  { beat: 8,  dur: 2, name: 'ii',  rootDeg: 1, tones: [1, 3, 5, 7] },  // Em7
  { beat: 10, dur: 2, name: 'V7',  rootDeg: 4, tones: [4, 6, 8, 10] }, // A7
];

// Concrete lush 80s mallsoft jazz voicings relative to tonic F#4 (MIDI 66):
// F#maj7 -> D#m9 -> Bmaj9 -> G#m9 -> C#9 (+ bar 3 turnaround F#maj9 -> C#9)
export const VAPORWAVE_EXACT_CHORDS = [
  { beat: 0,  dur: 4, bass: -24, notes: [-5, 0, 4, 7, 11] },    // F#maj7 (bass F#2)
  { beat: 4,  dur: 2, bass: -27, notes: [-3, 0, 4, 7, 11] },    // D#m9   (bass D#2)
  { beat: 6,  dur: 2, bass: -19, notes: [-7, -3, 0, 4, 7] },    // Bmaj9  (bass B2)
  { beat: 8,  dur: 2, bass: -22, notes: [-10, -7, -3, 0, 4] },  // G#m9   (bass G#2)
  { beat: 10, dur: 2, bass: -29, notes: [-5, -1, 2, 5, 9] },    // C#9    (bass C#2)
  { beat: 12, dur: 2, bass: -24, notes: [0, 4, 7, 11, 14] },    // F#maj9 (bass F#2)
  { beat: 14, dur: 2, bass: -29, notes: [-5, -1, 2, 5, 9] },    // C#9    (bass C#2)
];

// Concrete Vaporwave FM sax line (playful jazzy variation of MAIN_MOTIF in F# major)
export const VAPORWAVE_SAX_LINE = [
  { beat: 0.0,  dur: 0.65, semi: 12, vel: 0.90 }, // F#5
  { beat: 0.75, dur: 0.35, semi: 9,  vel: 0.76 }, // D#5
  { beat: 1.0,  dur: 0.50, semi: 7,  vel: 0.84 }, // C#5
  { beat: 1.5,  dur: 0.45, semi: 4,  vel: 0.76 }, // A#4
  { beat: 2.0,  dur: 0.50, semi: 0,  vel: 0.82 }, // F#4
  { beat: 2.5,  dur: 0.50, semi: 2,  vel: 0.74 }, // G#4
  { beat: 3.0,  dur: 0.70, semi: 4,  vel: 0.86 }, // A#4
  { beat: 3.75, dur: 0.25, semi: 7,  vel: 0.74 }, // C#5

  { beat: 4.0,  dur: 0.75, semi: 9,  vel: 0.92 }, // D#5
  { beat: 4.75, dur: 0.25, semi: 12, vel: 0.78 }, // F#5
  { beat: 5.0,  dur: 0.50, semi: 9,  vel: 0.84 }, // D#5
  { beat: 5.5,  dur: 0.50, semi: 7,  vel: 0.78 }, // C#5
  { beat: 6.0,  dur: 0.45, semi: 5,  vel: 0.80 }, // B4
  { beat: 6.5,  dur: 0.50, semi: 7,  vel: 0.84 }, // C#5
  { beat: 7.0,  dur: 0.95, semi: 12, vel: 0.94 }, // F#5

  { beat: 8.0,  dur: 0.50, semi: 14, vel: 0.88 }, // G#5
  { beat: 8.5,  dur: 0.50, semi: 12, vel: 0.80 }, // F#5
  { beat: 9.0,  dur: 0.50, semi: 9,  vel: 0.84 }, // D#5
  { beat: 9.5,  dur: 0.50, semi: 7,  vel: 0.76 }, // C#5
  { beat: 10.0, dur: 0.50, semi: 4,  vel: 0.86 }, // A#4
  { beat: 10.5, dur: 0.50, semi: 7,  vel: 0.80 }, // C#5
  { beat: 11.0, dur: 0.50, semi: 2,  vel: 0.84 }, // G#4
  { beat: 11.5, dur: 0.50, semi: 7,  vel: 0.92 }, // C#5

  { beat: 12.0, dur: 1.6,  semi: 12, vel: 0.90 }, // F#5 lush hold
  { beat: 14.0, dur: 0.8,  semi: 11, vel: 0.80 }, // F5 -> E? (major 7 sheen)
  { beat: 15.0, dur: 0.9,  semi: 7,  vel: 0.78 }, // C#5
];

/**
 * Resolve motif note events for a given era scale and octave shift.
 */
export function getMotifNotes(scaleKey = 'major', opts = {}) {
  const source = opts.sparse ? SPARSE_MOTIF : MAIN_MOTIF;
  const octaveShift = opts.octaveShift ?? 0;
  const tonicMidi = opts.tonicMidi ?? TONIC_MIDI;
  return source.map((n) => {
    const midi = degreeToMidi(n.deg, n.oct + octaveShift, scaleKey, tonicMidi);
    return {
      beat: n.beat,
      dur: n.dur,
      deg: n.deg,
      midi,
      freq: midiToFreq(midi),
      vel: n.vel,
      accent: Boolean(n.accent),
    };
  });
}

/**
 * Resolve 3-bar chord events for an era scale and octave shift.
 */
export function getChordEvents(scaleKey = 'major', opts = {}) {
  const octaveShift = opts.octaveShift ?? -1;
  const tonicMidi = opts.tonicMidi ?? TONIC_MIDI;
  return CHORD_PROGRESSION.map((c) => {
    const bassMidi = degreeToMidi(c.rootDeg, octaveShift - 1, scaleKey, tonicMidi);
    const notes = c.tones.map((deg) => {
      const m = degreeToMidi(deg, octaveShift, scaleKey, tonicMidi);
      return { midi: m, freq: midiToFreq(m) };
    });
    return {
      beat: c.beat,
      dur: c.dur,
      name: c.name,
      bassMidi,
      bassFreq: midiToFreq(bassMidi),
      notes,
    };
  });
}
