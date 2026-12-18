# Third-Party Notices

This project (`《鹈鹕测试》——人类自古以来就痴迷于画鹈鹕骑自行车`) is written entirely from scratch using standard browser APIs (HTML5 Canvas 2D and Web Audio API) with zero bundled external libraries, images, fonts, or audio assets.

## Inspiration & Reference

- Reference repository inspected read-only during planning: [Tunai-0511/meme67-art-history](https://github.com/Tunai-0511/meme67-art-history) (`reference/meme67-art-history`).
  - No source code, media, frames, cover images, audio samples,美术简报 texts, or jokes were copied from the reference repository.
  - All media in the reference repository remain **All Rights Reserved** by Tunai-0511 and are completely unused here.

## External Tools (Not Bundled)

- **Google Chrome / Chromium** (used via headless Chrome DevTools Protocol by `tools/*.mjs` for offline frame capture and offline Web Audio rendering).
- **ffmpeg** (LGPL/GPL; invoked externally by `tools/encode.mjs` to encode PNG sequences + WAV into H.264/AAC MP4).

## Public-Domain Homages & Fictional UIs

All historical art styles and motifs referenced belong to the public domain (prehistoric Tassili rock art, ancient Egyptian wall painting, Han stone rubbings, Tang baimiao, Song blue-green landscape & handscroll genre painting, Maya codex, Mughal miniature, Bada Shanren ink painting, Javanese wayang kulit, Hiroshige-style ukiyo-e, Van Gogh's *Starry Night*, Munch's *The Scream*, Bauhaus modernism, *Nosferatu* (1922), 1950s oscilloscope vector graphics, 1980s pixel games, early 2000s instant messengers, vaporwave aesthetics, 2020s vertical short-video feeds, and modern SVG code editors). All modern software, chat apps, games, and video platforms depicted use entirely fictional names, icons, and layouts.

## System Fonts

No fonts are bundled. Canvas rendering uses standard system font stacks with graceful fallbacks (e.g., `Noto Serif SC`, `Source Han Serif CN`, `KaiTi`, `STSong`, `SimSun`, `Georgia`, `Consolas`, `Microsoft YaHei`, `sans-serif`, `serif`, `monospace`).
