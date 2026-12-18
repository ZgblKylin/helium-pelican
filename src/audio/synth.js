(function (root) {
  'use strict';

  const P = (root.Pelican = root.Pelican || {});
  const B = P.BEAT;
  const K = P.KIT;

  // Midi note number -> frequency (Hz)
  function mtof(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  // Shared catchy original 3-bar bicycle motif (12 beats = 6.0s at 120 BPM)
  // [beatOffset, durationBeats, midiNote]
  // Root D major (D4 = 62, D5 = 74)
  const MOTIF = [
    [0.0, 0.45, 74], [0.5, 0.45, 78], [1.0, 0.45, 81], [1.5, 0.45, 78],
    [2.0, 0.45, 79], [2.5, 0.45, 76], [3.0, 0.90, 74],
    [4.0, 0.45, 76], [4.5, 0.45, 79], [5.0, 0.45, 83], [5.5, 0.45, 81],
    [6.0, 0.45, 78], [6.5, 0.45, 74], [7.0, 0.90, 76],
    [8.0, 0.45, 81], [8.5, 0.45, 78], [9.0, 0.45, 79], [9.5, 0.45, 76],
    [10.0, 0.45, 78], [10.5, 0.45, 74], [11.0, 0.45, 69], [11.5, 0.45, 74],
  ];

  // Bass progression per bar (3 bars)
  const BASS = [
    [0.0, 1.9, 50], [2.0, 1.9, 43],
    [4.0, 1.9, 45], [6.0, 1.9, 47],
    [8.0, 1.9, 43], [10.0, 1.9, 45],
  ];

  // Scale remappers so the exact same contour fits cultural modes authentically
  function mapScale(midi, mode) {
    const rel = ((midi - 62) % 12 + 12) % 12;
    const oct = Math.floor((midi - 62) / 12);
    const tables = {
      major: [0, 2, 2, 4, 4, 5, 7, 7, 9, 9, 11, 11],
      pent: [0, 2, 2, 4, 4, 7, 7, 7, 9, 9, 9, 9], // D major pentatonic
      minor: [0, 1, 2, 3, 3, 5, 6, 7, 8, 8, 10, 11], // Dramatic D minor
      slendro: [0, 2, 2, 5, 5, 5, 7, 7, 9, 9, 10, 10], // Slendro approx
      yo: [0, 2, 2, 5, 5, 5, 7, 7, 9, 9, 9, 9], // Japanese Yo
      raga: [0, 1, 2, 4, 4, 6, 7, 7, 8, 9, 11, 11], // Hijaz/Bhairav flavor
    };
    const tbl = tables[mode];
    if (!tbl) return midi;
    return 62 + oct * 12 + tbl[rel];
  }

  // Deterministic noise buffer creator (zero Math.random)
  function createNoiseBuffer(ctx, dur, seed) {
    const sr = ctx.sampleRate;
    const len = Math.max(1, Math.floor(sr * dur));
    const buf = ctx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);
    const rng = K.seededRandom(seed || 'audio-noise');
    for (let i = 0; i < len; i++) {
      data[i] = rng() * 2 - 1;
    }
    return buf;
  }

  // Deterministic impulse response for lush reverb (especially vaporwave 4s hall)
  function createReverbBuffer(ctx, dur, decay, seed) {
    const sr = ctx.sampleRate;
    const len = Math.max(1, Math.floor(sr * dur));
    const buf = ctx.createBuffer(2, len, sr);
    const rng = K.seededRandom(seed || 'reverb-ir');
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const u = i / len;
        const env = Math.pow(1 - u, decay || 2.8);
        d[i] = (rng() * 2 - 1) * env;
      }
    }
    return buf;
  }

  // Pre-render original 80s smooth-jazz mall tape at 151.2 BPM, +4 semitones (F# major)
  // Using OfflineAudioContext — exact prompt specification!
  async function renderVaporwaveTapeBuffer(sampleRate) {
    const sr = sampleRate || 44100;
    const srcBpm = 151.2; // 120 / 0.7937 ≈ 151.19
    const srcBeat = 60 / srcBpm; // ~0.3968s
    const srcDur = 14 * srcBeat; // Slight tail past 12 beats for clean release
    const OAC = root.OfflineAudioContext || root.webkitOfflineAudioContext;
    const off = new OAC(2, Math.ceil(sr * srcDur), sr);

    const master = off.createGain();
    master.gain.value = 0.72;
    master.connect(off.destination);

    // Gentle gated reverb drum bus
    const gateIr = createReverbBuffer(off, 0.36, 1.4, 'vw-gate-ir');
    const gateConv = off.createConvolver();
    gateConv.buffer = gateIr;
    const gateGain = off.createGain();
    gateGain.gain.value = 0.35;
    gateConv.connect(gateGain).connect(master);

    const noise = createNoiseBuffer(off, 0.6, 'vw-drum-noise');
    const tr = 4; // +4 semitones!

    // FM Electric Piano Maj7 / min9 chords
    const chords = [
      [0, 3.8, [62, 66, 69, 73, 76]],     // Dmaj9 -> F#maj9
      [4, 3.8, [64, 67, 71, 74, 78]],     // Em9   -> G#m9
      [8, 3.8, [67, 71, 74, 78, 81]],     // Gmaj9 -> Bmaj9
    ];
    for (const [b, d, notes] of chords) {
      const t0 = b * srcBeat;
      const dur = d * srcBeat;
      for (const n of notes) {
        const f = mtof(n + tr);
        const car = off.createOscillator();
        const mod = off.createOscillator();
        const mg = off.createGain();
        const eg = off.createGain();
        car.type = 'sine';
        mod.type = 'sine';
        car.frequency.setValueAtTime(f, t0);
        mod.frequency.setValueAtTime(f * 2, t0);
        mg.gain.setValueAtTime(f * 1.4, t0);
        mg.gain.exponentialRampToValueAtTime(Math.max(1, f * 0.12), t0 + 0.45);
        eg.gain.setValueAtTime(0.0001, t0);
        eg.gain.linearRampToValueAtTime(0.055, t0 + 0.02);
        eg.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
        mod.connect(mg).connect(car.frequency);
        car.connect(eg).connect(master);
        car.start(t0); mod.start(t0);
        car.stop(t0 + dur + 0.05); mod.stop(t0 + dur + 0.05);
      }
    }

    // Fretless bass
    for (const [b, d, n] of BASS) {
      const t0 = b * srcBeat;
      const dur = d * srcBeat;
      const f = mtof(n + tr);
      const osc = off.createOscillator();
      const lp = off.createBiquadFilter();
      const g = off.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f * 0.985, t0);
      osc.frequency.exponentialRampToValueAtTime(f, t0 + 0.06);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(520, t0);
      lp.frequency.exponentialRampToValueAtTime(220, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.24, t0 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      osc.connect(lp).connect(g).connect(master);
      osc.start(t0); osc.stop(t0 + dur + 0.05);
    }

    // FM Saxophone motif variation (+4 semitones)
    for (const [b, d, n] of MOTIF) {
      const t0 = b * srcBeat;
      const dur = d * srcBeat * 1.15;
      const f = mtof(n + tr);
      const car = off.createOscillator();
      const mod = off.createOscillator();
      const mg = off.createGain();
      const vib = off.createOscillator();
      const vg = off.createGain();
      const lp = off.createBiquadFilter();
      const g = off.createGain();
      car.type = 'triangle';
      mod.type = 'sine';
      car.frequency.setValueAtTime(f, t0);
      mod.frequency.setValueAtTime(f * 2, t0);
      mg.gain.setValueAtTime(f * 2.2, t0);
      mg.gain.exponentialRampToValueAtTime(f * 0.85, t0 + dur);
      vib.frequency.value = 5.5;
      vg.gain.value = f * 0.012;
      vib.connect(vg).connect(car.frequency);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2600, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.18, t0 + 0.035);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      mod.connect(mg).connect(car.frequency);
      car.connect(lp).connect(g).connect(master);
      car.start(t0); mod.start(t0); vib.start(t0);
      car.stop(t0 + dur + 0.04); mod.stop(t0 + dur + 0.04); vib.stop(t0 + dur + 0.04);
    }

    // Gentle 80s gated kick + snare
    for (let beat = 0; beat < 12; beat++) {
      const t0 = beat * srcBeat;
      if (beat % 2 === 0) {
        const ko = off.createOscillator();
        const kg = off.createGain();
        ko.type = 'sine';
        ko.frequency.setValueAtTime(115, t0);
        ko.frequency.exponentialRampToValueAtTime(42, t0 + 0.14);
        kg.gain.setValueAtTime(0.28, t0);
        kg.gain.exponentialRampToValueAtTime(0.001, t0 + 0.18);
        ko.connect(kg).connect(master);
        ko.start(t0); ko.stop(t0 + 0.2);
      } else {
        const sn = off.createBufferSource();
        sn.buffer = noise;
        const bp = off.createBiquadFilter();
        bp.type = 'bandpass'; bp.frequency.value = 1800; bp.Q.value = 1.1;
        const sg = off.createGain();
        sg.gain.setValueAtTime(0.16, t0);
        sg.gain.exponentialRampToValueAtTime(0.001, t0 + 0.15);
        sn.connect(bp).connect(sg);
        sg.connect(master);
        sg.connect(gateConv);
        sn.start(t0); sn.stop(t0 + 0.18);
      }
      // Soft hi-hat
      const hh = off.createBufferSource();
      hh.buffer = noise;
      const hp = off.createBiquadFilter();
      hp.type = 'highpass'; hp.frequency.value = 6200;
      const hg = off.createGain();
      hg.gain.setValueAtTime(0.04, t0 + srcBeat * 0.5);
      hg.gain.exponentialRampToValueAtTime(0.001, t0 + srcBeat * 0.5 + 0.045);
      hh.connect(hp).connect(hg).connect(master);
      hh.start(t0 + srcBeat * 0.5); hh.stop(t0 + srcBeat * 0.5 + 0.06);
    }

    return off.startRendering();
  }

  // Instrument & SFX helper library parameterized over any BaseAudioContext (live or offline!)
  function createScheduler(ctx, dest, assets, timeOffset) {
    const noiseBuf = assets.noise;
    const revLong = assets.revLong;
    const vwTape = assets.vwTape;

    // Helper: shift film timestamp `t` into AudioContext time `acT`
    const at = (t) => timeOffset + t;

    // Real-time cutoff guard: never stack past notes when seeking mid-era
    const minAcT = ctx.currentTime ? ctx.currentTime - 0.03 : 0;

    function tone(t0, dur, freq, type, vol, atk, rel, pitchEnd) {
      if (t0 + dur < minAcT) return;
      if (t0 < minAcT && dur > 0.05) return;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type || 'triangle';
      osc.frequency.setValueAtTime(freq, Math.max(0, t0));
      if (pitchEnd != null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, pitchEnd), Math.max(0, t0 + dur));
      }
      const a = atk == null ? 0.01 : atk;
      const r = rel == null ? 0.05 : rel;
      g.gain.setValueAtTime(0.0001, Math.max(0, t0));
      g.gain.linearRampToValueAtTime(vol || 0.12, Math.max(0, t0 + a));
      g.gain.exponentialRampToValueAtTime(0.0001, Math.max(0, t0 + Math.max(a + 0.01, dur + r)));
      osc.connect(g).connect(dest);
      osc.start(Math.max(0, t0));
      osc.stop(Math.max(0.01, t0 + dur + r + 0.03));
    }

    function filtTone(t0, dur, freq, type, filterType, cutoff, q, vol, atk) {
      if (t0 < minAcT) return;
      const osc = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = type || 'sawtooth';
      osc.frequency.setValueAtTime(freq, t0);
      flt.type = filterType || 'lowpass';
      flt.frequency.setValueAtTime(cutoff || 1600, t0);
      flt.Q.value = q == null ? 1.5 : q;
      const a = atk == null ? 0.01 : atk;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(vol || 0.12, t0 + a);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(flt).connect(g).connect(dest);
      osc.start(t0);
      osc.stop(t0 + dur + 0.04);
    }

    function noiseHit(t0, dur, filterType, freq, q, vol) {
      if (t0 < minAcT) return;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const flt = ctx.createBiquadFilter();
      flt.type = filterType || 'bandpass';
      flt.frequency.setValueAtTime(freq || 1200, t0);
      flt.Q.value = q == null ? 1.2 : q;
      const g = ctx.createGain();
      g.gain.setValueAtTime(vol || 0.12, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(flt).connect(g).connect(dest);
      src.start(t0);
      src.stop(t0 + dur + 0.03);
    }

    function kick(t0, vol, fStart, fEnd, dur) {
      tone(t0, dur || 0.18, fStart || 140, 'sine', vol || 0.34, 0.003, 0.04, fEnd || 42);
    }

    function bell(t0, vol) {
      if (t0 < minAcT) return;
      // Crisp metallic bicycle bell (double striker ring!)
      const strikes = [0, 0.085];
      const partials = [
        [2093, 1.0, 0.55],
        [4196, 0.58, 0.42],
        [5480, 0.36, 0.28],
        [7132, 0.18, 0.16],
      ];
      for (let s = 0; s < strikes.length; s++) {
        const ts = t0 + strikes[s];
        const amp = (vol || 0.19) * (s === 0 ? 1.0 : 0.72);
        for (const [f, mult, decay] of partials) {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f + s * 14, ts);
          g.gain.setValueAtTime(0.0001, ts);
          g.gain.linearRampToValueAtTime(amp * mult, ts + 0.003);
          g.gain.exponentialRampToValueAtTime(0.0001, ts + decay);
          osc.connect(g).connect(dest);
          osc.start(ts);
          osc.stop(ts + decay + 0.03);
        }
      }
    }

    function fmBell(t0, dur, f, ratio, index, vol) {
      if (t0 < minAcT) return;
      const car = ctx.createOscillator();
      const mod = ctx.createOscillator();
      const mg = ctx.createGain();
      const g = ctx.createGain();
      car.type = 'sine';
      mod.type = 'sine';
      car.frequency.setValueAtTime(f, t0);
      mod.frequency.setValueAtTime(f * ratio, t0);
      mg.gain.setValueAtTime(f * index, t0);
      mg.gain.exponentialRampToValueAtTime(Math.max(1, f * 0.08), t0 + dur * 0.75);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(vol || 0.12, t0 + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      mod.connect(mg).connect(car.frequency);
      car.connect(g).connect(dest);
      car.start(t0); mod.start(t0);
      car.stop(t0 + dur + 0.04); mod.stop(t0 + dur + 0.04);
    }

    function chainTick(t0, vol) {
      noiseHit(t0, 0.025, 'highpass', 4800, 1.5, vol || 0.02);
    }

    function shutterClick(t0) {
      noiseHit(t0, 0.032, 'bandpass', 2800, 2.2, 0.22);
      noiseHit(t0 + 0.055, 0.028, 'bandpass', 1800, 1.8, 0.14);
      tone(t0, 0.02, 420, 'square', 0.06, 0.001, 0.01);
    }

    function scheduleSegment(era, tStart) {
      const inst = era.instrument;
      const bDur = B.BEAT_DUR;

      // Subtle bicycle chain tick on offbeats during cycling
      for (let i = 0; i < 24; i++) {
        if (inst === 'xiao' || inst === 'bada') continue;
        chainTick(at(tStart + i * 0.25), inst === 'nosferatu' || inst === 'vaporwave' ? 0.008 : 0.014);
      }

      if (inst === 'handdrum') {
        // 1. Sahara: Hand drum + bone flute + primitive hum drone
        tone(at(tStart), 5.8, mtof(50), 'sawtooth', 0.028, 0.4, 0.3);
        tone(at(tStart), 5.8, mtof(43), 'triangle', 0.042, 0.5, 0.3);
        const pat = [1, 0, 0.5, 0.7, 1, 0.4, 0.8, 0.3, 1, 0, 0.6, 0.5];
        for (let i = 0; i < pat.length; i++) {
          if (pat[i] > 0) {
            const tt = at(tStart + i * 0.5);
            kick(tt, 0.22 * pat[i], 108, 56, 0.22);
            if (pat[i] < 0.75) noiseHit(tt, 0.08, 'bandpass', 620, 2.4, 0.09);
          }
        }
        // Breath bone flute
        for (const [b, d, n] of MOTIF) {
          const f = mtof(mapScale(n, 'pent'));
          const tt = at(tStart + b * bDur);
          tone(tt, d * bDur * 1.15, f, 'sine', 0.11, 0.04, 0.08);
          noiseHit(tt, d * bDur, 'bandpass', f * 1.5, 6, 0.032);
        }
        // Primitive vocal chant hits on bars
        for (const bar of [0, 2, 4]) {
          filtTone(at(tStart + bar), 1.4, mtof(50), 'sawtooth', 'bandpass', 580, 4.5, 0.055, 0.14);
        }
      } else if (inst === 'harp') {
        // 2. Egypt: Plucked harp pentatonic
        for (const [b, d, n] of MOTIF) {
          const f = mtof(mapScale(n, 'pent'));
          const tt = at(tStart + b * bDur);
          filtTone(tt, d * bDur * 2.2, f, 'triangle', 'lowpass', 2400, 1.0, 0.14, 0.005);
          tone(tt, d * bDur * 1.5, f * 2, 'sine', 0.04, 0.004, 0.15);
        }
        for (let i = 0; i < 12; i++) {
          const arp = [62, 66, 69, 74][i % 4];
          filtTone(at(tStart + i * 0.5 + 0.25), 0.7, mtof(arp - 12), 'triangle', 'lowpass', 1400, 0.8, 0.075, 0.006);
        }
      } else if (inst === 'bianzhong') {
        // 3. Han: Solemn bronze Bianzhong chime bells
        for (const [b, d, n] of MOTIF) {
          const f = mtof(mapScale(n, 'pent') - 12);
          fmBell(at(tStart + b * bDur), d * bDur * 2.8, f, 2.04, 0.9, 0.15);
        }
        for (const [b, d, n] of BASS) {
          fmBell(at(tStart + b * bDur), d * bDur * 2.1, mtof(n), 1.414, 1.1, 0.11);
        }
      } else if (inst === 'pipa') {
        // 4. Tang: Pipa plucked + rapid lunzhi tremolo on long notes
        for (const [b, d, n] of MOTIF) {
          const f = mtof(mapScale(n, 'pent'));
          const tt = at(tStart + b * bDur);
          if (d > 0.7) {
            for (let k = 0; k < 5; k++) {
              filtTone(tt + k * 0.075, 0.22, f, 'sawtooth', 'bandpass', f * 2.4, 2.2, 0.11, 0.003);
            }
          } else {
            filtTone(tt, 0.36, f, 'sawtooth', 'bandpass', f * 2.6, 1.8, 0.13, 0.003);
            noiseHit(tt, 0.015, 'highpass', 3600, 1.2, 0.045);
          }
        }
        for (const [b, d, n] of BASS) {
          filtTone(at(tStart + b * bDur), 0.75, mtof(n + 12), 'triangle', 'lowpass', 1200, 1, 0.08, 0.004);
        }
      } else if (inst === 'guqin') {
        // 5. Song: Guqin harmonics + airy Xiao
        for (let i = 0; i < MOTIF.length; i++) {
          const [b, d, n] = MOTIF[i];
          const f = mtof(mapScale(n, 'pent'));
          const tt = at(tStart + b * bDur);
          if (i % 2 === 0 || d > 0.7) {
            tone(tt, d * bDur * 3.2, f, 'sine', 0.13, 0.008, 0.35);
            tone(tt, d * bDur * 1.4, f * 2, 'triangle', 0.035, 0.006, 0.15);
          }
          if (d > 0.6 || i % 3 === 0) {
            tone(tt, d * bDur * 2.1, f * 0.5, 'sine', 0.09, 0.08, 0.18);
            noiseHit(tt, d * bDur * 1.5, 'bandpass', f * 0.9, 8, 0.025);
          }
        }
      } else if (inst === 'dizi') {
        // 6. Qingming: Cheerful market Dizi bamboo flute + gongs & drums
        for (const [b, d, n] of MOTIF) {
          const f = mtof(mapScale(n, 'pent'));
          const tt = at(tStart + b * bDur);
          tone(tt, d * bDur * 1.05, f, 'triangle', 0.12, 0.015, 0.04);
          noiseHit(tt, d * bDur, 'bandpass', f * 1.2, 5, 0.035);
        }
        for (let i = 0; i < 12; i++) {
          const tt = at(tStart + i * 0.5);
          if (i % 4 === 0) fmBell(tt, 0.9, 440, 1.37, 2.1, 0.08);
          if (i % 2 === 0) noiseHit(tt, 0.09, 'bandpass', 950, 2.5, 0.13);
          else noiseHit(tt, 0.035, 'highpass', 3200, 3, 0.07); // clapper
        }
      } else if (inst === 'ocarina') {
        // 7. Maya: Airy ocarina + slit-log wood drum
        for (const [b, d, n] of MOTIF) {
          const f = mtof(mapScale(n, 'pent'));
          const tt = at(tStart + b * bDur);
          tone(tt, d * bDur * 1.15, f, 'sine', 0.13, 0.035, 0.08);
          noiseHit(tt, d * bDur * 0.9, 'bandpass', f * 1.05, 9, 0.024);
        }
        for (let i = 0; i < 12; i++) {
          const pitch = i % 2 === 0 ? 220 : 293.66;
          tone(at(tStart + i * 0.5), 0.12, pitch, 'triangle', 0.13, 0.004, 0.04, pitch * 0.94);
        }
      } else if (inst === 'sitar') {
        // 8. Mughal: Twangy Sitar + Tabla pulse
        tone(at(tStart), 5.9, mtof(50), 'sawtooth', 0.022, 0.25, 0.25); // tanpura drone
        tone(at(tStart), 5.9, mtof(57), 'triangle', 0.028, 0.25, 0.25);
        for (const [b, d, n] of MOTIF) {
          const f = mtof(mapScale(n, 'raga'));
          const tt = at(tStart + b * bDur);
          const osc = ctx.createOscillator();
          const bp = ctx.createBiquadFilter();
          const g = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(f * 0.96, tt);
          osc.frequency.exponentialRampToValueAtTime(f, tt + 0.055);
          bp.type = 'bandpass'; bp.frequency.setValueAtTime(f * 2.2, tt); bp.Q.value = 3.2;
          g.gain.setValueAtTime(0.0001, tt);
          g.gain.linearRampToValueAtTime(0.14, tt + 0.005);
          g.gain.exponentialRampToValueAtTime(0.0001, tt + d * bDur * 1.6);
          osc.connect(bp).connect(g).connect(dest);
          osc.start(tt); osc.stop(tt + d * bDur * 1.7);
        }
        for (let i = 0; i < 12; i++) {
          const tt = at(tStart + i * 0.5);
          if (i % 2 === 0) tone(tt, 0.22, 130, 'sine', 0.2, 0.004, 0.06, 92); // tabla bayan
          else tone(tt, 0.11, 310, 'triangle', 0.12, 0.003, 0.03, 285); // dayan
        }
      } else if (inst === 'xiao') {
        // 9. Bada Shanren: Ultra sparse lonely solo Xiao flute
        const sparse = [MOTIF[0], MOTIF[2], MOTIF[6], MOTIF[10], MOTIF[13], MOTIF[16], MOTIF[20]];
        for (const [b, d, n] of sparse) {
          const f = mtof(mapScale(n, 'pent') - 12);
          const tt = at(tStart + b * bDur);
          tone(tt, Math.max(0.8, d * bDur * 2.2), f, 'sine', 0.13, 0.14, 0.35);
          noiseHit(tt, Math.max(0.7, d * bDur * 1.8), 'bandpass', f * 1.15, 7, 0.035);
        }
      } else if (inst === 'gamelan') {
        // 10. Wayang Kulit: Paired shimmering Gamelan metallophones + Gong
        fmBell(at(tStart), 3.6, mtof(38), 1.48, 0.85, 0.16);
        fmBell(at(tStart + 4), 2.4, mtof(45), 1.48, 0.85, 0.13);
        for (const [b, d, n] of MOTIF) {
          const f = mtof(mapScale(n, 'slendro'));
          const tt = at(tStart + b * bDur);
          // Paired ombak detuned shimmer!
          fmBell(tt, d * bDur * 2.2, f - 2.6, 2.0, 0.6, 0.085);
          fmBell(tt, d * bDur * 2.2, f + 2.6, 2.0, 0.6, 0.085);
        }
      } else if (inst === 'shamisen') {
        // 11. Ukiyo-e: Crisp dry Shamisen plucks + wood block
        for (const [b, d, n] of MOTIF) {
          const f = mtof(mapScale(n, 'yo'));
          const tt = at(tStart + b * bDur);
          filtTone(tt, 0.28, f, 'sawtooth', 'bandpass', f * 2.8, 1.4, 0.14, 0.002);
          noiseHit(tt, 0.02, 'bandpass', 2100, 1.8, 0.09);
        }
        for (let i = 0; i < 6; i++) {
          tone(at(tStart + i * 1.0 + 0.5), 0.05, 880, 'square', 0.045, 0.001, 0.02);
        }
      } else if (inst === 'strings') {
        // 12. Van Gogh: Warm lush string arpeggios & cello
        const chords = [[0, [50, 57, 62, 66]], [4, [47, 54, 59, 62]], [8, [43, 50, 55, 59]]];
        for (const [b, notes] of chords) {
          const tt = at(tStart + b * bDur);
          for (const n of notes) {
            filtTone(tt, 2.1, mtof(n), 'sawtooth', 'lowpass', 1100, 0.7, 0.048, 0.18);
          }
        }
        for (const [b, d, n] of MOTIF) {
          const f = mtof(n);
          filtTone(at(tStart + b * bDur), d * bDur * 1.6, f, 'sawtooth', 'lowpass', 1950, 0.9, 0.09, 0.06);
        }
      } else if (inst === 'scream') {
        // 13. Munch: Tense string tremolo + bar 2 sudden out-of-tune SCREAM slide!
        for (const [b, d, n] of MOTIF) {
          const tt = at(tStart + b * bDur);
          const bar2 = b >= 4 && b < 8;
          const detune = bar2 ? (b % 1 === 0 ? 1.045 : 0.955) : 1.0;
          const f = mtof(mapScale(n, 'minor')) * detune;
          filtTone(tt, d * bDur * 1.1, f, 'sawtooth', 'bandpass', f * 1.9, 2.0, bar2 ? 0.13 : 0.085, 0.015);
        }
        const s0 = at(tStart + 2.0);
        if (s0 >= minAcT) {
          const sc1 = ctx.createOscillator();
          const sc2 = ctx.createOscillator();
          const sg = ctx.createGain();
          sc1.type = 'sawtooth'; sc2.type = 'sawtooth';
          sc1.frequency.setValueAtTime(660, s0);
          sc1.frequency.exponentialRampToValueAtTime(1640, s0 + 0.35);
          sc1.frequency.exponentialRampToValueAtTime(1180, s0 + 1.15);
          sc2.frequency.setValueAtTime(701, s0);
          sc2.frequency.exponentialRampToValueAtTime(1755, s0 + 0.35);
          sc2.frequency.exponentialRampToValueAtTime(1235, s0 + 1.15);
          sg.gain.setValueAtTime(0.0001, s0);
          sg.gain.linearRampToValueAtTime(0.11, s0 + 0.06);
          sg.gain.exponentialRampToValueAtTime(0.0001, s0 + 1.2);
          const sbp = ctx.createBiquadFilter();
          sbp.type = 'bandpass'; sbp.frequency.value = 1650; sbp.Q.value = 1.6;
          sc1.connect(sbp); sc2.connect(sbp);
          sbp.connect(sg).connect(dest);
          sc1.start(s0); sc2.start(s0);
          sc1.stop(s0 + 1.25); sc2.stop(s0 + 1.25);
        }
      } else if (inst === 'xylophone') {
        // 14. Bauhaus: Crisp xylophone + minimalist jazz syncopation
        for (const [b, d, n] of MOTIF) {
          const tt = at(tStart + b * bDur);
          const f = mtof(n + 12);
          tone(tt, 0.16, f, 'sine', 0.12, 0.002, 0.04);
          tone(tt, 0.06, f * 3, 'triangle', 0.035, 0.001, 0.02);
        }
        // Jazz syncopated rim clicks & upright bass
        const jazzHits = [0, 1.5, 2.5, 4, 5.5, 6.5, 8, 9.5, 10.5];
        for (const h of jazzHits) {
          noiseHit(at(tStart + h * bDur), 0.03, 'bandpass', 2400, 4, 0.075);
        }
        for (const [b, d, n] of BASS) {
          tone(at(tStart + b * bDur), 0.55, mtof(n), 'triangle', 0.17, 0.008, 0.06);
        }
      } else if (inst === 'organ') {
        // 15. Nosferatu: Brooding church organ + frantic silent-film piano in minor
        for (const [b, d, n] of BASS) {
          const tt = at(tStart + b * bDur);
          const f = mtof(mapScale(n, 'minor'));
          filtTone(tt, d * bDur, f, 'sawtooth', 'lowpass', 780, 1, 0.095, 0.04);
          filtTone(tt, d * bDur, f * 2, 'square', 'lowpass', 1100, 1, 0.032, 0.04);
        }
        for (const [b, d, n] of MOTIF) {
          const tt = at(tStart + b * bDur);
          const f = mtof(mapScale(n, 'minor'));
          filtTone(tt, 0.24, f, 'triangle', 'lowpass', 2800, 1, 0.12, 0.004);
          filtTone(tt, 0.2, f * 2, 'square', 'lowpass', 1900, 1, 0.03, 0.003);
        }
      } else if (inst === 'sine') {
        // 16. Oscilloscope: Pure sine beeps + 60Hz tube hum + bar-2 Lissajous FM twist!
        tone(at(tStart), 5.9, 60, 'sine', 0.07, 0.08, 0.1);
        tone(at(tStart), 5.9, 120, 'triangle', 0.025, 0.08, 0.1);
        for (const [b, d, n] of MOTIF) {
          const tt = at(tStart + b * bDur);
          const f = mtof(n);
          const bar2 = b >= 4 && b < 8;
          if (bar2) {
            // Pitch/FM warp matching spinning Lissajous figure!
            const car = ctx.createOscillator();
            const mod = ctx.createOscillator();
            const mg = ctx.createGain();
            const g = ctx.createGain();
            car.type = 'sine'; mod.type = 'sine';
            car.frequency.setValueAtTime(f, tt);
            car.frequency.exponentialRampToValueAtTime(f * (b < 6 ? 1.48 : 0.72), tt + d * bDur);
            mod.frequency.setValueAtTime(14 + (b - 4) * 26, tt);
            mg.gain.value = f * 0.42;
            g.gain.setValueAtTime(0.0001, tt);
            g.gain.linearRampToValueAtTime(0.13, tt + 0.01);
            g.gain.exponentialRampToValueAtTime(0.0001, tt + d * bDur);
            mod.connect(mg).connect(car.frequency);
            car.connect(g).connect(dest);
            car.start(tt); mod.start(tt);
            car.stop(tt + d * bDur + 0.03); mod.stop(tt + d * bDur + 0.03);
          } else {
            tone(tt, d * bDur * 0.92, f, 'sine', 0.13, 0.006, 0.03);
          }
        }
      } else if (inst === 'chiptune') {
        // 17. 8-bit: 2 square channels + triangle bass + noise drums + Coin & 1UP SFX!
        for (const [b, d, n] of MOTIF) {
          const tt = at(tStart + b * bDur);
          const f = mtof(n);
          tone(tt, d * bDur * 0.85, f, 'square', 0.075, 0.002, 0.01);
          tone(tt, d * bDur * 0.7, mtof(n - 5), 'square', 0.035, 0.002, 0.01);
        }
        for (const [b, d, n] of BASS) {
          tone(at(tStart + b * bDur), d * bDur * 0.9, mtof(n), 'triangle', 0.16, 0.003, 0.015);
        }
        for (let i = 0; i < 24; i++) {
          const tt = at(tStart + i * 0.25);
          if (i % 4 === 0) kick(tt, 0.16, 180, 65, 0.08);
          else if (i % 4 === 2) noiseHit(tt, 0.055, 'bandpass', 2200, 1.0, 0.09);
          else noiseHit(tt, 0.02, 'highpass', 5000, 1.0, 0.035);
        }
        // Original Coin chime (local = 2.65s) & 1UP fanfare (local = 3.0s)
        const tc = at(tStart + 2.65);
        tone(tc, 0.07, 987.77, 'square', 0.09, 0.001, 0.01);
        tone(tc + 0.07, 0.18, 1318.51, 'square', 0.09, 0.001, 0.02);
        const tu = at(tStart + 3.0);
        const oneUp = [659.25, 783.99, 1318.51, 1046.5, 1174.66, 1567.98];
        for (let i = 0; i < oneUp.length; i++) {
          tone(tu + i * 0.068, 0.062, oneUp[i], 'square', 0.08, 0.001, 0.01);
        }
      } else if (inst === 'midi') {
        // 18. Early Chat Window: Early 2000s MIDI ringtone + fictional IM ping percussion!
        for (const [b, d, n] of MOTIF) {
          const tt = at(tStart + b * bDur);
          const f = mtof(n);
          fmBell(tt, d * bDur * 1.1, f, 2.0, 0.7, 0.095);
        }
        for (const [b, d, n] of BASS) {
          tone(at(tStart + b * bDur), d * bDur * 0.85, mtof(n), 'square', 0.048, 0.005, 0.02);
        }
        // Fictional IM message blips on beats + nudge buzz on bar 2 downbeat!
        for (const bt of [0.5, 1.5, 2.5, 4.5, 5.5, 6.5, 8.5, 10.5]) {
          const tt = at(tStart + bt * bDur);
          tone(tt, 0.05, 1120, 'sine', 0.065, 0.002, 0.01);
          tone(tt + 0.05, 0.07, 1480, 'sine', 0.065, 0.002, 0.01);
        }
        // Window nudge buzz at local = 2.0 and 4.0
        for (const nt of [2.0, 4.0]) {
          const tt = at(tStart + nt);
          tone(tt, 0.16, 195, 'sawtooth', 0.09, 0.003, 0.02, 130);
        }
      } else if (inst === 'vaporwave') {
        // 19. Vaporwave: EXACT prompt spec!
        // Pre-rendered 151.2 BPM +4 semitone 80s mall smooth jazz -> slowed to 0.7937x
        // + 4s long reverb + 4kHz LPF + 0.5Hz detune wobble + light tape hiss + bar-2 4x skip!
        const t0 = at(tStart);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(3900, t0);
        lp.Q.value = 0.8;

        const dryG = ctx.createGain(); dryG.gain.value = 0.45;
        const wetG = ctx.createGain(); wetG.gain.value = 0.72;
        const rev = ctx.createConvolver();
        rev.buffer = revLong;

        lp.connect(dryG).connect(dest);
        lp.connect(rev).connect(wetG).connect(dest);

        // Tape hiss
        const hiss = ctx.createBufferSource();
        hiss.buffer = noiseBuf; hiss.loop = true;
        const hp = ctx.createBiquadFilter(); hp.type = 'bandpass'; hp.frequency.value = 4600; hp.Q.value = 0.7;
        const hg = ctx.createGain(); hg.gain.value = 0.016;
        hiss.connect(hp).connect(hg).connect(dest);
        if (t0 >= minAcT) { hiss.start(t0); hiss.stop(t0 + 6.0); }

        if (vwTape) {
          const playSlice = (when, offsetSrc, durOut, rateStart, rateEnd) => {
            if (when < minAcT) return;
            const s = ctx.createBufferSource();
            s.buffer = vwTape;
            const g = ctx.createGain();
            g.gain.setValueAtTime(0.001, when);
            g.gain.linearRampToValueAtTime(0.9, when + 0.018);
            g.gain.setValueAtTime(0.9, Math.max(when + 0.02, when + durOut - 0.025));
            g.gain.linearRampToValueAtTime(0.001, when + durOut);

            s.playbackRate.setValueAtTime(rateStart, when);
            if (rateEnd != null && rateEnd !== rateStart) {
              s.playbackRate.exponentialRampToValueAtTime(rateEnd, when + durOut);
            }
            // 0.5Hz LFO wobble on detune!
            const lfo = ctx.createOscillator();
            const lg = ctx.createGain();
            lfo.frequency.value = 0.52;
            lg.gain.value = 18; // subtle cents wobble
            lfo.connect(lg).connect(s.detune);

            s.connect(g).connect(lp);
            const durSrc = Math.max(0.05, durOut * Math.max(rateStart, rateEnd || rateStart));
            s.start(when, Math.max(0, Math.min(vwTape.duration - 0.05, offsetSrc)), Math.min(durSrc, vwTape.duration - offsetSrc));
            lfo.start(when); lfo.stop(when + durOut + 0.02);
          };

          const baseRate = 0.7937;
          // 1) Enter with tape slowdown 1.0 -> 0.7937 (0.0 .. 2.0)
          playSlice(t0, 0.0, 0.55, 1.0, baseRate);
          playSlice(t0 + 0.52, 0.52 * baseRate, 1.50, baseRate, baseRate);
          // 2) Bar 2 gag: half-beat (0.25s) repeated 4 times (tape skip stutter: 2.0 .. 3.0)!
          const skipSrcOffset = 2.0 * baseRate;
          for (let k = 0; k < 4; k++) {
            playSlice(t0 + 2.0 + k * 0.25, skipSrcOffset, 0.255, baseRate, baseRate);
          }
          // Resume normal playback (3.0 .. 5.45)
          playSlice(t0 + 3.0, 3.0 * baseRate, 2.48, baseRate, baseRate);
          // 3) Exit tape speedup back to 1.0 on downbeat (5.45 .. 6.0)
          playSlice(t0 + 5.45, Math.min(vwTape.duration - 0.7, 5.45 * baseRate), 0.55, baseRate, 1.0);
        } else {
          // Graceful fallback if OfflineAudioContext tape not yet built
          for (const [b, d, n] of MOTIF) {
            filtTone(at(tStart + b * bDur), d * bDur * 1.4, mtof(n), 'sawtooth', 'lowpass', 1800, 1, 0.1, 0.04);
          }
        }
      } else if (inst === 'pop') {
        // 20. Short Video: Catchy modern Pop Beat + bright heart-like pop SFX
        for (let i = 0; i < 12; i++) {
          const tt = at(tStart + i * 0.5);
          kick(tt, 0.28, 155, 44, 0.19);
          if (i % 2 === 1) noiseHit(tt, 0.09, 'bandpass', 2000, 1.1, 0.14); // clap/snare
          noiseHit(tt + 0.25, 0.032, 'highpass', 7200, 1, 0.05);
        }
        for (const [b, d, n] of MOTIF) {
          const tt = at(tStart + b * bDur);
          const f = mtof(n);
          filtTone(tt, d * bDur * 0.9, f, 'sawtooth', 'lowpass', 3200, 1.2, 0.095, 0.008);
          tone(tt, d * bDur * 0.6, f * 2, 'sine', 0.03, 0.004, 0.04);
        }
        for (const [b, d, n] of BASS) {
          tone(at(tStart + b * bDur), 0.42, mtof(n), 'sawtooth', 0.09, 0.005, 0.03);
        }
        // Like heart pops!
        for (const lt of [1.2, 2.25, 3.1, 4.4]) {
          tone(at(tStart + lt), 0.09, 820, 'sine', 0.08, 0.002, 0.03, 1480);
        }
      } else if (inst === 'synthpiano') {
        // 21. Minimalist SVG / LLM Era: Clean modern synth pulse + crystal piano
        for (let i = 0; i < 24; i++) {
          const n = [62, 69, 74, 78][i % 4];
          filtTone(at(tStart + i * 0.25), 0.18, mtof(n), 'sawtooth', 'lowpass', 1800, 1.5, 0.048, 0.005);
        }
        for (const [b, d, n] of MOTIF) {
          const tt = at(tStart + b * bDur);
          const f = mtof(n);
          tone(tt, d * bDur * 2.2, f, 'triangle', 0.11, 0.004, 0.18);
          tone(tt, d * bDur * 1.4, f * 2, 'sine', 0.045, 0.003, 0.12);
        }
        for (const [b, d, n] of BASS) {
          tone(at(tStart + b * bDur), d * bDur, mtof(n), 'sine', 0.14, 0.01, 0.15);
        }
      }
    }

    function scheduleOutro(fromT) {
      const o0 = B.OUTRO_START;
      if (fromT < B.TOTAL_DUR) {
        for (const [b, d, n] of MOTIF) {
          const relT = b * B.BEAT_DUR;
          const fade = relT < 3.5 ? 1.0 : Math.max(0.08, 1 - (relT - 3.5) / 2.5);
          const tt = at(o0 + relT);
          const f = mtof(n);
          tone(tt, d * B.BEAT_DUR * 1.4, f, 'triangle', 0.095 * fade, 0.006, 0.1);
          fmBell(tt, d * B.BEAT_DUR * 1.8, f, 2.0, 0.5, 0.045 * fade);
          filtTone(tt, d * B.BEAT_DUR * 1.1, f * 0.5, 'sawtooth', 'lowpass', 1500, 1, 0.045 * fade, 0.03);
        }
        for (const [b, d, n] of BASS) {
          const fade = b < 6 ? 1 : 0.45;
          tone(at(o0 + b * B.BEAT_DUR), d * B.BEAT_DUR, mtof(n), 'triangle', 0.13 * fade, 0.02, 0.1);
        }
        const padT = at(o0 + 5.5);
        for (const n of [50, 57, 62, 66]) {
          filtTone(padT, 4.2, mtof(n), 'sawtooth', 'lowpass', 620, 0.7, 0.032, 0.35);
        }
        for (const fl of [5.0, 6.0, 7.0, 7.5]) {
          const ft = o0 + fl;
          if (ft >= fromT - 0.01) shutterClick(at(ft));
        }
        const lastBell = o0 + 11.5;
        if (lastBell >= fromT - 0.01) {
          bell(at(lastBell), 0.25);
        }
      }
    }

    function scheduleFilm(fromT) {
      // Intro (0..5s): solemn documentary low bass strings
      if (fromT < B.INTRO_DUR) {
        const s0 = at(Math.max(0, fromT));
        const rem = B.INTRO_DUR - Math.max(0, fromT);
        if (rem > 0.2) {
          filtTone(s0, rem, mtof(38), 'sawtooth', 'lowpass', 360, 0.8, 0.11, 0.45);
          filtTone(s0, rem, mtof(45), 'sawtooth', 'lowpass', 480, 0.8, 0.065, 0.65);
          if (fromT <= 3.0) {
            kick(at(3.0), 0.24, 92, 48, 0.5);
          }
          if (fromT <= 4.5) {
            tone(at(4.5), 0.45, mtof(69), 'sine', 0.05, 0.02, 0.15);
          }
        }
      }
      for (let i = 0; i < B.ERAS.length; i++) {
        const era = B.ERAS[i];
        if (era.end > fromT && era.start >= fromT - 0.1) {
          scheduleSegment(era, era.start);
        }
      }
      for (let i = 0; i < B.FRAME_TIMES.length; i++) {
        const ft = B.FRAME_TIMES[i];
        if (ft >= fromT - 0.01) {
          bell(at(ft), i === 0 || i === 21 ? 0.22 : 0.18);
        }
      }
      scheduleOutro(fromT);
    }

    return { scheduleSegment, scheduleOutro, scheduleFilm, bell };
  }

  // Real-time interactive playback controller
  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.streamDest = null;
      this.assets = null;
      this.muted = false;
      this.playing = false;
      this._lookaheadTimer = null;
      this._scheduledUpTo = 0;
      this._playOriginAcT = 0;
      this._playOriginFilmT = 0;
      this._activeNodesGain = null;
      this._initPromise = null;
    }

    async ensureInit() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') await this.ctx.resume();
        return this.ctx;
      }
      if (this._initPromise) return this._initPromise;
      this._initPromise = (async () => {
        const AC = root.AudioContext || root.webkitAudioContext;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.78;
        this.master.connect(this.ctx.destination);
        this.streamDest = this.ctx.createMediaStreamDestination();
        this.master.connect(this.streamDest);

        const noise = createNoiseBuffer(this.ctx, 2.0, 'live-noise');
        const revLong = createReverbBuffer(this.ctx, 4.0, 2.6, 'live-vw-reverb');
        let vwTape = null;
        try {
          vwTape = await renderVaporwaveTapeBuffer(this.ctx.sampleRate);
        } catch (e) {
          vwTape = null;
        }
        this.assets = { noise, revLong, vwTape };
        return this.ctx;
      })();
      return this._initPromise;
    }

    setMuted(flag) {
      this.muted = !!flag;
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(this.muted ? 0 : 0.78, this.ctx.currentTime, 0.02);
      }
    }

    getMediaStream() {
      return this.streamDest ? this.streamDest.stream : null;
    }

    stop() {
      this.playing = false;
      if (this._lookaheadTimer) {
        clearInterval(this._lookaheadTimer);
        this._lookaheadTimer = null;
      }
      if (this._activeNodesGain) {
        try {
          this._activeNodesGain.gain.setValueAtTime(0, this.ctx.currentTime);
          this._activeNodesGain.disconnect();
        } catch (e) {}
        this._activeNodesGain = null;
      }
    }

    async start(filmT) {
      await this.ensureInit();
      this.stop();
      this.playing = true;
      this._activeNodesGain = this.ctx.createGain();
      this._activeNodesGain.gain.value = 1;
      this._activeNodesGain.connect(this.master);

      const startT = Math.max(0, Math.min(B.TOTAL_DUR, filmT || 0));
      this._playOriginFilmT = startT;
      this._playOriginAcT = this.ctx.currentTime + 0.04;
      this._scheduledUpTo = startT;

      // Schedule lookahead chunks so seeking stays snappy and zero notes get orphaned!
      const sched = createScheduler(this.ctx, this._activeNodesGain, this.assets, this._playOriginAcT - startT);
      const tick = () => {
        if (!this.playing || !this.ctx) return;
        const nowFilm = this._playOriginFilmT + (this.ctx.currentTime - this._playOriginAcT);
        const horizon = Math.min(B.TOTAL_DUR, nowFilm + 2.5);
        // Intro
        if (this._scheduledUpTo < B.INTRO_DUR && horizon >= 0) {
          const s0 = Math.max(startT, 0);
          const rem = B.INTRO_DUR - s0;
          if (rem > 0.2 && this._scheduledUpTo === startT) {
            const acBase = this._playOriginAcT - startT;
            const osc1 = this.ctx.createOscillator();
            const lp = this.ctx.createBiquadFilter();
            const g = this.ctx.createGain();
            osc1.type = 'sawtooth'; osc1.frequency.value = mtof(38);
            lp.type = 'lowpass'; lp.frequency.value = 360;
            g.gain.setValueAtTime(0.001, acBase + s0);
            g.gain.linearRampToValueAtTime(0.11, acBase + s0 + 0.4);
            g.gain.exponentialRampToValueAtTime(0.0001, acBase + B.INTRO_DUR);
            osc1.connect(lp).connect(g).connect(this._activeNodesGain);
            osc1.start(acBase + s0); osc1.stop(acBase + B.INTRO_DUR + 0.05);
            if (s0 <= 3.0) {
              const timp = this.ctx.createOscillator();
              const tg = this.ctx.createGain();
              timp.type = 'sine';
              timp.frequency.setValueAtTime(92, acBase + 3.0);
              timp.frequency.exponentialRampToValueAtTime(48, acBase + 3.45);
              tg.gain.setValueAtTime(0.24, acBase + 3.0);
              tg.gain.exponentialRampToValueAtTime(0.0001, acBase + 3.55);
              timp.connect(tg).connect(this._activeNodesGain);
              timp.start(acBase + 3.0); timp.stop(acBase + 3.6);
            }
          }
          this._scheduledUpTo = Math.max(this._scheduledUpTo, B.INTRO_DUR);
        }
        // Era segments
        for (let i = 0; i < B.ERAS.length; i++) {
          const era = B.ERAS[i];
          if (era.start >= this._scheduledUpTo - 0.001 && era.start <= horizon) {
            sched.scheduleSegment(era, era.start);
            this._scheduledUpTo = era.end;
          } else if (this._scheduledUpTo > era.start && this._scheduledUpTo < era.end) {
            // Seeking mid-era: schedule remaining notes only once
            sched.scheduleSegment(era, era.start);
            this._scheduledUpTo = era.end;
          }
        }
        // Crossing bells
        for (let i = 0; i < B.FRAME_TIMES.length; i++) {
          const ft = B.FRAME_TIMES[i];
          if (!this._bellSet.has(i) && ft >= startT - 0.01 && ft <= horizon) {
            this._bellSet.add(i);
            sched.bell(this._playOriginAcT - startT + ft, i === 0 || i === 21 ? 0.22 : 0.18);
          }
        }
        // Outro (identical tutti -> fade -> shutter -> solo final bell!)
        if (!this._outroScheduled && horizon >= B.OUTRO_START) {
          this._outroScheduled = true;
          sched.scheduleOutro(startT);
        }
      };

      this._bellSet = new Set();
      this._bellLast = startT;
      this._outroScheduled = false;
      tick();
      this._lookaheadTimer = setInterval(tick, 250);
    }

    currentTime() {
      if (!this.playing || !this.ctx) return this._playOriginFilmT;
      return Math.max(0, Math.min(B.TOTAL_DUR, this._playOriginFilmT + (this.ctx.currentTime - this._playOriginAcT)));
    }
  }

  // Offline full-film WAV renderer (used by tools/render-audio.mjs for MP4 pipeline!)
  async function renderFullWavBase64(sampleRate) {
    const sr = sampleRate || 44100;
    const totalSamples = Math.ceil(B.TOTAL_DUR * sr);
    const OAC = root.OfflineAudioContext || root.webkitOfflineAudioContext;
    const off = new OAC(2, totalSamples, sr);

    const comp = off.createDynamicsCompressor();
    comp.threshold.value = -10;
    comp.knee.value = 12;
    comp.ratio.value = 4;
    comp.attack.value = 0.005;
    comp.release.value = 0.12;
    const master = off.createGain();
    master.gain.value = 0.86;
    comp.connect(master).connect(off.destination);

    const noise = createNoiseBuffer(off, 2.0, 'offline-noise');
    const revLong = createReverbBuffer(off, 4.0, 2.6, 'offline-vw-reverb');
    const vwTape = await renderVaporwaveTapeBuffer(sr);

    const sched = createScheduler(off, comp, { noise, revLong, vwTape }, 0);
    sched.scheduleFilm(0);

    const rendered = await off.startRendering();
    // Encode 16-bit PCM stereo WAV -> Uint8Array
    const ch0 = rendered.getChannelData(0);
    const ch1 = rendered.getChannelData(1);
    const numFrames = rendered.length;
    const dataBytes = numFrames * 4;
    const buf = new ArrayBuffer(44 + dataBytes);
    const dv = new DataView(buf);
    const writeStr = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
    writeStr(0, 'RIFF');
    dv.setUint32(4, 36 + dataBytes, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    dv.setUint32(16, 16, true);
    dv.setUint16(20, 1, true);
    dv.setUint16(22, 2, true);
    dv.setUint32(24, sr, true);
    dv.setUint32(28, sr * 4, true);
    dv.setUint16(32, 4, true);
    dv.setUint16(34, 16, true);
    writeStr(36, 'data');
    dv.setUint32(40, dataBytes, true);
    let idx = 44;
    for (let i = 0; i < numFrames; i++) {
      const l = Math.max(-1, Math.min(1, ch0[i]));
      const r = Math.max(-1, Math.min(1, ch1[i]));
      dv.setInt16(idx, l < 0 ? l * 0x8000 : l * 0x7fff, true);
      dv.setInt16(idx + 2, r < 0 ? r * 0x8000 : r * 0x7fff, true);
      idx += 4;
    }
    return new Uint8Array(buf);
  }

  P.AUDIO = {
    MOTIF,
    AudioEngine,
    renderVaporwaveTapeBuffer,
    renderFullWavBase64,
    mtof,
  };
})(window);
