/**
 * audio/engine.js
 * Complete procedural Web Audio soundtrack & SFX engine for 《鹈鹕测试》.
 * Supports:
 *  - Real-time playback with lookahead scheduling & arbitrary seeking (`createAudioEngine`)
 *  - Live MediaStream output for WebM recording (`getMediaStream()`)
 *  - Deterministic offline rendering for frame-locked MP4 export (`renderOfflineAudio`)
 *
 * ZERO external audio files. ZERO Math.random().
 */

import {
  BEAT_SEC,
  BAR_SEC,
  INTRO_DUR,
  SCENE_DUR,
  SCENE_COUNT,
  TOTAL_DUR,
  VAPORWAVE_TAPE_RATE,
  getCrossingTimes,
  getMotifNotes,
  getChordEvents,
  createSeededNoiseBuffer,
  createLfsrNoiseBuffer,
  createDeterministicReverbIR,
  midiToFreq,
  TONIC_MIDI,
} from './melody.js';

import {
  getSoftSaturationCurve,
  playBicycleBell,
  playChainTick,
  playCameraShutter,
  playCelloNote,
  playLushString,
  playStringTremolo,
  playScreamScreech,
  playHandDrum,
  playBoneFlute,
  playVocalChant,
  playEgyptianHarp,
  playBianzhong,
  playPipaPluck,
  playPipaLunzhi,
  playGuqinHarmonic,
  playXiaoFlute,
  playDiziFlute,
  playMarketGong,
  playWoodblock,
  playOcarina,
  playTeponaztli,
  playSitar,
  playTabla,
  playGamelanMetal,
  playGamelanGong,
  playShamisen,
  playHyoshigi,
  playXylophone,
  playUprightBass,
  playBrushSnare,
  playSilentPiano,
  playPipeOrgan,
  playOscSine,
  playTubeHum,
  playChipPulse,
  playChipTriangle,
  playChipNoise,
  playCoinSFX,
  play1UpSFX,
  playMidiTone,
  playChatPopSFX,
  renderVaporwaveTapeBuffer,
  playPopKick,
  playPopClap,
  playPopHat,
  playModernPluck,
  playLikePopSFX,
  playMinimalPulse,
  playCleanPiano,
} from './instruments.js';

const EPS = 0.0001;
const VAPORWAVE_SCENE_INDEX = 19;
const VAPORWAVE_T0 = INTRO_DUR + (VAPORWAVE_SCENE_INDEX - 1) * SCENE_DUR; // 113.0
const VAPORWAVE_T1 = VAPORWAVE_T0 + SCENE_DUR; // 119.0
const OUTRO_T0 = INTRO_DUR + SCENE_COUNT * SCENE_DUR; // 131.0

// ─── Shared graph & asset builders ───────────────────────────────────────────

function createContextAssets(ctx, vaporwaveBuf = null) {
  const hallIR = createDeterministicReverbIR(ctx, 2.3, 2.8, 'pelican_hall', {
    preDelaySec: 0.015,
    lpAlpha: 0.36,
  });
  const cavernIR = createDeterministicReverbIR(ctx, 4.0, 2.2, 'pelican_vw_lush', {
    preDelaySec: 0.022,
    lpAlpha: 0.28,
  });
  const whiteNoise = createSeededNoiseBuffer(ctx, 2.5, 'pelican_white', 'white');
  const pinkNoise = createSeededNoiseBuffer(ctx, 2.5, 'pelican_pink', 'pink');
  const lfsrSnare = createLfsrNoiseBuffer(ctx, 0.35, Math.max(2, Math.round((ctx.sampleRate || 48000) / 14000)), 0x4b1d, false);
  const lfsrHat = createLfsrNoiseBuffer(ctx, 0.16, Math.max(2, Math.round((ctx.sampleRate || 48000) / 24000)), 0x19e3, true);

  return {
    hallIR,
    cavernIR,
    whiteNoise,
    pinkNoise,
    lfsrSnare,
    lfsrHat,
    vaporwaveBuf,
  };
}

// Per-era loudness trim derived from real Chromium 48 kHz RMS measurements
// so every era hits a cohesive broadcast sweet spot (~0.10-0.14 RMS, peak < 0.85).
const ERA_GAIN = {
  intro: 0.74,
  1: 0.90,  2: 1.45,  3: 1.15,  4: 1.95,  5: 1.05,  6: 0.95,  7: 0.76,
  8: 1.65,  9: 0.82, 10: 1.48, 11: 2.05, 12: 0.88, 13: 0.86, 14: 1.48,
  15: 1.52, 16: 0.74, 17: 0.78, 18: 2.15, 19: 0.92, 20: 1.15, 21: 1.48,
  outro: 1.15,
};

function buildMasterBuses(ctx, assets, sessionDest) {
  const dryBus = ctx.createGain();
  dryBus.gain.setValueAtTime(1.0, 0);
  dryBus.connect(sessionDest);

  const verbSend = ctx.createGain();
  verbSend.gain.setValueAtTime(1.0, 0);
  const hallConv = ctx.createConvolver();
  hallConv.buffer = assets.hallIR;
  const verbOut = ctx.createGain();
  verbOut.gain.setValueAtTime(0.32, 0);
  verbSend.connect(hallConv);
  hallConv.connect(verbOut);
  verbOut.connect(sessionDest);

  const wideVerbSend = ctx.createGain();
  wideVerbSend.gain.setValueAtTime(1.0, 0);
  const wideConv = ctx.createConvolver();
  wideConv.buffer = assets.cavernIR;
  const wideOut = ctx.createGain();
  wideOut.gain.setValueAtTime(0.62, 0);
  wideVerbSend.connect(wideConv);
  wideConv.connect(wideOut);
  wideOut.connect(sessionDest);

  // Utility to make a mixed dry+reverb target node inline (with optional trim gain)
  function mixNode(dryLvl = 1.0, hallLvl = 0.0, wideLvl = 0.0, trim = 1.0) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(trim, 0);
    if (dryLvl > 0) {
      const dg = ctx.createGain();
      dg.gain.setValueAtTime(dryLvl, 0);
      g.connect(dg);
      dg.connect(dryBus);
    }
    if (hallLvl > 0) {
      const hg = ctx.createGain();
      hg.gain.setValueAtTime(hallLvl, 0);
      g.connect(hg);
      hg.connect(verbSend);
    }
    if (wideLvl > 0) {
      const wg = ctx.createGain();
      wg.gain.setValueAtTime(wideLvl, 0);
      g.connect(wg);
      wg.connect(wideVerbSend);
    }
    return g;
  }

  return { dryBus, verbSend, wideVerbSend, mixNode };
}

function buildMasterOutputChain(ctx) {
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.setValueAtTime(28, 0);

  const sat = ctx.createWaveShaper();
  sat.curve = getSoftSaturationCurve(1.25);

  const comp = ctx.createDynamicsCompressor();
  comp.threshold.setValueAtTime(-12, 0);
  comp.knee.setValueAtTime(16, 0);
  comp.ratio.setValueAtTime(3.2, 0);
  comp.attack.setValueAtTime(0.008, 0);
  comp.release.setValueAtTime(0.18, 0);

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.86, 0);

  hp.connect(sat);
  sat.connect(comp);
  comp.connect(masterGain);

  return { input: hp, output: masterGain };
}

// ─── Unified Timeline Event Scheduler ────────────────────────────────────────

/**
 * Pure helper mapping Vaporwave film-local time [0..6] -> source tape offset in seconds.
 * Entry (0..0.38s) ramps playbackRate linearly 1.0 -> 0.7937 (avg 0.89685).
 * Stutter gag (2.00..3.00s) loops the half-beat slice [2.00..2.25) 4 times total.
 * Normal playback resumes at 3.00s, and exit (5.60..6.00s) speeds 0.7937 -> 1.0.
 */
