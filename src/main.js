(function (root) {
  'use strict';

  const P = (root.Pelican = root.Pelican || {});
  const B = P.BEAT;
  const K = P.KIT;
  const R = P.RIG;

  // Ordered scene registry helper
  function getSceneByIndex(idx) {
    if (idx < 0) return P.SCENES['intro'];
    if (idx >= B.SCENE_COUNT) return P.SCENES['outro'];
    const era = B.ERAS[idx];
    return era ? P.SCENES[era.id] : null;
  }

  function renderPanelClipped(ctx, idx, t, clipX0, clipX1, splitX) {
    if (clipX1 <= clipX0) return;
    const sc = getSceneByIndex(idx);
    if (!sc) return;

    ctx.save();
    ctx.beginPath();
    ctx.rect(clipX0, -40, clipX1 - clipX0, B.LOGICAL_H + 80);
    ctx.clip();

    if (idx < 0) {
      // Intro (static archival paper + centered pencil pelican matching shared pose(t))
      const introLocal = t;
      const pose = R.computePose(t);
      sc.render(ctx, pose, t, introLocal, {
        era: null,
        scrollDx: 0,
        local: introLocal,
        thumbnail: false,
        centeredPose: R.computePose(t),
        splitX,
      });
    } else if (idx >= B.SCENE_COUNT) {
      // Outro (gallery wall sliding in seamlessly from right during [128, 134], then steady!)
      const outroLocal = Math.max(0, t - B.OUTRO_START);
      const pose = R.computePose(t);
      sc.render(ctx, pose, t, outroLocal, {
        era: null,
        scrollDx: 0,
        local: outroLocal,
        thumbnail: false,
        centeredPose: R.computePose(t),
        splitX,
      });
    } else {
      const era = B.ERAS[idx];
      const local = t - era.start;
      const dx = B.panelDx(local);
      const pose = R.computePose(t);
      R.setPoseShiftX(pose, -dx);

      ctx.translate(dx, 0);
      sc.render(ctx, pose, t, local, {
        era,
        scrollDx: dx,
        local,
        thumbnail: false,
        centeredPose: R.computePose(t),
        splitX,
      });
    }

    ctx.restore();
  }

  // SPECIAL 15 -> 16 Transition Overlay (strictly right-clipped to x >= splitX!)
  // Right when Nosferatu's shadow crosses the vertical frame into the Oscilloscope,
  // neon electric green (#39FF14) arcs electrify the RIGHT side ONLY — never tinting Nosferatu!
  function drawElectrificationRightClipped(ctx, t, splitX) {
    const crossT = B.FRAME_TIMES[15]; // 95.0s
    const dt = Math.abs(t - crossT);
    if (dt > 1.15) return;
    const strength = Math.pow(1 - dt / 1.15, 1.5);
    if (strength <= 0.02) return;

    ctx.save();
    ctx.beginPath();
    ctx.rect(splitX, 0, B.VIS_X_MAX - splitX + 40, B.LOGICAL_H);
    ctx.clip();

    // Glowing phosphor seam flare hugging the right face of the dividing frame
    const seamG = ctx.createLinearGradient(splitX, 0, splitX + 95, 0);
    seamG.addColorStop(0, `rgba(57, 255, 20, ${0.55 * strength})`);
    seamG.addColorStop(0.35, `rgba(57, 255, 20, ${0.18 * strength})`);
    seamG.addColorStop(1, 'rgba(57, 255, 20, 0)');
    ctx.fillStyle = seamG;
    ctx.fillRect(splitX, 0, 100, B.LOGICAL_H);

    // Crisp electric green contour outline over the centered oscilloscope pelican position (exact 500, 842!)
    const cp = R.computePose(t, { scale: 1.0 });
    ctx.strokeStyle = `rgba(184, 255, 158, ${0.85 * strength})`;
    ctx.shadowColor = '#39ff14';
    ctx.shadowBlur = 22 * strength;
    ctx.lineWidth = 3.2;
    R.tracePelicanBodyFull(ctx, cp); ctx.stroke();
    R.tracePelicanBeak(ctx, cp); ctx.stroke();
    R.tracePelicanPouch(ctx, cp); ctx.stroke();
    R.tracePelicanWing(ctx, cp); ctx.stroke();

    // Deterministic lightning arcs leaping down the RIGHT edge of splitX
    const rng = K.seededRandom('elec-' + Math.floor(t * 24));
    ctx.shadowBlur = 14;
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = `rgba(57, 255, 20, ${0.9 * strength})`;
    for (let k = 0; k < 3; k++) {
      let ax = splitX + 2;
      let ay = 180 + k * 240;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      for (let s = 1; s <= 7; s++) {
        ax = splitX + 2 + rng() * (42 * strength);
        ay += 18 + rng() * 24;
        ctx.lineTo(ax, ay);
      }
      ctx.stroke();
    }

    ctx.restore();
  }

  // PURE deterministic frame renderer: f(t) -> exact 16:9 canvas image!
  function renderAt(tRaw, targetCanvas) {
    const canvas = targetCanvas || document.getElementById('stage');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const t = Math.max(0, Math.min(B.TOTAL_DUR, Number(tRaw) || 0));

    ctx.save();
    // Reset transform cleanly & paint dark fallback base
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0c0b09';
    ctx.fillRect(0, 0, W, H);

    // Map logical 16:9 viewport ([-388.89, 1388.89] x [0, 1000]) onto canvas W x H
    const scale = H / B.LOGICAL_H;
    const offX = (W - B.LOGICAL_W * scale) * 0.5;
    ctx.setTransform(scale, 0, 0, scale, offX, 0);

    // Subtle camera push-in pulse on every strong-beat frame crossing!
    const cz = B.crossingZoom(t);
    if (cz > 1.0002) {
      ctx.translate(B.SCREEN_CENTER_X, 560);
      ctx.scale(cz, cz);
      ctx.translate(-B.SCREEN_CENTER_X, -560);
    }

    const st = B.getSceneState(t);
    const visL = B.VIS_X_MIN - 40;
    const visR = B.VIS_X_MAX + 40;

    let activeFrameIdx = -1;
    let activeSplitX = null;

    if (st.kind === 'intro') {
      // Check if frame 0 (Intro -> Sahara) has entered from the right edge (t >= 2.0s)
      const split0 = B.frameScreenX(0, t);
      if (split0 < B.VIS_X_MAX) {
        activeFrameIdx = 0;
        activeSplitX = split0;
        renderPanelClipped(ctx, -1, t, visL, split0, split0);
        renderPanelClipped(ctx, 0, t, split0, visR, split0);
      } else {
        renderPanelClipped(ctx, -1, t, visL, visR, null);
      }
    } else if (st.kind === 'outro') {
      // Check if frame 21 (SVG -> Outro) is still exiting on the left edge (t <= 134.0s)
      const split21 = B.frameScreenX(B.SCENE_COUNT, t);
      if (split21 > B.VIS_X_MIN) {
        activeFrameIdx = B.SCENE_COUNT;
        activeSplitX = split21;
        renderPanelClipped(ctx, B.SCENE_COUNT - 1, t, visL, split21, split21);
        renderPanelClipped(ctx, B.SCENE_COUNT, t, split21, visR, split21);
      } else {
        renderPanelClipped(ctx, B.SCENE_COUNT, t, visL, visR, null);
      }
    } else {
      const i = st.index;
      if (st.local < 3.0) {
        // Left frame i is visible on screen between [i-1] (left) and [i] (right)
        const sx = B.frameScreenX(i, t);
        if (sx > B.VIS_X_MIN && sx < B.VIS_X_MAX) {
          activeFrameIdx = i;
          activeSplitX = sx;
          renderPanelClipped(ctx, i - 1, t, visL, sx, sx);
          renderPanelClipped(ctx, i, t, sx, visR, sx);
        } else {
          renderPanelClipped(ctx, i, t, visL, visR, null);
        }
      } else {
        // Right frame i+1 is visible on screen between [i] (left) and [i+1] (right)
        const sx = B.frameScreenX(i + 1, t);
        if (sx > B.VIS_X_MIN && sx < B.VIS_X_MAX) {
          activeFrameIdx = i + 1;
          activeSplitX = sx;
          renderPanelClipped(ctx, i, t, visL, sx, sx);
          renderPanelClipped(ctx, i + 1, t, sx, visR, sx);
        } else {
          renderPanelClipped(ctx, i, t, visL, visR, null);
        }
      }
    }

    // Special 15 -> 16 right-clipped electrification overlay!
    if (activeFrameIdx === 15 && activeSplitX != null) {
      drawElectrificationRightClipped(ctx, t, activeSplitX);
    }

    // Draw physical dividing museum picture frame on top of exact clip seam!
    if (activeSplitX != null && activeSplitX > B.VIS_X_MIN - 20 && activeSplitX < B.VIS_X_MAX + 20) {
      K.drawDividingFrame(ctx, activeSplitX, B.LOGICAL_H, t);
    }

    ctx.restore();
  }

  // Player UI controller & WebM browser recorder
  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function initApp() {
    const canvas = document.getElementById('stage');
    const playBtn = document.getElementById('btn-play');
    const muteBtn = document.getElementById('btn-mute');
    const exportBtn = document.getElementById('btn-export');
    const scrub = document.getElementById('scrub');
    const timeEl = document.getElementById('time-readout');
    const eraEl = document.getElementById('era-readout');
    const statusEl = document.getElementById('export-status');

    if (!canvas) return;
    canvas.width = 1920;
    canvas.height = 1080;

    const audio = new P.AUDIO.AudioEngine();
    let currentT = 0;
    let isPlaying = false;
    let isRecording = false;
    let recorder = null;
    let rafId = 0;
    let lastWall = 0;
    let scrubbing = false;

    function updateHUD(t) {
      const lbl = B.eraLabelAt(t);
      if (eraEl) eraEl.textContent = `${lbl.num} · ${lbl.zh}`;
      if (timeEl) timeEl.textContent = `${formatTime(t)} / ${formatTime(B.TOTAL_DUR)}`;
      if (scrub && !scrubbing) scrub.value = t.toFixed(2);
    }

    function drawFrame(t) {
      renderAt(t, canvas);
      updateHUD(t);
    }

    function stopPlayback() {
      isPlaying = false;
      audio.stop();
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      if (playBtn) playBtn.textContent = '▶ 播放';
    }

    async function startPlayback(fromStart) {
      if (fromStart || currentT >= B.TOTAL_DUR - 0.05) currentT = 0;
      isPlaying = true;
      if (playBtn) playBtn.textContent = '❚❚ 暂停';
      try {
        await audio.start(currentT);
      } catch (e) {
        // Fallback silently if audio blocked
      }
      lastWall = performance.now();
      const loop = (now) => {
        if (!isPlaying) return;
        const dt = Math.min(0.1, (now - lastWall) / 1000);
        lastWall = now;
        if (audio.playing) {
          currentT = audio.currentTime();
        } else {
          currentT += dt;
        }
        if (currentT >= B.TOTAL_DUR) {
          currentT = B.TOTAL_DUR;
          drawFrame(currentT);
          stopPlayback();
          if (isRecording && recorder && recorder.state === 'recording') {
            recorder.stop();
          }
          return;
        }
        drawFrame(currentT);
        if (isRecording && statusEl) {
          statusEl.textContent = `录制中 ${Math.round((currentT / B.TOTAL_DUR) * 100)}%`;
        }
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
    }

    if (playBtn) {
      playBtn.addEventListener('click', () => {
        if (isPlaying) stopPlayback();
        else startPlayback(false);
      });
    }

    if (muteBtn) {
      muteBtn.addEventListener('click', () => {
        const next = !audio.muted;
        audio.setMuted(next);
        muteBtn.textContent = next ? '🔇 已静音' : '🔊 音效';
        muteBtn.classList.toggle('is-muted', next);
      });
    }

    if (scrub) {
      scrub.max = String(B.TOTAL_DUR);
      scrub.addEventListener('pointerdown', () => { scrubbing = true; });
      scrub.addEventListener('pointerup', () => { scrubbing = false; });
      scrub.addEventListener('input', () => {
        currentT = parseFloat(scrub.value) || 0;
        drawFrame(currentT);
        if (isPlaying) {
          audio.start(currentT).catch(() => {});
        }
      });
    }

    // One-click browser WebM video export (canvas.captureStream + Web Audio MediaStreamDestination)
    if (exportBtn) {
      exportBtn.addEventListener('click', async () => {
        if (isRecording) {
          if (recorder && recorder.state === 'recording') recorder.stop();
          return;
        }
        if (typeof MediaRecorder === 'undefined') {
          if (statusEl) statusEl.textContent = '当前浏览器不支持 MediaRecorder';
          return;
        }
        stopPlayback();
        if (statusEl) statusEl.textContent = '准备音频合成…';
        try {
          await audio.ensureInit();
          audio.setMuted(false);
          if (muteBtn) { muteBtn.textContent = '🔊 音效'; muteBtn.classList.remove('is-muted'); }

          const vStream = canvas.captureStream(30);
          const aStream = audio.getMediaStream();
          const tracks = [...vStream.getVideoTracks()];
          if (aStream) tracks.push(...aStream.getAudioTracks());
          const combined = new MediaStream(tracks);

          const mime = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']
            .find((m) => MediaRecorder.isTypeSupported(m)) || '';
          const chunks = [];
          recorder = new MediaRecorder(combined, mime ? { mimeType: mime, videoBitsPerSecond: 12000000 } : { videoBitsPerSecond: 12000000 });
          recorder.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) chunks.push(ev.data); };
          recorder.onstop = () => {
            isRecording = false;
            exportBtn.textContent = '● 录制并导出 WebM';
            exportBtn.classList.remove('is-recording');
            const blob = new Blob(chunks, { type: mime || 'video/webm' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'pelican-test-art-history.webm';
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 4000);
            if (statusEl) statusEl.textContent = `导出完成 (${(blob.size / 1048576).toFixed(1)} MB)`;
          };

          isRecording = true;
          exportBtn.textContent = '■ 停止并保存 WebM';
          exportBtn.classList.add('is-recording');
          recorder.start(500);
          await startPlayback(true);
        } catch (err) {
          isRecording = false;
          exportBtn.textContent = '● 录制并导出 WebM';
          exportBtn.classList.remove('is-recording');
          if (statusEl) statusEl.textContent = '导出失败: ' + (err && err.message ? err.message : String(err));
        }
      });
    }

    // Spacebar toggles play/pause; ArrowLeft/Right step 1s
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        if (isPlaying) stopPlayback();
        else startPlayback(false);
      } else if (e.code === 'ArrowRight') {
        currentT = Math.min(B.TOTAL_DUR, currentT + 1.0);
        drawFrame(currentT);
        if (isPlaying) audio.start(currentT).catch(() => {});
      } else if (e.code === 'ArrowLeft') {
        currentT = Math.max(0, currentT - 1.0);
        drawFrame(currentT);
        if (isPlaying) audio.start(currentT).catch(() => {});
      }
    });

    // Support URL hash / query param ?t=35.0 for instant direct jumping
    const qp = new URLSearchParams(window.location.search);
    if (qp.has('t')) {
      currentT = Math.max(0, Math.min(B.TOTAL_DUR, parseFloat(qp.get('t')) || 0));
    }

    drawFrame(currentT);

    // Expose pure hooks for automation, screenshot, contact sheet & MP4 pipelines
    root.renderAt = (t) => {
      currentT = Math.max(0, Math.min(B.TOTAL_DUR, Number(t) || 0));
      drawFrame(currentT);
    };
    root.PelicanRenderReady = true;
  }

  P.renderAt = renderAt;
  P.initApp = initApp;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
})(window);
