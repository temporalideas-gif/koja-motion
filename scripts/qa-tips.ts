// Per-frame QA for the "Senar Multicolor" tips video (silent and, if built, narrated timeline).
//   npx tsx scripts/qa-tips.ts            → out/qa/qa_tips_report.md, exit 1 on failure
import fs from 'node:fs';
import path from 'node:path';
import {PROJECT_MULTICOLOR, TIMELINE_MULTICOLOR, NARRATED_MULTICOLOR_PATH} from '../src/timeline';
import {locate} from '../engine/timeline/remap';
import type {ResolvedTimeline} from '../engine/timeline/types';
import {multicolorState, P2, StageText, SURFACE_Y, SPACING} from '../src/tips/multicolor';
import {camAt, camMap, END_CTA} from '../src/tips/SenarMulticolor';
import {TIPS_LAYOUT as L} from '../src/tips/TipsShell';

const MAX_BODY = 60; // px per frame (visible part of the line)
const MIN_TEXT_CLEAR = 20; // px between stage text and the line / markers
// End card: static hold long enough to read its caption + CTA (see END reading rate below).
const HOLD_RANGE: [number, number] = [45, 120];

const inStage = (p: P2) => p[0] >= 0 && p[0] <= 1080 && p[1] >= L.stageTop && p[1] <= L.stageBottom;

/** Conservative text box (Inter; caps measured wider than mixed case). */
const textBox = (t: StageText, at: P2) => {
  const caps = t.text === t.text.toUpperCase();
  const w = t.text.length * t.size * (caps ? (t.weight === 800 ? 0.7 : 0.66) : 0.56) + (t.letterSpacing ?? 0) * t.text.length;
  const x0 = t.align === 'middle' ? at[0] - w / 2 : at[0];
  return {x0, x1: x0 + w, y0: at[1] - t.size * 0.76, y1: at[1] + t.size * 0.24};
};
const boxDist = (b: {x0: number; x1: number; y0: number; y1: number}, p: P2) => Math.hypot(Math.max(b.x0 - p[0], 0, p[0] - b.x1), Math.max(b.y0 - p[1], 0, p[1] - b.y1));

/** Greedy word wrap with an Inter Bold width estimate. */
const wrapLines = (text: string, size: number, width: number) => {
  const cw = size * 0.56;
  let lines = 1;
  let cur = 0;
  for (const w of text.split(' ')) {
    const len = w.length * cw;
    if (cur > 0 && cur + cw + len > width) {
      lines++;
      cur = len;
    } else cur += (cur > 0 ? cw : 0) + len;
  }
  return lines;
};