function vaporwaveTapeOffsetAt(localSec) {
  const R = VAPORWAVE_TAPE_RATE;
  const entryDur = 0.38;
  const entryEndSrc = entryDur * (1.0 + R) * 0.5;
  if (localSec <= entryDur) {
    // Integral of linear ramp 1 + (R-1)*(x/entryDur)
    return localSec + ((R - 1) * localSec * localSec) / (2 * entryDur);
  }
  if (localSec < 2.25) {
    return entryEndSrc + (localSec - entryDur) * R;
  }
  if (localSec < 3.0) {
    // 4× half-beat stutter loop of slice starting at local 2.00s
    const sliceStartSrc = entryEndSrc + (2.0 - entryDur) * R;
    const posInSlice = (localSec - 2.0) % 0.25;
    return sliceStartSrc + posInSlice * R;
  }
  const exitStart = 5.6;
  // Rejoin seamlessly at the linear position of local=3.0 (gives musical continuity!)
  if (localSec <= exitStart) {
    return entryEndSrc + (localSec - entryDur) * R;
  }
  const exitStartSrc = entryEndSrc + (exitStart - entryDur) * R;
  const dt = localSec - exitStart;
  const exitDur = SCENE_DUR - exitStart;
  return exitStartSrc + dt * R + ((1.0 - R) * dt * dt) / (2 * exitDur);
}

/**
 * Schedule each Vaporwave tape segment EXACTLY ONCE (not sliced per lookahead tick!)
 * so real-time playback and OfflineAudioContext rendering sound 100% seamless & identical.
 *  - Segment 0 (0.00..2.25s): entry tape slowdown (1.0 -> 0.7937×) + main groove
 *  - Segment 1..3 (2.25..3.00s): 3 stutter repeats of the [2.00..2.25) half-beat slice (4× total)
 *  - Segment 4 (3.00..6.00s): resume normal 0.7937× groove + exit speedup (5.60..6.00s: 0.7937 -> 1.0×)
 */
function scheduleVaporwaveSlice(ctx, buses, assets, winStart, winEnd, toAudioTime, isFirstSlice) {
  if (winEnd <= VAPORWAVE_T0 || winStart >= VAPORWAVE_T1) return;
  const buf = assets.vaporwaveBuf;
  if (!buf) return;

  const segDefs = [
    { l0: 0.0,  l1: 2.25, mode: 'entry_main' },
    { l0: 2.25, l1: 2.50, mode: 'stutter', sliceFrom: 2.0 },
    { l0: 2.50, l1: 2.75, mode: 'stutter', sliceFrom: 2.0 },
    { l0: 2.75, l1: 3.00, mode: 'stutter', sliceFrom: 2.0 },
    { l0: 3.00, l1: 6.00, mode: 'resume_exit' },
  ];

  const lWin0 = Math.max(0, winStart - VAPORWAVE_T0);
  const lWin1 = Math.min(SCENE_DUR, winEnd - VAPORWAVE_T0);
  const hitLocal = (lt) => lt >= lWin0 && lt < lWin1;

  // Schedule single continuous hiss floor across remaining Vaporwave duration
  const triggerHiss = hitLocal(0.0) || (isFirstSlice && lWin0 > 0 && lWin0 < SCENE_DUR);
  const activeSegs = segDefs.filter(
    (seg) => hitLocal(seg.l0) || (isFirstSlice && lWin0 > seg.l0 && lWin0 < seg.l1)
  );
  if (!triggerHiss && activeSegs.length === 0) return;

  const refA0 = Math.max(0, toAudioTime(VAPORWAVE_T0 + lWin0));
  const tapeIn = ctx.createGain();
  tapeIn.gain.setValueAtTime(1.0, refA0);

  // ~3.9 kHz lowpass makes highs warm, muffled, and mallsoft
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(3900, refA0);
  lp.Q.setValueAtTime(0.85, refA0);

  // High wet reverb mix (dry 0.42 + wide 4.0s lush hall 0.78)
  const vwMix = buses.mixNode(0.42, 0.14, 0.78, ERA_GAIN[19]);
  tapeIn.connect(lp);
  lp.connect(vwMix);

  if (triggerHiss && assets.pinkNoise) {
    const hissStartLocal = isFirstSlice ? lWin0 : 0;
    const hA0 = Math.max(0, toAudioTime(VAPORWAVE_T0 + hissStartLocal));
    const hA1 = Math.max(hA0 + 0.05, toAudioTime(VAPORWAVE_T1));
    const hiss = ctx.createBufferSource();
    hiss.buffer = assets.pinkNoise;
    hiss.loop = true;
    const hbp = ctx.createBiquadFilter();
    hbp.type = 'bandpass';
    hbp.frequency.setValueAtTime(4200, hA0);
    hbp.Q.setValueAtTime(0.9, hA0);
    const hg = ctx.createGain();
    hg.gain.setValueAtTime(EPS, hA0);
    hg.gain.linearRampToValueAtTime(0.015, hA0 + 0.06);
    hg.gain.setValueAtTime(0.015, Math.max(hA0 + 0.07, hA1 - 0.06));
    hg.gain.exponentialRampToValueAtTime(EPS, hA1);
    hiss.connect(hbp);
    hbp.connect(hg);
    hg.connect(buses.dryBus);
    hiss.start(hA0, (hissStartLocal * 0.37) % Math.max(0.2, assets.pinkNoise.duration - 0.1));
    hiss.stop(hA1 + 0.02);
  }

  for (const seg of activeSegs) {
    const s0 = isFirstSlice ? Math.max(seg.l0, lWin0) : seg.l0;
    const s1 = seg.l1;
    if (s1 <= s0 + 0.002) continue;

    const aStart = Math.max(0, toAudioTime(VAPORWAVE_T0 + s0));
    const playDur = s1 - s0;

    let srcOffset;
    if (seg.mode === 'stutter') {
      const sliceBase = vaporwaveTapeOffsetAt(seg.sliceFrom);
      srcOffset = sliceBase + (s0 - seg.l0) * VAPORWAVE_TAPE_RATE;
    } else {
      srcOffset = vaporwaveTapeOffsetAt(s0);
    }

    if (srcOffset >= buf.duration - 0.02) continue;

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const sg = ctx.createGain();
    sg.gain.setValueAtTime(EPS, aStart);
    sg.gain.linearRampToValueAtTime(0.92, aStart + Math.min(0.008, playDur * 0.15));
    sg.gain.setValueAtTime(0.92, Math.max(aStart + 0.01, aStart + playDur - 0.012));
    sg.gain.linearRampToValueAtTime(EPS, aStart + playDur);

    // Rate automation: entry slowdown -> steady 0.7937× -> exit speedup!
    if (seg.mode === 'entry_main') {
      const entryDur = 0.38;
      if (s0 < entryDur) {
        const startRate = 1.0 + (VAPORWAVE_TAPE_RATE - 1.0) * (s0 / entryDur);
        src.playbackRate.setValueAtTime(startRate, aStart);
        src.playbackRate.linearRampToValueAtTime(VAPORWAVE_TAPE_RATE, toAudioTime(VAPORWAVE_T0 + entryDur));
      } else {
        src.playbackRate.setValueAtTime(VAPORWAVE_TAPE_RATE, aStart);
      }
    } else if (seg.mode === 'resume_exit') {
      const exitStart = 5.6;
      if (s0 < exitStart) {
        src.playbackRate.setValueAtTime(VAPORWAVE_TAPE_RATE, aStart);
        src.playbackRate.setValueAtTime(VAPORWAVE_TAPE_RATE, toAudioTime(VAPORWAVE_T0 + exitStart));
        src.playbackRate.linearRampToValueAtTime(1.0, aStart + playDur);
      } else {
        const startRate = VAPORWAVE_TAPE_RATE + (1.0 - VAPORWAVE_TAPE_RATE) * ((s0 - exitStart) / (SCENE_DUR - exitStart));
        src.playbackRate.setValueAtTime(startRate, aStart);
        src.playbackRate.linearRampToValueAtTime(1.0, aStart + playDur);
      }
    } else {
      src.playbackRate.setValueAtTime(VAPORWAVE_TAPE_RATE, aStart);
    }

    // Slow ~0.52 Hz wow/flutter LFO gently modulating detune (±14 cents)
    if (src.detune) {
      const wowLfo = ctx.createOscillator();
      wowLfo.type = 'sine';
      wowLfo.frequency.setValueAtTime(0.52, aStart);
      const wowDepth = ctx.createGain();
      wowDepth.gain.setValueAtTime(14, aStart); // cents
      wowLfo.connect(wowDepth);
      wowDepth.connect(src.detune);
      wowLfo.start(aStart);
      wowLfo.stop(aStart + playDur + 0.03);
    }

    src.connect(sg);
    sg.connect(tapeIn);
    src.start(aStart, Math.max(0, srcOffset), Math.min(buf.duration - srcOffset, playDur * 1.15 + 0.04));
    src.stop(aStart + playDur + 0.02);
  }
}

