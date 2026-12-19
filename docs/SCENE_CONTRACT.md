# 《鹈鹕测试》 Scene Contract & API Reference

Concise reference for the 21 scene modules (`src/scenes/01-sahara.js` .. `21-svg.js`).

## 1. Hard Rules

- **Pure deterministic `render(ctx, env)`**: output depends strictly on `env.t` / `env.local`. **Zero `Math.random()`**, zero `Date.now()`, zero mutable frame-to-frame state affecting pixels.
- **Zero `TODO` / `FIXME`** comments and zero placeholder stick figures or bare solid-color blocks.
- **Zero external URLs, images, fonts, or copyrighted logos/icons/characters**. Use only public-domain historical inspiration and fictional UI/brand names.
- **Every scene must provide**:
  1. Independent multi-layer background (far parallax + midground landmarks/bystanders + textured ground)
  2. Style-specific redraw of the pelican and bicycle from `env.pose` (do NOT call `drawCanonicalPelicanBike` verbatim as final scene art)
  3. One deadpan era-appropriate visual gag synced to bar 2 (`env.local` ~ `2.0..4.0s`)
  4. Crisp 1080p readable title card (Chinese + English + era) in safe zone

## 2. World Coordinates & Bleed Rules

| Constant | Value | Meaning |
| --- | --- | --- |
| `VIEW_W × VIEW_H` | `1920 × 1080` | Physical canvas size |
| `LOGIC_H` | `1000` | Logical vertical span (`[0, 1000]`) |
| `SCALE` | `1.08` | `VIEW_H / LOGIC_H` |
| `PANEL_WIDTH` | `16000 / 9` (`1777.78`) | Logical visible width |
| `LOGIC_MIN_X` | `-3500 / 9` (`-388.89`) | Left viewport edge (at `dx = 0`) |
| `LOGIC_MAX_X` | `12500 / 9` (`1388.89`) | Right viewport edge (at `dx = 0`) |
| `CENTER_X` | `500` | Pelican horizontal center on screen |
| `GROUND_Y` | `842` | Default ground contact Y |
| `WHEEL_R` | `56` | Wheel radius |
| `SCROLL_SPEED` | `PANEL_WIDTH / 6` (`296.30`) | Horizontal scroll speed (logical px/s) |
| `INTRO_DUR` / `SCENE_DUR` / `OUTRO_DUR` | `5.0` / `6.0` / `12.0` | Section durations (`TOTAL_DUR = 143.0`) |
| `BPM` / `BEAT_SEC` / `BAR_SEC` / `CRANK_PERIOD` | `120` / `0.5` / `2.0` / `1.0` | Rhythm (`1 crank rev = 2 beats`) |

- Stage transforms `ctx` by `ctx.translate(env.scrollDx, 0)` where `env.scrollDx = SCROLL_SPEED * (3 - local)`.
  - At `local = 3.0s`, `scrollDx = 0` and `[LOGIC_MIN_X, LOGIC_MAX_X]` fills the viewport exactly.
  - Because scenes are visible across `local ∈ [0, 6]` (plus neighbor overlap), **world-anchored paint MUST bleed generously** across at least `[LOGIC_MIN_X - 240, LOGIC_MAX_X + 240]` (i.e. `x ∈ [-640, 1640]`, width `2280`) — and even wider for parallax layers!
  - Use `env.pose` directly (already shifted by `setPoseShiftX(pose, -dx)` so the bird stays centered at screen `(500, 842)` while riding through world space!).

## 3. Scene Module Export Contract

Each file `src/scenes/XX-slug.js` must **default-export**:

```js
export default {
  id: 'sahara',        // matches src/beat.js SCENES[i].id
  index: 1,            // 1..21
  zh: '撒哈拉岩画',
  en: 'Saharan Rock Art',
  era: '约前4000',
  render(ctx, env) { /* ... */ },
  // Optional: return opts passed to rig.computePose(t, opts)
  getPoseOpts(t, local, env) { return {}; },
};
```

## 4. `env` Object Passed to `render(ctx, env)`

