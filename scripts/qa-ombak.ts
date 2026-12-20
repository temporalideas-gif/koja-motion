// Per-frame QA for "Ombak atau Ikan?" (silent and, if built, narrated timeline).
//   npx tsx scripts/qa-ombak.ts   → out/qa/qa_ombak_report.md, exit 1 on failure
import fs from 'node:fs';
import path from 'node:path';
import {TIMELINE_OMBAK, NARRATED_OMBAK_PATH, PROJECT_OMBAK} from '../src/timeline';
import {locate} from '../engine/timeline/remap';
import type {ResolvedTimeline} from '../engine/timeline/types';
import {rig, rodCurve, uiState} from '../src/tips/ombak/state';
import {END_CTA, LAYOUT, plain} from '../src/tips/ombak/OmbakAtauIkan';
import {TEXT_SAFE, checkTextBox} from '../src/platform/safeZones';

const MAX_TIP = 60; // px per frame
const wrapLines = (text: string, size: number, width: number, k = 0.56) => {
  const cw = size * k;
  let lines = 1;
  let cur = 0;
  for (const w of text.split(' ')) {
    const len = w.length * cw;
    if (cur > 0 && cur + cw + len > width) [lines, cur] = [lines + 1, len];
    else cur += (cur > 0 ? cw : 0) + len;
  }
  return lines;
};