/**
 * Schedule discrete events across [winStart, winEnd) using exact shared timeline constants.
 */
function scheduleRange(ctx, buses, assets, winStart, winEnd, startAudioTime, baseGlobalT, opts = {}) {
  const isFirstSlice = Boolean(opts.isFirstSlice);
  const toAudioTime = (t) => startAudioTime + (t - baseGlobalT);

  const hit = (t) => t >= winStart && t < winEnd;

  // ── 1. All 22 frame crossing bicycle bells ("ding-ding!") ─────────────────
  const crossings = getCrossingTimes(); // [5, 11, 17, ..., 125, 131]
  for (let i = 0; i < crossings.length; i++) {
    const ct = crossings[i];
    if (hit(ct)) {
      playBicycleBell(ctx, buses.mixNode(0.95, 0.28), toAudioTime(ct), 0.72, true, assets.whiteNoise);
    }
  }

  // ── 2. Intro (0..5s) ──────────────────────────────────────────────────────
  if (winStart < INTRO_DUR && winEnd > 0) {
    const introPedal = [
      { t: 0.0, freq: midiToFreq(38), dur: 2.55, vel: 0.65 }, // D2 solemn documentary bass
      { t: 0.0, freq: midiToFreq(45), dur: 2.55, vel: 0.42 }, // A2 open fifth
      { t: 2.5, freq: midiToFreq(47), dur: 1.45, vel: 0.72 }, // B2 dramatic subtitle hit!
      { t: 3.9, freq: midiToFreq(45), dur: 1.20, vel: 0.76 }, // A2 dominant lift into scene 1
    ];
    const introCelloDest = buses.mixNode(0.88, 0.44, 0, ERA_GAIN.intro);
    for (const c of introPedal) {
      if (hit(c.t)) {
        playCelloNote(ctx, introCelloDest, toAudioTime(c.t), c.freq, c.dur, c.vel, {
          attack: 0.26,
          cutoff: 640,
        });
      }
    }
    // Delicate harp pulse teasing the motif & building to the strong beat at 2.5s / 3.0s
    const introHarp = [
      { t: 0.5, midi: 62, vel: 0.36 },
      { t: 1.0, midi: 69, vel: 0.40 },
      { t: 1.5, midi: 66, vel: 0.44 },
      { t: 2.0, midi: 74, vel: 0.48 },
      { t: 2.5, midi: 71, vel: 0.68 }, // hits Subtitle 2!
      { t: 3.0, midi: 74, vel: 0.74 }, // strong beat reinforcement!
      { t: 3.5, midi: 69, vel: 0.58 },
      { t: 4.0, midi: 66, vel: 0.62 },
      { t: 4.5, midi: 69, vel: 0.72 },
    ];
    const introHarpDest = buses.mixNode(0.85, 0.48, 0, ERA_GAIN.intro);
    for (const h of introHarp) {
      if (hit(h.t)) {
        playEgyptianHarp(ctx, introHarpDest, toAudioTime(h.t), midiToFreq(h.midi), 1.4, h.vel, assets.whiteNoise);
      }
    }
    for (let t = 0.25; t < 4.9; t += 0.5) {
      if (hit(t)) {
        playChainTick(ctx, buses.dryBus, toAudioTime(t), 0.14 + (t / 5) * 0.14, assets.whiteNoise, Math.round(t * 4));
      }
    }
  }

  // ── 3. Scenes 1..21 ───────────────────────────────────────────────────────
  for (let sceneIdx = 1; sceneIdx <= SCENE_COUNT; sceneIdx++) {
    const t0 = INTRO_DUR + (sceneIdx - 1) * SCENE_DUR;
    const t1 = t0 + SCENE_DUR;
    if (winEnd <= t0 || winStart >= t1) continue;

    // Subtle rhythmic freewheel / chain tick groove across cycling scenes
    // (quieted in lonely Bada 9 & replaced by tape bed in Vaporwave 19)
    if (sceneIdx !== 9 && sceneIdx !== 19) {
      const tickGain = sceneIdx === 13 ? 0.10 : sceneIdx === 5 ? 0.08 : 0.15;
      for (let b = 0; b < 12; b++) {
        const tt = t0 + b * BEAT_SEC + 0.25;
        if (hit(tt)) {
          playChainTick(ctx, buses.dryBus, toAudioTime(tt), tickGain, assets.whiteNoise, sceneIdx * 31 + b);
        }
      }
    }

    scheduleScene(ctx, buses, assets, sceneIdx, t0, winStart, winEnd, toAudioTime, hit, isFirstSlice);
  }

  // ── 4. Outro (131..143s, 6 bars = 12s) ────────────────────────────────────
  if (winEnd > OUTRO_T0 && winStart < TOTAL_DUR) {
    scheduleOutro(ctx, buses, assets, OUTRO_T0, winStart, winEnd, toAudioTime, hit);
  }
}

