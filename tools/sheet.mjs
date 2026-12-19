import fs from 'node:fs';
import path from 'node:path';
import { startServer, DEFAULT_ROOT } from './serve.mjs';
import { launchBrowser } from './browser.mjs';

const INTRO_DUR = 5.0;
const SCENE_DUR = 6.0;
const OUTRO_DUR = 12.0;
const SCROLL_LOCALS = [0.15, 1.5, 3.0, 4.5, 5.85];
const INTRO_TIMES = [0.5, 2.0, 3.0, 4.5, 4.9];
const OUTRO_TIMES = [132.0, 134.0, 136.0, 138.0, 140.0, 141.5, 142.5];

const DEFAULT_SCENES = [
  { index: 1, id: 'sahara', zh: '撒哈拉岩画', en: 'Saharan Rock Art', era: '约前4000' },
  { index: 2, id: 'egypt', zh: '古埃及壁画', en: 'Egyptian Wall Painting', era: '约前1300' },
  { index: 3, id: 'han', zh: '汉画像石拓片', en: 'Han Stone Rubbing', era: '约100' },
  { index: 4, id: 'tang', zh: '唐代白描', en: 'Tang Baimiao Ink', era: '约750' },
  { index: 5, id: 'song', zh: '宋代青绿水墨山水', en: 'Song Blue-Green Shanshui', era: '约1000' },
  { index: 6, id: 'qingming', zh: '清明上河图', en: 'Along the River', era: '约1100' },
  { index: 7, id: 'maya', zh: '玛雅抄本', en: 'Maya Codex', era: '约1200' },
  { index: 8, id: 'mughal', zh: '莫卧儿细密画', en: 'Mughal Miniature', era: '约1600' },
  { index: 9, id: 'bada', zh: '八大山人写意', en: 'Bada Shanren Xieyi', era: '约1690' },
  { index: 10, id: 'wayang', zh: '爪哇皮影戏', en: 'Wayang Kulit', era: '约1800' },
  { index: 11, id: 'ukiyo', zh: '日本浮世绘', en: 'Ukiyo-e Woodblock', era: '1830s' },
  { index: 12, id: 'vangogh', zh: '梵高《星月夜》', en: 'The Starry Night', era: '1889' },
  { index: 13, id: 'munch', zh: '蒙克《呐喊》', en: 'The Scream', era: '1893' },
  { index: 14, id: 'bauhaus', zh: '包豪斯几何现代主义', en: 'Bauhaus Modernism', era: '1919–1920s' },
  { index: 15, id: 'nosferatu', zh: '《诺斯费拉图》', en: 'Nosferatu', era: '1922' },
  { index: 16, id: 'oscilloscope', zh: '示波器矢量图', en: 'Oscilloscope Vector', era: '1950s' },
  { index: 17, id: 'pixel', zh: '8-bit 复古像素游戏', en: '8-bit Pixel Game', era: '1980s' },
  { index: 18, id: 'chat', zh: '早期聊天窗口', en: 'Early Chat Window', era: '2000s' },
  { index: 19, id: 'vaporwave', zh: '蒸汽波', en: 'Vaporwave', era: '2010s' },
  { index: 20, id: 'shortvideo', zh: '竖屏短视频', en: 'Vertical Short Video', era: '2020s' },
  { index: 21, id: 'svg', zh: '现代极简 SVG 矢量与代码线框', en: 'Minimalist SVG & Wireframe', era: '2020s' },
];

function parseSceneFilter(spec) {
  if (!spec) return null;
  const set = new Set();
  for (const part of spec.split(',')) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    if (trimmed.includes('-')) {
      const [aStr, bStr] = trimmed.split('-');
      const a = Number(aStr);
      const b = Number(bStr);
      if (!Number.isInteger(a) || !Number.isInteger(b) || a < 1 || b > 21 || a > b) {
        throw new Error(`Invalid scene range: "${trimmed}"`);
      }
      for (let k = a; k <= b; k++) set.add(k);
    } else {
      const n = Number(trimmed);
      if (!Number.isInteger(n) || n < 1 || n > 21) {
        throw new Error(`Invalid scene index: "${trimmed}"`);
      }
      set.add(n);
    }
  }
  return Array.from(set).sort((a, b) => a - b);
}

