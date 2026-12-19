// Master beat, stage coordinate, and 21-era timeline contract for 《鹈鹕测试》.
// All values are deterministic constants derived from 120 BPM and 1920x1080 16:9 canvas.

export const BPM = 120;
export const BEAT_SEC = 0.5;
export const BAR_SEC = 2.0;
export const CRANK_PERIOD = 1.0; // 1 full pedal revolution every 2 beats

export const VIEW_W = 1920;
export const VIEW_H = 1080;
export const LOGIC_H = 1000;
export const SCALE = VIEW_H / LOGIC_H; // 1.08

export const PANEL_WIDTH = 16000 / 9; // 1777.7777777777778
export const LOGIC_MIN_X = -3500 / 9; // -388.8888888888889
export const LOGIC_MAX_X = 12500 / 9; // 1388.8888888888889

export const CENTER_X = 500;
export const GROUND_Y = 842;
export const WHEEL_R = 56;

export const INTRO_DUR = 5.0;
export const SCENE_DUR = 6.0;
export const OUTRO_DUR = 12.0;
export const SCENE_COUNT = 21;
export const TOTAL_DUR = INTRO_DUR + SCENE_COUNT * SCENE_DUR + OUTRO_DUR; // 143.0

export const SCROLL_SPEED = PANEL_WIDTH / SCENE_DUR; // ~296.2963 logical px/s

const RAW_SCENES = [
  {
    id: 'sahara',
    file: 'src/scenes/01-sahara.js',
    zh: '撒哈拉岩画',
    en: 'Saharan Rock Art',
    era: '约前4000',
    inkGroup: false,
    pinnedMode: 'none',
    quantizedFps: null,
    accentColor: '#c95c34',
  },
  {
    id: 'egypt',
    file: 'src/scenes/02-egypt.js',
    zh: '古埃及壁画',
    en: 'Egyptian Wall Painting',
    era: '约前1300',
    inkGroup: false,
    pinnedMode: 'none',
    quantizedFps: null,
    accentColor: '#d4a02b',
  },
  {
    id: 'han',
    file: 'src/scenes/03-han.js',
    zh: '汉画像石拓片',
    en: 'Han Stone Rubbing',
    era: '约100',
    inkGroup: true,
    pinnedMode: 'none',
    quantizedFps: null,
    accentColor: '#d8d0c0',
  },
  {
    id: 'tang',
    file: 'src/scenes/04-tang.js',
    zh: '唐代白描',
    en: 'Tang Baimiao Ink',
    era: '约750',
    inkGroup: true,
    pinnedMode: 'none',
    quantizedFps: null,
    accentColor: '#6e5a44',
  },
  {
    id: 'song',
    file: 'src/scenes/05-song.js',
    zh: '宋代青绿水墨山水',
    en: 'Song Blue-Green Shanshui',
    era: '约1000',
    inkGroup: true,
    pinnedMode: 'none',
    quantizedFps: null,
    accentColor: '#2d7e7a',
  },
  {
    id: 'qingming',
    file: 'src/scenes/06-qingming.js',
    zh: '清明上河图',
    en: 'Along the River',
    era: '约1100',
    inkGroup: true,
    pinnedMode: 'none',
    quantizedFps: null,
    accentColor: '#8f6a40',
  },
  {
    id: 'maya',
    file: 'src/scenes/07-maya.js',
    zh: '玛雅抄本',
    en: 'Maya Codex',
    era: '约1200',
    inkGroup: false,
    pinnedMode: 'none',
    quantizedFps: null,
    accentColor: '#23879c',
  },
  {
    id: 'mughal',
    file: 'src/scenes/08-mughal.js',
    zh: '莫卧儿细密画',
    en: 'Mughal Miniature',
    era: '约1600',
    inkGroup: false,
    pinnedMode: 'none',
    quantizedFps: null,
    accentColor: '#178868',
  },
  {
    id: 'bada',
    file: 'src/scenes/09-bada.js',
    zh: '八大山人写意',
    en: 'Bada Shanren Xieyi',
    era: '约1690',
    inkGroup: true,
    pinnedMode: 'none',
    quantizedFps: null,
    accentColor: '#2a2826',
  },
  {
    id: 'wayang',
    file: 'src/scenes/10-wayang.js',
    zh: '爪哇皮影戏',
    en: 'Wayang Kulit',
    era: '约1800',
    inkGroup: false,
    pinnedMode: 'none',
    quantizedFps: 10,
    accentColor: '#d69338',
  },
  {
    id: 'ukiyo',
    file: 'src/scenes/11-ukiyo.js',
    zh: '日本浮世绘',
    en: 'Ukiyo-e Woodblock',
    era: '1830s',
    inkGroup: false,
    pinnedMode: 'none',
    quantizedFps: null,
    accentColor: '#224f84',
  },
  {
    id: 'vangogh',
    file: 'src/scenes/12-vangogh.js',
    zh: '梵高《星月夜》',
    en: 'The Starry Night',
    era: '1889',
    inkGroup: false,
    pinnedMode: 'none',
    quantizedFps: null,
    accentColor: '#f0c435',
  },
  {
    id: 'munch',
    file: 'src/scenes/13-munch.js',
    zh: '蒙克《呐喊》',
    en: 'The Scream',
    era: '1893',
    inkGroup: false,
    pinnedMode: 'none',
    quantizedFps: null,
    accentColor: '#e05824',
  },
  {
    id: 'bauhaus',
    file: 'src/scenes/14-bauhaus.js',
    zh: '包豪斯几何现代主义',
    en: 'Bauhaus Modernism',
    era: '1919–1920s',
    inkGroup: false,
    pinnedMode: 'none',
    quantizedFps: null,
    accentColor: '#d62d20',
  },
  {
    id: 'nosferatu',
    file: 'src/scenes/15-nosferatu.js',
    zh: '《诺斯费拉图》',
    en: 'Nosferatu',
    era: '1922',
    inkGroup: false,
    pinnedMode: 'none',
    quantizedFps: null,
    accentColor: '#8f99a3',
  },
  {
    id: 'oscilloscope',
    file: 'src/scenes/16-oscilloscope.js',
    zh: '示波器矢量图',
    en: 'Oscilloscope Vector',
    era: '1950s',
    inkGroup: false,
    pinnedMode: 'full',
    quantizedFps: null,
    accentColor: '#39ff14',
  },
  {
    id: 'pixel',
    file: 'src/scenes/17-pixel.js',
    zh: '8-bit 复古像素游戏',
    en: '8-bit Pixel Game',
    era: '1980s',
    inkGroup: false,
    pinnedMode: 'none',
    quantizedFps: 10,
    accentColor: '#f7c631',
  },
  {
    id: 'chat',
    file: 'src/scenes/18-chat.js',
    zh: '早期聊天窗口',
    en: 'Early Chat Window',
    era: '2000s',
    inkGroup: false,
    pinnedMode: 'half',
    quantizedFps: 10,
    accentColor: '#3d7ac9',
  },
  {
    id: 'vaporwave',
    file: 'src/scenes/19-vaporwave.js',
    zh: '蒸汽波',
    en: 'Vaporwave',
    era: '2010s',
    inkGroup: false,
    pinnedMode: 'none',
    quantizedFps: null,
    accentColor: '#ff4fb8',
  },
  {
    id: 'shortvideo',
    file: 'src/scenes/20-shortvideo.js',
    zh: '竖屏短视频',
    en: 'Vertical Short Video',
    era: '2020s',
    inkGroup: false,
    pinnedMode: 'full',
    quantizedFps: null,
    accentColor: '#ff3366',
  },
  {
    id: 'svg',
    file: 'src/scenes/21-svg.js',
    zh: '现代极简 SVG 矢量与代码线框',
    en: 'Minimalist SVG & Wireframe',
    era: '2020s',
    inkGroup: false,
    pinnedMode: 'none',
    quantizedFps: null,
    accentColor: '#00e5ff',
  },
];