function scheduleScene(ctx, buses, assets, idx, t0, winStart, winEnd, toAudioTime, hit, isFirstSlice) {
  const t1 = t0 + SCENE_DUR;
  const g = ERA_GAIN[idx] ?? 1.0;
  const N = assets.whiteNoise;
  const motif = (scale, opts) => getMotifNotes(scale, opts);
  const chords = (scale, opts) => getChordEvents(scale, opts);
  const eraMix = (dry, hall = 0, wide = 0) => buses.mixNode(dry, hall, wide, g);

  switch (idx) {
    case 1: { // Sahara: primitive hand drums + bone flute + formant chant drone
      const destDry = eraMix(0.95, 0.24);
      const destFlute = eraMix(0.88, 0.42);
      const drumPattern = [
        [0, 'bass', 0.92], [0.75, 'tone', 0.56], [1.0, 'slap', 0.62], [1.5, 'bass', 0.72],
        [2.0, 'bass', 0.88], [2.5, 'tone', 0.62], [3.0, 'slap', 0.72], [3.5, 'tone', 0.58],
      ];
      for (let bar = 0; bar < 3; bar++) {
        for (const [bOff, stroke, v] of drumPattern) {
          const tt = t0 + (bar * 4 + bOff) * BEAT_SEC;
          if (hit(tt)) playHandDrum(ctx, destDry, toAudioTime(tt), stroke, v, N, bar * 17 + bOff * 4);
        }
        const ct = t0 + bar * BAR_SEC;
        if (hit(ct)) {
          playVocalChant(ctx, eraMix(0.75, 0.50), toAudioTime(ct), midiToFreq(bar === 1 ? 43 : 38), BAR_SEC * 0.96, 0.55, bar === 1 ? 'ah' : 'oh');
        }
      }
      for (const n of motif('minorPent')) {
        const tt = t0 + n.beat * BEAT_SEC;
        if (hit(tt)) playBoneFlute(ctx, destFlute, toAudioTime(tt), n.freq, n.dur * BEAT_SEC * 0.92, n.vel * 0.82, N);
      }
      break;
    }

    case 2: { // Egypt: plucked Egyptian pentatonic harp
      const dest = eraMix(0.88, 0.40);
      for (const n of motif('egyptian')) {
        const tt = t0 + n.beat * BEAT_SEC;
        // Brief dramatic pose-hold accent during bar 2 (local ~2.0..2.5s)
        const durMul = (n.beat >= 4.0 && n.beat < 4.5) ? 1.5 : 1.05;
        if (hit(tt)) playEgyptianHarp(ctx, dest, toAudioTime(tt), n.freq, Math.max(0.55, n.dur * BEAT_SEC * durMul), n.vel * 0.88, N);
      }
      for (const c of chords('egyptian', { octaveShift: -1 })) {
        const ct = t0 + c.beat * BEAT_SEC;
        if (hit(ct)) playEgyptianHarp(ctx, dest, toAudioTime(ct), c.bassFreq * 2, 1.8, 0.58, N);
        c.notes.slice(0, 3).forEach((cn, i) => {
          const at = ct + (i + 1) * 0.25;
          if (hit(at)) playEgyptianHarp(ctx, dest, toAudioTime(at), cn.freq, 1.2, 0.36, N);
        });
      }
      break;
    }

    case 3: { // Han: resonant bronze bianzhong chimes
      const dest = eraMix(0.82, 0.55);
      for (const n of motif('pentatonic', { octaveShift: 0 })) {
        const tt = t0 + n.beat * BEAT_SEC;
        if (hit(tt)) playBianzhong(ctx, dest, toAudioTime(tt), n.freq, Math.max(1.5, n.dur * BEAT_SEC * 2.2), n.vel * 0.78, N);
      }
      for (let bar = 0; bar < 3; bar++) {
        const ct = t0 + bar * BAR_SEC;
        const bassMidi = bar === 0 ? 50 : bar === 1 ? 47 : 45;
        if (hit(ct)) playBianzhong(ctx, dest, toAudioTime(ct), midiToFreq(bassMidi), 3.1, 0.82, N);
      }
      break;
    }

    case 4: { // Tang: bright Tang pipa with lunzhi tremolo
      const dest = eraMix(0.92, 0.34);
      for (const n of motif('pentatonic')) {
        const tt = t0 + n.beat * BEAT_SEC;
        if (hit(tt)) {
          if (n.dur >= 0.75) {
            playPipaLunzhi(ctx, dest, toAudioTime(tt), n.freq, n.dur * BEAT_SEC, n.vel * 0.90, N);
          } else {
            playPipaPluck(ctx, dest, toAudioTime(tt), n.freq, Math.max(0.32, n.dur * BEAT_SEC * 1.3), n.vel * 0.85, N);
          }
        }
      }
      for (const c of chords('pentatonic', { octaveShift: -1 })) {
        for (let off = 0; off < c.dur; off += 1.0) {
          const tt = t0 + (c.beat + off) * BEAT_SEC;
          if (hit(tt)) playPipaPluck(ctx, dest, toAudioTime(tt), c.bassFreq * 2, 0.65, off === 0 ? 0.52 : 0.36, N);
        }
      }
      break;
    }

    case 5: { // Song: delicate guqin harmonics + distant xiao flute
      const dest = eraMix(0.75, 0.65, 0.35);
      for (const n of motif('pentatonic', { sparse: true })) {
        const tt = t0 + n.beat * BEAT_SEC;
        if (hit(tt)) playGuqinHarmonic(ctx, dest, toAudioTime(tt), n.freq, 2.7, n.vel * 0.88, N);
      }
      const xiaoPhrase = [
        [1.0, 5, 0, 1.8],
        [4.0, 4, 0, 2.2],
        [7.5, 2, 0, 2.0],
        [10.0, 0, 0, 1.9],
      ];
      for (const [b, deg, oct, durB] of xiaoPhrase) {
        const tt = t0 + b * BEAT_SEC;
        if (hit(tt)) {
          const f = midiToFreq([50, 52, 54, 54, 57, 59, 59][deg] + 12 + oct * 12);
          playXiaoFlute(ctx, dest, toAudioTime(tt), f, durB * BEAT_SEC, 0.62, N, false);
        }
      }
      break;
    }

    case 6: { // Qingming: lively bamboo dizi + brass gong + market woodblocks
      const dest = eraMix(0.92, 0.28);
      for (const n of motif('pentatonic', { octaveShift: 0 })) {
        const tt = t0 + n.beat * BEAT_SEC;
        if (hit(tt)) playDiziFlute(ctx, dest, toAudioTime(tt), n.freq, n.dur * BEAT_SEC * 0.88, n.vel * 0.84, N);
      }
      // Crisp market gong on bar downbeats + upbeat offbeats
      for (const gb of [0, 4, 8]) {
        const tt = t0 + gb * BEAT_SEC;
        if (hit(tt)) playMarketGong(ctx, dest, toAudioTime(tt), gb === 0 ? 235 : 272, 1.5, gb === 0 ? 0.66 : 0.45, N);
      }
      for (let b = 0; b < 12; b++) {
        const tt = t0 + b * BEAT_SEC;
        if (hit(tt)) playWoodblock(ctx, dest, toAudioTime(tt), b % 2 === 0 ? 960 : 1240, b % 4 === 0 ? 0.72 : 0.48, N);
        const h2 = tt + 0.25;
        if (b % 2 === 1 && hit(h2)) playWoodblock(ctx, dest, toAudioTime(h2), 1460, 0.36, N);
      }
      break;
    }

    case 7: { // Maya: airy clay ocarina + hollow teponaztli wood drum
      const destOca = eraMix(0.84, 0.48);
      const destDrum = eraMix(0.94, 0.25);
      for (const n of motif('minorPent')) {
        const tt = t0 + n.beat * BEAT_SEC;
        if (hit(tt)) playOcarina(ctx, destOca, toAudioTime(tt), n.freq, Math.max(0.28, n.dur * BEAT_SEC * 0.94), n.vel * 0.86, N);
      }
      const logSeq = [[0, 196], [1, 261.63], [1.5, 196], [2, 233.08], [3, 196], [3.5, 293.66]];
      for (let bar = 0; bar < 3; bar++) {
        for (const [bOff, f] of logSeq) {
          const tt = t0 + (bar * 4 + bOff) * BEAT_SEC;
          if (hit(tt)) playTeponaztli(ctx, destDrum, toAudioTime(tt), f, bOff === 0 ? 0.82 : 0.56, N);
        }
      }
      break;
    }

    case 8: { // Mughal: ornate buzzing sitar + tuned tabla strokes + Sa drone
      const dest = eraMix(0.90, 0.36);
      const notes = motif('raga');
      notes.forEach((n, i) => {
        const tt = t0 + n.beat * BEAT_SEC;
        if (hit(tt)) {
          const bend = n.accent ? (i % 2 === 0 ? 2 : -1) : 0;
          playSitar(ctx, dest, toAudioTime(tt), n.freq, Math.max(0.32, n.dur * BEAT_SEC * 1.2), n.vel * 0.86, N, bend);
        }
      });
      // Tanpura/Sa low drone on each bar downbeat
      for (let bar = 0; bar < 3; bar++) {
        const tt = t0 + bar * BAR_SEC;
        if (hit(tt)) playSitar(ctx, dest, toAudioTime(tt), midiToFreq(38), 2.1, 0.42, N, 0);
      }
      const tintal = ['dha', 'dhin', 'dhin', 'dha', 'dha', 'tin', 'tin', 'ka'];
      for (let b = 0; b < 12; b++) {
        const tt = t0 + b * BEAT_SEC;
        if (hit(tt)) playTabla(ctx, dest, toAudioTime(tt), tintal[b % tintal.length], b % 4 === 0 ? 0.82 : 0.62, N);
        if (b % 2 === 1 && hit(tt + 0.25)) playTabla(ctx, dest, toAudioTime(tt + 0.25), 'ka', 0.35, N);
      }
      break;
    }

    case 9: { // Bada Shanren: lonely austere solo xiao + wide silence & reverb
      const dest = eraMix(0.76, 0.55, 0.52);
      const solo = [
        [0.0, 62, 2.3, 0.78], // D4
        [3.5, 65, 1.5, 0.66], // F4
        [6.5, 69, 2.1, 0.82], // A4
        [9.8, 67, 1.9, 0.68], // G4 -> silence into next crossing
      ];
      for (const [b, midi, durB, vel] of solo) {
        const tt = t0 + b * BEAT_SEC;
        if (hit(tt)) playXiaoFlute(ctx, dest, toAudioTime(tt), midiToFreq(midi), durB * BEAT_SEC, vel, N, true);
      }
      // Two solitary faint ink-drop guqin tones
      if (hit(t0 + 2.6)) playGuqinHarmonic(ctx, dest, toAudioTime(t0 + 2.6), midiToFreq(74), 2.5, 0.34, N);
      if (hit(t0 + 5.1)) playGuqinHarmonic(ctx, dest, toAudioTime(t0 + 5.1), midiToFreq(69), 2.1, 0.30, N);
      break;
    }

    case 10: { // Wayang Kulit: Javanese gamelan paired ombak metallophones + gong
      const dest = eraMix(0.88, 0.44);
      for (const n of motif('slendro')) {
        const tt = t0 + n.beat * BEAT_SEC;
        if (hit(tt)) playGamelanMetal(ctx, dest, toAudioTime(tt), n.freq, Math.max(0.85, n.dur * BEAT_SEC * 1.9), n.vel * 0.78);
      }
      // Faster interlocking peking counter-pattern
      const peking = [0, 2, 4, 5, 7, 9, 10, 11];
      for (let i = 0; i < 24; i++) {
        const tt = t0 + i * 0.25;
        if (hit(tt) && i % 2 === 1) {
          const deg = peking[i % peking.length];
          const f = midiToFreq(TONIC_MIDI + [0, 2.4, 4.8, 7.2, 9.6][deg % 5] + 12);
          playGamelanMetal(ctx, dest, toAudioTime(tt), f, 0.45, 0.28);
        }
      }
      if (hit(t0)) playGamelanGong(ctx, dest, toAudioTime(t0), 73.42, 3.6, 0.85);
      if (hit(t0 + 4.0)) playGamelanGong(ctx, dest, toAudioTime(t0 + 4.0), 73.42, 2.4, 0.70);
      break;
    }

    case 11: { // Ukiyo-e: crisp snappy shamisen + wooden hyoshigi clappers
      const dest = eraMix(0.95, 0.24);
      for (const n of motif('yo')) {
        const tt = t0 + n.beat * BEAT_SEC;
        if (hit(tt)) playShamisen(ctx, dest, toAudioTime(tt), n.freq, Math.max(0.28, n.dur * BEAT_SEC * 0.9), n.vel * 0.88, N);
      }
      for (const c of chords('yo', { octaveShift: -1 })) {
        const tt = t0 + c.beat * BEAT_SEC;
        if (hit(tt)) playShamisen(ctx, dest, toAudioTime(tt), c.bassFreq * 2, 0.52, 0.54, N);
      }
      for (const hb of [0, 3, 4, 7, 8, 10, 11]) {
        const tt = t0 + hb * BEAT_SEC;
        if (hit(tt)) playHyoshigi(ctx, dest, toAudioTime(tt), hb % 4 === 0 ? 0.75 : 0.48, N);
      }
      break;
    }

    case 12: { // Starry Night: warm swirling string arpeggios + rich cello pad
      const dest = eraMix(0.76, 0.55);
      for (const c of chords('major', { octaveShift: 0 })) {
        const ct = t0 + c.beat * BEAT_SEC;
        if (hit(ct)) {
          playCelloNote(ctx, dest, toAudioTime(ct), c.bassFreq, c.dur * BEAT_SEC * 0.98, 0.65, { cutoff: 620 });
          playCelloNote(ctx, dest, toAudioTime(ct), c.bassFreq * 1.5, c.dur * BEAT_SEC * 0.95, 0.36, { cutoff: 740 });
        }
        // Swirling 16th/8th-note harp-like string arpeggios matching spinning stars
        const steps = c.dur * 2;
        for (let s = 0; s < steps; s++) {
          const at = ct + s * 0.25;
          if (hit(at)) {
            const note = c.notes[s % c.notes.length];
            playLushString(ctx, dest, toAudioTime(at), note.freq, 0.42, 0.38, 1.0);
          }
        }
      }
      for (const n of motif('major')) {
        const tt = t0 + n.beat * BEAT_SEC;
        if (hit(tt)) playLushString(ctx, dest, toAudioTime(tt), n.freq, Math.max(0.28, n.dur * BEAT_SEC * 1.15), n.vel * 0.85, 1.25);
      }
      break;
    }

    case 13: { // Scream: anxious string tremolo + bar 2 dissonant screeching glissando!
      const dest = eraMix(0.84, 0.46);
      for (const n of motif('minor')) {
        const tt = t0 + n.beat * BEAT_SEC;
        // Drop melody briefly during the startled screech (local 2.0..3.6s -> beats 4.0..7.2)
        if (n.beat >= 4.0 && n.beat < 7.2) continue;
        if (hit(tt)) playStringTremolo(ctx, dest, toAudioTime(tt), n.freq, n.dur * BEAT_SEC * 1.05, n.vel * 0.86);
      }
      for (let bar = 0; bar < 3; bar++) {
        const ct = t0 + bar * BAR_SEC;
        const bass = bar === 1 ? 37 : bar === 2 ? 41 : 38; // D -> Db tritone unease!
        if (hit(ct)) playCelloNote(ctx, dest, toAudioTime(ct), midiToFreq(bass), BAR_SEC * 0.96, 0.62, { cutoff: 520 });
      }
      // Iconic bar 2 gag: sudden startled screech right at local = 2.05s!
      const screamAt = t0 + 2.05;
      if (hit(screamAt)) {
        playScreamScreech(ctx, eraMix(0.88, 0.45), toAudioTime(screamAt), 1.48, 0.88, N);
      }
      break;
    }

    case 14: { // Bauhaus: crisp xylophone + minimalist syncopated jazz bass & brush snare
      const dest = eraMix(0.95, 0.20);
      for (const n of motif('major')) {
        const tt = t0 + n.beat * BEAT_SEC;
        if (hit(tt)) {
          // Staccato "geometric disassembly" hits during bar 2 beats 4..6!
          const dMul = (n.beat >= 4 && n.beat < 6) ? 0.42 : 0.92;
          playXylophone(ctx, dest, toAudioTime(tt), n.freq, Math.max(0.12, n.dur * BEAT_SEC * dMul), n.vel * 0.90);
        }
      }
      const walk = [38, 42, 45, 47, 47, 45, 43, 40, 40, 43, 45, 49];
      for (let b = 0; b < 12; b++) {
        const tt = t0 + b * BEAT_SEC;
        if (hit(tt)) playUprightBass(ctx, dest, toAudioTime(tt), midiToFreq(walk[b]), 0.46, b % 4 === 0 ? 0.82 : 0.65);
        // Syncopated jazz brush taps & swishes
        if (hit(tt + (b % 2 === 1 ? 0 : 0.33))) {
          playBrushSnare(ctx, dest, toAudioTime(tt + (b % 2 === 1 ? 0 : 0.33)), b % 2 === 1 ? 0.68 : 0.38, N, b % 4 === 2);
        }
      }
      break;
    }

    case 15: { // Nosferatu: hurried silent-film upright piano + Gothic pipe organ drone
      const destPiano = eraMix(0.94, 0.26);
      const destOrgan = eraMix(0.75, 0.56);
      for (const n of motif('harmonicMinor')) {
        const tt = t0 + n.beat * BEAT_SEC;
        if (hit(tt)) playSilentPiano(ctx, destPiano, toAudioTime(tt), n.freq, n.dur * BEAT_SEC * 0.78, n.vel * 0.84, -8);
      }
      // Hurried silent-film ragtime/chase left-hand oom-pah bounce
      const organRoots = [38, 46, 45];
      for (let bar = 0; bar < 3; bar++) {
        const ct = t0 + bar * BAR_SEC;
        if (hit(ct)) {
          playPipeOrgan(ctx, destOrgan, toAudioTime(ct), midiToFreq(organRoots[bar]), BAR_SEC * 0.99, 0.58);
          playPipeOrgan(ctx, destOrgan, toAudioTime(ct), midiToFreq(organRoots[bar] + 7), BAR_SEC * 0.99, 0.34);
        }
        for (let b = 0; b < 4; b++) {
          const bt = ct + b * BEAT_SEC;
          if (hit(bt)) playSilentPiano(ctx, destPiano, toAudioTime(bt), midiToFreq(organRoots[bar] + (b % 2 === 0 ? 12 : 19)), 0.19, 0.52, -7);
          if (hit(bt + 0.25)) playSilentPiano(ctx, destPiano, toAudioTime(bt + 0.25), midiToFreq(organRoots[bar] + 15), 0.16, 0.36, -6);
        }
      }
      break;
    }

    case 16: { // Oscilloscope: pure CRT sine beeps + 60/120Hz hum + bar 2 Lissajous FM warp!
      const dest = eraMix(0.95, 0.12);
      if (hit(t0) || (isFirstSlice && winStart > t0 && winStart < t1)) {
        const startAt = Math.max(t0, winStart);
        playTubeHum(ctx, dest, toAudioTime(startAt), t1 - startAt, 0.22);
      }
      for (const n of motif('major')) {
        const tt = t0 + n.beat * BEAT_SEC;
        if (hit(tt)) {
          const inWarp = n.beat >= 4.0 && n.beat < 7.2; // local 2.0..3.6s!
          const warp = inWarp
            ? { modHz: 18 + (n.beat - 4) * 14, depthHz: n.freq * 0.65, pitchMul: n.beat % 1 === 0 ? 1.52 : 0.68 }
            : null;
          playOscSine(ctx, dest, toAudioTime(tt), n.freq, Math.max(0.16, n.dur * BEAT_SEC * 0.85), n.vel * 0.78, warp);
        }
      }
      // Subtle bass sine pulse on downbeats
      for (const c of chords('major', { octaveShift: -1 })) {
        const ct = t0 + c.beat * BEAT_SEC;
        if (hit(ct)) playOscSine(ctx, dest, toAudioTime(ct), c.bassFreq * 2, c.dur * BEAT_SEC * 0.85, 0.38, null);
      }
      break;
    }

    case 17: { // 8-bit Pixel: 4-channel Chiptune + original coin & 1UP SFX timed to bar 2 jump!
      const dest = eraMix(1.0, 0.0);
      // Channel 1: Pulse 25% lead
      for (const n of motif('major')) {
        const tt = t0 + n.beat * BEAT_SEC;
        if (hit(tt)) playChipPulse(ctx, dest, toAudioTime(tt), n.freq, n.dur * BEAT_SEC * 0.86, n.vel * 0.82, 0.25);
      }
      // Channel 2: Pulse 12.5% bouncy harmony arpeggio
      for (const c of chords('major', { octaveShift: 0 })) {
        const steps = c.dur * 4;
        for (let s = 0; s < steps; s++) {
          const at = t0 + c.beat * BEAT_SEC + s * 0.125;
          if (hit(at)) {
            const cn = c.notes[s % 3];
            playChipPulse(ctx, dest, toAudioTime(at), cn.freq, 0.10, 0.30, 0.125);
          }
        }
        // Channel 3: Stepped triangle bass
        for (let b = 0; b < c.dur; b++) {
          const bt = t0 + (c.beat + b) * BEAT_SEC;
          if (hit(bt)) playChipTriangle(ctx, dest, toAudioTime(bt), c.bassFreq * (b % 2 === 1 ? 1.5 : 1.0) * 2, 0.42, 0.72);
        }
      }
      // Channel 4: LFSR 1-bit noise drums
      for (let b = 0; b < 12; b++) {
        const bt = t0 + b * BEAT_SEC;
        if (b % 2 === 1 && hit(bt)) playChipNoise(ctx, dest, toAudioTime(bt), assets.lfsrSnare, 0.09, 0.62, 1.0);
        if (hit(bt + 0.25)) playChipNoise(ctx, dest, toAudioTime(bt + 0.25), assets.lfsrHat, 0.04, 0.38, 1.2);
      }
      // Original coin pickup & 1UP fanfare synced to bar 2 jump!
      if (hit(t0 + 2.45)) playCoinSFX(ctx, dest, toAudioTime(t0 + 2.45), 0.76);
      if (hit(t0 + 2.95)) play1UpSFX(ctx, dest, toAudioTime(t0 + 2.95), 0.72);
      break;
    }

    case 18: { // Early Chat: nostalgic MIDI ringtone + fictional IM pop/chime/nudge percussion
      const dest = eraMix(0.92, 0.20);
      for (const n of motif('major')) {
        const tt = t0 + n.beat * BEAT_SEC;
        if (hit(tt)) playMidiTone(ctx, dest, toAudioTime(tt), n.freq, Math.max(0.18, n.dur * BEAT_SEC * 0.88), n.vel * 0.82);
      }
      for (const c of chords('major', { octaveShift: -1 })) {
        const ct = t0 + c.beat * BEAT_SEC;
        if (hit(ct)) {
          c.notes.slice(0, 3).forEach((cn) => playMidiTone(ctx, dest, toAudioTime(ct), cn.freq, c.dur * BEAT_SEC * 0.8, 0.24));
        }
      }
      for (let b = 0; b < 12; b++) {
        const bt = t0 + b * BEAT_SEC;
        if (b % 2 === 0 && hit(bt)) playChatPopSFX(ctx, dest, toAudioTime(bt), 'pop', 0.52);
        if (b === 3 && hit(bt)) playChatPopSFX(ctx, dest, toAudioTime(bt), 'chime', 0.55);
      }
      // Window shake nudges on strong beats!
      for (const nb of [1.0, 2.0, 3.0, 4.0, 5.0]) {
        const nt = t0 + nb;
        if (hit(nt)) playChatPopSFX(ctx, dest, toAudioTime(nt), 'nudge', 0.52);
      }
      break;
    }

    case 19: { // Vaporwave: handled via continuous seek-accurate tape slice helper!
      scheduleVaporwaveSlice(ctx, buses, assets, winStart, winEnd, toAudioTime, isFirstSlice);
      break;
    }

    case 20: { // Short Video: punchy modern pop beat + bright synth pluck + like pops!
      const dest = eraMix(0.95, 0.24);
      for (const n of motif('major')) {
        const tt = t0 + n.beat * BEAT_SEC;
        if (hit(tt)) playModernPluck(ctx, dest, toAudioTime(tt), n.freq, Math.max(0.18, n.dur * BEAT_SEC * 0.92), n.vel * 0.86);
      }
      for (const c of chords('major', { octaveShift: -1 })) {
        const ct = t0 + c.beat * BEAT_SEC;
        if (hit(ct)) playUprightBass(ctx, dest, toAudioTime(ct), c.bassFreq * 2, c.dur * BEAT_SEC * 0.92, 0.72);
      }
      for (let b = 0; b < 12; b++) {
        const bt = t0 + b * BEAT_SEC;
        if (hit(bt)) playPopKick(ctx, dest, toAudioTime(bt), 0.86);
        if (b % 2 === 1 && hit(bt)) playPopClap(ctx, dest, toAudioTime(bt), 0.74, N);
        // Tight hi-hat groove + snappy trap hi-hat roll on bar 2 turnaround!
        if (b >= 10) {
          for (let sub = 0; sub < 4; sub++) {
            const ht = bt + sub * 0.125;
            if (hit(ht)) playPopHat(ctx, dest, toAudioTime(ht), 0.032, 0.44 + sub * 0.06, N, b * 10 + sub);
          }
        } else {
          if (hit(bt + 0.25)) playPopHat(ctx, dest, toAudioTime(bt + 0.25), 0.048, 0.48, N, b * 2);
        }
      }
      // Playful fictional "like/heart" pop SFX accents
      for (const lt of [1.25, 2.25, 3.25, 4.75, 5.25]) {
        if (hit(t0 + lt)) playLikePopSFX(ctx, dest, toAudioTime(t0 + lt), 0.56);
      }
      break;
    }

    case 21: { // Minimalist SVG: sleek synth pulse + crystal-clear modern concert piano
      const dest = eraMix(0.90, 0.34);
      for (const c of chords('major', { octaveShift: 0 })) {
        const ct = t0 + c.beat * BEAT_SEC;
        if (hit(ct)) {
          c.notes.slice(0, 3).forEach((cn) => playCleanPiano(ctx, dest, toAudioTime(ct), cn.freq, c.dur * BEAT_SEC * 0.96, 0.42));
          playCleanPiano(ctx, dest, toAudioTime(ct), c.bassFreq * 2, c.dur * BEAT_SEC * 0.98, 0.58);
        }
        const steps = c.dur * 2;
        for (let s = 0; s < steps; s++) {
          const at = ct + s * 0.25;
          if (hit(at)) playMinimalPulse(ctx, dest, toAudioTime(at), c.notes[s % c.notes.length].freq * 2, 0.16, 0.38);
        }
      }
      for (const n of motif('major')) {
        const tt = t0 + n.beat * BEAT_SEC;
        if (hit(tt)) playCleanPiano(ctx, dest, toAudioTime(tt), n.freq, Math.max(0.45, n.dur * BEAT_SEC * 1.45), n.vel * 0.88);
      }
      break;
    }

    default:
      break;
  }
}

