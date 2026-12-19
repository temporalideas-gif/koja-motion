// QA stills at start / middle / end of every scene + labelled contact sheet and knot crops.
//   node scripts/render-checkpoints.mjs [CompositionId=KojaKnots]
// Set REMOTION_BROWSER to use a local Chromium headless shell.
import path from 'node:path';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const id = process.argv[2] ?? 'KojaKnots';
const out = path.join(root, 'out', 'checkpoints', id);
fs.rmSync(out, {recursive: true, force: true});
fs.mkdirSync(out, {recursive: true});
const browserExecutable = process.env.REMOTION_BROWSER || null;
const T = JSON.parse(execFileSync('npx', ['tsx', path.join(root, 'scripts/print-timeline.ts'), id], {cwd: root}).toString());

const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts')});
const inputProps = {qa: true};
const composition = await selectComposition({serveUrl, id, inputProps, browserExecutable});

const fadeFrames = new Set();
for (const m of T.methods) {
  if (m.fadeIn) for (let f = m.start; f <= m.start + T.methodFade; f++) fadeFrames.add(f);
  if (m.fadeOut) for (let f = m.end - T.methodFade - 1; f <= m.end; f++) fadeFrames.add(f);
}
const avoidFade = (f, dir) => { while (fadeFrames.has(f)) f += dir; return f; };

for (const [si, s] of T.scenes.entries()) {
  const end = s.start + s.duration - 1;
  const frames = [avoidFade(s.start, 1), s.start + Math.floor(s.duration / 2), avoidFade(end, -1)];
  for (const [i, frame] of frames.entries()) {
    const file = path.join(out, `${String(si + 1).padStart(2, '0')}_${s.id}_${i + 1}${['start', 'mid', 'end'][i]}_f${String(frame).padStart(4, '0')}.png`);
    await renderStill({composition, serveUrl, frame, output: file, inputProps, browserExecutable});
    console.log(`rendered ${path.basename(file)}`);
  }
}
const glob = path.join(out, '*_f*.png');
const isKnot = id.startsWith('KojaKnots');
execFileSync('ffmpeg', ['-v', 'error', '-y', '-pattern_type', 'glob', '-i', glob, '-vf', 'scale=270:480,tile=6x6:padding=6:color=0x05080c', '-frames:v', '1', path.join(out, 'contact_sheet.jpg')]);
if (isKnot) execFileSync('ffmpeg', ['-v', 'error', '-y', '-pattern_type', 'glob', '-i', glob, '-vf', 'crop=600:900:240:360,scale=300:450,tile=6x6:padding=6:color=0x05080c', '-frames:v', '1', path.join(out, 'knot_detail_sheet.jpg')]);
console.log(`sheets: ${out}`);
