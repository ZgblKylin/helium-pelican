import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const EXPECTED_SCENES = [
  '01-sahara.js',
  '02-egypt.js',
  '03-han.js',
  '04-tang.js',
  '05-song.js',
  '06-qingming.js',
  '07-maya.js',
  '08-mughal.js',
  '09-bada.js',
  '10-wayang.js',
  '11-ukiyo.js',
  '12-vangogh.js',
  '13-munch.js',
  '14-bauhaus.js',
  '15-nosferatu.js',
  '16-oscilloscope.js',
  '17-pixel.js',
  '18-chat.js',
  '19-vaporwave.js',
  '20-shortvideo.js',
  '21-svg.js',
];

const MARKER_RE = new RegExp(`\\b(${['TO' + 'DO', 'FIX' + 'ME', 'X' + 'XX', 'HA' + 'CK'].join('|')})\\b`);
const MATH_RANDOM_RE = /Math\s*\.\s*random\s*\(/;

function listJsFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listJsFiles(full));
    } else if (entry.isFile() && /\.(m?js|cjs)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results.sort();
}

function stripCommentsAndStringsForRandomCheck(source) {
  let out = '';
  let i = 0;
  const n = source.length;
  while (i < n) {
    const ch = source[i];
    const next = source[i + 1];
    if (ch === '/' && next === '/') {
      while (i < n && source[i] !== '\n') { out += ' '; i++; }
    } else if (ch === '/' && next === '*') {
      out += '  '; i += 2;
      while (i < n && !(source[i] === '*' && source[i + 1] === '/')) {
        out += source[i] === '\n' ? '\n' : ' ';
        i++;
      }
      if (i < n) { out += '  '; i += 2; }
    } else if (ch === "'" || ch === '"') {
      const q = ch;
      out += ' '; i++;
      while (i < n && source[i] !== q) {
        if (source[i] === '\\' && i + 1 < n) { out += '  '; i += 2; continue; }
        out += source[i] === '\n' ? '\n' : ' ';
        i++;
      }
      if (i < n) { out += ' '; i++; }
    } else {
      out += ch;
      i++;
    }
  }
  return out;
}

function extractComments(source) {
  const comments = [];
  let i = 0;
  let line = 1;
  const n = source.length;
  while (i < n) {
    const ch = source[i];
    const next = source[i + 1];
    if (ch === '/' && next === '/') {
      const startLine = line;
      let text = '';
      i += 2;
      while (i < n && source[i] !== '\n') { text += source[i++]; }
      comments.push({ line: startLine, text });
    } else if (ch === '/' && next === '*') {
      const startLine = line;
      let text = '';
      i += 2;
      while (i < n && !(source[i] === '*' && source[i + 1] === '/')) {
        if (source[i] === '\n') line++;
        text += source[i++];
      }
      i += 2;
      comments.push({ line: startLine, text });
    } else if (ch === "'" || ch === '"' || ch === '`') {
      const q = ch;
      i++;
      while (i < n && source[i] !== q) {
        if (source[i] === '\\' && i + 1 < n) {
          if (source[i + 1] === '\n') line++;
          i += 2;
          continue;
        }
        if (source[i] === '\n') line++;
        i++;
      }
      i++;
    } else {
      if (ch === '\n') line++;
      i++;
    }
  }
  return comments;
}

function lineNumberAt(text, index) {
  let line = 1;
  for (let i = 0; i < index && i < text.length; i++) {
    if (text[i] === '\n') line++;
  }
  return line;
}

function rel(p) {
  return path.relative(ROOT, p).replace(/\\/g, '/');
}

