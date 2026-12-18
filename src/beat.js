(function (root) {
  'use strict';

  const P = (root.Pelican = root.Pelican || {});

  // Logical coordinate space (16:9 viewport mapped to height 1000)
  const LOGICAL_H = 1000;
  const LOGICAL_W = 1000; // Central square stage [0, 1000]
  const PANEL_WIDTH = 16000 / 9; // 1777.777777...
  const SIDE_BLEED = (PANEL_WIDTH - LOGICAL_W) / 2; // 388.888888...
  const VIS_X_MIN = -SIDE_BLEED; // -388.8889
  const VIS_X_MAX = LOGICAL_W + SIDE_BLEED; // 1388.8889
  const SCREEN_CENTER_X = 500;
  const GROUND_Y = 842;

  // Rhythm & timeline (120 BPM)
  const BPM = 120;
  const BEAT_DUR = 60 / BPM; // 0.5s
  const BAR_DUR = BEAT_DUR * 4; // 2.0s
  const INTRO_DUR = 5.0; // 2.5 bars
  const PANEL_DUR = 6.0; // 3 bars
  const OUTRO_DUR = 12.0; // 6 bars
  const SCENE_COUNT = 21;
  const TOTAL_DUR = INTRO_DUR + SCENE_COUNT * PANEL_DUR + OUTRO_DUR; // 143.0s
  const OUTRO_START = INTRO_DUR + SCENE_COUNT * PANEL_DUR; // 131.0s

  // World scroll speed: one panel width per 6s
  const SCROLL_SPEED = PANEL_WIDTH / PANEL_DUR; // 296.296296... logical px/s

  // Shared bicycle wheel radius (used for exact zero-slip rolling)
  const WHEEL_R = 68;

  // Downbeat grid aligned to panel boundaries: t = 1, 3, 5, 7, 9, ...
  // Intro caption 2 lands on t = 3.0s; Panel 1 starts on t = 5.0s; every panel starts at 5 + 6*i
  const FIRST_DOWNBEAT = 1.0;

  const ERAS = [
    { id: '01-sahara', num: 1, key: 'sahara', zh: '撒哈拉岩画', en: 'Sahara Rock Art', year: '约前 4000 年', yearEn: 'c. 4000 BCE', palette: ['#b86a3c', '#5e2c18', '#e6c28b', '#2b1b12'], instrument: 'handdrum' },
    { id: '02-egypt', num: 2, key: 'egypt', zh: '古埃及壁画', en: 'Egyptian Tomb Painting', year: '约前 1300 年', yearEn: 'c. 1300 BCE', palette: ['#d4a44a', '#1d4d82', '#a8472e', '#1e1610'], instrument: 'harp' },
    { id: '03-han', num: 3, key: 'han', zh: '汉画像石拓片', en: 'Han Stone Rubbing', year: '约公元 100 年', yearEn: 'c. 100 CE', palette: ['#161614', '#e8e2d3', '#5c5850', '#b83b2a'], instrument: 'bianzhong' },
    { id: '04-tang', num: 4, key: 'tang', zh: '唐代白描', en: 'Tang Baimiao Ink', year: '约 750 年', yearEn: 'c. 750 CE', palette: ['#e7dbc0', '#1c1814', '#7a6f5b', '#a6382b'], instrument: 'pipa' },
    { id: '05-song', num: 5, key: 'song', zh: '宋代青绿山水', en: 'Song Blue-Green Landscape', year: '约 1000 年', yearEn: 'c. 1000 CE', palette: ['#ebe3cf', '#2f5f66', '#4a7a5c', '#1e211e'], instrument: 'guqin' },
    { id: '06-qingming', num: 6, key: 'qingming', zh: '清明上河图', en: 'Along the River', year: '约 1100 年', yearEn: 'c. 1100 CE', palette: ['#e0cfa6', '#4c6578', '#a06a3e', '#2b241c'], instrument: 'dizi' },
    { id: '07-maya', num: 7, key: 'maya', zh: '玛雅抄本', en: 'Maya Codex', year: '约 1200 年', yearEn: 'c. 1200 CE', palette: ['#e5d5b1', '#1b8a9b', '#b83227', '#1e1812'], instrument: 'ocarina' },
    { id: '08-mughal', num: 8, key: 'mughal', zh: '莫卧儿细密画', en: 'Mughal Miniature', year: '约 1600 年', yearEn: 'c. 1600 CE', palette: ['#f3e9d2', '#176b5c', '#c6352f', '#d9a93d'], instrument: 'sitar' },
    { id: '09-bada', num: 9, key: 'bada', zh: '八大山人写意', en: 'Bada Shanren Ink', year: '约 1690 年', yearEn: 'c. 1690 CE', palette: ['#f0eadc', '#161614', '#6b6a66', '#a82c24'], instrument: 'xiao' },
    { id: '10-wayang', num: 10, key: 'wayang', zh: '爪哇皮影戏', en: 'Wayang Kulit', year: '约 1800 年', yearEn: 'c. 1800 CE', palette: ['#f4cf7a', '#26170b', '#8d5318', '#e8a23d'], instrument: 'gamelan' },
    { id: '11-ukiyoe', num: 11, key: 'ukiyoe', zh: '日本浮世绘', en: 'Ukiyo-e Woodblock', year: '1830 年代', yearEn: '1830s', palette: ['#1d4e78', '#ece2c8', '#c84b31', '#22201e'], instrument: 'shamisen' },
    { id: '12-vangogh', num: 12, key: 'vangogh', zh: '梵高《星月夜》', en: 'The Starry Night', year: '1889 年', yearEn: '1889', palette: ['#152f61', '#2d62a8', '#f2cf4e', '#17281e'], instrument: 'strings' },
    { id: '13-munch', num: 13, key: 'munch', zh: '蒙克《呐喊》', en: 'The Scream', year: '1893 年', yearEn: '1893', palette: ['#cc3a1e', '#e88b26', '#1e2c42', '#7d4d2c'], instrument: 'scream' },
    { id: '14-bauhaus', num: 14, key: 'bauhaus', zh: '包豪斯几何现代主义', en: 'Bauhaus Modernism', year: '1919–1920s', yearEn: '1919–1920s', palette: ['#f4efe2', '#d72621', '#1b4f9c', '#f0be1c'], instrument: 'xylophone' },
    { id: '15-nosferatu', num: 15, key: 'nosferatu', zh: '《诺斯费拉图》', en: 'Nosferatu (Silent Film)', year: '1922 年', yearEn: '1922', palette: ['#0c0e0e', '#3b4442', '#c8cab8', '#7d8376'], instrument: 'organ' },
    { id: '16-oscilloscope', num: 16, key: 'oscilloscope', zh: '示波器矢量图', en: 'CRT Oscilloscope', year: '1950 年代', yearEn: '1950s', palette: ['#030d05', '#39ff14', '#165a18', '#b8ff9e'], instrument: 'sine' },
    { id: '17-pixel', num: 17, key: 'pixel', zh: '8-bit 复古像素游戏', en: '8-bit Retro Game', year: '1980 年代', yearEn: '1980s', palette: ['#5c94fc', '#209428', '#fcb800', '#181425'], instrument: 'chiptune' },
    { id: '18-chat', num: 18, key: 'chat', zh: '早期聊天窗口', en: 'Early 2000s Messenger', year: '2000 年代', yearEn: '2000s', palette: ['#3b6ea5', '#d4d0c8', '#ffffff', '#1b3f6b'], instrument: 'midi' },
    { id: '19-vaporwave', num: 19, key: 'vaporwave', zh: '蒸汽波', en: 'Vaporwave', year: '2010 年代', yearEn: '2010s', palette: ['#1d0838', '#ff47b2', '#00f5ff', '#ff9e3d'], instrument: 'vaporwave' },
    { id: '20-shortvideo', num: 20, key: 'shortvideo', zh: '竖屏短视频', en: 'Vertical Short Video', year: '2020 年代', yearEn: '2020s', palette: ['#0d0d0f', '#ff2d55', '#22d3ee', '#facc15'], instrument: 'pop' },
    { id: '21-svg', num: 21, key: 'svg', zh: '现代极简 SVG 线框', en: 'Minimalist SVG & LLM Era', year: '2020 年代', yearEn: '2020s', palette: ['#0b1220', '#22e6f3', '#e2e8f0', '#334155'], instrument: 'synthpiano' },
  ];

  // Add start/end/mid timings to each era
  for (let i = 0; i < ERAS.length; i++) {
    ERAS[i].start = INTRO_DUR + i * PANEL_DUR;
    ERAS[i].end = ERAS[i].start + PANEL_DUR;
    ERAS[i].mid = ERAS[i].start + PANEL_DUR * 0.5;
  }

  // Smooth C1 bump used for Song (5) uphill wide-shot extra speed (+100 px/s peak)
  // Integral of sin^2(pi * u) for u in [0, 1] is 0.5.
  // Interval local in [1.2, 4.8] => duration 3.6s, peak +100 px/s => total extra distance = 180 px.
  const SONG_INDEX = 4; // 0-based index of panel 5
  const SONG_BOOST_START = 1.2;
  const SONG_BOOST_END = 4.8;
  const SONG_BOOST_PEAK = 100; // px/s

  function songExtraDist(local) {
    if (local <= SONG_BOOST_START) return 0;
    const D = SONG_BOOST_END - SONG_BOOST_START;
    if (local >= SONG_BOOST_END) return SONG_BOOST_PEAK * D * 0.5;
    const u = (local - SONG_BOOST_START) / D;
    // Exact antiderivative of sin^2(pi * u): 0.5 * (u - sin(2*pi*u)/(2*pi))
    return SONG_BOOST_PEAK * D * 0.5 * (u - Math.sin(2 * Math.PI * u) / (2 * Math.PI));
  }

  function songExtraSpeed(local) {
    if (local <= SONG_BOOST_START || local >= SONG_BOOST_END) return 0;
    const D = SONG_BOOST_END - SONG_BOOST_START;
    const u = (local - SONG_BOOST_START) / D;
    const s = Math.sin(Math.PI * u);
    return SONG_BOOST_PEAK * s * s;
  }

  // Cumulative continuous ground travel distance (matches zero-slip everywhere)
  function globalGroundDist(t) {
    const base = t * SCROLL_SPEED;
    const songStart = ERAS[SONG_INDEX].start;
    if (t <= songStart) return base;
    return base + songExtraDist(t - songStart);
  }

  function globalGroundSpeed(t) {
    const songStart = ERAS[SONG_INDEX].start;
    const local = t - songStart;
    return SCROLL_SPEED + songExtraSpeed(local);
  }

  // Exact wheel angle from zero-slip rolling
  function wheelAngleAt(t) {
    return globalGroundDist(t) / WHEEL_R;
  }

  // Crank rotates 1 revolution per 2 beats (= 1.0s at 120 BPM)
  function crankAngleAt(t) {
    return t * Math.PI * 2;
  }

  function beatAt(t) {
    return (t - FIRST_DOWNBEAT) / BEAT_DUR;
  }

  function beatPhase(t) {
    const b = beatAt(t);
    return b - Math.floor(b);
  }

  function barPhase(t) {
    const bar = (t - FIRST_DOWNBEAT) / BAR_DUR;
    return bar - Math.floor(bar);
  }

  // Strong-beat punch envelope (1 right on beat, decays sharply)
  function beatPulse(t, sharpness) {
    const k = sharpness || 8;
    const p = beatPhase(t);
    return Math.exp(-p * k);
  }

  function barPulse(t, sharpness) {
    const k = sharpness || 6;
    const p = barPhase(t);
    return Math.exp(-p * k);
  }

  // Time quantization for retro scenes (10 fps default), smoothly blending back
  // to continuous time within `edgeWindow` seconds of panel start/end.
  function quantizeLocal(local, fps, edgeWindow) {
    const rate = fps || 10;
    const win = edgeWindow == null ? 0.35 : edgeWindow;
    const q = Math.floor(local * rate) / rate;
    if (local < win || local > PANEL_DUR - win) return local;
    return q;
  }

  // Frame crossing timestamps: 22 frames total
  // i = 0 (Intro -> 1) at t = 5, i = 1..20 at t = 11..125, i = 21 (21 -> Outro) at t = 131
  const FRAME_TIMES = [];
  for (let i = 0; i <= SCENE_COUNT; i++) {
    FRAME_TIMES.push(INTRO_DUR + i * PANEL_DUR);
  }

  // Current active panel info at global time t
  function getSceneState(t) {
    const clampedT = Math.max(0, Math.min(TOTAL_DUR, t));
    if (clampedT < INTRO_DUR) {
      return { kind: 'intro', index: -1, local: clampedT, dur: INTRO_DUR, era: null };
    }
    if (clampedT >= OUTRO_START) {
      return { kind: 'outro', index: SCENE_COUNT, local: clampedT - OUTRO_START, dur: OUTRO_DUR, era: null };
    }
    const rel = clampedT - INTRO_DUR;
    const idx = Math.min(SCENE_COUNT - 1, Math.floor(rel / PANEL_DUR));
    const local = rel - idx * PANEL_DUR;
    return { kind: 'scene', index: idx, local, dur: PANEL_DUR, era: ERAS[idx] };
  }

  // World scroll dx for panel i so that at local = 3, dx = 0 (centered)
  function panelDx(local) {
    return SCROLL_SPEED * (3 - local);
  }

  // Screen X of frame i (boundary between panel i-1 and panel i)
  function frameScreenX(frameIndex, t) {
    const ft = FRAME_TIMES[frameIndex];
    return SCREEN_CENTER_X + (ft - t) * SCROLL_SPEED;
  }

  // Crossing zoom pulse on every frame boundary (subtle documentary bump)
  function crossingZoom(t) {
    let best = Infinity;
    for (let i = 0; i < FRAME_TIMES.length; i++) {
      const d = Math.abs(t - FRAME_TIMES[i]);
      if (d < best) best = d;
    }
    if (best > 0.32) return 1;
    const u = 1 - best / 0.32;
    return 1 + 0.032 * u * u * (3 - 2 * u);
  }

  function eraLabelAt(t) {
    const st = getSceneState(t);
    if (st.kind === 'intro') return { num: '00', zh: '序章 · 《鹈鹕骑行艺术通史》', en: 'Intro', year: '序章' };
    if (st.kind === 'outro') return { num: '22', zh: '尾声 · 新闻发布会', en: 'Outro · Press Conference', year: '尾声' };
    const e = st.era;
    return {
      num: String(e.num).padStart(2, '0'),
      zh: e.zh,
      en: e.en,
      year: e.year,
    };
  }

  P.BEAT = {
    LOGICAL_H,
    LOGICAL_W,
    PANEL_WIDTH,
    SIDE_BLEED,
    VIS_X_MIN,
    VIS_X_MAX,
    SCREEN_CENTER_X,
    GROUND_Y,
    BPM,
    BEAT_DUR,
    BAR_DUR,
    INTRO_DUR,
    PANEL_DUR,
    OUTRO_DUR,
    SCENE_COUNT,
    TOTAL_DUR,
    OUTRO_START,
    SCROLL_SPEED,
    WHEEL_R,
    FIRST_DOWNBEAT,
    ERAS,
    FRAME_TIMES,
    SONG_INDEX,
    SONG_BOOST_START,
    SONG_BOOST_END,
    SONG_BOOST_PEAK,
    songExtraDist,
    songExtraSpeed,
    globalGroundDist,
    globalGroundSpeed,
    wheelAngleAt,
    crankAngleAt,
    beatAt,
    beatPhase,
    barPhase,
    beatPulse,
    barPulse,
    quantizeLocal,
    getSceneState,
    panelDx,
    frameScreenX,
    crossingZoom,
    eraLabelAt,
  };
})(window);