function scheduleOutro(ctx, buses, assets, t0, winStart, winEnd, toAudioTime, hit) {
  const N = assets.whiteNoise;
  const dest = buses.mixNode(0.86, 0.46, 0, ERA_GAIN.outro);
  const fullMotif = getMotifNotes('major');
  const fullChords = getChordEvents('major', { octaveShift: -1 });

  // Bars 0..1 (local 0..4s): Warm celebratory all-eras ensemble!
  for (const n of fullMotif) {
    if (n.beat >= 8) continue; // Keep bars 0..1 bright & lush (4.0s)
    const tt = t0 + n.beat * BEAT_SEC;
    if (!hit(tt)) continue;
    const at = toAudioTime(tt);
    playCleanPiano(ctx, dest, at, n.freq, Math.max(0.45, n.dur * BEAT_SEC * 1.3), n.vel * 0.56);
    playLushString(ctx, dest, at, n.freq, n.dur * BEAT_SEC * 1.2, n.vel * 0.40, 1.1);
    if (n.accent) {
      playBianzhong(ctx, dest, at, n.freq, 1.6, n.vel * 0.28, N);
      playDiziFlute(ctx, dest, at, n.freq, n.dur * BEAT_SEC * 0.9, n.vel * 0.30, N);
      playSitar(ctx, dest, at, n.freq, 0.55, n.vel * 0.22, N, 1);
    } else {
      playEgyptianHarp(ctx, dest, at, n.freq, 0.9, n.vel * 0.34, N);
      playPipaPluck(ctx, dest, at, n.freq, 0.38, n.vel * 0.24, N);
      playXylophone(ctx, dest, at, n.freq, 0.24, n.vel * 0.28);
    }
    if (n.beat % 2 === 0) {
      playGamelanMetal(ctx, dest, at, n.freq * 2, 0.9, 0.20);
      playChipPulse(ctx, buses.dryBus, at, n.freq * 2, 0.09, 0.14, 0.25);
    }
  }
  for (const c of fullChords) {
    if (c.beat >= 8) continue;
    const ct = t0 + c.beat * BEAT_SEC;
    if (hit(ct)) {
      playCelloNote(ctx, dest, toAudioTime(ct), c.bassFreq, c.dur * BEAT_SEC * 0.98, 0.62, { cutoff: 680 });
      playPopKick(ctx, dest, toAudioTime(ct), 0.56);
    }
  }

  // Bars 2..3 (local 4..8s): Music dims & strips down as camera pushes into seat 22
  const fadeNotes = [
    [4.0, 62, 1.9, 0.50],
    [5.0, 71, 1.4, 0.42],
    [6.0, 69, 1.6, 0.34],
    [7.0, 66, 1.8, 0.26],
  ];
  for (const [lt, midi, dur, vel] of fadeNotes) {
    const tt = t0 + lt;
    if (hit(tt)) {
      const at = toAudioTime(tt);
      playCleanPiano(ctx, dest, at, midiToFreq(midi), dur, vel);
      playCelloNote(ctx, dest, at, midiToFreq(midi - 24), dur, vel * 0.65, { cutoff: 480 });
    }
  }

  // Crisp camera shutter flashes on strong beats during push-in!
  for (const st of [4.0, 5.0, 6.0, 7.0]) {
    const tt = t0 + st;
    if (hit(tt)) playCameraShutter(ctx, buses.dryBus, toAudioTime(tt), 0.58, N, st * 10);
  }

  // Bar 4 (local 8..10s): Soft lonely hold on empty seat 22
  if (hit(t0 + 8.0)) {
    playXiaoFlute(ctx, buses.mixNode(0.7, 0.55, 0.4), toAudioTime(t0 + 8.0), midiToFreq(62), 1.8, 0.28, N, true);
  }

  // Bar 5 / Final beat (t = 142.0s, local = 11.0s): ONE crisp solitary ringing bicycle bell!
  if (hit(t0 + 11.0)) {
    playBicycleBell(ctx, buses.mixNode(1.0, 0.35, 0.15), toAudioTime(t0 + 11.0), 0.90, false, N);
  }
}

