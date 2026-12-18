# 穿越21个时代的鹈鹕骑车

## References

- 参考仓库：[《67：一部藝術史》](https://github.com/Tunai-0511/meme67-art-history)
- 原始提示词：[【Opus5.5】震惊！人类已经画了6000多年的鹈鹕骑车？！](https://www.bilibili.com/opus/1261257433279365141)
- 需求细化：[震鲸瘫坐！！deepseek1214王者归来，鹈鹕顷刻炼化自行车穿越时代](https://www.bilibili.com/video/BV1riCRzEEoa)

基于第一组提示词，由 Gemini 4 Neon 合入第二组提示词，并对第二组中未提及的其他板块提示词进行细化。

## 项目概览

《鹈鹕测试》是一支约 **2:23（143 秒）** 的纯代码动画短片：一只白鹈鹕骑着自行车沿连续长卷横向穿行 **21 个时代、地域与艺术风格**，每过一道竖直画框即无缝切换画风、配乐与一本正经的时代小梗。

- **零外部素材 / 零运行时依赖**：纯 HTML5 Canvas 2D + Web Audio API 实时合成。
- **确定性纯函数渲染**：`renderAt(t)` + `seededRandom(seed)`，严禁 `Math.random()`，支持任意拖动进度条与逐帧复现。
- **精细共享 2D IK 骨骼**：`src/rig.js` 精确解算曲柄、链条、16 辐条轮无打滑转动与鹈鹕鸟类反关节双腿逆向运动学（`WeakSet` 防重复平移）。
- **完整实时配乐与音效**：120 BPM 贯穿全片同一原创主旋律，21 套时代乐器音色、22 声过框车铃、尾声齐奏渐弱与独立终铃；蒸汽波版块采用 `OfflineAudioContext` 预渲染 151.2 BPM / +4 半音 80 年代商场爵士素材并降速 `0.7937×` + 4s 混响 + 4kHz 低通 + 摇晃 + 底噪 + 4× 跳针。

## 观看与导出

1. **直接打开播放**：用浏览器直接双击打开 [`index.html`](index.html)（采用经典有序脚本，无需打包或本地服务器），支持播放/暂停（空格键）、进度条拖动、左右方向键步进、静音开关。
2. **浏览器一键导出 WebM**：点击底部 **「● 录制并导出 WebM」**，通过 `canvas.captureStream(30)` 与 Web Audio `MediaStreamDestination` 直出带完整音画的 `pelican-test-art-history.webm`。
3. **离线高码率 1080p MP4 管线**（需 Node 20+、Google Chrome、`ffmpeg`）：
   - 静态扫描、全片无错巡检与确定性校验：`node tools/audit.mjs`
   - 生成全套接触表质检图（21 版块总览、5 帧卷轴对比、22 道过框三连帧、特写与 Outro）：`node tools/inspect.mjs`
   - 离线渲染全片 143s 立体声 WAV：`node tools/render-audio.mjs`
   - 离线渲染 1920×1080 H.264/AAC MP4：`node tools/render-video.mjs 30 out/pelican_test_1080p.mp4 0 143`
   - 单帧截图：`node tools/shot.mjs 95.0 out/frame.png`

## 目录结构

- `index.html` / `styles.css` — 播放器页面与极简控制栏
- `src/beat.js` — 120 BPM 时间轴、无打滑滚动、`PANEL_WIDTH` 与 21 时代元数据
- `src/kit.js` — `seededRandom`、纸纹/颗粒缓存、手绘抖动线条、视差辅助、标题卡与画框绘制
- `src/ink.js` — 汉/唐/宋/清明/八大共用确定性水墨工具（宣纸、绢本、拓片、飞白枯笔、雨点皴、印章）
- `src/rig.js` — 鹈鹕 + 自行车参数化 2D IK 骨骼系统
- `src/audio/synth.js` — Web Audio 实时与离线程序化合成引擎
- `src/scenes/` — `intro.js`、`01-sahara.js` … `21-svg.js`、`outro.js`
- `src/main.js` — 长卷横向驱动、22 道 `Canvas clip()` 无缝过框拼接、15→16 单侧通电叠加与导出控制
- `tools/` — 零依赖 Node Chrome CDP 自动化截图、接触表、审计、音频与 MP4 渲染工具
- `THIRD_PARTY_NOTICES.md` — 第三方致敬与版权说明

已生成成片与质检产物位于 `out/`：
- `out/pelican_test_1080p.mp4` — 完整 2:23、1920×1080、30fps、H.264/AAC 成片
- `out/soundtrack.wav` — 完整 143s 44.1kHz 立体声离线配乐
- `out/inspect/` — 全套接触表与关键帧截图

