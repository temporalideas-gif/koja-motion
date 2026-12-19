// Audio QA on a rendered MP4 for any project: peak (no clipping) and narration onset sync.
//   npx tsx scripts/qa-mix.ts out/video.mp4 public/voiceover/<project-id>/timeline.json
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import type {ResolvedTimeline} from '../engine/timeline/types';

// Optional 3rd argument: a narration-only stem (same timeline, effects off). Onsets are measured on
// it when given, because an ambience bed leaves no silence in the full mix.
const [mixFile, timelineFile, stemFile] = process.argv.slice(2);
if (!mixFile || !timelineFile) throw new Error('usage: qa-mix.ts <rendered.mp4> <timeline.json>');
const T = JSON.parse(fs.readFileSync(timelineFile, 'utf8')) as ResolvedTimeline;
const failures: string[] = [];
const ff = (args: string[]) => spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...args, '-f', 'null', '-'], {encoding: 'utf8'}).stderr ?? '';

const m = /max_volume:\s*(-?[\d.]+) dB/.exec(ff(['-i', mixFile, '-map', '0:a:0', '-af', 'volumedetect']));
const peak = m ? Number(m[1]) : NaN;
if (!(peak <= -0.5)) failures.push(`peak ${peak} dBFS (limit -0.5)`);

const onsets = [...ff(['-i', stemFile ?? mixFile, '-map', '0:a:0', '-af', 'silencedetect=n=-40dB:d=0.1']).matchAll(/silence_end: ([\d.]+)/g)].map((x) => Number(x[1]) * T.fps);
const leadIn = (file: string) => {
  const r = /silence_start: (-?[\d.e-]+)[\s\S]*?silence_end: ([\d.]+)/.exec(ff(['-i', path.resolve('public', file), '-af', 'silencedetect=n=-40dB:d=0.02']));
  return r && Number(r[1]) <= 0.001 ? Number(r[2]) * T.fps : 0;
};
const rows = T.audio
  .filter((a) => a.kind === 'narration')
  .map((a) => {
    const exp = a.start + Math.max(0, leadIn(a.file) - (a.trimBefore ?? 0));
    const near = onsets.reduce((b, o) => (Math.abs(o - exp) < Math.abs(b - exp) ? o : b), Infinity);
    const d = near - exp;
    const ok = Math.abs(d) <= 3;
    if (!ok) failures.push(`narration ${a.sceneId} onset off by ${d.toFixed(1)} frames`);
    return `| ${a.sceneId} | ${exp.toFixed(1)} | ${Number.isFinite(near) ? near.toFixed(1) : '—'} | ${Number.isFinite(d) ? d.toFixed(1) : '—'} | ${ok ? 'OK' : 'FAIL'} |`;
  });
const report = [`# Audio QA — ${path.basename(mixFile)} (${T.projectId})`, '', `- Peak: ${peak} dBFS (limit -0.5)`, '', '| Scene | Planned onset (frame) | Detected | Δ frames | Result |', '|---|---|---|---|---|', ...rows, '', failures.length ? failures.map((f) => `- FAIL ${f}`).join('\n') : 'All audio checks passed.', ''].join('\n');
fs.mkdirSync('out/qa', {recursive: true});
fs.writeFileSync('out/qa/qa_mix_report.md', report);
console.log(failures.length ? failures.join('\n') : 'QA mix: all checks passed');
process.exit(failures.length ? 1 : 0);
