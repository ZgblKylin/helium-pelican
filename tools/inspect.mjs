import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openPelicanSession } from './cdp.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'out', 'inspect');
fs.mkdirSync(OUT, { recursive: true });

function saveDataUrl(dataUrl, filePath) {
  const buf = Buffer.from(dataUrl.split(',')[1], 'base64');
  fs.writeFileSync(filePath, buf);
  return buf.length;
}

// Helper runs inside Chrome to render a crisp labeled contact sheet from an array of { t, label }
async function buildSheet(session, items, cols, cellW, cellH, title, outFile) {
  const dataUrl = await session.evalJs(`(function(){
    const items = ${JSON.stringify(items)};
    const cols = ${cols};
    const cellW = ${cellW};
    const cellH = ${cellH};
    const rows = Math.ceil(items.length / cols);
    const pad = 12;
    const headerH = 44;
    const labelH = 26;
    const outC = document.createElement('canvas');
    outC.width = cols * cellW + (cols + 1) * pad;
    outC.height = headerH + rows * (cellH + labelH) + (rows + 1) * pad;
    const octx = outC.getContext('2d');
    octx.fillStyle = '#121210';
    octx.fillRect(0, 0, outC.width, outC.height);
    octx.fillStyle = '#f2e6c8';
    octx.font = 'bold 22px "Microsoft YaHei", sans-serif';
    octx.textAlign = 'left';
    octx.textBaseline = 'middle';
    octx.fillText(${JSON.stringify(title)}, pad, headerH / 2 + 2);

    const stage = document.getElementById('stage');
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const r = Math.floor(i / cols);
      const c = i % cols;
      const x = pad + c * (cellW + pad);
      const y = headerH + pad + r * (cellH + labelH + pad);
      window.renderAt(it.t);
      octx.drawImage(stage, x, y, cellW, cellH);
      octx.strokeStyle = 'rgba(240, 212, 138, 0.35)';
      octx.lineWidth = 1;
      octx.strokeRect(x, y, cellW, cellH);
      octx.fillStyle = '#1c1a16';
      octx.fillRect(x, y + cellH, cellW, labelH);
      octx.fillStyle = '#ebe0c6';
      octx.font = '13px "Consolas", "Microsoft YaHei", sans-serif';
      octx.fillText(it.label, x + 6, y + cellH + labelH / 2 + 1);
    }
    return outC.toDataURL('image/jpeg', 0.90);
  })()`);
  const bytes = saveDataUrl(dataUrl, path.join(OUT, outFile));
  console.log(`✓ ${outFile} (${(bytes / 1024).toFixed(0)} KB)`);
}

