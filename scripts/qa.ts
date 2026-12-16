// Geometry QA for every frame. Writes out/checkpoints/qa_report.md and exits non-zero on failure.
//   npx tsx scripts/qa.ts
import fs from 'node:fs';
import path from 'node:path';
import {SCENES} from '../src/timeline';
import {buildA, A_INTERNAL, A_TURNS} from '../src/geometry/methodA';
import {buildB, B0, B_TURNS, B_INTERNAL} from '../src/geometry/methodB';
import {EYE, hookBodyPolyline, ringPolyline} from '../src/geometry/hook';
import {LAYOUT, STAGE} from '../src/theme';
import {V3, dist} from '../src/geometry/vec';

const lineAt = (f: number) => (f < B0 ? buildA(f) : buildB(f));
const toScreen = (p: V3): [number, number] => [
  EYE[0] + (p[0] - EYE[0]) * STAGE.scale,
  STAGE.eyeScreenY + (p[1] - EYE[1]) * STAGE.scale,
];
const failures: string[] = [];
const rows: string[] = [];

// Resample a polyline by arc length to n points (for frame-to-frame comparison).
const resample = (pts: V3[], n: number): V3[] => {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + dist(pts[i - 1], pts[i]));
  const L = cum[cum.length - 1];
  const out: V3[] = [];
  let j = 0;
  for (let k = 0; k < n; k++) {
    const s = (L * k) / (n - 1);
    while (j < pts.length - 2 && cum[j + 1] < s) j++;
    const t = (s - cum[j]) / (cum[j + 1] - cum[j] || 1);
    const a = pts[j], b = pts[j + 1];
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]);
  }
  return out;
};

// 1. Continuity + 2. no teleport (tag end and whole-path drift per frame).
let prev: V3[] | null = null;
let maxGap = 0, maxTipJump = 0, maxTipJumpFrame = 0;
for (let f = 0; f < 960; f++) {
  const {pts} = lineAt(f);
  for (let i = 1; i < pts.length; i++) maxGap = Math.max(maxGap, dist(pts[i - 1], pts[i]));
  if (pts.some((p) => p.some((c) => !Number.isFinite(c)))) failures.push(`f${f}: non-finite point`);
  if (prev && f !== B0) {
    const tipJump = dist(prev[prev.length - 1], pts[pts.length - 1]);
    if (tipJump > maxTipJump) { maxTipJump = tipJump; maxTipJumpFrame = f; }
    // The threaded part near the eye must never jump between frames.
    const near = (q: V3[]) => q.reduce((best, p) => (dist(p, EYE) < dist(best, EYE) ? p : best));
    const threaded = (q: V3[]) => dist(near(q), EYE) < 1;
    const dj = threaded(prev) && threaded(pts) ? dist(near(prev), near(pts)) : 0;
    if (dj > 6) failures.push(`f${f}: line at the eye jumps ${dj.toFixed(1)} px`);
  }
  // Text zones: no line point may be drawn inside the caption zone.
  for (const p of pts) {
    const [, sy] = toScreen(p);
    if (sy > LAYOUT.captionTop - 10 && sy < LAYOUT.safeBottom) { failures.push(`f${f}: line enters caption zone (y=${sy.toFixed(0)})`); break; }
  }
  prev = pts;
}
if (maxGap > 8) failures.push(`polyline gap ${maxGap.toFixed(1)} px > 8 px`);
// The free tag end is swung by an (unseen) hand during wrapping; cap its speed so it never strobes.
if (maxTipJump > 180) failures.push(`tag end jumps ${maxTipJump.toFixed(1)} px at f${maxTipJumpFrame}`);

// Scene boundary match: last frame of a scene vs first frame of the next (same method).
const boundary: string[] = [];
for (let i = 0; i < SCENES.length - 1; i++) {
  const a = SCENES[i], b = SCENES[i + 1];
  if (a.method !== b.method) { boundary.push(`| ${a.id} → ${b.id} | reset (method change) | — |`); continue; }
  const pa = resample(lineAt(a.to).pts, 400), pb = resample(lineAt(b.from).pts, 400);
  const d = Math.max(...pa.map((p, k) => dist(p, pb[k])));
  boundary.push(`| ${a.id} → ${b.id} | ${d.toFixed(2)} px | ${d < 12 ? 'OK' : 'FAIL'} |`);
  if (d >= 12) failures.push(`boundary ${a.id}->${b.id} mismatch ${d.toFixed(1)} px`);
}