// ─── Real-Time Audio Engine API ──────────────────────────────────────────────

export function createAudioEngine() {
  let ctx = null;
  let masterChain = null;
  let mediaStreamDest = null;
  let assets = null;
  let vaporwavePromise = null;
  let initPromise = null;

  let playing = false;
  let muted = false;
  let disposed = false;
  let startGen = 0;
  let lastError = null;

  let currentFilmT = 0;
  let sessionStartAudioTime = 0;
  let sessionBaseFilmT = 0;
  let lastScheduledFilmT = 0;
  let sessionGain = null;
  let sessionBuses = null;
  let schedulerTimer = null;

  const LOOKAHEAD_SEC = 0.14;
  const INTERVAL_MS = 25;

  function ensureContext() {
    if (disposed) return null;
    if (!ctx) {
      const Ctor = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Ctor) {
        lastError = new Error('Web Audio API unavailable');
        return null;
      }
      ctx = new Ctor();
      masterChain = buildMasterOutputChain(ctx);
      masterChain.output.gain.setValueAtTime(muted ? 0 : 0.86, ctx.currentTime);
      masterChain.output.connect(ctx.destination);
      if (typeof ctx.createMediaStreamDestination === 'function') {
        mediaStreamDest = ctx.createMediaStreamDestination();
        masterChain.output.connect(mediaStreamDest);
      }
      assets = createContextAssets(ctx, null);
    }
    return ctx;
  }

  function ensureVaporwaveBuffer() {
    if (assets && assets.vaporwaveBuf) return Promise.resolve(assets.vaporwaveBuf);
    if (!vaporwavePromise) {
      const sr = ctx ? ctx.sampleRate : 48000;
      vaporwavePromise = renderVaporwaveTapeBuffer(sr)
        .then((buf) => {
          if (assets && buf) assets.vaporwaveBuf = buf;
          return buf;
        })
        .catch((err) => {
          lastError = err;
          return null;
        });
    }
    return vaporwavePromise;
  }

  async function init() {
    if (disposed) return;
    if (!initPromise) {
      initPromise = (async () => {
        ensureContext();
        await ensureVaporwaveBuffer();
      })();
    }
    return initPromise;
  }

  async function resume() {
    if (disposed) return;
    ensureContext();
    if (ctx && ctx.state === 'suspended') {
      await ctx.resume();
    }
    ensureVaporwaveBuffer();
  }

  function stopActiveSession() {
    if (schedulerTimer !== null) {
      clearInterval(schedulerTimer);
      schedulerTimer = null;
    }
    if (sessionGain && ctx) {
      const oldGain = sessionGain;
      const now = ctx.currentTime;
      try {
        oldGain.gain.cancelScheduledValues(now);
        oldGain.gain.setValueAtTime(oldGain.gain.value, now);
        oldGain.gain.linearRampToValueAtTime(EPS, now + 0.015);
      } catch {
        // Ignore teardown races
      }
      setTimeout(() => {
        try { oldGain.disconnect(); } catch { /* ignore */ }
      }, 60);
    }
    sessionGain = null;
    sessionBuses = null;
  }

  function tickScheduler(isFirstSlice = false) {
    if (!playing || !ctx || !sessionBuses) return;
    const nowFilmT = sessionBaseFilmT + (ctx.currentTime - sessionStartAudioTime);
    currentFilmT = Math.min(TOTAL_DUR, Math.max(0, nowFilmT));
    if (currentFilmT >= TOTAL_DUR) {
      playing = false;
      stopActiveSession();
      return;
    }
    const winStart = lastScheduledFilmT;
    const winEnd = Math.min(TOTAL_DUR, Math.max(winStart, nowFilmT + LOOKAHEAD_SEC));
    if (winEnd > winStart) {
      scheduleRange(
        ctx,
        sessionBuses,
        assets,
        winStart,
        winEnd,
        sessionStartAudioTime,
        sessionBaseFilmT,
        { isFirstSlice }
      );
      lastScheduledFilmT = winEnd;
    }
  }

  async function start(fromT = currentFilmT) {
    if (disposed) return;
    const gen = ++startGen;
    const clampedT = Math.max(0, Math.min(TOTAL_DUR, Number(fromT) || 0));
    ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    if (gen !== startGen || disposed) return;
    // Kick off vaporwave render immediately; if seeking straight into or near 19, wait for it
    const vwReady = ensureVaporwaveBuffer();
    if (clampedT >= VAPORWAVE_T0 - 2.0 && clampedT < VAPORWAVE_T1) {
      await vwReady;
    }
    if (gen !== startGen || disposed) return;

    stopActiveSession();
    playing = true;
    currentFilmT = clampedT;
    sessionBaseFilmT = clampedT;
    sessionStartAudioTime = ctx.currentTime + 0.012;
    lastScheduledFilmT = clampedT;

    sessionGain = ctx.createGain();
    sessionGain.gain.setValueAtTime(1.0, ctx.currentTime);
    sessionGain.connect(masterChain.input);
    sessionBuses = buildMasterBuses(ctx, assets, sessionGain);

    tickScheduler(true);
    schedulerTimer = setInterval(() => tickScheduler(false), INTERVAL_MS);
  }

  function pause() {
    startGen++;
    if (playing && ctx) {
      currentFilmT = Math.min(TOTAL_DUR, Math.max(0, sessionBaseFilmT + (ctx.currentTime - sessionStartAudioTime)));
    }
    playing = false;
    stopActiveSession();
  }

  function seek(t) {
    const clamped = Math.max(0, Math.min(TOTAL_DUR, Number(t) || 0));
    currentFilmT = clamped;
    if (playing) {
      start(clamped);
    }
  }

  function setMuted(flag) {
    muted = Boolean(flag);
    if (masterChain && ctx) {
      const now = ctx.currentTime;
      masterChain.output.gain.cancelScheduledValues(now);
      masterChain.output.gain.setValueAtTime(muted ? 0 : 0.86, now);
    }
  }

  function isMuted() {
    return muted;
  }

  function getMediaStream() {
    ensureContext();
    return mediaStreamDest ? mediaStreamDest.stream : null;
  }

  function dispose() {
    disposed = true;
    startGen++;
    playing = false;
    stopActiveSession();
    if (ctx) {
      const old = ctx;
      ctx = null;
      try { old.close(); } catch { /* ignore */ }
    }
    masterChain = null;
    mediaStreamDest = null;
    assets = null;
    vaporwavePromise = null;
    initPromise = null;
  }

  function getStatus() {
    return {
      initialized: Boolean(ctx),
      state: ctx ? ctx.state : 'uninitialized',
      playing,
      muted,
      currentTime: currentFilmT,
      totalDuration: TOTAL_DUR,
      vaporwaveReady: Boolean(assets && assets.vaporwaveBuf),
      error: lastError ? String(lastError.message || lastError) : null,
    };
  }

  return {
    init,
    resume,
    start,
    pause,
    seek,
    setMuted,
    isMuted,
    getMediaStream,
    dispose,
    getStatus,
  };
}