const check = (name: string, T: ResolvedTimeline) => {
  const fail: string[] = [];
  let maxTip = 0;
  let maxTipF = -1;
  let prevTip: [number, number] | null = null;
  const heads = new Set<string>();
  for (let f = 0; f < T.durationInFrames; f++) {
    const {canonical: c} = locate(T, f);
    const tip = rodCurve(rig(c).d).tip;
    if (prevTip) {
      const dd = Math.hypot(tip[0] - prevTip[0], tip[1] - prevTip[1]);
      if (dd > maxTip) [maxTip, maxTipF] = [dd, f];
    }
    prevTip = tip;
    heads.add(uiState(c).headline.text);
  }
  // Frame 0 must already show the dominant text (feed autoplay, scrolling, default cover).
  const h0 = uiState(locate(T, 0).canonical).headline;
  if (!h0.text || h0.alpha < 1) fail.push(`frame 0: headline not fully visible (alpha ${h0.alpha.toFixed(2)})`);
  // Other readable UI blocks (static boxes from the layout).
  const blocks = [
    {id: 'quiz buttons', x0: LAYOUT.marginX, y0: LAYOUT.buttonsY, x1: LAYOUT.right, y1: LAYOUT.buttonsY + 76},
    {id: 'trace card', x0: LAYOUT.marginX, y0: LAYOUT.traceY, x1: LAYOUT.right, y1: LAYOUT.traceY + LAYOUT.traceH},
    {id: 'summary rows', x0: LAYOUT.marginX, y0: LAYOUT.summaryTop, x1: LAYOUT.right, y1: LAYOUT.summaryTop + 2 * LAYOUT.summaryStep + LAYOUT.summaryH},
  ];
  for (const b of blocks) fail.push(...checkTextBox(b, 'any'));
  if (LAYOUT.traceY < LAYOUT.summaryTop) fail.push('layout order broken');
  if (maxTip > MAX_TIP) fail.push(`rod tip moves ${maxTip.toFixed(1)} px in one frame (f${maxTipF})`);
  const headRows: string[] = [];
  for (const h of heads) {
    if (!h) continue;
    const n = wrapLines(plain(h), LAYOUT.headlineSize, LAYOUT.right - LAYOUT.marginX, 0.6);
    const bottom = LAYOUT.headlineTop + n * LAYOUT.headlineSize * 1.06;
    if (n > 2 || bottom > LAYOUT.chipY - 10) fail.push(`headline "${plain(h)}": ${n} lines, bottom ${bottom.toFixed(0)}`);
    fail.push(...checkTextBox({id: `headline "${plain(h)}"`, x0: LAYOUT.marginX, y0: LAYOUT.brandTop, x1: LAYOUT.right, y1: bottom}, 'title'));
    headRows.push(`| ${plain(h)} | ${n} | ${bottom.toFixed(0)} |`);
  }
  const capRows: string[] = [];
  for (const s of T.scenes) {
    const cap = plain(s.caption);
    const n = wrapLines(cap, LAYOUT.captionSize, LAYOUT.captionWidth);
    const top = s.id === 'END' ? LAYOUT.endCaptionTop : LAYOUT.captionTop;
    let bottom = top + n * LAYOUT.captionSize * 1.1;
    if (s.id === 'END') bottom += 14 + wrapLines(END_CTA, 34, LAYOUT.captionWidth) * 34 * 1.2;
    const need = s.id === 'END' ? Math.ceil(((cap.length + END_CTA.length) / 20) * T.fps) : Math.max(30, Math.ceil((cap.length / 15) * T.fps));
    const zone = checkTextBox({id: `caption ${s.id}`, x0: LAYOUT.marginX, y0: top, x1: LAYOUT.marginX + LAYOUT.captionWidth, y1: bottom}, 'caption');
    fail.push(...zone);
    const ok = n <= 2 && bottom <= LAYOUT.safeBottom && s.duration >= need && cap.length <= 31 && !zone.length;
    if (!ok) fail.push(`caption ${s.id}: ${n} lines, bottom ${bottom.toFixed(0)}, ${s.duration} f (needs ${need}), ${cap.length} chars`);
    capRows.push(`| ${s.id} | ${cap} | ${n} | ${bottom.toFixed(0)} | ${s.duration} ≥ ${need} | ${ok ? 'OK' : 'FAIL'} |`);
  }
  const narr = T.audio.filter((a) => a.kind === 'narration');
  const narrRows: string[] = [];
  for (const [i, a] of narr.entries()) {
    const s = T.scenes.find((x) => x.id === a.sceneId)!;
    const end = a.start + a.durationFrames;
    const next = narr[i + 1];
    const gap = next ? next.start - end : Infinity;
    const ok = a.start >= s.start && s.start + s.duration - end >= 0 && gap >= 0;
    if (!ok) fail.push(`narration ${a.sceneId}: start ${a.start}, ends ${end}, scene ends ${s.start + s.duration}`);
    narrRows.push(`| ${a.sceneId} | ${a.start} | ${end} | ${s.start + s.duration - end} | ${ok ? 'OK' : 'FAIL'} |`);
  }
  const lines = [
    `## ${name}`,
    `- Duration: ${T.durationInFrames} frames (${(T.durationInFrames / T.fps).toFixed(2)} s) · narrated: ${T.narrated}`,
    `- Max rod-tip motion: ${maxTip.toFixed(1)} px/frame at f${maxTipF} (limit ${MAX_TIP})`,
    '',
    '| Headline | Lines | Bottom px |',
    '|---|---|---|',
    ...headRows,
    '',
    `| Scene | Caption | Lines | Bottom px (≤ ${TEXT_SAFE.caption.bottom}) | Frames ≥ needed | Result |`,
    '|---|---|---|---|---|---|',
    ...capRows,
  ];
  if (narrRows.length) lines.push('', '| Narration | Start | End | Room | Result |', '|---|---|---|---|---|', ...narrRows);
  lines.push('', fail.length ? `**FAIL (${fail.length})**\n${fail.map((x) => `- ${x}`).join('\n')}` : '**All checks passed.**', '');
  return {fail, lines};
};

const out = [`# QA — ${PROJECT_OMBAK.id} (${PROJECT_OMBAK.version})`, ''];
let n = 0;
const runs: [string, ResolvedTimeline][] = [['Silent', TIMELINE_OMBAK]];
const narrated = path.resolve('public', NARRATED_OMBAK_PATH);
if (fs.existsSync(narrated)) {
  const t = JSON.parse(fs.readFileSync(narrated, 'utf8')) as ResolvedTimeline;
  runs.push([`Narrated (${t.audio.some((a) => a.placeholder) ? 'PLACEHOLDER audio — timing test only' : 'audio'})`, t]);
}
for (const [name, t] of runs) {
  const r = check(name, t);
  out.push(...r.lines);
  n += r.fail.length;
  for (const f of r.fail.slice(0, 8)) console.log(`${name}: ${f}`);
}
fs.mkdirSync('out/qa', {recursive: true});
fs.writeFileSync('out/qa/qa_ombak_report.md', out.join('\n'));
console.log(n ? `QA ombak: ${n} failure(s)` : 'QA ombak: all checks passed');
process.exit(n ? 1 : 0);