let session;
try {
  session = await openPelicanSession(ROOT);
  const eras = await session.evalJs('window.Pelican.BEAT.ERAS');
  const frameTimes = await session.evalJs('window.Pelican.BEAT.FRAME_TIMES');

  // 1. All 21 eras overview sheet (local = 3.0s centered)
  const overviewItems = eras.map((e) => ({
    t: e.start + 3.0,
    label: `${String(e.num).padStart(2, '0')} ${e.zh} (t=${(e.start + 3).toFixed(1)}s)`,
  }));
  await buildSheet(session, overviewItems, 3, 560, 315, 'All 21 Eras Overview (local = 3.0s centered)', '01_all_21_eras.jpg');

  // 2. Per-era 5-frame scroll displacement comparison sheets (0.15 / 1.5 / 3.0 / 4.5 / 5.85s)
  const offsets = [0.15, 1.5, 3.0, 4.5, 5.85];
  const scrollChunks = [
    { name: '02_scroll_eras_01_07.jpg', list: eras.slice(0, 7) },
    { name: '03_scroll_eras_08_14.jpg', list: eras.slice(7, 14) },
    { name: '04_scroll_eras_15_21.jpg', list: eras.slice(14, 21) },
  ];
  for (const ch of scrollChunks) {
    const items = [];
    for (const e of ch.list) {
      for (const off of offsets) {
        items.push({
          t: e.start + off,
          label: `#${String(e.num).padStart(2, '0')} +${off.toFixed(2)}s`,
        });
      }
    }
    await buildSheet(
      session,
      items,
      5,
      360,
      203,
      `Scroll 5-Frame Verification (0.15 / 1.5 / 3.0 / 4.5 / 5.85s): ${ch.name}`,
      ch.name
    );
  }

  // 3. All 22 frame crossing triplets (splitX - 0.15s, 0.00s, +0.15s)!
  const wipeChunks = [
    { name: '05_wipes_00_10.jpg', start: 0, end: 11 },
    { name: '06_wipes_11_21.jpg', start: 11, end: 22 },
  ];
  for (const wc of wipeChunks) {
    const items = [];
    for (let i = wc.start; i < wc.end; i++) {
      const ft = frameTimes[i];
      const lbl = i === 0 ? 'Intro→01' : i === 21 ? '21→Outro' : `${String(i).padStart(2, '0')}→${String(i + 1).padStart(2, '0')}`;
      for (const dt of [-0.15, 0.0, 0.15]) {
        items.push({
          t: ft + dt,
          label: `${lbl} (${dt >= 0 ? '+' : ''}${dt.toFixed(2)}s)`,
        });
      }
    }
    await buildSheet(
      session,
      items,
      6,
      310,
      174,
      `Frame Crossing Triplets (Frames ${wc.start}–${wc.end - 1})`,
      wc.name
    );
  }

  // 4. Intro + Key Gag Highlights + Outro sequence sheet!
  const specialItems = [
    { t: 0.9, label: 'Intro 0.9s (Caption 1)' },
    { t: 3.15, label: 'Intro 3.15s (Caption 2 punch)' },
    { t: 4.85, label: 'Intro→01 (4.85s)' },
    { t: eras[1].start + 2.8, label: '#02 Egypt Freeze Canon (2.8s)' },
    { t: eras[4].start + 3.0, label: '#05 Song Wide Pullback (3.0s)' },
    { t: eras[5].start + 3.0, label: '#06 Qingming Arch Bridge (3.0s)' },
    { t: eras[12].start + 2.8, label: '#13 Munch Scream (2.8s)' },
    { t: eras[13].start + 3.0, label: '#14 Bauhaus Exploded (3.0s)' },
    { t: eras[14].start + 4.4, label: '#15 Nosferatu Stair Exit (4.4s)' },
    { t: eras[15].start + 2.9, label: '#16 Oscilloscope Lissajous' },
    { t: eras[16].start + 2.8, label: '#17 8-bit Pit Jump + Coin' },
    { t: eras[16].start + 3.2, label: '#17 8-bit 1UP Popup' },
    { t: eras[17].start + 2.08, label: '#18 Chat Window Nudge' },
    { t: eras[18].start + 2.3, label: '#19 Vaporwave Tape Skip' },
    { t: 132.5, label: 'Outro 1.5s (22-Cell Gallery)' },
    { t: 136.05, label: 'Outro 5.05s (Flash Push-in)' },
    { t: 140.0, label: 'Outro 9.0s (Empty Press Seat)' },
    { t: 142.4, label: 'Outro 11.4s (Pelican Zoom-by)' },
  ];
  await buildSheet(session, specialItems, 3, 560, 315, 'Intro, Special Gags & 22-Cell Outro Verification', '07_intro_gags_outro.jpg');

  // High-res PNG of the 22-cell Outro panoramic wall + 15->16 exact crossing frame!
  saveDataUrl(await session.renderFrameDataUrl(132.5, 'image/png', 1.0), path.join(OUT, 'outro_gallery_1080p.png'));
  saveDataUrl(await session.renderFrameDataUrl(frameTimes[15], 'image/png', 1.0), path.join(OUT, 'wipe_15_16_1080p.png'));
  console.log('✓ High-res PNGs saved: outro_gallery_1080p.png, wipe_15_16_1080p.png');

  if (session.consoleErrors.length) {
    console.warn('Browser console errors detected:', session.consoleErrors);
  }
} finally {
  if (session) await session.close();
}
