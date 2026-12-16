// Renders QA stills at the start, middle and end of every scene plus a labelled contact
// sheet and zoomed knot crops. Usage:
//   REMOTION_BROWSER=/path/to/chrome-headless-shell node scripts/render-checkpoints.mjs [sceneId...]
import path from 'node:path';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = path.join(root, 'out', 'checkpoints');
fs.mkdirSync(out, {recursive: true});
const browserExecutable = process.env.REMOTION_BROWSER || null;

// Mirrors src/timeline.ts (kept in sync by scripts/qa.ts).
const SCENES = JSON.parse(execFileSync('npx', ['tsx', path.join(root, 'scripts/print-scenes.ts')], {cwd: root}).toString());
const only = process.argv.slice(2);

const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts')});
const composition = await selectComposition({serveUrl, id: 'KojaKnotsQA', inputProps: {qa: true}, browserExecutable});

const tiles = [];
for (const s of SCENES) {
  if (only.length && !only.includes(s.id)) continue;
  // Stills avoid the 8-frame reset dip between methods (frames 472-487), which is blank by design.
  const frames = [s.id === 'B01' ? 488 : s.from, Math.round((s.from + s.to) / 2), s.id === 'A06' ? 471 : s.to];
  for (const [i, frame] of frames.entries()) {
    const file = path.join(out, `${s.id}_${i + 1}${['start', 'mid', 'end'][i]}_f${String(frame).padStart(3, '0')}.png`);
    await renderStill({composition, serveUrl, frame, output: file, inputProps: {qa: true}, browserExecutable, scale: 1});
    tiles.push({file, s, frame});
    process.stdout.write(`rendered ${path.basename(file)}\n`);
  }
}

// Contact sheet: 6 columns (3 per scene, two scenes per row) at 1/4 scale.
const sheet = path.join(out, 'contact_sheet.jpg');
execFileSync('ffmpeg', ['-v', 'error', '-y', '-pattern_type', 'glob', '-i', path.join(out, '[AB]0*_f*.png'), '-vf', 'scale=270:480,tile=6x6:padding=6:color=0x05080c', '-frames:v', '1', sheet]);
// Knot detail sheet: crop around the eye/knot at full resolution.
const detail = path.join(out, 'knot_detail_sheet.jpg');
execFileSync('ffmpeg', ['-v', 'error', '-y', '-pattern_type', 'glob', '-i', path.join(out, '[AB]0*_f*.png'), '-vf', 'crop=480:860:300:420,scale=320:573,tile=6x6:padding=6:color=0x05080c', '-frames:v', '1', detail]);
console.log('contact sheet:', sheet, '\nknot detail:', detail);