function parseArgs(argv) {
  const opts = { allowMissingScenes: false };
  for (const arg of argv) {
    if (arg === '--allow-missing-scenes') opts.allowMissingScenes = true;
    else if (arg === '--help' || arg === '-h') {
      console.log('Usage: node tools/audit-static.mjs [--allow-missing-scenes]');
      process.exit(0);
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }
  return opts;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const failures = [];
  const warnings = [];

  const srcFiles = listJsFiles(path.join(ROOT, 'src'));
  const audioFiles = listJsFiles(path.join(ROOT, 'audio'));
  const toolFiles = listJsFiles(path.join(ROOT, 'tools'));
  const runtimeFiles = [...srcFiles, ...audioFiles];
  const allJsFiles = [...runtimeFiles, ...toolFiles];

  // 1. Check zero Math.random( across src/ and audio/
  let randomHits = 0;
  for (const file of runtimeFiles) {
    const content = fs.readFileSync(file, 'utf8');
    const stripped = stripCommentsAndStringsForRandomCheck(content);
    const m = MATH_RANDOM_RE.exec(stripped);
    if (m) {
      randomHits++;
      failures.push(`Math.random( detected in ${rel(file)}:${lineNumberAt(stripped, m.index)}`);
    }
  }

  // 2. Check zero task-marker comments across src/, audio/, tools/
  let markerHits = 0;
  for (const file of allJsFiles) {
    const content = fs.readFileSync(file, 'utf8');
    for (const c of extractComments(content)) {
      const m = MARKER_RE.exec(c.text);
      if (m) {
        markerHits++;
        failures.push(`Forbidden marker "${m[1]}" in comment at ${rel(file)}:${c.line}`);
      }
    }
  }

  // 3. Check all 21 scene files exist
  const scenesDir = path.join(ROOT, 'src', 'scenes');
  const missingScenes = [];
  const tinyScenes = [];
  for (const name of EXPECTED_SCENES) {
    const full = path.join(scenesDir, name);
    if (!fs.existsSync(full)) {
      missingScenes.push(name);
    } else if (fs.statSync(full).size < 200) {
      tinyScenes.push(name);
    }
  }
  if (missingScenes.length > 0) {
    const msg = `Missing ${missingScenes.length}/21 scene files: ${missingScenes.join(', ')}`;
    if (opts.allowMissingScenes) warnings.push(msg);
    else failures.push(msg);
  }
  if (tinyScenes.length > 0) {
    failures.push(`Suspiciously small scene file(s) (<200 bytes): ${tinyScenes.join(', ')}`);
  }

  // 4. Syntax check all JS/MJS files via node --check
  let syntaxErrors = 0;
  for (const file of allJsFiles) {
    const res = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
    if (res.status !== 0) {
      syntaxErrors++;
      const detail = (res.stderr || res.stdout || '').trim().split(/\r?\n/)[0];
      failures.push(`Syntax error in ${rel(file)}: ${detail}`);
    }
  }

  // 5. Ensure reference/ and prompt.txt are untouched
  let refDirty = false;
  const gitRootStatus = spawnSync('git', ['status', '--porcelain', '--', 'reference', 'prompt.txt'], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  if (gitRootStatus.status === 0 && gitRootStatus.stdout.trim()) {
    refDirty = true;
    failures.push(`Unintended edits to reference/ or prompt.txt:\n${gitRootStatus.stdout.trim()}`);
  }
  const refRepoDir = path.join(ROOT, 'reference', 'meme67-art-history');
  if (fs.existsSync(path.join(refRepoDir, '.git'))) {
    const subStatus = spawnSync('git', ['-C', refRepoDir, 'status', '--porcelain'], { encoding: 'utf8' });
    if (subStatus.status === 0 && subStatus.stdout.trim()) {
      refDirty = true;
      failures.push(`Unintended edits inside reference/meme67-art-history:\n${subStatus.stdout.trim()}`);
    }
  }

  console.log('=== 《鹈鹕测试》 Static Audit ===');
  console.log(`Files checked : ${allJsFiles.length} (src=${srcFiles.length}, audio=${audioFiles.length}, tools=${toolFiles.length})`);
  console.log(`Math.random() : ${randomHits === 0 ? 'PASS (0 hits)' : `FAIL (${randomHits} files)`}`);
  console.log(`Task markers  : ${markerHits === 0 ? 'PASS (0 hits)' : `FAIL (${markerHits} comments)`}`);
  console.log(`Scene files   : ${missingScenes.length === 0 ? 'PASS (21/21 present)' : `${opts.allowMissingScenes ? 'WARN' : 'FAIL'} (${21 - missingScenes.length}/21 present)`}`);
  console.log(`Syntax check  : ${syntaxErrors === 0 ? `PASS (${allJsFiles.length}/${allJsFiles.length})` : `FAIL (${syntaxErrors} errors)`}`);
  console.log(`Ref untouched : ${!refDirty ? 'PASS' : 'FAIL'}`);

  if (warnings.length > 0) {
    console.log('\nWarnings:');
    for (const w of warnings) console.log(`  [WARN] ${w}`);
  }
  if (failures.length > 0) {
    console.log('\nFailures:');
    for (const f of failures) console.log(`  [FAIL] ${f}`);
    process.exit(1);
  }
  console.log('\nResult: PASS');
}

main();
