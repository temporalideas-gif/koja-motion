#!/usr/bin/env node
// Environment check: Node, Remotion package versions, FFmpeg/FFprobe, Chromium, fonts, TTS config.
// Prints a table and exits 1 if anything required is missing. Never prints secret values.
//   node scripts/check-env.mjs [--tts google|edge|import|placeholder|none] [--render]
//   --render additionally renders one still to prove Chromium works.
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
if (fs.existsSync(path.join(root, '.env'))) process.loadEnvFile(path.join(root, '.env'));
const args = process.argv.slice(2);
const opt = (n, d) => (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : d);
const tts = opt('tts', process.env.TTS_PROVIDER ?? 'none');
const rows = [];
let failed = false;
const add = (name, ok, detail, required = true) => {
  rows.push([ok ? 'OK' : required ? 'FAIL' : 'WARN', name, detail]);
  if (!ok && required) failed = true;
};
const sh = (cmd, a) => spawnSync(cmd, a, {encoding: 'utf8'});
const firstLine = (s) => (s ?? '').split('\n')[0].trim();

// Node
const major = Number(process.versions.node.split('.')[0]);
add('Node.js >= 18', major >= 18, `v${process.versions.node}`);

// Remotion packages: all installed and on one exact version.
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const remotionPkgs = Object.keys(pkg.dependencies).filter((n) => n === 'remotion' || n.startsWith('@remotion/'));
const versions = remotionPkgs.map((n) => {
  const p = path.join(root, 'node_modules', n, 'package.json');
  return [n, fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')).version : null];
});
const missing = versions.filter(([, v]) => !v).map(([n]) => n);
const uniq = [...new Set(versions.map(([, v]) => v).filter(Boolean))];
add('Remotion packages', missing.length === 0 && uniq.length === 1, missing.length ? `missing: ${missing.join(', ')} (run npm ci)` : `v${uniq.join(', v')} (${remotionPkgs.length} pkgs)`);

// FFmpeg / FFprobe (engine measures audio and checks peaks with these).
for (const t of ['ffmpeg', 'ffprobe']) {
  const r = sh(t, ['-version']);
  add(t, r.status === 0, r.status === 0 ? firstLine(r.stdout) : 'not found on PATH (apt-get install ffmpeg)');
}

// Chromium for Remotion.
const rb = process.env.REMOTION_BROWSER;
if (rb) add('Chromium (REMOTION_BROWSER)', fs.existsSync(rb), rb);
else {
  const r = sh('npx', ['remotion', 'browser', 'ensure']);
  add('Chromium (remotion browser ensure)', r.status === 0, r.status === 0 ? 'Remotion headless shell available' : firstLine(r.stderr || r.stdout));
}

// Bundled fonts.
const fonts = ['Inter-SemiBold.otf', 'Inter-Bold.otf', 'Inter-ExtraBold.otf'];
const missingFonts = fonts.filter((f) => !fs.existsSync(path.join(root, 'public/fonts', f)));
add('Fonts (public/fonts)', missingFonts.length === 0, missingFonts.length ? `missing ${missingFonts.join(', ')}` : fonts.join(', '));

// TTS configuration (names only — values are never printed).
const set = (n) => (process.env[n] ? 'set' : 'not set');
if (tts === 'google') {
  const hasKey = !!process.env.GOOGLE_TTS_API_KEY;
  const hasAdc = !!process.env.GOOGLE_APPLICATION_CREDENTIALS && fs.existsSync(process.env.GOOGLE_APPLICATION_CREDENTIALS);
  add('Google TTS credentials', hasKey || hasAdc, `GOOGLE_TTS_API_KEY ${set('GOOGLE_TTS_API_KEY')}; GOOGLE_APPLICATION_CREDENTIALS ${hasAdc ? 'file present' : set('GOOGLE_APPLICATION_CREDENTIALS')}`);
  add('Billable confirmation', process.env.TTS_CONFIRM_BILLABLE === 'true', `TTS_CONFIRM_BILLABLE=${process.env.TTS_CONFIRM_BILLABLE ?? '(unset)'} — generation will refuse without it`, false);
  add('Character limit', true, `TTS_CHAR_LIMIT=${process.env.TTS_CHAR_LIMIT ?? '1500 (default)'}`);
} else if (tts === 'edge') {
  const r = sh('edge-tts', ['--help']);
  add('edge-tts CLI', r.status === 0, r.status === 0 ? 'installed' : 'not found (pip install edge-tts)');
} else if (tts !== 'none') {
  add('TTS provider', ['import', 'placeholder'].includes(tts), tts);
}

// Optional: prove Chromium can actually render.
if (args.includes('--render')) {
  fs.mkdirSync(path.join(root, 'out'), {recursive: true});
  const r = sh('npx', ['remotion', 'still', 'src/index.ts', 'KojaKnots', 'out/env-check.png', '--frame=300', '--scale=0.25', ...(rb ? [`--browser-executable=${rb}`] : [])]);
  add('Remotion still render', r.status === 0 && fs.existsSync(path.join(root, 'out/env-check.png')), r.status === 0 ? 'out/env-check.png' : firstLine(r.stderr));
}

const w = Math.max(...rows.map((r) => r[1].length));
for (const [s, n, d] of rows) console.log(`${s.padEnd(4)}  ${n.padEnd(w)}  ${d}`);
console.log(failed ? '\nEnvironment check FAILED' : '\nEnvironment check passed');
process.exit(failed ? 1 : 0);