- `t`: global film time (`0..143`)
- `local`: panel-local time (normally `0..6`; can be `< 0` or `> 6` briefly during neighbor overhang)
- `animLocal`: quantized local time for scenes `10`, `17`, `18` (`getQuantizedLocal(local, 10, 0.45)`), otherwise equals `local`
- `sceneDuration`: `6.0`
- `bar`, `beat`, `beatPhase`, `barPhase`: local bar/beat rhythm helpers
- `scrollDx`: current world offset (`SCROLL_SPEED * (3 - local)`)
- `scrollSpeed`: `SCROLL_SPEED`
- `panelWidth`: `PANEL_WIDTH`
- `minX`, `maxX`, `logicH`, `centerX`, `groundY`, `scale`: stage geometry constants
- `pose`: world-shifted pose (aligned inside the translated world `ctx` so screen pos stays at `(500, 842)`)
- `rawPose`: unshifted pose centered at `(500, 842)` (useful for pinned scenes `16`, `18`, `20` or screen-space overlays!)
- `splitXLeft`, `splitXRight`, `screenSplitX`: active crossing divider coordinates
- `inThumb`: `true` when rendered inside Outro's 22-cell exhibition wall thumbnail
- `kit`, `rig`, `beatInfo`: references to `src/kit/index.js`, `src/rig.js`, and `getTimelineState(t)`

## 5. `src/rig.js` Exports

- Constants: `WHEEL_R` (`56`), `WHEEL_BASE` (`148`), `CRANK_R` (`24`), `SPOKES` (`16`), `LEG_UPPER_LEN` (`68`), `LEG_LOWER_LEN` (`68`).
- `computePose(t, opts)`: supports `centerX`, `groundY`, `bodyScale`, `pitchAngle`, `wheelGroundSampler(x)`, `rearWheelGroundY`, `frontWheelGroundY`, `wheelAngleOverride`, `crankAngleOverride`, `headTurn` (`-1..1`), `pauseFactor` (`0..1`), `jumpY` (negative = UP in Canvas Y-down), `pouchJiggleMul`, `tailSwayMul`.
- `pose` fields:
  - `pose.bike`: `rearHub`, `frontHub`, `rearContact`, `frontContact`, `bb`, `seatCluster`, `seatPostTop`, `saddleRear`, `saddleMid`, `saddleFront`, `headTop`, `headBottom`, `forkCrown`, `stemTop`, `handlebarGrip`, `handlebarFar`, `handlebarTip`, `bell`, `pedalRight`, `pedalLeft`
  - `pose.pelican`: `pelvis`, `hipNear`, `hipFar`, `tailBase`, `tailFeathers` (array of 4 tips), `belly`, `back`, `breast`, `shoulder`, `neckBase`, `neckMid`, `head`, `crown`, `crestTips`, `eye`, `pupil`, `beakBaseTop`, `beakBaseBottom`, `beakMidTop`, `beakTip`, `beakNail`, `pouchBack`, `pouchMid`, `pouchFront`, `wingRight`, `wingLeft`, `legRight`, `legLeft`
  - Legs: `leg.hip`, `leg.trueKnee` (hidden high femur joint), `leg.ankle` (backward-bending avian joint!), `leg.foot` (shared ref with `bike.pedalRight`/`pedalLeft`).
- `setPoseShiftX(pose, dx)`: shifts every `{x, y}` point at most once using a `WeakSet`.
- `clonePose(pose)`: deep clone preserving shared point identity via `WeakMap`.
- `drawCanonicalPelicanBike(ctx, pose, opts)`: high-craft fallback/reference illustration (`opts.mode: 'full' | 'sketch'`).

> **Slope / bridge ground sampling tip**: When implementing `wheelGroundSampler(x)` inside `getPoseOpts(t, local, env)` for sloped ground or arches (Scene 6 Qingming, Scene 15 Nosferatu), convert screen X relative to the scene's world origin (`scrollDx = getScrollDx(local)`), so wheel contact points sample exact world road elevation!

## 6. `src/kit/index.js` Exports