function parseArgs(argv) {
  const opts = {
    mode: 'previews',
    out: path.join(DEFAULT_ROOT, 'out'),
    scenes: null,
    individuals: true,
    timeout: 60000,
    port: 0,
    allowErrors: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = () => argv[++i];
    if (arg === '--mode') opts.mode = next();
    else if (arg.startsWith('--mode=')) opts.mode = arg.slice(7);
    else if (arg === '--out') opts.out = path.resolve(next());
    else if (arg.startsWith('--out=')) opts.out = path.resolve(arg.slice(6));
    else if (arg === '--scenes') opts.scenes = parseSceneFilter(next());
    else if (arg.startsWith('--scenes=')) opts.scenes = parseSceneFilter(arg.slice(9));
    else if (arg === '--no-individuals') opts.individuals = false;
    else if (arg === '--timeout') opts.timeout = Number(next());
    else if (arg === '--port') opts.port = Number(next());
    else if (arg === '--allow-errors') opts.allowErrors = true;
    else if (arg === '--help' || arg === '-h') {
      console.log('Usage: node tools/sheet.mjs --mode previews|scroll|crossings|intro-outro|all [--scenes 1,5,15] [--out out] [--no-individuals]');
      process.exit(0);
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }

  const validModes = ['previews', 'scroll', 'crossings', 'intro-outro', 'all'];
  if (!validModes.includes(opts.mode)) {
    throw new Error(`Invalid --mode "${opts.mode}". Expected one of: ${validModes.join(', ')}`);
  }
  return opts;
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function saveDataUrl(outPath, dataUrl) {
  const comma = dataUrl.indexOf(',');
  if (comma === -1) throw new Error(`Invalid data URL for ${outPath}`);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const buf = Buffer.from(dataUrl.slice(comma + 1), 'base64');
  fs.writeFileSync(outPath, buf);
  return buf.length;
}

async function installSheetHelper(page) {
  await page.evaluate(`(() => {
    const FONT_UI = '"Microsoft YaHei", "Segoe UI", system-ui, sans-serif';
    function getStageCanvas() {
      const c = document.querySelector('canvas');
      if (!c) throw new Error('Stage canvas not found');
      return c;
    }
    function callRender(t) {
      const fn = typeof window.renderAt === 'function' ? window.renderAt : window.PELICAN_STAGE.renderAt;
      fn(t);
    }
    function snapshotCanvas(w, h) {
      const src = getStageCanvas();
      const snap = document.createElement('canvas');
      snap.width = w;
      snap.height = h;
      const sctx = snap.getContext('2d');
      sctx.imageSmoothingEnabled = true;
      sctx.imageSmoothingQuality = 'high';
      sctx.drawImage(src, 0, 0, w, h);
      return snap;
    }
    function renderGridSheet({ title, items, cols, cellW, cellH, labelH = 38, pad = 16, headerH = 54, drawCenterLine = false }) {
      const rows = Math.ceil(items.length / cols);
      const totalW = pad + cols * (cellW + pad);
      const totalH = headerH + pad + rows * (cellH + labelH + pad);
      const sheet = document.createElement('canvas');
      sheet.width = totalW;
      sheet.height = totalH;
      const ctx = sheet.getContext('2d');

      ctx.fillStyle = '#111419';
      ctx.fillRect(0, 0, totalW, totalH);

      ctx.fillStyle = '#1b2029';
      ctx.fillRect(0, 0, totalW, headerH);
      ctx.fillStyle = '#e8ecf1';
      ctx.font = 'bold 24px ' + FONT_UI;
      ctx.textBaseline = 'middle';
      ctx.fillText(title, pad, headerH / 2);

      // Logical center x = 500 in [-3500/9, 12500/9] -> fraction = (500 + 3500/9) / (16000/9) = 0.5
      const centerFrac = 0.5;

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = pad + col * (cellW + pad);
        const y = headerH + pad + row * (cellH + labelH + pad);

        callRender(item.t);
        const src = getStageCanvas();
        ctx.fillStyle = '#000';
        ctx.fillRect(x, y, cellW, cellH);
        ctx.drawImage(src, x, y, cellW, cellH);

        if (drawCenterLine) {
          ctx.save();
          ctx.strokeStyle = 'rgba(255, 80, 120, 0.55)';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([5, 5]);
          ctx.beginPath();
          ctx.moveTo(x + cellW * centerFrac, y);
          ctx.lineTo(x + cellW * centerFrac, y + cellH);
          ctx.stroke();
          ctx.restore();
        }

        ctx.strokeStyle = '#333c4a';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, cellW - 1, cellH - 1);

        ctx.fillStyle = '#1b2029';
        ctx.fillRect(x, y + cellH, cellW, labelH);
        let subW = 0;
        if (item.sub) {
          ctx.fillStyle = '#9aa8ba';
          ctx.font = '13px ' + FONT_UI;
          subW = ctx.measureText(item.sub).width + 12;
          ctx.fillText(item.sub, x + cellW - subW + 4, y + cellH + labelH * 0.5);
        }
        ctx.fillStyle = '#f0f3f7';
        ctx.font = 'bold 16px ' + FONT_UI;
        ctx.textBaseline = 'middle';
        ctx.fillText(item.label, x + 8, y + cellH + labelH * 0.5, Math.max(40, cellW - 16 - subW));
      }
      return sheet.toDataURL('image/png');
    }

    function renderIndividual(t) {
      callRender(t);
      return getStageCanvas().toDataURL('image/png');
    }

    function renderStripRow({ title, frames, frameW = 480, frameH = 270, pad = 10, labelH = 28, headerH = 42, drawCenterLine = true }) {
      const totalW = pad + frames.length * (frameW + pad);
      const totalH = headerH + pad + frameH + labelH + pad;
      const sheet = document.createElement('canvas');
      sheet.width = totalW;
      sheet.height = totalH;
      const ctx = sheet.getContext('2d');

      ctx.fillStyle = '#111419';
      ctx.fillRect(0, 0, totalW, totalH);
      ctx.fillStyle = '#1b2029';
      ctx.fillRect(0, 0, totalW, headerH);
      ctx.fillStyle = '#eef2f6';
      ctx.font = 'bold 20px ' + FONT_UI;
      ctx.textBaseline = 'middle';
      ctx.fillText(title, pad, headerH / 2);

      for (let i = 0; i < frames.length; i++) {
        const f = frames[i];
        const x = pad + i * (frameW + pad);
        const y = headerH + pad;
        callRender(f.t);
        const src = getStageCanvas();
        ctx.drawImage(src, x, y, frameW, frameH);

        if (drawCenterLine) {
          ctx.save();
          ctx.strokeStyle = 'rgba(0, 255, 200, 0.45)';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([5, 5]);
          ctx.beginPath();
          ctx.moveTo(x + frameW * 0.5, y);
          ctx.lineTo(x + frameW * 0.5, y + frameH);
          ctx.stroke();
          ctx.restore();
        }

        ctx.strokeStyle = '#333c4a';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, frameW - 1, frameH - 1);

        ctx.fillStyle = '#1d2430';
        ctx.fillRect(x, y + frameH, frameW, labelH);
        ctx.fillStyle = '#e4ebf4';
        ctx.font = '14px ' + FONT_UI;
        ctx.textBaseline = 'middle';
        ctx.fillText(f.label, x + 8, y + frameH + labelH * 0.5);
      }

      return sheet.toDataURL('image/png');
    }

    function renderStackedMaster({ title, rows, frameW = 360, frameH = 202, pad = 8, rowLabelW = 190, headerH = 48, frameLabelH = 22, drawCenterLine = true }) {
      const cols = rows[0]?.frames?.length || 1;
      const totalW = pad + rowLabelW + cols * (frameW + pad);
      const rowH = frameH + frameLabelH;
      const totalH = headerH + pad + rows.length * (rowH + pad);
      const sheet = document.createElement('canvas');
      sheet.width = totalW;
      sheet.height = totalH;
      const ctx = sheet.getContext('2d');

      ctx.fillStyle = '#101318';
      ctx.fillRect(0, 0, totalW, totalH);
      ctx.fillStyle = '#1b2029';
      ctx.fillRect(0, 0, totalW, headerH);
      ctx.fillStyle = '#eef2f6';
      ctx.font = 'bold 22px ' + FONT_UI;
      ctx.textBaseline = 'middle';
      ctx.fillText(title, pad + 6, headerH / 2);

      for (let r = 0; r < rows.length; r++) {
        const row = rows[r];
        const y = headerH + pad + r * (rowH + pad);

        ctx.fillStyle = '#1b2029';
        ctx.fillRect(pad, y, rowLabelW - pad, rowH);
        ctx.fillStyle = '#f0f3f7';
        ctx.font = 'bold 16px ' + FONT_UI;
        ctx.textBaseline = 'middle';
        ctx.fillText(row.title, pad + 10, y + rowH * 0.36, rowLabelW - pad - 18);
        if (row.sub) {
          ctx.fillStyle = '#9aa8ba';
          ctx.font = '13px ' + FONT_UI;
          ctx.fillText(row.sub, pad + 10, y + rowH * 0.62, rowLabelW - pad - 18);
        }

        for (let c = 0; c < row.frames.length; c++) {
          const f = row.frames[c];
          const x = pad + rowLabelW + c * (frameW + pad);
          callRender(f.t);
          ctx.drawImage(getStageCanvas(), x, y, frameW, frameH);
          if (drawCenterLine) {
            ctx.save();
            ctx.strokeStyle = 'rgba(0, 255, 200, 0.45)';
            ctx.lineWidth = 1;
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.moveTo(x + frameW * 0.5, y);
            ctx.lineTo(x + frameW * 0.5, y + frameH);
            ctx.stroke();
            ctx.restore();
          }
          ctx.strokeStyle = '#323a48';
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, y + 0.5, frameW - 1, frameH - 1);

          ctx.fillStyle = '#1a202a';
          ctx.fillRect(x, y + frameH, frameW, frameLabelH);
          ctx.fillStyle = '#d3dce8';
          ctx.font = '12px ' + FONT_UI;
          ctx.textBaseline = 'middle';
          ctx.fillText(f.label, x + 6, y + frameH + frameLabelH * 0.5);
        }
      }
      return sheet.toDataURL('image/png');
    }

    window.__PELICAN_SHEET = {
      renderGridSheet,
      renderIndividual,
      renderStripRow,
      renderStackedMaster,
      snapshotCanvas,
    };
  })()`);
}

async function getScenesCatalog(page) {
  const metaScenes = await page.evaluate(() => {
    const meta = window.PELICAN_STAGE?.getMeta?.();
    return meta?.scenes || null;
  });
  if (Array.isArray(metaScenes) && metaScenes.length === 21) {
    return metaScenes.map((s, idx) => ({
      index: s.index ?? idx + 1,
      id: s.id ?? DEFAULT_SCENES[idx].id,
      zh: s.zh ?? DEFAULT_SCENES[idx].zh,
      en: s.en ?? DEFAULT_SCENES[idx].en,
      era: s.era ?? DEFAULT_SCENES[idx].era,
      t0: s.t0 ?? INTRO_DUR + idx * SCENE_DUR,
      t1: s.t1 ?? INTRO_DUR + (idx + 1) * SCENE_DUR,
    }));
  }
  return DEFAULT_SCENES.map((s, idx) => ({
    ...s,
    t0: INTRO_DUR + idx * SCENE_DUR,
    t1: INTRO_DUR + (idx + 1) * SCENE_DUR,
  }));
}

async function runPreviews(page, scenes, outDir, individuals) {
  const previewDir = path.join(outDir, 'previews');
  fs.mkdirSync(previewDir, { recursive: true });

  if (individuals) {
    for (const s of scenes) {
      const t = s.t0 + 3.0;
      const dataUrl = await page.evaluate(`window.__PELICAN_SHEET.renderIndividual(${JSON.stringify(t)})`);
      const file = path.join(previewDir, `scene-${pad2(s.index)}-${s.id}.png`);
      saveDataUrl(file, dataUrl);
    }
    console.log(`[sheet] Saved ${scenes.length} individual previews in ${previewDir}`);
  }

  const items = scenes.map((s) => ({
    t: s.t0 + 3.0,
    label: `${pad2(s.index)} ${s.zh}`,
    sub: `${s.era} · t=${(s.t0 + 3.0).toFixed(1)}s`,
  }));
  const cols = scenes.length <= 4 ? scenes.length : (scenes.length <= 9 ? 3 : 4);
  const cellW = cols <= 3 ? 640 : 580;
  const cellH = Math.round(cellW * 9 / 16);
  const gridDataUrl = await page.evaluate(`window.__PELICAN_SHEET.renderGridSheet(${JSON.stringify({
    title: `《鹈鹕测试》版块预览接触表 (local = 3.0s · ${scenes.length} scenes)`,
    items,
    cols,
    cellW,
    cellH,
    drawCenterLine: false,
  })})`);
  const gridFile = path.join(previewDir, scenes.length === 21 ? 'grid-all.png' : 'grid-filtered.png');
  saveDataUrl(gridFile, gridDataUrl);
  console.log(`[sheet] Saved preview grid: ${gridFile}`);
}

async function runScroll(page, scenes, outDir, individuals) {
  const scrollDir = path.join(outDir, 'scroll');
  fs.mkdirSync(scrollDir, { recursive: true });

  const allRows = [];
  for (const s of scenes) {
    const frames = SCROLL_LOCALS.map((local) => ({
      t: s.t0 + local,
      label: `local=${local.toFixed(2)}s  (t=${(s.t0 + local).toFixed(2)}s)`,
    }));
    if (individuals) {
      const stripUrl = await page.evaluate(`window.__PELICAN_SHEET.renderStripRow(${JSON.stringify({
        title: `Scene ${pad2(s.index)} ${s.zh} (${s.en}, ${s.era}) — 5帧卷轴对比`,
        frames,
        frameW: 480,
        frameH: 270,
        drawCenterLine: true,
      })})`);
      saveDataUrl(path.join(scrollDir, `scene-${pad2(s.index)}.png`), stripUrl);
    }
    allRows.push({
      index: s.index,
      title: `${pad2(s.index)} ${s.zh}`,
      sub: `${s.era} · t0=${s.t0.toFixed(0)}s`,
      frames: SCROLL_LOCALS.map((local) => ({
        t: s.t0 + local,
        label: `+${local.toFixed(2)}s (t=${(s.t0 + local).toFixed(2)}s)`,
      })),
    });
  }
  console.log(`[sheet] Processed ${scenes.length} scroll strips in ${scrollDir}`);

  const chunkSize = 7;
  for (let i = 0; i < allRows.length; i += chunkSize) {
    const chunk = allRows.slice(i, i + chunkSize);
    const part = Math.floor(i / chunkSize) + 1;
    const rangeLabel = `${pad2(chunk[0].index)}-${pad2(chunk[chunk.length - 1].index)}`;
    const masterUrl = await page.evaluate(`window.__PELICAN_SHEET.renderStackedMaster(${JSON.stringify({
      title: `卷轴 5 帧位移对比表 Master ${part} (Scenes ${rangeLabel})`,
      rows: chunk,
      frameW: 360,
      frameH: 202,
      rowLabelW: 210,
      drawCenterLine: true,
    })})`);
    const masterPath = path.join(scrollDir, allRows.length === 21 ? `master-${part}.png` : `master-filtered-${part}.png`);
    saveDataUrl(masterPath, masterUrl);
    console.log(`[sheet] Saved scroll master: ${masterPath}`);
  }
}

function buildCrossings(allScenes, filterSet) {
  const crossings = [];
  for (let i = 0; i <= 21; i++) {
    const tc = INTRO_DUR + i * SCENE_DUR;
    const leftName = i === 0 ? 'Intro' : `${pad2(i)}-${allScenes[i - 1].id}`;
    const rightName = i === 21 ? 'Outro' : `${pad2(i + 1)}-${allScenes[i].id}`;
    const leftZh = i === 0 ? 'Intro' : `${pad2(i)} ${allScenes[i - 1].zh}`;
    const rightZh = i === 21 ? 'Outro' : `${pad2(i + 1)} ${allScenes[i].zh}`;
    const touchesFilter = !filterSet
      || (i > 0 && filterSet.has(i))
      || (i < 21 && filterSet.has(i + 1));
    if (touchesFilter) {
      crossings.push({
        num: i + 1,
        tc,
        slug: `${pad2(i + 1)}-${leftName}-to-${rightName}`,
        title: `Crossing ${pad2(i + 1)} · ${leftZh} -> ${rightZh}  (tc = ${tc.toFixed(1)}s)`,
        shortTitle: `#${pad2(i + 1)} ${i === 0 ? 'Intro' : pad2(i)}→${i === 21 ? 'Outro' : pad2(i + 1)}`,
        sub: `tc=${tc.toFixed(1)}s`,
        frames: [
          { t: tc - 0.25, label: `tc - 0.25s (${(tc - 0.25).toFixed(2)}s)` },
          { t: tc, label: `tc (${tc.toFixed(2)}s)` },
          { t: tc + 0.25, label: `tc + 0.25s (${(tc + 0.25).toFixed(2)}s)` },
        ],
      });
    }
  }
  return crossings;
}

async function runCrossings(page, allScenes, filterSet, outDir, individuals) {
  const crossDir = path.join(outDir, 'crossings');
  fs.mkdirSync(crossDir, { recursive: true });
  const crossings = buildCrossings(allScenes, filterSet);

  for (const cr of crossings) {
    if (individuals) {
      const stripUrl = await page.evaluate(`window.__PELICAN_SHEET.renderStripRow(${JSON.stringify({
        title: cr.title,
        frames: cr.frames,
        frameW: 640,
        frameH: 360,
        drawCenterLine: true,
      })})`);
      saveDataUrl(path.join(crossDir, `crossing-${cr.slug}.png`), stripUrl);
    }
  }
  console.log(`[sheet] Processed ${crossings.length} crossing triptychs in ${crossDir}`);

  const chunkSize = 11;
  for (let i = 0; i < crossings.length; i += chunkSize) {
    const chunk = crossings.slice(i, i + chunkSize);
    const part = Math.floor(i / chunkSize) + 1;
    const masterUrl = await page.evaluate(`window.__PELICAN_SHEET.renderStackedMaster(${JSON.stringify({
      title: `过框三连帧检查表 Master ${part} (${chunk.length} crossings)`,
      rows: chunk.map((c) => ({ title: c.shortTitle, sub: c.sub, frames: c.frames })),
      frameW: 480,
      frameH: 270,
      rowLabelW: 160,
      drawCenterLine: true,
    })})`);
    const masterPath = path.join(crossDir, !filterSet ? `master-${part}.png` : `master-filtered-${part}.png`);
    saveDataUrl(masterPath, masterUrl);
    console.log(`[sheet] Saved crossings master: ${masterPath}`);
  }
}

async function runIntroOutro(page, outDir, individuals) {
  const ioDir = path.join(outDir, 'intro-outro');
  fs.mkdirSync(ioDir, { recursive: true });

  if (individuals) {
    for (let i = 0; i < INTRO_TIMES.length; i++) {
      const t = INTRO_TIMES[i];
      const url = await page.evaluate(`window.__PELICAN_SHEET.renderIndividual(${JSON.stringify(t)})`);
      saveDataUrl(path.join(ioDir, `intro-${pad2(i + 1)}-${t.toFixed(1)}s.png`), url);
    }
    for (let i = 0; i < OUTRO_TIMES.length; i++) {
      const t = OUTRO_TIMES[i];
      const url = await page.evaluate(`window.__PELICAN_SHEET.renderIndividual(${JSON.stringify(t)})`);
      saveDataUrl(path.join(ioDir, `outro-${pad2(i + 1)}-${t.toFixed(1)}s.png`), url);
    }
  }

  const introSheet = await page.evaluate(`window.__PELICAN_SHEET.renderGridSheet(${JSON.stringify({
    title: 'Intro 关键帧检查 (0.5 / 2.0 / 3.0 / 4.5 / 4.9s)',
    items: INTRO_TIMES.map((t) => ({ t, label: `Intro · t=${t.toFixed(1)}s`, sub: `bar ${(t / 2).toFixed(2)}` })),
    cols: 3,
    cellW: 640,
    cellH: 360,
    drawCenterLine: false,
  })})`);
  saveDataUrl(path.join(ioDir, 'intro-sheet.png'), introSheet);

  const outroSheet = await page.evaluate(`window.__PELICAN_SHEET.renderGridSheet(${JSON.stringify({
    title: 'Outro 22格新闻发布会检查 (132 / 134 / 136 / 138 / 140 / 141.5 / 142.5s)',
    items: OUTRO_TIMES.map((t) => ({
      t,
      label: `Outro · t=${t.toFixed(1)}s`,
      sub: `local ${(t - 131).toFixed(1)}s / ${OUTRO_DUR}s`,
    })),
    cols: 4,
    cellW: 540,
    cellH: 304,
    drawCenterLine: false,
  })})`);
  saveDataUrl(path.join(ioDir, 'outro-sheet.png'), outroSheet);
  console.log(`[sheet] Saved intro-outro frames & sheets in ${ioDir}`);
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const startedAt = Date.now();
  const server = await startServer({ port: opts.port, quiet: true });
  const browser = await launchBrowser({ width: 1920, height: 1080, timeoutMs: opts.timeout });

  try {
    await browser.page.goto(`${server.url}/index.html?headless=1`, { timeout: opts.timeout });
    await browser.page.waitForFunction(
      'document.querySelector("canvas") && (typeof window.renderAt === "function" || typeof window.PELICAN_STAGE?.renderAt === "function")',
      { timeout: opts.timeout },
    );
    await browser.page.evaluate('document.fonts && document.fonts.ready ? document.fonts.ready.then(() => true) : true');
    await installSheetHelper(browser.page);

    const allScenes = await getScenesCatalog(browser.page);
    const filterSet = opts.scenes ? new Set(opts.scenes) : null;
    const selectedScenes = filterSet ? allScenes.filter((s) => filterSet.has(s.index)) : allScenes;

    const modes = opts.mode === 'all' ? ['previews', 'scroll', 'crossings', 'intro-outro'] : [opts.mode];
    for (const mode of modes) {
      if (mode === 'previews') await runPreviews(browser.page, selectedScenes, opts.out, opts.individuals);
      else if (mode === 'scroll') await runScroll(browser.page, selectedScenes, opts.out, opts.individuals);
      else if (mode === 'crossings') await runCrossings(browser.page, allScenes, filterSet, opts.out, opts.individuals);
      else if (mode === 'intro-outro') await runIntroOutro(browser.page, opts.out, opts.individuals);
    }

    const errors = browser.page.getErrors();
    console.log(`[sheet] Completed mode="${opts.mode}" in ${((Date.now() - startedAt) / 1000).toFixed(2)}s`);
    if (errors.length > 0) {
      console.error('[sheet] Browser errors detected:');
      for (const err of errors) console.error('  -', err);
      if (!opts.allowErrors) process.exitCode = 1;
    }
  } finally {
    await browser.close();
    await server.close();
  }
}

main().catch((err) => {
  console.error('[sheet] Failed:', err.message);
  process.exit(1);
});
