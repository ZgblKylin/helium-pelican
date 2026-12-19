# Third-Party Notices

## Project License

《鹈鹕测试》 is an original software and procedural animation project dedicated to the public domain under the **Unlicense** (see [LICENSE](LICENSE)).

All animation rendering code, procedural geometry, 2D inverse-kinematics rig, scene compositions, Web Audio synthesis, and QA/export tooling in this repository were written from scratch.

## Inspiration and Reference Boundary

This project draws high-level structural inspiration (pure `renderAt(t)` scheduling, shared drawing toolkit, beat module, per-era scene modules, frame-by-frame headless capture, and ffmpeg muxing) from:

- **《67：一部藝術史》 (`reference/meme67-art-history`)** by Tunai-0511 — https://github.com/Tunai-0511/meme67-art-history
  - That repository is included strictly as a **read-only git submodule** for reference.
  - Its **source code** is licensed under the MIT License (`reference/meme67-art-history/LICENSE`). No code from it has been copied into this project.
  - Its **finished media** (video, cover, rendered frames, soundtrack, and voice samples) are **All Rights Reserved** (`reference/meme67-art-history/LICENSE-MEDIA.md`). None of those assets are used, sampled, adapted, or redistributed here.
  - Compositions, transitions, visual gags, music, and art briefs in 《鹈鹕测试》 are independently designed.

## Zero Third-Party Media, Audio, or Runtime Libraries

- **No external runtime JavaScript libraries** are bundled or loaded from CDNs. Rendering uses standard browser HTML5 Canvas 2D APIs and ES modules.
- **No third-party audio samples, music tracks, lyrics, or voice recordings** are used. All music, sound effects, bicycle bells, tape-slowed vaporwave buffers, and percussion are synthesized procedurally at runtime/offline via the Web Audio API.
- **No third-party image assets** are bundled. All paper grains, rock textures, silk weaves, dither patterns, film scratches, and halftone screens are generated deterministically by code.
- **System fonts** referenced by CSS/Canvas font stacks (e.g., Microsoft YaHei, SimSun, FangSong, KaiTi, Segoe UI, Georgia) belong to the host operating system and are not bundled or redistributed.

## Public-Domain Historical Art Movements & Works Referenced

The 21 scenes pay original stylistic homage to historical art movements, visual traditions, and public-domain works, including:

- Prehistoric Saharan rock art (Tassili n'Ajjer style)
- Ancient Egyptian tomb wall paintings and hieroglyphic conventions
- Han dynasty stone relief rubbings
- Tang dynasty *baimiao* ink line drawing
- Song dynasty blue-green *shanshui* landscape (homage to Fan Kuan, *Travelers Among Mountains and Streams*)
- *Along the River During the Qingming Festival* (*Qingming Shanghe Tu*, Northern Song scroll tradition)
- Pre-Columbian Maya codices
- Mughal court miniatures
- Bada Shanren (*xieyi* ink wash painting)
- Javanese *Wayang Kulit* shadow puppetry
- Ukiyo-e woodblock prints (Hiroshige *Tōkaidō* tradition)
- Vincent van Gogh, *The Starry Night* (1889)
- Edvard Munch, *The Scream* (1893)
- Bauhaus geometric modernism (1919–1920s)
- German Expressionist silent cinema silhouette heritage (*Nosferatu*, 1922)

Modern era scenes (1950s oscilloscope, 1980s 8-bit pixel game, 2000s chat window, 2010s vaporwave, 2020s vertical short-video app, minimalist SVG/IDE wireframe, and Outro press conference) use **100% original fictional UIs, names, icons, sound effects, and graphics** without real trademarks, logos, copyrighted characters, or proprietary sound effects.

## External Optional Tooling (Not Bundled)

The following external tools may be invoked locally by scripts under `tools/` and are **not** bundled with this repository:

- **Node.js** — MIT License (runtime for local server, QA scripts, and offline export CLI).
- **Google Chrome / Microsoft Edge / Chromium** — host-installed browser discovered automatically (or via `CHROME_PATH`) and controlled over the Chrome DevTools Protocol by `tools/browser.mjs`.
- **FFmpeg** — LGPL/GPL (depending on system build; https://ffmpeg.org) — invoked externally by `tools/render-mp4.mjs` only when exporting offline MP4 video.
- **`puppeteer-core`** — Apache-2.0 — *not required* (optional fallback only if separately installed and explicitly opted in).
