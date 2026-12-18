(function (global) {
  'use strict';

  const P = (global.Pelican = global.Pelican || {});
  const B = P.beat;
  const K = P.kit;
  const R = P.rig;

  const canvas = document.getElementById('stage');
  const ctx = canvas.getContext('2d');

  // Render a single panel clipped to [clipL, clipR] in screen logical coords
  function renderClippedPanel(sceneId, t, local, dx, clipL, clipR, eraObj, envOut) {
    const scene = P.scenes.get(sceneId);
    if (!scene) return;
    if (clipR <= clipL + 0.01) return;

    ctx.save();
    ctx.beginPath();
    ctx.rect(clipL, -2, clipR - clipL, B.LOGICAL_H + 4);
    ctx.clip();

    // Unified world-scrolling stage transform + WeakSet-deduplicated pose compensation!
    R.setPoseShiftX(-dx);
    const pose = R.computePose(t);
    ctx.translate(dx, 0);

    const env = {
      dx,
      scrollDx: dx,
      pose,
      era: eraObj || null
    };
    scene.render(ctx, t, local, env);
    if (envOut) {
      envOut.nosferatuShadowPose = env.nosferatuShadowPose;
      envOut.dx = dx;
    }
    R.setPoseShiftX(0);
    ctx.restore();
  }

  // Master pure-function frame renderer! NO Math.random(), strictly f(t)!
  function renderAt(tRaw) {
    const t = B.clamp(Number(tRaw) || 0, 0, B.TOTAL_DUR);
    const W = canvas.width;
    const H = canvas.height;
    const scale = H / B.LOGICAL_H; // 1.08 for 1920x1080

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#090a0c';
    ctx.fillRect(0, 0, W, H);

    // Map logical Y in [0, 1000], logical X in [LEFT_X = -388.89, RIGHT_X = 1388.89]
    ctx.scale(scale, scale);
    ctx.translate(-B.LEFT_X, 0);

    // Subtle strong-beat push-in camera bump on every frame crossing!
    const bump = B.crossingZoomPulse(t);
    if (bump > 0.002) {
      const z = 1 + bump * 0.036;
      ctx.translate(B.CENTER_X, 500);
      ctx.scale(z, z);
      ctx.translate(-B.CENTER_X, -500);
    }

    // ===== Dispatch by exact global time t =====
    if (t < 2.0) {
      // Pure Intro documentary slate
      renderClippedPanel('intro', t, t, 0, B.LEFT_X - 4, B.RIGHT_X + 4, null);
    } else if (t < 5.0) {
      // Intro -> Era 1 (Sahara) sliding vertical frame divider!
      const era0 = B.ERAS[0];
      const local0 = t - era0.start; // [-3, 0]
      const dx0 = B.SCROLL_SPEED * (3 - local0);
      const splitX = B.LEFT_X + dx0; // sweeps 1388.89 -> 500!
      renderClippedPanel('intro', t, t, 0, B.LEFT_X - 4, splitX, null);
      renderClippedPanel(era0.id, t, local0, dx0, splitX, B.RIGHT_X + 4, era0);
      K.drawFrameDivider(ctx, splitX);
    } else if (t < B.ERAS_END) {
      // Inside 21 scrolling eras (t ∈ [5, 131))
      const idx = B.clamp(Math.floor((t - B.ERAS_START) / B.ERA_DUR), 0, B.ERA_COUNT - 1);
      const era = B.ERAS[idx];
      const local = t - era.start;
      const dx = B.SCROLL_SPEED * (3 - local);

      if (local < 3.0) {
        // First half: previous panel on LEFT [LEFT_X, splitX], current era on RIGHT [splitX, RIGHT_X]
        const splitX = B.LEFT_X + dx; // sweeps 500 -> -388.89!
        const leftEnv = {};

        if (idx === 0) {
          renderClippedPanel('intro', t, t, 0, B.LEFT_X - 4, splitX, null);
        } else {
          const prevEra = B.ERAS[idx - 1];
          const prevLocal = t - prevEra.start; // [6, 9]
          const prevDx = B.SCROLL_SPEED * (3 - prevLocal);
          renderClippedPanel(prevEra.id, t, prevLocal, prevDx, B.LEFT_X - 4, splitX, prevEra, leftEnv);
        }

        renderClippedPanel(era.id, t, local, dx, splitX, B.RIGHT_X + 4, era);

        // SPECIAL TRANSITION: 15 (Nosferatu) -> 16 (Oscilloscope) green phosphor surge outline
        // STRICTLY clipped to the RIGHT side [splitX, RIGHT_X] so left monochrome shadow stays PURE!
        // Uses exact centered screen pose (no slanted shadow offset!) to align seamlessly with CRT pelican!
        if (idx === 15 && local < 0.72) {
          const eAmt = 1 - B.smoothstep(0, 0.72, local);
          ctx.save();
          ctx.beginPath();
          ctx.rect(splitX, -2, B.RIGHT_X + 4 - splitX, B.LOGICAL_H + 4);
          ctx.clip();
          ctx.globalAlpha = eAmt * 0.75;
          const ePose = R.computePose(t, { shiftX: 0 });
          ctx.shadowColor = '#39ff14';
          ctx.shadowBlur = 24;
          R.drawPelicanBikeSilhouette(ctx, ePose, null, '#39ff14', 4.5);
          ctx.restore();
        }

        K.drawFrameDivider(ctx, splitX, idx === 15 ? 'neon' : 'gold');
      } else {
        // Second half: current era on LEFT [LEFT_X, splitX], next panel on RIGHT [splitX, RIGHT_X]
        const splitX = B.RIGHT_X + dx; // sweeps 1388.89 -> 500!
        const leftEnv = {};
        renderClippedPanel(era.id, t, local, dx, B.LEFT_X - 4, splitX, era, leftEnv);

        if (idx < B.ERA_COUNT - 1) {
          const nextEra = B.ERAS[idx + 1];
          const nextLocal = t - nextEra.start; // [-3, 0]
          const nextDx = B.SCROLL_SPEED * (3 - nextLocal);
          renderClippedPanel(nextEra.id, t, nextLocal, nextDx, splitX, B.RIGHT_X + 4, nextEra);

          // SPECIAL TRANSITION: 15 -> 16 right-clipped electrification entering on beat!
          if (idx === 14 && local > 5.25) {
            const eAmt = B.smoothstep(5.25, 6.0, local);
            ctx.save();
            ctx.beginPath();
            ctx.rect(splitX, -2, B.RIGHT_X + 4 - splitX, B.LOGICAL_H + 4);
            ctx.clip();
            ctx.globalAlpha = eAmt * 0.78;
            const ePose = R.computePose(t, { shiftX: 0 });
            ctx.shadowColor = '#39ff14';
            ctx.shadowBlur = 24;
            R.drawPelicanBikeSilhouette(ctx, ePose, null, '#39ff14', 4.5);
            ctx.restore();
          }
          K.drawFrameDivider(ctx, splitX, idx === 14 ? 'neon' : 'gold');
        } else {
          // Era 21 -> Outro gallery wall sliding in from right!
          renderClippedPanel('outro', t, 0, 0, splitX, B.RIGHT_X + 4, null);
          K.drawFrameDivider(ctx, splitX, 'gold');
        }
      }
    } else if (t < 134.0) {
      // Finish Era 21 -> Outro frame slide cleanly!
      const localOut = t - B.ERAS_END; // [0, 3]
      const prevEra = B.ERAS[20];
      const prevLocal = t - prevEra.start; // [6, 9]
      const prevDx = B.SCROLL_SPEED * (3 - prevLocal);
      const splitX = B.LEFT_X + B.SCROLL_SPEED * (3 - localOut); // sweeps 500 -> -388.89!
      renderClippedPanel(prevEra.id, t, prevLocal, prevDx, B.LEFT_X - 4, splitX, prevEra);
      renderClippedPanel('outro', t, localOut, 0, splitX, B.RIGHT_X + 4, null);
      K.drawFrameDivider(ctx, splitX, 'gold');
    } else {
      // Pure 12s Outro news conference gallery wall!
      renderClippedPanel('outro', t, t - B.ERAS_END, 0, B.LEFT_X - 4, B.RIGHT_X + 4, null);
    }

    ctx.restore();
  }

  // Expose API globally for tools/*.mjs headless verification & rendering
  P.renderAt = renderAt;
  P.canvas = canvas;

  // ===== Headless Mode Check (?headless=1 disables UI chrome & autoplay overhead) =====
  const params = new URLSearchParams(global.location.search);
  if (params.get('headless') === '1') {
    document.body.classList.add('headless');
    const tInit = parseFloat(params.get('t') || '0');
    renderAt(isNaN(tInit) ? 0 : tInit);
    return;
  }

  // ===== Interactive Controls & Live WebM Video Export =====
  const btnPlay = document.getElementById('btn-play');
  const playIcon = document.getElementById('play-icon');
  const eraNum = document.getElementById('era-num');
  const eraName = document.getElementById('era-name');
  const scrubber = document.getElementById('scrubber');
  const eraTicks = document.getElementById('era-ticks');
  const timeLabel = document.getElementById('time-label');
  const btnMute = document.getElementById('btn-mute');
  const btnExport = document.getElementById('btn-export');
  const exportBanner = document.getElementById('export-banner');
  const exportStatus = document.getElementById('export-status');
  const exportProgress = document.getElementById('export-progress');
  const btnCancelExport = document.getElementById('btn-cancel-export');

  // Build timeline tick marks for all 21 eras + Outro
  for (const ct of B.CROSSING_TIMES) {
    const tick = document.createElement('div');
    tick.className = 'era-tick';
    tick.style.left = `${(ct / B.TOTAL_DUR) * 100}%`;
    eraTicks.appendChild(tick);
  }

  let currentT = 0;
  let playing = false;
  let rafId = null;
  let lastPerf = 0;
  let recorder = null;
  let cancelExportFlag = false;

  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function updateHUD(t) {
    const info = B.getSectionInfo(t);
    eraNum.textContent = info.label;
    eraName.textContent = info.title;
    scrubber.value = t.toFixed(2);
    timeLabel.textContent = `${fmtTime(t)} / ${fmtTime(B.TOTAL_DUR)}`;
  }

  function setTime(t, restartAudio) {
    currentT = B.clamp(t, 0, B.TOTAL_DUR);
    renderAt(currentT);
    updateHUD(currentT);
    if (restartAudio && playing && P.audio) {
      P.audio.startFrom(currentT);
    }
  }

  function loop(now) {
    if (!playing) return;
    if (lastPerf === 0) lastPerf = now;
    const dt = (now - lastPerf) / 1000;
    lastPerf = now;
    const audioT = P.audio ? P.audio.getPlaybackTime() : null;
    if (audioT != null) {
      currentT = audioT;
    } else {
      currentT += Math.min(dt, 0.1);
    }
    if (currentT >= B.TOTAL_DUR) {
      currentT = B.TOTAL_DUR;
      renderAt(currentT);
      updateHUD(currentT);
      pause();
      return;
    }
    renderAt(currentT);
    updateHUD(currentT);
    rafId = requestAnimationFrame(loop);
  }

  async function play() {
    if (playing) return;
    if (currentT >= B.TOTAL_DUR - 0.05) currentT = 0;
    playing = true;
    playIcon.textContent = '⏸';
    lastPerf = 0;
    if (P.audio) {
      P.audio.startFrom(currentT);
    }
    rafId = requestAnimationFrame(loop);
  }

  function pause() {
    playing = false;
    playIcon.textContent = '▶';
    if (rafId != null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (P.audio) P.audio.stop();
  }

  btnPlay.addEventListener('click', () => {
    if (playing) pause(); else play();
  });

  btnMute.addEventListener('click', () => {
    const next = !(P.audio && P.audio.isMuted());
    if (P.audio) P.audio.setMuted(next);
    btnMute.textContent = next ? '🔇' : '🔊';
  });

  scrubber.addEventListener('input', () => {
    setTime(parseFloat(scrubber.value), true);
  });

  global.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
      e.preventDefault();
      if (playing) pause(); else play();
    } else if (e.code === 'ArrowRight') {
      setTime(currentT + 2.0, true);
    } else if (e.code === 'ArrowLeft') {
      setTime(currentT - 2.0, true);
    }
  });

  // ===== Live Browser WebM Export (Canvas captureStream + Web Audio MediaStream -> MediaRecorder!) =====
  async function startWebMExport() {
    if (typeof MediaRecorder === 'undefined' || typeof canvas.captureStream !== 'function') {
      alert('当前浏览器不支持 MediaRecorder / canvas.captureStream() 录制导出。');
      return;
    }
    pause();
    cancelExportFlag = false;
    exportBanner.hidden = false;
    exportStatus.textContent = '准备音频合成器与蒸汽波磁带缓冲…';
    exportProgress.style.width = '0%';
    btnExport.classList.add('recording');

    if (P.audio) {
      P.audio.ensureContext();
      if (P.audio.isMuted()) P.audio.setMuted(false);
      await P.audio.renderVaporSourceBuffer().catch(() => null);
    }

    const vStream = canvas.captureStream(30);
    const aStream = P.audio ? P.audio.getMediaStream() : null;
    const tracks = [...vStream.getVideoTracks()];
    if (aStream) tracks.push(...aStream.getAudioTracks());
    const combined = new MediaStream(tracks);

    const mimeCandidates = [
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm'
    ];
    const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';
    const chunks = [];
    recorder = new MediaRecorder(combined, mimeType ? { mimeType, videoBitsPerSecond: 8_000_000 } : undefined);
    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    const donePromise = new Promise((resolve) => {
      recorder.onstop = () => resolve();
    });

    currentT = 0;
    renderAt(0);
    updateHUD(0);
    exportStatus.textContent = '正在启动音频时钟并录制完整成片（约 2:23）…';
    if (P.audio) await P.audio.startFrom(0);
    if (cancelExportFlag) {
      if (P.audio) P.audio.stop();
      btnExport.classList.remove('recording');
      exportBanner.hidden = true;
      return;
    }
    recorder.start(500);
    exportStatus.textContent = '正在实时录制完整成片（约 2:23）…';

    const startWall = performance.now();
    await new Promise((resolve) => {
      function tick(now) {
        if (cancelExportFlag) {
          resolve();
          return;
        }
        const audioT = P.audio ? P.audio.getPlaybackTime() : null;
        const elapsed = audioT != null ? audioT : (now - startWall) / 1000;
        const t = Math.min(elapsed, B.TOTAL_DUR);
        currentT = t;
        renderAt(t);
        updateHUD(t);
        exportProgress.style.width = `${(t / B.TOTAL_DUR) * 100}%`;
        exportStatus.textContent = `录制中：${fmtTime(t)} / ${fmtTime(B.TOTAL_DUR)} (${Math.round((t / B.TOTAL_DUR) * 100)}%)`;
        if (elapsed >= B.TOTAL_DUR) {
          resolve();
        } else {
          requestAnimationFrame(tick);
        }
      }
      requestAnimationFrame(tick);
    });

    if (P.audio) P.audio.stop();
    if (recorder && recorder.state !== 'inactive') recorder.stop();
    await donePromise;

    btnExport.classList.remove('recording');
    exportBanner.hidden = true;

    if (!cancelExportFlag && chunks.length > 0) {
      const blob = new Blob(chunks, { type: mimeType || 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'pelican-test-21-eras.webm';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    }
  }

  btnExport.addEventListener('click', startWebMExport);
  btnCancelExport.addEventListener('click', () => {
    cancelExportFlag = true;
  });

  // Render initial frame immediately on load!
  setTime(0, false);
})(window);
