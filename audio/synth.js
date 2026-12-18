(function (global) {
  'use strict';

  const P = (global.Pelican = global.Pelican || {});
  const B = P.beat;

  // Shared original main melody in C major (MIDI notes across a 3-bar = 12-beat = 24-eighth-note era cycle)
  // Designed to sound joyful, bouncy, and adapt naturally to pentatonic/gamelan/raga/chiptune/jazz!
  const MAIN_MOTIF = [
    // Bar 1 (beats 0..3.5): bouncy pedaling departure
    { b: 0.0, m: 72, d: 0.42 }, { b: 0.5, m: 76, d: 0.42 }, { b: 1.0, m: 79, d: 0.45 }, { b: 1.5, m: 76, d: 0.40 },
    { b: 2.0, m: 69, d: 0.42 }, { b: 2.5, m: 72, d: 0.42 }, { b: 3.0, m: 74, d: 0.42 }, { b: 3.5, m: 76, d: 0.42 },
    // Bar 2 (beats 4..7.5): highlight / gag bar
    { b: 4.0, m: 77, d: 0.45 }, { b: 4.5, m: 76, d: 0.40 }, { b: 5.0, m: 74, d: 0.42 }, { b: 5.5, m: 72, d: 0.42 },
    { b: 6.0, m: 74, d: 0.42 }, { b: 6.5, m: 76, d: 0.42 }, { b: 7.0, m: 79, d: 0.78 },
    // Bar 3 (beats 8..11.5): forward cadence into the frame bell
    { b: 8.0, m: 81, d: 0.42 }, { b: 8.5, m: 79, d: 0.42 }, { b: 9.0, m: 76, d: 0.42 }, { b: 9.5, m: 74, d: 0.42 },
    { b: 10.0, m: 72, d: 0.42 }, { b: 10.5, m: 74, d: 0.42 }, { b: 11.0, m: 76, d: 0.42 }, { b: 11.5, m: 79, d: 0.42 }
  ];

  const BASS_LINE = [
    { b: 0, m: 48 }, { b: 2, m: 45 },
    { b: 4, m: 41 }, { b: 6, m: 43 },
    { b: 8, m: 45 }, { b: 10, m: 43 }
  ];

  function m2f(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function makeNoiseBuffer(ctx, dur) {
    const sr = ctx.sampleRate;
    const len = Math.max(1, Math.floor(sr * dur));
    const buf = ctx.createBuffer(1, len, sr);
    const d = buf.getChannelData(0);
    const rng = P.kit.seededRandom(8080 + Math.floor(dur * 100));
    for (let i = 0; i < len; i++) d[i] = rng() * 2 - 1;
    return buf;
  }

  function makeReverbImpulse(ctx, seconds, decay) {
    const sr = ctx.sampleRate;
    const len = Math.floor(sr * seconds);
    const buf = ctx.createBuffer(2, len, sr);
    const rng = P.kit.seededRandom(9099);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        d[i] = (rng() * 2 - 1) * Math.pow(1 - i / len, decay);
      }
    }
    return buf;
  }

  let _trackList = null;
  function trackNode(node) {
    if (_trackList) _trackList.push(node);
    return node;
  }

  // ===== Crisp Bicycle Bell SFX ("ding-ding!") =====
  function playBell(ctx, dest, when, gainScale) {
    const gs = gainScale == null ? 1.0 : gainScale;
    const freqs = [2480, 4960, 7480, 3120];
    for (const strike of [0, 0.085]) {
      const t0 = when + strike;
      freqs.forEach((f, idx) => {
        const osc = trackNode(ctx.createOscillator());
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f + (strike > 0 ? 18 : 0), t0);
        const amp = (0.14 / (idx + 1)) * gs;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(amp, t0 + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + (strike > 0 ? 0.85 : 0.45));
        osc.connect(g);
        g.connect(dest);
        osc.start(t0);
        osc.stop(t0 + 0.9);
      });
    }
  }

  // Crisp subtle mechanical bike chain tick
  function playChainTick(ctx, dest, when, noiseBuf, vol) {
    const src = trackNode(ctx.createBufferSource());
    src.buffer = noiseBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(5200, when);
    hp.Q.setValueAtTime(4.0, when);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol || 0.015, when);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.028);
    src.connect(hp); hp.connect(g); g.connect(dest);
    src.start(when); src.stop(when + 0.032);
  }

  // Simple versatile note helper with proper ADSR sustain so melodies & chords stay warm and full
  function tone(ctx, dest, when, dur, freq, type, vol, attack, release, filterFreq) {
    const osc = trackNode(ctx.createOscillator());
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(freq, when);
    const g = ctx.createGain();
    const atk = Math.min(Math.max(0.002, dur * 0.35), attack || 0.012);
    const susEnd = Math.max(when + atk + 0.005, when + dur);
    const rel = Math.max(0.02, release || 0.08);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(vol, when + atk);
    g.gain.setValueAtTime(Math.max(0.0002, vol * 0.78), susEnd);
    g.gain.exponentialRampToValueAtTime(0.0001, susEnd + rel);
    if (filterFreq) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.setValueAtTime(filterFreq, when);
      osc.connect(f); f.connect(g);
    } else {
      osc.connect(g);
    }
    g.connect(dest);
    osc.start(when);
    osc.stop(susEnd + rel + 0.04);
    return osc;
  }

  function drumHit(ctx, dest, when, fStart, fEnd, dur, vol) {
    const osc = trackNode(ctx.createOscillator());
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(fStart, when);
    osc.frequency.exponentialRampToValueAtTime(fEnd, when + dur * 0.7);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(vol, when + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(g); g.connect(dest);
    osc.start(when); osc.stop(when + dur + 0.02);
  }

  function noisePerc(ctx, dest, noiseBuf, when, dur, freq, Q, vol) {
    const src = trackNode(ctx.createBufferSource());
    src.buffer = noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(freq, when);
    f.Q.setValueAtTime(Q || 1.8, when);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, when);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    src.connect(f); f.connect(g); g.connect(dest);
    src.start(when); src.stop(when + dur + 0.02);
  }

  // ===== VAPORWAVE (Era 19) EXACT TAPE-SLOWED SPEC =====
  // 1) Synthesize original 80s smooth-jazz / mall muzak at 151.2 BPM & +4 semitones using OfflineAudioContext
  // 2) Playback at rate 0.7937 (drops 4 semitones & tempo back to 120.0 BPM!)
  // 3) 3.8s reverb wet, ~4kHz LPF, 0.5Hz detune wobble, tape hiss, entry slow-down, exit speed-up, Bar 2 skip!
  const VAPOR_TEMPO_RATIO = 0.7937; // 2^(-4/12)
  const VAPOR_SRC_BPM = 120 / VAPOR_TEMPO_RATIO; // ~151.19 BPM
  const VAPOR_SRC_BEAT = 60 / VAPOR_SRC_BPM;

  function renderVaporSourceBuffer() {
    const srcDur = 8.2; // plenty for 6s at 0.7937x (+ extra tail)
    const sr = 44100;
    const off = new OfflineAudioContext(2, Math.floor(sr * srcDur), sr);
    const master = off.createGain();
    master.gain.value = 0.72;
    master.connect(off.destination);
    const noise = makeNoiseBuffer(off, 0.35);

    // +4 semitones above C major => E major!
    const trans = 4;

    // Gated-reverb light 80s drums
    for (let b = 0; b < 16; b++) {
      const w = b * VAPOR_SRC_BEAT;
      if (b % 2 === 0) drumHit(off, master, w, 125, 42, 0.24, 0.34); // kick
      if (b % 2 === 1) noisePerc(off, master, noise, w, 0.16, 1650, 0.85, 0.2); // gated snare
      noisePerc(off, master, noise, w + VAPOR_SRC_BEAT * 0.5, 0.05, 7800, 1.5, 0.05);
    }

    // FM Electric Piano Maj7 / min9 chords
    const chords = [
      [60, 64, 67, 71], // CMaj7
      [57, 60, 64, 67, 71], // Am9
      [53, 57, 60, 64], // FMaj7
      [55, 59, 62, 65]  // G7
    ];
    for (let bar = 0; bar < 4; bar++) {
      const w = bar * 4 * VAPOR_SRC_BEAT;
      const ch = chords[bar % chords.length];
      for (const m of ch) {
        const f = m2f(m + trans);
        const carrier = off.createOscillator();
        const mod = off.createOscillator();
        const modG = off.createGain();
        const env = off.createGain();
        carrier.type = 'sine';
        mod.type = 'sine';
        carrier.frequency.value = f;
        mod.frequency.value = f * 2;
        modG.gain.setValueAtTime(f * 1.4, w);
        modG.gain.exponentialRampToValueAtTime(f * 0.1, w + 0.8);
        env.gain.setValueAtTime(0.0001, w);
        env.gain.linearRampToValueAtTime(0.075, w + 0.02);
        env.gain.exponentialRampToValueAtTime(0.0001, w + 4 * VAPOR_SRC_BEAT);
        mod.connect(modG); modG.connect(carrier.frequency);
        carrier.connect(env); env.connect(master);
        mod.start(w); carrier.start(w);
        mod.stop(w + 4.1 * VAPOR_SRC_BEAT); carrier.stop(w + 4.1 * VAPOR_SRC_BEAT);
      }
    }

    // Fretless bass
    for (const note of BASS_LINE) {
      const w = note.b * VAPOR_SRC_BEAT;
      tone(off, master, w, VAPOR_SRC_BEAT * 1.85, m2f(note.m + trans), 'triangle', 0.24, 0.03, 0.12, 480);
    }

    // FM Saxophone playing our original main melody variation!
    for (const note of MAIN_MOTIF) {
      const w = note.b * VAPOR_SRC_BEAT;
      const f = m2f(note.m + trans);
      const car = off.createOscillator();
      const mod = off.createOscillator();
      const mg = off.createGain();
      const g = off.createGain();
      car.type = 'sawtooth';
      mod.type = 'sine';
      car.frequency.value = f;
      mod.frequency.value = f * 3;
      mg.gain.value = f * 0.4;
      const lp = off.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1850;
      g.gain.setValueAtTime(0.0001, w);
      g.gain.linearRampToValueAtTime(0.11, w + 0.035);
      g.gain.exponentialRampToValueAtTime(0.0001, w + note.d * VAPOR_SRC_BEAT + 0.12);
      mod.connect(mg); mg.connect(car.frequency);
      car.connect(lp); lp.connect(g); g.connect(master);
      mod.start(w); car.start(w);
      mod.stop(w + note.d * VAPOR_SRC_BEAT + 0.18);
      car.stop(w + note.d * VAPOR_SRC_BEAT + 0.18);
    }

    return off.startRendering();
  }

  // Schedule Era 19 Vaporwave cassette playback with wobble, LPF, 3.8s reverb, tape hiss, slowdown/speedup & Bar 2 half-beat skip!
  function scheduleVaporwave(ctx, dest, startWhen, eraStart, vaporBuf, noiseBuf, offsetInEra) {
    if (!vaporBuf) return;
    const off = Math.max(0, Math.min(6.0, offsetInEra || 0));
    if (off >= 5.98) return;

    const rev = ctx.createConvolver();
    rev.buffer = makeReverbImpulse(ctx, 3.8, 2.2);

    const wet = ctx.createGain(); wet.gain.value = 0.62;
    const dry = ctx.createGain(); dry.gain.value = 0.44;
    const lpf = ctx.createBiquadFilter();
    lpf.type = 'lowpass';
    lpf.frequency.value = 3900; // muffled 4kHz tape

    lpf.connect(dry); lpf.connect(rev);
    rev.connect(wet);
    dry.connect(dest); wet.connect(dest);

    // Subtle 0.5Hz LFO wobble modulating detune!
    const lfo = trackNode(ctx.createOscillator());
    const lfoG = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = 0.52;
    lfoG.gain.value = 14; // +/- 14 cents flutter
    lfo.connect(lfoG);
    lfo.start(startWhen + eraStart + off);
    lfo.stop(startWhen + eraStart + 6.2);

    // Segment schedule: [0, 2.0) slowdown -> Bar 2 authentic HALF-BEAT (0.25s) tape skip x4 ([2.0, 3.0)) -> resume from 2.25s ([3.0, 6.0))
    const segs = [
      { tOff: 0.0, dur: 2.0, srcOff: 0.0, rateStart: 1.0, rateEnd: VAPOR_TEMPO_RATIO, rampDur: 0.38 },
      { tOff: 2.0, dur: 0.25, srcOff: 2.0 * VAPOR_TEMPO_RATIO, rateStart: VAPOR_TEMPO_RATIO, rateEnd: VAPOR_TEMPO_RATIO },
      { tOff: 2.25, dur: 0.25, srcOff: 2.0 * VAPOR_TEMPO_RATIO, rateStart: VAPOR_TEMPO_RATIO, rateEnd: VAPOR_TEMPO_RATIO },
      { tOff: 2.5, dur: 0.25, srcOff: 2.0 * VAPOR_TEMPO_RATIO, rateStart: VAPOR_TEMPO_RATIO, rateEnd: VAPOR_TEMPO_RATIO },
      { tOff: 2.75, dur: 0.25, srcOff: 2.0 * VAPOR_TEMPO_RATIO, rateStart: VAPOR_TEMPO_RATIO, rateEnd: VAPOR_TEMPO_RATIO },
      { tOff: 3.0, dur: 3.0, srcOff: 2.25 * VAPOR_TEMPO_RATIO, rateStart: VAPOR_TEMPO_RATIO, rateEnd: 1.0, rampUpAt: 2.65 }
    ];

    for (const s of segs) {
      if (s.tOff + s.dur <= off + 0.005) continue;
      const skip = Math.max(0, off - s.tOff);
      const t0 = startWhen + eraStart + s.tOff + skip;
      const playDur = s.dur - skip;

      let bufSkip = 0;
      const src = trackNode(ctx.createBufferSource());
      src.buffer = vaporBuf;

      if (s.rampDur) {
        if (skip < s.rampDur) {
          const curRate = B.lerp(s.rateStart, s.rateEnd, skip / s.rampDur);
          bufSkip = skip * (s.rateStart + curRate) * 0.5;
          src.playbackRate.setValueAtTime(curRate, t0);
          src.playbackRate.linearRampToValueAtTime(s.rateEnd, t0 + (s.rampDur - skip));
        } else {
          bufSkip = s.rampDur * (s.rateStart + s.rateEnd) * 0.5 + (skip - s.rampDur) * s.rateEnd;
          src.playbackRate.setValueAtTime(s.rateEnd, t0);
        }
      } else if (s.rampUpAt) {
        if (skip < s.rampUpAt) {
          bufSkip = skip * s.rateStart;
          src.playbackRate.setValueAtTime(s.rateStart, t0);
          src.playbackRate.setValueAtTime(s.rateStart, t0 + (s.rampUpAt - skip));
          src.playbackRate.linearRampToValueAtTime(s.rateEnd, t0 + playDur);
        } else {
          const rSpan = s.dur - s.rampUpAt;
          const u = B.clamp((skip - s.rampUpAt) / rSpan, 0, 1);
          const curRate = B.lerp(s.rateStart, s.rateEnd, u);
          bufSkip = s.rampUpAt * s.rateStart + (skip - s.rampUpAt) * (s.rateStart + curRate) * 0.5;
          src.playbackRate.setValueAtTime(curRate, t0);
          src.playbackRate.linearRampToValueAtTime(s.rateEnd, t0 + playDur);
        }
      } else {
        bufSkip = skip * s.rateStart;
        src.playbackRate.setValueAtTime(s.rateStart, t0);
      }

      // Micro fade-in/fade-out prevents splice clicks during Bar 2 tape-skip loops
      const segG = ctx.createGain();
      const fade = Math.min(0.006, playDur * 0.2);
      segG.gain.setValueAtTime(0.0001, t0);
      segG.gain.linearRampToValueAtTime(1.0, t0 + fade);
      segG.gain.setValueAtTime(1.0, Math.max(t0 + fade, t0 + playDur - fade));
      segG.gain.linearRampToValueAtTime(0.0001, t0 + playDur);

      lfoG.connect(src.detune);
      src.connect(segG);
      segG.connect(lpf);
      const startBufOff = Math.min(vaporBuf.duration - 0.08, s.srcOff + bufSkip);
      src.start(t0, startBufOff);
      src.stop(t0 + playDur + 0.015);
    }

    // Light cassette tape hiss bed
    const hiss = trackNode(ctx.createBufferSource());
    hiss.buffer = noiseBuf;
    hiss.loop = true;
    const hf = ctx.createBiquadFilter();
    hf.type = 'bandpass'; hf.frequency.value = 3200; hf.Q.value = 0.7;
    const hg = ctx.createGain();
    const hissStart = startWhen + eraStart + off;
    const hissEnd = startWhen + eraStart + 6.0;
    hg.gain.setValueAtTime(0.018, hissStart);
    hg.gain.setValueAtTime(0.018, Math.max(hissStart, hissEnd - 0.1));
    hg.gain.exponentialRampToValueAtTime(0.0001, Math.max(hissStart + 0.01, hissEnd));
    hiss.connect(hf); hf.connect(hg); hg.connect(dest);
    hiss.start(hissStart);
    hiss.stop(hissEnd + 0.05);
  }

  // ===== Schedule single era's authentic procedural timbre (supports mid-era seeking via minAbsT!) =====
  function scheduleEraMusic(ctx, dest, whenBase, era, noiseBuf, vaporBuf, minAbsT) {
    const id = era.id;
    const t0 = whenBase + era.start;
    const ok = (absT) => minAbsT == null || absT >= minAbsT - 0.02;

    if (id === 'vaporwave') {
      const off = minAbsT != null ? Math.max(0, minAbsT - era.start) : 0;
      scheduleVaporwave(ctx, dest, whenBase, era.start, vaporBuf, noiseBuf, off);
      return;
    }

    // Shared pedal chain tick rhythm lightly underneath most eras
    if (id !== 'bada' && id !== 'nosferatu') {
      for (let i = 0; i < 12; i++) {
        const absT = era.start + i * 0.5;
        if (ok(absT)) playChainTick(ctx, dest, t0 + i * 0.5, noiseBuf, 0.012);
      }
    }

    const cMinorMap = { 4: 3, 9: 8, 11: 10 };
    for (const note of MAIN_MOTIF) {
      const absT = era.start + note.b * B.BEAT_DUR;
      if (!ok(absT)) continue;
      const w = t0 + note.b * B.BEAT_DUR;
      const d = note.d * B.BEAT_DUR;
      let f = m2f(note.m);

      switch (id) {
        case 'sahara': // bone flute + primitive chant
          tone(ctx, dest, w, d * 1.1, f * 0.5, 'sine', 0.14, 0.04, 0.08, 1200);
          tone(ctx, dest, w, d * 0.9, f * 0.25, 'triangle', 0.06, 0.06, 0.12, 650);
          break;
        case 'egypt': // plucked Egyptian harp pentatonic
          tone(ctx, dest, w, d * 1.35, f, 'triangle', 0.13, 0.006, 0.26, 2800);
          break;
        case 'han': // solemn bronze Bianzhong bells
          tone(ctx, dest, w, d * 1.9, f * 0.5, 'sine', 0.14, 0.005, 0.72);
          tone(ctx, dest, w, d * 1.1, f * 1.5, 'triangle', 0.05, 0.004, 0.35);
          break;
        case 'tang': // crisp plucked Tang Pipa tremolo
          for (let r = 0; r < (note.d > 0.6 ? 3 : 1); r++) {
            tone(ctx, dest, w + r * 0.07, d * 0.6, f, 'sawtooth', 0.085, 0.004, 0.12, 2200);
          }
          break;
        case 'song': // ethereal Guqin harmonics + Xiao flute
          tone(ctx, dest, w, d * 1.8, f, 'sine', 0.09, 0.006, 0.65);
          tone(ctx, dest, w, d * 1.3, f * 0.5, 'sine', 0.09, 0.08, 0.35, 1100);
          break;
        case 'qingming': // bright market bamboo Dizi flute
          tone(ctx, dest, w, d, f * 1.0, 'triangle', 0.13, 0.02, 0.06, 2600);
          break;
        case 'maya': // airy Maya ocarina
          tone(ctx, dest, w, d * 1.25, f, 'sine', 0.14, 0.05, 0.14);
          break;
        case 'mughal': // bending Sitar twang
          {
            const o = tone(ctx, dest, w, d * 1.2, f * 0.97, 'sawtooth', 0.085, 0.004, 0.22, 2100);
            o.frequency.exponentialRampToValueAtTime(f, w + 0.08);
          }
          break;
        case 'bada': // solitary austere solo Xiao flute (sparser!)
          if (note.b % 1 === 0) {
            tone(ctx, dest, w, d * 2.2, f * 0.5, 'sine', 0.11, 0.09, 0.45, 950);
          }
          break;
        case 'wayang': // Javanese Gamelan metallic bonang / saron
          tone(ctx, dest, w, d * 1.5, f, 'sine', 0.11, 0.003, 0.48);
          tone(ctx, dest, w, d * 0.9, f * 1.018, 'triangle', 0.08, 0.003, 0.32); // subtle ombak beating!
          break;
        case 'ukiyo': // brisk plucked Shamisen
          tone(ctx, dest, w, d * 0.55, f, 'sawtooth', 0.1, 0.003, 0.09, 2500);
          break;
        case 'vangogh': // warm lush string arpeggio
          tone(ctx, dest, w, d * 1.4, f, 'sawtooth', 0.07, 0.05, 0.22, 1600);
          tone(ctx, dest, w, d * 1.4, f * 0.5, 'triangle', 0.08, 0.06, 0.25, 1100);
          break;
        case 'munch': // tense tremolo strings — detuned screech on Bar 2 scream!
          {
            const screech = (note.b >= 4.0 && note.b < 7.5);
            const o = tone(ctx, dest, w, d * 1.2, screech ? f * 1.075 : f, 'sawtooth', screech ? 0.11 : 0.075, 0.03, 0.16, screech ? 3600 : 1700);
            if (screech) o.frequency.linearRampToValueAtTime(f * 1.26, w + d);
          }
          break;
        case 'bauhaus': // crisp wooden xylophone
          tone(ctx, dest, w, d * 0.38, f * 2, 'sine', 0.13, 0.002, 0.08);
          break;
        case 'nosferatu': // silent-film frantic C-minor piano + gloomy church organ!
          {
            const pc = ((note.m % 12) + 12) % 12;
            const minMidi = note.m - 12 + (cMinorMap[pc] != null ? cMinorMap[pc] - pc : 0);
            tone(ctx, dest, w, d * 0.6, m2f(minMidi), 'triangle', 0.12, 0.004, 0.08, 1600);
            tone(ctx, dest, w, d * 0.85, m2f(minMidi - 5), 'sawtooth', 0.045, 0.02, 0.18, 720);
          }
          break;
        case 'oscilloscope': // pure glowing sine beep modulated when knob twists to Lissajous!
          {
            const twisted = note.b >= 4.0 && note.b < 7.5;
            const o = tone(ctx, dest, w, d * 0.9, f, 'sine', 0.13, 0.006, 0.05);
            if (twisted) {
              const lfo = trackNode(ctx.createOscillator());
              const lg = ctx.createGain();
              lfo.frequency.value = 18;
              lg.gain.value = 95;
              lfo.connect(lg); lg.connect(o.frequency);
              lfo.start(w); lfo.stop(w + d + 0.06);
            }
          }
          break;
        case 'pixel': // authentic 4-channel Chiptune square wave lead!
          tone(ctx, dest, w, d * 0.72, f, 'square', 0.065, 0.002, 0.02, 4200);
          tone(ctx, dest, w + 0.04, d * 0.5, f * 0.5, 'square', 0.04, 0.002, 0.02, 3000);
          break;
        case 'chat': // early 2000s MIDI bell ringtone!
          tone(ctx, dest, w, d * 0.85, f, 'triangle', 0.12, 0.002, 0.14);
          tone(ctx, dest, w, d * 0.35, f * 2, 'sine', 0.05, 0.002, 0.09);
          break;
        case 'shortvideo': // punchy modern pop pluck
          tone(ctx, dest, w, d * 0.65, f, 'sawtooth', 0.085, 0.003, 0.09, 2900);
          break;
        case 'svg': // crisp minimalist synth pulse + clean grand piano
          tone(ctx, dest, w, d * 1.15, f, 'triangle', 0.11, 0.004, 0.25, 3200);
          tone(ctx, dest, w, d * 0.4, f * 2, 'sine', 0.04, 0.002, 0.08);
          break;
      }
    }

    // Bass & Percussion tailored per era
    for (const bNote of BASS_LINE) {
      const absT = era.start + bNote.b * B.BEAT_DUR;
      if (!ok(absT)) continue;
      const w = t0 + bNote.b * B.BEAT_DUR;
      const f = m2f(bNote.m);
      if (id === 'pixel') {
        tone(ctx, dest, w, 0.85, f, 'triangle', 0.16, 0.004, 0.04); // NES triangle bass
      } else if (id === 'oscilloscope') {
        tone(ctx, dest, w, 0.9, 60, 'sine', 0.08, 0.04, 0.1); // vacuum tube hum
      } else if (id === 'nosferatu') {
        tone(ctx, dest, w, 0.95, f * 0.5, 'sawtooth', 0.09, 0.04, 0.12, 420); // church organ bass
      } else if (id === 'bada') {
        // austere silence!
      } else {
        tone(ctx, dest, w, 0.72, f, 'triangle', 0.13, 0.015, 0.12, 520);
      }
    }

    // Era percussion & signature gag SFX!
    for (let beat = 0; beat < 12; beat++) {
      const absT = era.start + beat * B.BEAT_DUR;
      const w = t0 + beat * B.BEAT_DUR;
      if (ok(absT)) {
        if (id === 'sahara') {
          drumHit(ctx, dest, w, 130, 58, 0.22, beat % 2 === 0 ? 0.28 : 0.16);
        } else if (id === 'qingming') {
          if (beat % 4 === 0) noisePerc(ctx, dest, noiseBuf, w, 0.16, 2600, 1.5, 0.14); // gong crisp hit
          if (beat % 2 === 1) drumHit(ctx, dest, w, 220, 110, 0.12, 0.15);
        } else if (id === 'maya') {
          drumHit(ctx, dest, w, 190, 95, 0.15, beat % 2 === 0 ? 0.22 : 0.12);
        } else if (id === 'mughal') {
          drumHit(ctx, dest, w, 180, 72, 0.16, 0.2);
        } else if (id === 'wayang') {
          if (beat % 4 === 0) tone(ctx, dest, w, 1.4, 98, 'sine', 0.2, 0.01, 0.75); // Gong ageng!
        } else if (id === 'pixel') {
          if (beat % 2 === 0) drumHit(ctx, dest, w, 160, 48, 0.12, 0.22);
          else noisePerc(ctx, dest, noiseBuf, w, 0.06, 3800, 1.2, 0.09);
        } else if (id === 'chat') {
          // Fictional IM message pop chime as percussion!
          if (beat % 2 === 1) tone(ctx, dest, w, 0.09, 1046, 'sine', 0.08, 0.002, 0.06);
        } else if (id === 'shortvideo') {
          drumHit(ctx, dest, w, 150, 44, 0.18, beat % 2 === 0 ? 0.26 : 0.1);
          if (beat % 2 === 1) noisePerc(ctx, dest, noiseBuf, w, 0.08, 2200, 0.9, 0.12); // pop clap
          if (beat === 4 || beat === 9) tone(ctx, dest, w, 0.08, 1320, 'sine', 0.09, 0.002, 0.06); // like pop!
        } else if (id === 'bauhaus' || id === 'svg') {
          if (beat % 2 === 0) drumHit(ctx, dest, w, 140, 48, 0.15, 0.18);
        }
      }
      if ((id === 'bauhaus' || id === 'svg') && ok(absT + 0.25)) {
        noisePerc(ctx, dest, noiseBuf, w + 0.25, 0.035, 6800, 2.0, 0.05);
      }
    }

    // 8-bit coin & 1UP chime SFX right at local = 3.0s!
    if (id === 'pixel') {
      const wc = t0 + 3.0;
      if (ok(era.start + 3.0)) tone(ctx, dest, wc, 0.08, 988, 'square', 0.12, 0.002, 0.02);
      if (ok(era.start + 3.08)) tone(ctx, dest, wc + 0.08, 0.26, 1319, 'square', 0.12, 0.002, 0.08);
      // 1UP original arpeggio
      [659, 784, 1046, 1319].forEach((fr, idx) => {
        if (ok(era.start + 3.2 + idx * 0.06)) {
          tone(ctx, dest, wc + 0.2 + idx * 0.06, 0.09, fr, 'square', 0.08, 0.002, 0.03);
        }
      });
    }
  }

  // Shared Outro scheduler (131..143s): all eras' distinct instruments play the motif together (tutti),
  // gently fading during the camera push-in (135.2..138.6s) before clean silence & the lone bell at 142.0s!
  function scheduleOutro(ctx, dest, whenBase, noiseBuf, minAbsT) {
    const ok = (absT) => minAbsT == null || absT >= minAbsT - 0.02;
    const stepBeat = 0.40; // ~4.8s per motif pass (2 passes: 131.0..135.8, 135.8..140.6)
    const outroEndMusic = 140.5;

    const fadeAt = (absT) => {
      if (absT <= 134.8) return 1.0;
      const u = B.clamp((absT - 134.8) / (outroEndMusic - 134.8), 0, 1);
      return Math.pow(1 - u, 1.65);
    };

    for (let rep = 0; rep < 2; rep++) {
      const passBase = B.ERAS_END + rep * 4.8;
      // Warm sustained bass strings / organ foundation from Van Gogh & Nosferatu
      for (const bNote of BASS_LINE) {
        const absT = passBase + bNote.b * stepBeat;
        if (!ok(absT) || absT > outroEndMusic) continue;
        const fade = fadeAt(absT);
        if (fade < 0.01) continue;
        const w = whenBase + absT;
        const fb = m2f(bNote.m);
        tone(ctx, dest, w, stepBeat * 1.9, fb, 'sawtooth', 0.06 * fade, 0.04, 0.22, 540);
        tone(ctx, dest, w, stepBeat * 1.9, fb * 0.5, 'triangle', 0.07 * fade, 0.05, 0.24, 380);
      }

      for (const note of MAIN_MOTIF) {
        const absT = passBase + note.b * stepBeat;
        if (!ok(absT) || absT > outroEndMusic) continue;
        const fade = fadeAt(absT);
        if (fade < 0.01) continue;
        const w = whenBase + absT;
        const f = m2f(note.m);

        // 1) Han Bianzhong bronze bell + Javanese Gamelan shimmer (downbeats)
        if (note.b % 2 === 0) {
          tone(ctx, dest, w, 0.95, f * 0.5, 'sine', 0.065 * fade, 0.005, 0.45);
          tone(ctx, dest, w, 0.55, f * 1.016, 'triangle', 0.032 * fade, 0.003, 0.28);
        }
        // 2) Egyptian harp + Tang pipa / Ukiyo shamisen / Mughal sitar plucks
        tone(ctx, dest, w, 0.34, f, 'triangle', 0.065 * fade, 0.004, 0.18, 2800);
        const pOsc = tone(ctx, dest, w, 0.18, (note.b === 0 || note.b === 8) ? f * 0.975 : f, 'sawtooth', 0.038 * fade, 0.003, 0.09, 2300);
        if (note.b === 0 || note.b === 8) pOsc.frequency.exponentialRampToValueAtTime(f, w + 0.06);
        // 3) Warm Van Gogh strings harmony
        tone(ctx, dest, w, 0.32, f * 0.5, 'sawtooth', 0.038 * fade, 0.04, 0.16, 1300);
        // 4) Flute / Xiao / Dizi / Ocarina lyrical voice
        tone(ctx, dest, w, 0.36, f, 'sine', 0.052 * fade, 0.035, 0.14, 1800);
        // 5) 8-bit chiptune / Bauhaus xylophone / SVG synth sparkle (offbeats)
        if (note.b % 1 === 0.5) {
          tone(ctx, dest, w, 0.14, f * 2, 'square', 0.022 * fade, 0.002, 0.03, 3800);
          tone(ctx, dest, w, 0.12, f * 2, 'sine', 0.028 * fade, 0.002, 0.07);
        }
      }
    }

    // Multi-era hand drum / wood percussion / crisp gong accent pulse fading out during push-in!
    for (let i = 0; i < 24; i++) {
      const absT = B.ERAS_END + i * stepBeat;
      if (!ok(absT) || absT > outroEndMusic) continue;
      const fade = fadeAt(absT);
      if (fade < 0.01) continue;
      const w = whenBase + absT;
      if (i % 2 === 0) drumHit(ctx, dest, w, 145, 52, 0.16, 0.14 * fade);
      if (i % 4 === 2) noisePerc(ctx, dest, noiseBuf, w, 0.065, 2400, 1.3, 0.075 * fade);
      if (i % 8 === 0) noisePerc(ctx, dest, noiseBuf, w, 0.18, 2900, 1.6, 0.07 * fade);
    }

    // Camera flash clicks at t = 136, 137, 137.5, 138
    for (const ft of [136.0, 137.0, 137.5, 138.0]) {
      if (ok(ft)) noisePerc(ctx, dest, noiseBuf, whenBase + ft, 0.055, 4200, 1.5, 0.14);
    }
  }

  // Schedule full 143s soundtrack into any BaseAudioContext (realtime OR OfflineAudioContext!)
  function scheduleFullScore(ctx, dest, whenBase, vaporBuf) {
    const noiseBuf = makeNoiseBuffer(ctx, 1.0);

    // 1. Intro (0..5s): solemn documentary low bass strings
    const introChords = [
      { t: 0.0, dur: 2.0, m: 36 },
      { t: 2.0, dur: 3.0, m: 43 }
    ];
    for (const c of introChords) {
      tone(ctx, dest, whenBase + c.t, c.dur, m2f(c.m), 'sawtooth', 0.12, 0.28, 0.45, 420);
      tone(ctx, dest, whenBase + c.t, c.dur, m2f(c.m + 12), 'triangle', 0.07, 0.3, 0.4, 580);
    }

    // 2. All 21 Eras
    for (const era of B.ERAS) {
      scheduleEraMusic(ctx, dest, whenBase, era, noiseBuf, vaporBuf);
    }

    // 3. Outro (131..143s): shared multi-era tutti ensemble fading into finale bell!
    scheduleOutro(ctx, dest, whenBase, noiseBuf, null);

    // 4. Crisp bicycle bell at every single frame crossing (5, 11, ..., 131) + finale bell at 142.0!
    for (const ct of B.CROSSING_TIMES) {
      playBell(ctx, dest, whenBase + ct, 0.85);
    }
    playBell(ctx, dest, whenBase + B.FINALE_BELL_TIME, 1.15);
  }

  // ===== Live Realtime Player + WebM MediaStream Destination =====
  let _ctx = null;
  let _masterGain = null;
  let _mediaDest = null;
  let _muted = false;
  let _playing = false;
  let _vaporBuf = null;
  let _vaporPromise = null;
  let _playStartCtxTime = 0;
  let _playStartMovieT = 0;
  let _activeGroup = null;
  let _playGen = 0;

  function ensureContext() {
    if (!_ctx) {
      const AC = global.AudioContext || global.webkitAudioContext;
      _ctx = new AC();
      const comp = _ctx.createDynamicsCompressor();
      comp.threshold.value = -10;
      comp.knee.value = 12;
      comp.ratio.value = 4;
      _masterGain = _ctx.createGain();
      _masterGain.gain.value = _muted ? 0 : 1.15;
      _masterGain.connect(comp);
      comp.connect(_ctx.destination);
      if (typeof _ctx.createMediaStreamDestination === 'function') {
        _mediaDest = _ctx.createMediaStreamDestination();
        comp.connect(_mediaDest);
      }
    }
    if (!_vaporPromise) {
      _vaporPromise = renderVaporSourceBuffer().then((buf) => {
        _vaporBuf = buf;
        return buf;
      }).catch(() => null);
    }
    return _ctx;
  }

  function stop() {
    _playGen++;
    _playing = false;
    if (_activeGroup) {
      for (const n of _activeGroup.nodes) {
        try { n.stop(); } catch (e) { /* already stopped */ }
        try { n.disconnect(); } catch (e) { /* ignore */ }
      }
      try {
        _activeGroup.gain.disconnect();
      } catch (e) { /* ignore */ }
      _activeGroup = null;
    }
  }

  async function startFrom(movieT) {
    const myGen = ++_playGen;
    const ctx = ensureContext();
    if (ctx.state === 'suspended') {
      try { await ctx.resume(); } catch (e) { /* ignore */ }
    }
    if (!_vaporBuf && _vaporPromise) {
      try { await _vaporPromise; } catch (e) { /* ignore */ }
    }
    // Cancel stale async call if pause() or a newer startFrom() happened while awaiting!
    if (myGen !== _playGen) return false;

    stop();
    // stop() incremented _playGen, re-capture cleanly for this active session
    const activeGen = _playGen;
    const g = ctx.createGain();
    g.gain.value = 1.0;
    g.connect(_masterGain);
    const nodes = [];
    _activeGroup = { gain: g, nodes };
    _playing = true;
    _playStartCtxTime = ctx.currentTime + 0.04;
    _playStartMovieT = movieT;

    const noiseBuf = makeNoiseBuffer(ctx, 1.0);
    const whenBase = _playStartCtxTime - movieT;
    const safeStart = Math.max(0, movieT);

    _trackList = nodes;
    try {
      if (safeStart < 5.0) {
        for (const c of [{ t: 0.0, dur: 2.0, m: 36 }, { t: 2.0, dur: 3.0, m: 43 }]) {
          if (c.t + c.dur > safeStart) {
            const begin = Math.max(c.t, safeStart);
            const rem = c.t + c.dur - begin;
            tone(ctx, g, whenBase + begin, rem, m2f(c.m), 'sawtooth', 0.12, Math.min(0.28, rem * 0.3), 0.45, 420);
            tone(ctx, g, whenBase + begin, rem, m2f(c.m + 12), 'triangle', 0.07, Math.min(0.3, rem * 0.3), 0.4, 580);
          }
        }
      }
      for (const era of B.ERAS) {
        if (era.end > safeStart) {
          scheduleEraMusic(ctx, g, whenBase, era, noiseBuf, _vaporBuf, safeStart);
        }
      }
      if (safeStart < B.TOTAL_DUR) {
        scheduleOutro(ctx, g, whenBase, noiseBuf, safeStart);
      }
      for (const ct of B.CROSSING_TIMES) {
        if (ct >= safeStart - 0.02) playBell(ctx, g, whenBase + ct, 0.85);
      }
      if (B.FINALE_BELL_TIME >= safeStart - 0.02) {
        playBell(ctx, g, whenBase + B.FINALE_BELL_TIME, 1.15);
      }
    } finally {
      _trackList = null;
    }
    return activeGen === _playGen;
  }

  function getPlaybackTime() {
    if (!_playing || !_ctx || _ctx.state !== 'running') return null;
    const t = _playStartMovieT + (_ctx.currentTime - _playStartCtxTime);
    return t >= 0 ? t : 0;
  }

  function setMuted(m) {
    _muted = !!m;
    if (_masterGain && _ctx) {
      _masterGain.gain.setTargetAtTime(_muted ? 0 : 1.15, _ctx.currentTime, 0.02);
    }
  }

  function getMediaStream() {
    ensureContext();
    return _mediaDest ? _mediaDest.stream : null;
  }

  // ===== Offline Audio Renderer -> Stereo PCM WAV Uint8Array =====
  function encodeWav(audioBuf) {
    const ch = audioBuf.numberOfChannels;
    const sr = audioBuf.sampleRate;
    const len = audioBuf.length;
    const byteLen = len * ch * 2;
    const out = new ArrayBuffer(44 + byteLen);
    const dv = new DataView(out);
    const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(off + i, s.charCodeAt(i)); };
    writeStr(0, 'RIFF');
    dv.setUint32(4, 36 + byteLen, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    dv.setUint32(16, 16, true);
    dv.setUint16(20, 1, true);
    dv.setUint16(22, ch, true);
    dv.setUint32(24, sr, true);
    dv.setUint32(28, sr * ch * 2, true);
    dv.setUint16(32, ch * 2, true);
    dv.setUint16(34, 16, true);
    writeStr(36, 'data');
    dv.setUint32(40, byteLen, true);

    const chans = [];
    for (let c = 0; c < ch; c++) chans.push(audioBuf.getChannelData(c));
    let off = 44;
    for (let i = 0; i < len; i++) {
      for (let c = 0; c < ch; c++) {
        const s = Math.max(-1, Math.min(1, chans[c][i]));
        dv.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7fff, true);
        off += 2;
      }
    }
    return new Uint8Array(out);
  }

  async function renderOfflineWav(durationSec, sampleRate) {
    const dur = durationSec || B.TOTAL_DUR;
    const sr = sampleRate || 44100;
    const vaporBuf = await renderVaporSourceBuffer();
    const off = new OfflineAudioContext(2, Math.floor(sr * dur), sr);
    const comp = off.createDynamicsCompressor();
    comp.threshold.value = -10;
    comp.knee.value = 12;
    comp.ratio.value = 4;
    comp.connect(off.destination);
    const master = off.createGain();
    master.gain.value = 1.15;
    master.connect(comp);
    scheduleFullScore(off, master, 0, vaporBuf);
    const rendered = await off.startRendering();
    return encodeWav(rendered);
  }

  P.audio = {
    ensureContext,
    startFrom,
    stop,
    getPlaybackTime,
    setMuted,
    isMuted: () => _muted,
    getMediaStream,
    renderOfflineWav,
    renderVaporSourceBuffer,
    scheduleFullScore
  };
})(window);