const checkTimeline = (name: string, T: ResolvedTimeline) => {
  const failures: string[] = [];
  const lines: string[] = [];
  let prev: P2[] | null = null;
  let maxBody = 0;
  let maxBodyF = -1;
  let minClear = Infinity;
  let minClearAt = '';
  let lastChange = -1;
  for (let f = 0; f < T.durationInFrames; f++) {
    const {scene, canonical} = locate(T, f);
    const cam = camAt(T, canonical);
    const st = multicolorState(canonical);
    const pts = st.pts.map((p) => camMap(cam, p));
    // Continuity: no visible part of the line jumps.
    if (prev) {
      let d = 0;
      for (let i = 0; i < pts.length; i += 5) if (inStage(pts[i]) || inStage(prev[i])) d = Math.max(d, Math.hypot(pts[i][0] - prev[i][0], pts[i][1] - prev[i][1]));
      if (d > maxBody) [maxBody, maxBodyF] = [d, f];
      if (d > 0.01) lastChange = f;
    }
    prev = pts;
    // Text never touches the line or markers; stays out of the platform UI column.
    const obstacles = [...pts.filter(inStage), ...st.markers.map((m) => camMap(cam, m.pos))];
    for (const t of st.texts) {
      if (t.alpha < 0.3) continue;
      const at = t.tracked ? camMap(cam, t.at) : t.at;
      const b = textBox(t, at);
      if (b.x1 > L.textMaxX || b.x0 < L.marginX - 1) failures.push(`f${f} ${t.id}: text box x ${b.x0.toFixed(0)}–${b.x1.toFixed(0)} outside ${L.marginX}–${L.textMaxX}`);
      if (b.y0 < L.stageTop || b.y1 > L.stageBottom) failures.push(`f${f} ${t.id}: text outside the stage`);
      const halfLine = 7 * cam.zoom;
      for (const p of obstacles) {
        const d = boxDist(b, p) - halfLine;
        if (d < minClear) [minClear, minClearAt] = [d, `f${f} ${t.id}`];
      }
    }
    void scene;
  }
  if (maxBody > MAX_BODY) failures.push(`line moves ${maxBody.toFixed(1)} px in one frame (f${maxBodyF})`);
  if (minClear < MIN_TEXT_CLEAR) failures.push(`text ${minClearAt} is ${minClear.toFixed(1)} px from the line (min ${MIN_TEXT_CLEAR})`);

  // Marker counts at the checkpoints the storyboard names.
  const at = (id: string, k: number) => {
    const s = T.scenes.find((x) => x.id === id)!;
    return locate(T, s.start + Math.floor(s.duration * k)).canonical;
  };
  const s03 = multicolorState(at('S03', 0.6)).markers.filter((m) => m.pos[0] > 0 && m.pos[0] < L.textMaxX).length;
  if (s03 !== 3) failures.push(`S03: ${s03} markers on screen (storyboard: 3)`);
  const s05 = multicolorState(at('S05', 0.6));
  const below = s05.markers.filter((m) => m.pos[1] >= SURFACE_Y - 1 && m.pos[1] <= s05.pose.tip[1]).length;
  const segs = Math.round((s05.pose.tip[1] - SURFACE_Y) / SPACING);
  if (segs !== 2) failures.push(`S05: ${segs} segments below the reference line (storyboard: 2)`);

  // Captions: ≤ 2 lines, inside the safe area, on screen long enough to read.
  const capRows: string[] = [];
  for (const s of T.scenes) {
    const n = wrapLines(s.caption, L.captionSize, L.captionWidth);
    let bottom = L.captionTop + n * L.captionSize * L.captionLineHeight;
    if (s.id === 'END') bottom += 14 + wrapLines(END_CTA, L.subSize, L.captionWidth) * L.subSize * 1.2;
    // Reading time: 15 chars/s for scene captions; the static end card (caption + CTA) at 20 chars/s.
    const need = s.id === 'END' ? Math.ceil(((s.caption.length + END_CTA.length) / 20) * T.fps) : Math.max(30, Math.ceil((s.caption.length / 15) * T.fps));
    const ok = n <= 2 && bottom <= L.safeBottom && s.duration >= need;
    if (!ok) failures.push(`caption ${s.id}: ${n} lines, bottom ${bottom.toFixed(0)}, ${s.duration} f (needs ${need})`);
    capRows.push(`| ${s.id} | ${s.caption} | ${n} | ${bottom.toFixed(0)} | ${s.duration} ≥ ${need} | ${ok ? 'OK' : 'FAIL'} |`);
  }

  // Final hold: geometry static and fully visible at the end.
  const hold = T.durationInFrames - 1 - lastChange;
  if (hold < HOLD_RANGE[0] || hold > HOLD_RANGE[1]) failures.push(`final hold ${hold} frames outside ${HOLD_RANGE}`);

  // Narration (if this timeline carries audio).
  const narr = T.audio.filter((a) => a.kind === 'narration');
  const narrRows: string[] = [];
  for (const [i, a] of narr.entries()) {
    const s = T.scenes.find((x) => x.id === a.sceneId)!;
    const end = a.start + a.durationFrames;
    const room = s.start + s.duration - end;
    const next = narr[i + 1];
    const gap = next ? next.start - end : Infinity;
    const ok = a.start >= s.start && room >= 0 && gap >= 0;
    if (!ok) failures.push(`narration ${a.sceneId}: start ${a.start}, ends ${end}, scene ends ${s.start + s.duration}, gap ${gap}`);
    narrRows.push(`| ${a.sceneId} | ${a.start} | ${end} | ${room} | ${Number.isFinite(gap) ? gap : '—'} | ${ok ? 'OK' : 'FAIL'} |`);
  }

  lines.push(`## ${name}`);
  lines.push(`- Duration: ${T.durationInFrames} frames (${(T.durationInFrames / T.fps).toFixed(2)} s) · narrated: ${T.narrated}`);
  lines.push(`- Max line motion (visible part): ${maxBody.toFixed(1)} px/frame at f${maxBodyF} (limit ${MAX_BODY})`);
  lines.push(`- Min clearance text ↔ line/markers: ${minClear.toFixed(1)} px at ${minClearAt} (min ${MIN_TEXT_CLEAR})`);
  lines.push(`- Markers on screen in S03: ${s03} (storyboard 3) · segments below reference line in S05: ${segs} (storyboard 2), markers there: ${below}`);
  lines.push(`- Final hold (static geometry): ${hold} frames (${(hold / T.fps).toFixed(2)} s)`);
  lines.push('', '| Scene | Caption | Lines | Bottom px (≤ 1640) | Frames ≥ needed | Result |', '|---|---|---|---|---|---|', ...capRows);
  if (narrRows.length) lines.push('', '| Narration | Start | End | Room before scene end | Gap to next | Result |', '|---|---|---|---|---|---|', ...narrRows);
  lines.push('', failures.length ? `**FAIL (${failures.length})**\n${[...new Set(failures)].slice(0, 30).map((x) => `- ${x}`).join('\n')}` : '**All checks passed.**', '');
  return {failures, lines};
};

const out: string[] = [`# QA — ${PROJECT_MULTICOLOR.id} (${PROJECT_MULTICOLOR.version})`, ''];
let fail = 0;
const runs: [string, ResolvedTimeline][] = [['Silent', TIMELINE_MULTICOLOR]];
const narrated = path.resolve('public', NARRATED_MULTICOLOR_PATH);
if (fs.existsSync(narrated)) {
  const t = JSON.parse(fs.readFileSync(narrated, 'utf8')) as ResolvedTimeline;
  runs.push([`Narrated (${t.audio.some((a) => a.placeholder) ? 'PLACEHOLDER audio — timing test only' : 'audio'})`, t]);
}
for (const [n, t] of runs) {
  const r = checkTimeline(n, t);
  out.push(...r.lines);
  fail += r.failures.length;
  for (const f of [...new Set(r.failures)].slice(0, 8)) console.log(`${n}: ${f}`);
}
fs.mkdirSync('out/qa', {recursive: true});
fs.writeFileSync('out/qa/qa_tips_report.md', out.join('\n'));
console.log(fail ? `QA tips: ${fail} failure(s)` : 'QA tips: all checks passed');
console.log('report: out/qa/qa_tips_report.md');
process.exit(fail ? 1 : 0);
