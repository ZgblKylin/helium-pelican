(function (global) {
  'use strict';

  const P = (global.Pelican = global.Pelican || {});

  const LOGICAL_H = 1000;
  const ASPECT = 16 / 9;
  const PANEL_WIDTH = LOGICAL_H * ASPECT; // 1777.7777777777778
  const CENTER_X = 500;
  const GROUND_Y = 842;
  const LEFT_X = CENTER_X - PANEL_WIDTH / 2;   // -388.8888888888889
  const RIGHT_X = CENTER_X + PANEL_WIDTH / 2;  // 1388.8888888888889
  const BLEED_X = 720; // safe horizontal bleed beyond logical edges

  const BPM = 120;
  const BEAT_DUR = 60 / BPM; // 0.5 s
  const BAR_DUR = BEAT_DUR * 4; // 2.0 s

  const INTRO_DUR = 5.0; // 2.5 bars
  const ERA_DUR = 6.0;   // 3 bars
  const ERA_COUNT = 21;
  const ERAS_START = INTRO_DUR;
  const ERAS_END = ERAS_START + ERA_COUNT * ERA_DUR; // 131.0 s
  const OUTRO_DUR = 12.0; // 6 bars
  const TOTAL_DUR = ERAS_END + OUTRO_DUR; // 143.0 s

  const SCROLL_SPEED = PANEL_WIDTH / ERA_DUR; // 296.2962962962963 px/s

  const WHEEL_R = 68;
  const WHEEL_OMEGA = SCROLL_SPEED / WHEEL_R; // ~4.3573 rad/s clockwise (+ in Y-down)
  const CRANK_OMEGA = Math.PI * 2; // 1 revolution per 2 beats = 1.0 s

  const ERAS = [
    { index: 0, num: 1, id: 'sahara', zh: '撒哈拉岩画', en: 'Sahara Rock Art', date: '约前 4000 年 · c. 4000 BCE', ink: false, pinned: false, styleHint: 'tassili' },
    { index: 1, num: 2, id: 'egypt', zh: '古埃及壁画', en: 'Ancient Egyptian Wall Painting', date: '约前 1300 年 · c. 1300 BCE', ink: false, pinned: false, styleHint: 'egypt' },
    { index: 2, num: 3, id: 'han', zh: '汉画像石拓片', en: 'Han Stone Rubbing', date: '约公元 100 年 · c. 100 CE', ink: true, pinned: false, styleHint: 'rubbing' },
    { index: 3, num: 4, id: 'tang', zh: '唐代白描', en: 'Tang Dynasty Baimiao', date: '约 750 年 · c. 750 CE', ink: true, pinned: false, styleHint: 'baimiao' },
    { index: 4, num: 5, id: 'song', zh: '宋代青绿山水', en: 'Song Blue-Green Landscape', date: '约 1000 年 · c. 1000 CE', ink: true, pinned: false, styleHint: 'song' },
    { index: 5, num: 6, id: 'qingming', zh: '清明上河图', en: 'Along the River Handscroll', date: '约 1100 年 · c. 1100 CE', ink: true, pinned: false, styleHint: 'jiehua' },
    { index: 6, num: 7, id: 'maya', zh: '玛雅抄本', en: 'Maya Codex', date: '约 1200 年 · c. 1200 CE', ink: false, pinned: false, styleHint: 'maya' },
    { index: 7, num: 8, id: 'mughal', zh: '莫卧儿细密画', en: 'Mughal Miniature', date: '约 1600 年 · c. 1600 CE', ink: false, pinned: false, styleHint: 'mughal' },
    { index: 8, num: 9, id: 'bada', zh: '八大山人写意', en: 'Bada Shanren Freehand Ink', date: '约 1690 年 · c. 1690 CE', ink: true, pinned: false, styleHint: 'xieyi' },
    { index: 9, num: 10, id: 'wayang', zh: '爪哇皮影戏', en: 'Wayang Kulit Shadow Puppet', date: '约 1800 年 · c. 1800 CE', ink: false, pinned: false, quantize: true, styleHint: 'wayang' },
    { index: 10, num: 11, id: 'ukiyo', zh: '日本浮世绘', en: 'Japanese Ukiyo-e', date: '1830 年代 · 1830s', ink: false, pinned: false, styleHint: 'ukiyo' },
    { index: 11, num: 12, id: 'vangogh', zh: '星月夜 · 后印象派', en: 'Post-Impressionist Starry Night', date: '1889 年 · 1889', ink: false, pinned: false, styleHint: 'impasto' },
    { index: 12, num: 13, id: 'munch', zh: '呐喊 · 表现主义', en: 'Expressionist Scream', date: '1893 年 · 1893', ink: false, pinned: false, styleHint: 'munch' },
    { index: 13, num: 14, id: 'bauhaus', zh: '包豪斯几何现代主义', en: 'Bauhaus Geometric Modernism', date: '1919–1920s', ink: false, pinned: false, styleHint: 'bauhaus' },
    { index: 14, num: 15, id: 'nosferatu', zh: '诺斯费拉图 · 表现主义默片', en: 'Nosferatu Silent Shadow', date: '1922 年 · 1922', ink: false, pinned: false, styleHint: 'nosferatu' },
    { index: 15, num: 16, id: 'oscilloscope', zh: '示波器矢量图', en: 'Oscilloscope Vector CRT', date: '1950 年代 · 1950s', ink: false, pinned: true, styleHint: 'crt' },
    { index: 16, num: 17, id: 'pixel', zh: '8-bit 复古像素游戏', en: '8-bit Retro Pixel Game', date: '1980 年代 · 1980s', ink: false, pinned: false, quantize: true, styleHint: 'pixel' },
    { index: 17, num: 18, id: 'chat', zh: '早期聊天窗口', en: 'Early 2000s Chat Window', date: '2000 年代 · 2000s', ink: false, pinned: 'late', quantize: true, styleHint: 'chat' },
    { index: 18, num: 19, id: 'vaporwave', zh: '蒸汽波', en: 'Vaporwave Aesthetics', date: '2010 年代 · 2010s', ink: false, pinned: false, styleHint: 'vaporwave' },
    { index: 19, num: 20, id: 'shortvideo', zh: '竖屏短视频', en: 'Vertical Short Video', date: '2020 年代 · 2020s', ink: false, pinned: true, styleHint: 'shortvideo' },
    { index: 20, num: 21, id: 'svg', zh: '极简 SVG 与代码线框', en: 'Minimalist SVG & Wireframe', date: '2020 年代 · LLM Era', ink: false, pinned: false, styleHint: 'svg' }
  ];

  ERAS.forEach((era) => {
    era.start = ERAS_START + era.index * ERA_DUR;
    era.mid = era.start + ERA_DUR / 2;
    era.end = era.start + ERA_DUR;
  });

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(edge0, edge1, x) {
    const t = clamp((x - edge0) / (edge1 - edge0 || 1e-6), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function easeInOutCubic(t) {
    const x = clamp(t, 0, 1);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  function easeOutBack(t) {
    const x = clamp(t, 0, 1);
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  }

  function easeOutCubic(t) {
    const x = clamp(t, 0, 1);
    return 1 - Math.pow(1 - x, 3);
  }

  function easeInCubic(t) {
    const x = clamp(t, 0, 1);
    return x * x * x;
  }

  function getEraAt(t) {
    if (t < ERAS_START) return null;
    if (t >= ERAS_END) return null;
    const idx = clamp(Math.floor((t - ERAS_START) / ERA_DUR), 0, ERA_COUNT - 1);
    return ERAS[idx];
  }

  function getSectionInfo(t) {
    if (t < ERAS_START) {
      return { kind: 'intro', label: 'INTRO', title: '引言 · 《鹈鹕骑行艺术通史》', local: t, era: null };
    }
    if (t >= ERAS_END) {
      return { kind: 'outro', label: 'OUTRO', title: '尾声 · 新闻发布会展墙', local: t - ERAS_END, era: null };
    }
    const era = getEraAt(t);
    return {
      kind: 'era',
      label: String(era.num).padStart(2, '0'),
      title: `${era.zh} · ${era.date.split('·')[0].trim()}`,
      local: t - era.start,
      era
    };
  }

  // Computes panel scrollDx for an era given global time t
  function getPanelScrollDx(eraIndex, t) {
    const local = t - (ERAS_START + eraIndex * ERA_DUR);
    return SCROLL_SPEED * (3 - local);
  }

  // Returns quantized internal time (for Wayang, 8-bit, Chat GIF) smoothly blending back to continuous near frame boundaries
  function quantizeLocalTime(local, fps, blendWindow) {
    const w = blendWindow == null ? 0.45 : blendWindow;
    const q = Math.floor(local * fps) / fps;
    if (local < w) {
      const a = smoothstep(0, w, local);
      return lerp(local, q, a);
    }
    if (local > ERA_DUR - w) {
      const a = smoothstep(0, w, ERA_DUR - local);
      return lerp(local, q, a);
    }
    return q;
  }

  // Beat pulse peaking sharply on every beat (0.5s) or bar (2.0s)
  function beatPulse(t, period, sharpness) {
    const p = period || BEAT_DUR;
    const s = sharpness || 5;
    const phase = (((t - ERAS_START) % p) + p) % p / p;
    return Math.exp(-phase * s);
  }

  // Transition pulse peaking at every boundary crossing t = 5, 11, ..., 131
  function crossingZoomPulse(t) {
    let best = 0;
    for (let i = 0; i <= ERA_COUNT; i++) {
      const tc = ERAS_START + i * ERA_DUR;
      const d = Math.abs(t - tc);
      if (d < 0.4) {
        const val = Math.exp(-d * d * 28);
        if (val > best) best = val;
      }
    }
    return best;
  }

  // Crossing times list for audio bells & FX
  const CROSSING_TIMES = [];
  for (let i = 0; i <= ERA_COUNT; i++) {
    CROSSING_TIMES.push(ERAS_START + i * ERA_DUR);
  }
  const FINALE_BELL_TIME = 142.0;

  P.beat = {
    LOGICAL_H,
    ASPECT,
    PANEL_WIDTH,
    CENTER_X,
    GROUND_Y,
    LEFT_X,
    RIGHT_X,
    BLEED_X,
    BPM,
    BEAT_DUR,
    BAR_DUR,
    INTRO_DUR,
    ERA_DUR,
    ERA_COUNT,
    ERAS_START,
    ERAS_END,
    OUTRO_DUR,
    TOTAL_DUR,
    SCROLL_SPEED,
    WHEEL_R,
    WHEEL_OMEGA,
    CRANK_OMEGA,
    ERAS,
    CROSSING_TIMES,
    FINALE_BELL_TIME,
    clamp,
    lerp,
    smoothstep,
    easeInOutCubic,
    easeOutBack,
    easeOutCubic,
    easeInCubic,
    getEraAt,
    getSectionInfo,
    getPanelScrollDx,
    quantizeLocalTime,
    beatPulse,
    crossingZoomPulse
  };
})(window);