// ─── Offline Deterministic WAV / AudioBuffer Renderer ────────────────────────

/**
 * Render exact bit-deterministic stereo soundtrack AudioBuffer using OfflineAudioContext.
 * For long renders (> 14s), renders per-section overlapping chunks with reverb tails
 * summed cleanly and runs a single continuous master dynamics pass — identical output,
 * ~4x faster in Chromium (never times out on 143s @ 48kHz!).
 * Used by tools/render-mp4.mjs to mux frame-locked high-bitrate audio into MP4.
 */
export async function renderOfflineAudio(targetSampleRate = 48000, fromT = 0, duration = TOTAL_DUR) {
  const sr = Number(targetSampleRate) || 48000;
  const startT = Math.max(0, Math.min(TOTAL_DUR, Number(fromT) || 0));
  const dur = Math.max(0.05, Math.min(TOTAL_DUR - startT, Number(duration) || TOTAL_DUR));
  const frameCount = Math.ceil(dur * sr);

  const OfflineCtor = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
  if (!OfflineCtor) {
    throw new Error('OfflineAudioContext is not available in this runtime');
  }

  // Pre-render the 151.2 BPM +4 semitones Vaporwave master buffer deterministically ONCE
  const vaporwaveBuf = await renderVaporwaveTapeBuffer(sr);

  // Fast path for short targeted renders (<= 14s)
  if (dur <= 14) {
    const octx = new OfflineCtor(2, frameCount, sr);
    const assets = createContextAssets(octx, vaporwaveBuf);
    const masterChain = buildMasterOutputChain(octx);
    masterChain.output.connect(octx.destination);
    const buses = buildMasterBuses(octx, assets, masterChain.input);
    scheduleRange(octx, buses, assets, startT, startT + dur, 0, startT, { isFirstSlice: true });
    return await octx.startRendering();
  }

  // Scene-aligned chunked linear pre-master sum with 4.2s reverb tail overlap (covers cavernIR 4.0s!).
  // Aligning boundaries to [0,5), [5,11), ..., [125,131), [131,143) keeps Vaporwave & Oscilloscope whole.
  const bounds = [0, INTRO_DUR];
  for (let i = 1; i <= SCENE_COUNT; i++) {
    bounds.push(INTRO_DUR + i * SCENE_DUR);
  }
  bounds.push(TOTAL_DUR);

  const chunks = [];
  for (let i = 0; i < bounds.length - 1; i++) {
    const c0 = Math.max(startT, bounds[i]);
    const c1 = Math.min(startT + dur, bounds[i + 1]);
    if (c1 > c0 + 0.0005) chunks.push([c0, c1]);
  }

  const tailSec = 4.2;
  const endT = startT + dur;
  const sumL = new Float32Array(frameCount);
  const sumR = new Float32Array(frameCount);

  for (let idx = 0; idx < chunks.length; idx++) {
    const [c0, c1] = chunks[idx];
    const renderDur = Math.min(endT - c0, (c1 - c0) + tailSec);
    const cFrames = Math.ceil(renderDur * sr);
    const octx = new OfflineCtor(2, cFrames, sr);
    const assets = createContextAssets(octx, vaporwaveBuf);
    const buses = buildMasterBuses(octx, assets, octx.destination);
    scheduleRange(octx, buses, assets, c0, c1, 0, c0, { isFirstSlice: idx === 0 });
    const rendered = await octx.startRendering();

    const destOffset = Math.floor((c0 - startT) * sr);
    const rL = rendered.getChannelData(0);
    const rR = rendered.getChannelData(1);
    const copyLen = Math.min(rendered.length, frameCount - destOffset);
    for (let i = 0; i < copyLen; i++) {
      sumL[destOffset + i] += rL[i];
      sumR[destOffset + i] += rR[i];
    }
  }

  // Single continuous master HPF + soft saturation + compressor glue pass (no chunk seams!)
  const mctx = new OfflineCtor(2, frameCount, sr);
  const preBuf = mctx.createBuffer(2, frameCount, sr);
  preBuf.getChannelData(0).set(sumL);
  preBuf.getChannelData(1).set(sumR);

  const src = mctx.createBufferSource();
  src.buffer = preBuf;
  const masterChain = buildMasterOutputChain(mctx);
  src.connect(masterChain.input);
  masterChain.output.connect(mctx.destination);
  src.start(0);
  return await mctx.startRendering();
}

// Expose cleanly for headless Puppeteer / render-mp4.mjs hooks
if (typeof globalThis !== 'undefined' && typeof globalThis.window !== 'undefined') {
  globalThis.window.PELICAN_AUDIO = Object.assign(globalThis.window.PELICAN_AUDIO || {}, {
    createAudioEngine,
    renderOfflineAudio,
  });
}