// 3. Crossing report: projected intersections of line/line and line/hook, with what is on top.
type Seg = {a: V3; b: V3; kind: 'line' | 'hook'; i: number};
const segsOf = (pts: V3[], kind: 'line' | 'hook'): Seg[] => pts.slice(1).map((b, i) => ({a: pts[i], b, kind, i}));
const HOOK = [...segsOf(hookBodyPolyline(), 'hook'), ...segsOf(ringPolyline(), 'hook')];
const inter = (s: Seg, t: Seg): [number, number] | null => {
  const [x1, y1] = s.a, [x2, y2] = s.b, [x3, y3] = t.a, [x4, y4] = t.b;
  const den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
  if (Math.abs(den) < 1e-9) return null;
  const u = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den;
  const v = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / den;
  return u >= 0 && u <= 1 && v >= 0 && v <= 1 ? [u, v] : null;
};
const crossings = (pts: V3[]) => {
  const L = segsOf(pts, 'line');
  let lineOverLine = 0, lineOverHook = 0, hookOverLine = 0;
  for (let i = 0; i < L.length; i++) {
    for (let j = i + 4; j < L.length; j++) {
      const r = inter(L[i], L[j]);
      if (r) lineOverLine++;
    }
    for (const h of HOOK) {
      const r = inter(L[i], h);
      if (!r) continue;
      const zl = L[i].a[2] + (L[i].b[2] - L[i].a[2]) * r[0];
      const zh = h.a[2] + (h.b[2] - h.a[2]) * r[1];
      if (zl > zh) lineOverHook++; else hookOverLine++;
    }
  }
  return {lineOverLine, lineOverHook, hookOverLine};
};

// Visible wrap turns = front passes of the helix (z crosses 0 upward) near the axis.
const countFrontPasses = (pts: V3[], yMin: number, yMax: number, axis: (y: number) => number): number => {
  let n = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    if (a[1] < yMin || a[1] > yMax || Math.abs(a[0] - axis(a[1])) > 32) continue;
    if (a[2] <= 0 && b[2] > 0 && Math.abs(b[0] - axis(b[1])) > 18) n++;
  }
  return n;
};

for (const s of SCENES) {
  for (const [label, f] of [['start', s.id === 'B01' ? 488 : s.from], ['mid', Math.round((s.from + s.to) / 2)], ['end', s.id === 'A06' ? 471 : s.to]] as const) {
    const {pts} = lineAt(f);
    const c = crossings(pts);
    let turns = '—';
    if (s.method === 'A') {
      const h = A_INTERNAL.helixA(0);
      turns = String(countFrontPasses(pts, 790, h.yAt(A_TURNS.total - 0.5), A_INTERNAL.AX));
    } else {
      turns = String(countFrontPasses(pts, 530, B_INTERNAL.helixB(0).yAt(B_TURNS - 0.5), () => 540));
    }
    rows.push(`| ${s.id} | ${label} | ${f} | ${s.review ? 'REVIEW' : ''} | ${c.lineOverLine} | ${c.lineOverHook} | ${c.hookOverLine} | ${turns} |`);
  }
}

// Expected final counts.
const finalA = (() => { const h = A_INTERNAL.helixA(1); return countFrontPasses(buildA(469).pts, 790, h.yAt(A_TURNS.total - 0.5), A_INTERNAL.AX); })();
const finalB = countFrontPasses(buildB(959).pts, 600, B_INTERNAL.helixB(1).yAt(B_TURNS - 0.5), () => 540);
if (finalA !== A_TURNS.total) failures.push(`A final turns ${finalA}, expected ${A_TURNS.total}`);
if (finalB !== B_TURNS) failures.push(`B final turns ${finalB}, expected ${B_TURNS}`);

const report = `# Geometry QA report (generated by scripts/qa.ts)

- Frames checked: 0–959 (every frame)
- Max gap between consecutive line points: ${maxGap.toFixed(2)} px (limit 8)
- Max per-frame tag-end movement: ${maxTipJump.toFixed(1)} px at f${maxTipJumpFrame} (limit 180 px/frame = 1/6 screen width; free end swung during wrapping)
- Line never enters the caption zone: ${failures.some((x) => x.includes('caption')) ? 'FAIL' : 'OK'}
- Final visible front passes — Method 1: ${finalA} (model: ${A_TURNS.group1} + ${A_TURNS.diagonal} diagonal + ${A_TURNS.group2}); Method 2: ${finalB} (model: ${B_TURNS})

## Scene boundaries (max displacement of the arc-length-resampled line)
| Boundary | Max displacement | Result |
|---|---|---|
${boundary.join('\n')}

## Crossings per checkpoint
"Line/line" = projected self-crossings of the line; "line over hook" / "hook over line" = which is
in front where the line crosses the hook (from the depth model). "Turns" = front passes of the wrap.

| Scene | Still | Frame | Flag | Line/line | Line over hook | Hook over line | Turns |
|---|---|---|---|---|---|---|---|
${rows.join('\n')}

## Result
${failures.length ? failures.map((x) => `- FAIL: ${x}`).join('\n') : 'All automated checks passed. Topology still requires human review of flagged shots (see VERIFICATION.md).'}
`;
const out = path.resolve('out/checkpoints');
fs.mkdirSync(out, {recursive: true});
fs.writeFileSync(path.join(out, 'qa_report.md'), report);
console.log(report);
process.exit(failures.length ? 1 : 0);