export const SCENES = Object.freeze(
  RAW_SCENES.map((s, i) => {
    const index = i + 1;
    const t0 = INTRO_DUR + i * SCENE_DUR;
    const t1 = t0 + SCENE_DUR;
    return Object.freeze({
      ...s,
      index,
      slug: s.id,
      t0,
      t1,
    });
  })
);

const CROSSING_TIMES = Object.freeze(
  Array.from({ length: SCENE_COUNT + 1 }, (_, i) => INTRO_DUR + i * SCENE_DUR)
);

/**
 * Horizontal world-layer offset for a panel given its local time (seconds).
 * At local = 3.0s, dx = 0 (panel centered cleanly in viewport).
 */
export function getScrollDx(local) {
  return SCROLL_SPEED * (3.0 - local);
}

/**
 * All 22 frame-crossing timestamps (Intro->1 at 5s, ..., 21->Outro at 131s).
 */
export function getCrossingTimes() {
  return CROSSING_TIMES.slice();
}

/**
 * Compute full deterministic timeline metadata at global time t (clamped to [0, TOTAL_DUR]).
 */
export function getTimelineState(t) {
  const safeT = Number.isFinite(t) ? Math.max(0, Math.min(TOTAL_DUR, t)) : 0;
  const globalBeatIndex = Math.floor(safeT / BEAT_SEC);
  const globalBarIndex = Math.floor(safeT / BAR_SEC);
  const beatPhase = (safeT % BEAT_SEC) / BEAT_SEC;
  const barPhase = (safeT % BAR_SEC) / BAR_SEC;

  // Nearest frame crossing for camera punch / SFX alignment
  let nearestCrossing = CROSSING_TIMES[0];
  let nearestCrossingIndex = 0;
  let minAbsDist = Math.abs(safeT - nearestCrossing);
  for (let i = 1; i < CROSSING_TIMES.length; i++) {
    const d = Math.abs(safeT - CROSSING_TIMES[i]);
    if (d < minAbsDist) {
      minAbsDist = d;
      nearestCrossing = CROSSING_TIMES[i];
      nearestCrossingIndex = i;
    }
  }
  const crossingDist = safeT - nearestCrossing;

  const scenesEnd = INTRO_DUR + SCENE_COUNT * SCENE_DUR;
  if (safeT < INTRO_DUR) {
    const local = safeT;
    return {
      t: safeT,
      phase: 'intro',
      sceneIndex: 0,
      scene: null,
      local,
      dur: INTRO_DUR,
      bar: Math.floor(local / BAR_SEC),
      beat: Math.floor(local / BEAT_SEC),
      globalBar: globalBarIndex,
      globalBeat: globalBeatIndex,
      beatPhase,
      barPhase,
      isStrongBeat: barPhase < 0.2,
      nearestCrossing,
      nearestCrossingIndex,
      crossingDist,
      labelZh: '开场 · 引言',
      labelEn: 'Intro',
      era: '《鹈鹕骑行艺术通史》',
    };
  }

  if (safeT < scenesEnd) {
    const idx0 = Math.min(SCENE_COUNT - 1, Math.floor((safeT - INTRO_DUR) / SCENE_DUR));
    const scene = SCENES[idx0];
    const local = safeT - scene.t0;
    const localBeatPhase = (local % BEAT_SEC) / BEAT_SEC;
    const localBarPhase = (local % BAR_SEC) / BAR_SEC;
    return {
      t: safeT,
      phase: 'scene',
      sceneIndex: scene.index,
      scene,
      local,
      dur: SCENE_DUR,
      bar: Math.floor(local / BAR_SEC),
      beat: Math.floor(local / BEAT_SEC),
      globalBar: globalBarIndex,
      globalBeat: globalBeatIndex,
      beatPhase: localBeatPhase,
      barPhase: localBarPhase,
      isStrongBeat: localBarPhase < 0.2,
      nearestCrossing,
      nearestCrossingIndex,
      crossingDist,
      labelZh: `${scene.index}. ${scene.zh}`,
      labelEn: scene.en,
      era: scene.era,
    };
  }

  const local = safeT - scenesEnd;
  const localBeatPhase = (local % BEAT_SEC) / BEAT_SEC;
  const localBarPhase = (local % BAR_SEC) / BAR_SEC;
  return {
    t: safeT,
    phase: 'outro',
    sceneIndex: SCENE_COUNT + 1,
    scene: null,
    local,
    dur: OUTRO_DUR,
    bar: Math.floor(local / BAR_SEC),
    beat: Math.floor(local / BEAT_SEC),
    globalBar: globalBarIndex,
    globalBeat: globalBeatIndex,
    beatPhase: localBeatPhase,
    barPhase: localBarPhase,
    isStrongBeat: localBarPhase < 0.2,
    nearestCrossing,
    nearestCrossingIndex,
    crossingDist,
    labelZh: '尾声 · 新闻发布会',
    labelEn: 'Outro · Press Conference',
    era: '22 格展墙',
  };
}

function smooth01(u) {
  const c = Math.max(0, Math.min(1, u));
  return c * c * (3 - 2 * c);
}

/**
 * Quantize internal animation time (e.g., 10fps for Wayang/Pixel/Chat)
 * while smoothly blending back to continuous time inside `blendMargin`
 * seconds of both frame crossings so cross-frame clips match seamlessly.
 */
export function getQuantizedLocal(local, fps = 10, blendMargin = 0.45) {
  if (!fps || fps <= 0 || !Number.isFinite(local)) return local;
  if (local <= 0 || local >= SCENE_DUR) return local;

  const stepped = Math.floor(local * fps) / fps;
  if (!blendMargin || blendMargin <= 0) return stepped;

  const m = Math.min(blendMargin, SCENE_DUR * 0.4);
  if (local < m) {
    const w = smooth01(local / m);
    return local + (stepped - local) * w;
  }
  if (local > SCENE_DUR - m) {
    const w = smooth01((SCENE_DUR - local) / m);
    return local + (stepped - local) * w;
  }
  return stepped;
}