- **Seeded & Math (`seeded.js`)**: `hashString`, `hashInts`, `normalizeSeed`, `mulberry32(seed)` (returns `() => [0,1)`), `seededRandom(seed)` (returns float `[0,1)` directly), `rngFrom(seed)` (returns `{ next, float, range, int, chance, sign, pick, gaussian, fork }`), `valueNoise2D`, `periodicNoise2D`, `fbm2D`, `clamp`, `lerp`, `invLerp`, `remap`, `wrap`, `pingPong`, `smoothstep`, `smootherstep`, easings (`easeInQuad`..`easeOutElastic`).
- **Cached Textures (`texture.js`)**: `createPaperTexture`, `createXuanPaperTexture` (`{ raw: true|false }`), `createSilkTexture`, `createPapyrusTexture`, `createRockWallTexture`, `createBarkPaperTexture`, `createWashiTexture`, `createFilmGrainTexture`, `createOrderedDitherPattern`, `createHalftonePattern`, `tileTexture(ctx, tex, x, y, w, h, alpha, scrollOffsetX, scrollOffsetY)`, `clearTextureCache`.
- **Chinese Ink Toolkit (`ink.js`, scenes 3, 4, 5, 6, 9)**: `taperedBrushStroke`, `flyingWhiteStroke` (飞白), `inkWashBlob` (晕染), `cunStroke` (`'yudian' | 'fupi' | 'pima'`), `jieHuaLine`, `rubbingNoiseOverlay`, `drawStampSeal` (`'baiwen' | 'zhuwen'`).
- **Draw & Stage Helpers (`draw.js`)**: `hexToRgb`, `rgbToHex`, `rgba`, `mixColor`, `safeRoundRect`, `withClip`, `strokeAndFill`, `wobbleLine`, `wobblePolyline`, `wobbleClosedPoly`, `drawOrnamentBorder`, `drawParallaxLayer(ctx, env, factor, drawFn, opts)`, `drawTextWithTracking`, `drawTitleCard(ctx, opts)`.

## 7. Parallax, Pinned & Special Scene Rules

- **Parallax far layers**: Call `kit.drawParallaxLayer(ctx, env, 0.4, (ctx, b) => { /* paint b.minX..b.maxX */ })`. Use `factor` in `0.35..0.5`. Midground props & road surface stay directly in world coords (`1.0×`).
- **Full-pinned scenes (`16 oscilloscope`, `20 shortvideo`)**: Undo stage translation with `ctx.save(); ctx.translate(-env.scrollDx, 0);` and draw using `env.rawPose`. Stage `clip()` at `splitX` handles seamless slide reveal/cover automatically.
- **Half-pinned scene (`18 chat`)**: For `local < 3`, allow GIF/bubble ride-in; for `local >= 3`, cancel `env.scrollDx` delta after `local = 3` so desktop, window, chat area, and bird hold fixed in place while scene 19 slides in from the right.
- **Special camera zoom (`5 song`, `15 nosferatu`)**: Anchor `ctx.scale(z, z)` around the current centered world point `Q = (500 - env.scrollDx, 842)` so the pelican stays centered without drifting, and match boundary frame edges seamlessly.
- **Quantized fps scenes (`10 wayang`, `17 pixel`, `18 chat`)**: Drive character/internal animation from `env.animLocal` (10fps mid-scene, smoothly blending to continuous near crossings) while keeping world scroll smooth.
- **15→16 crossing**: Stage applies neon `#39FF14` electric silhouette strictly clipped to the right of `splitX`; never paint green onto the left Nosferatu side.
- **Title card safe zone**: `drawTitleCard(ctx, { env, index, zh, en, era, style, bg, border, accent, ... })` defaults to `position: 'top-left'`, `pinned: true` (stays clear of pelican `(370..630, 578..842)` and bottom control bar `y > 920`). Pass `position: 'top-right'` when preferred.

## 8. Key Verification Timestamps

- **Intro**: `0.5, 2.0, 3.0, 4.5, 4.9s`
- **Scroll 5-frame strips** (for each scene `i = 1..21`, `t0 = 5 + (i - 1) * 6`): `t0 + [0.15, 1.5, 3.0, 4.5, 5.85]`
- **Pre-view center frame**: `t0 + 3.0` (`dx = 0`)
- **22 frame crossings**: `5, 11, 17, 23, 29, 35, 41, 47, 53, 59, 65, 71, 77, 83, 89, 95, 101, 107, 113, 119, 125, 131`
  - Note: 15→16 electric crossing is at `t = 95.0`! (Scene 15 is `89..95`, Scene 16 is `95..101`!)
- **Outro**: `132, 134, 136, 138, 140, 141.5, 142.5s`
