// Technical QA for every output frame of every version. Writes out/qa/*.md; exit 1 on failure.
//   npx tsx scripts/qa.ts [--mix path/to/rendered.mp4]
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {PROJECT, TIMELINE_SILENT, TIMELINE_V1} from '../src/timeline';
import {lineFor} from '../src/geometry/lineFor';
import {A_INTERNAL, A_TURNS, knotExtentA} from '../src/geometry/methodA';
import {B_INTERNAL, B_TURNS, knotExtentB} from '../src/geometry/methodB';
import {EYE, hookBodyPolyline, ringPolyline} from '../src/geometry/hook';
import {LAYOUT} from '../src/theme';
import {cameraState, toScreen} from '../src/camera';
import {locate, stageOpacity} from '../engine/timeline/remap';
import {DEFAULT_AUDIO, cueFrame} from '../engine/timeline/solve';
import type {ResolvedTimeline} from '../engine/timeline/types';
import {V3, dist} from '../src/geometry/vec';

const argv = process.argv.slice(2);
const mixFile = argv.includes('--mix') ? argv[argv.indexOf('--mix') + 1] : undefined;

// --- helpers ---------------------------------------------------------------
const resample = (pts: V3[], n: number, upTo = 1): V3[] => {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + dist(pts[i - 1], pts[i]));
  const L = cum[cum.length - 1] * upTo;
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
const maxDisp = (a: V3[], b: V3[]) => Math.max(...a.map((p, k) => dist(p, b[k])));

type Seg = {a: V3; b: V3};
const segsOf = (pts: V3[]): Seg[] => pts.slice(1).map((b, i) => ({a: pts[i], b}));
const HOOK = [...segsOf(hookBodyPolyline()), ...segsOf(ringPolyline())];
const inter = (s: Seg, t: Seg): [number, number] | null => {
  const [x1, y1] = s.a, [x2, y2] = s.b, [x3, y3] = t.a, [x4, y4] = t.b;
  const den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
  if (Math.abs(den) < 1e-9) return null;
  const u = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den;
  const v = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / den;
  return u >= 0 && u <= 1 && v >= 0 && v <= 1 ? [u, v] : null;
};
const crossings = (pts: V3[]) => {
  const L = segsOf(pts);
  let ll = 0, lh = 0, hl = 0;
  for (let i = 0; i < L.length; i++) {
    for (let j = i + 4; j < L.length; j++) if (inter(L[i], L[j])) ll++;
    for (const h of HOOK) {
      const r = inter(L[i], h);
      if (!r) continue;
      const zl = L[i].a[2] + (L[i].b[2] - L[i].a[2]) * r[0];
      const zh = h.a[2] + (h.b[2] - h.a[2]) * r[1];
      if (zl > zh) lh++; else hl++;
    }
  }
  return {ll, lh, hl};
};
const frontPasses = (pts: V3[], yMin: number, yMax: number, axis: (y: number) => number) => {
  let n = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    if (a[1] < yMin || a[1] > yMax || Math.abs(a[0] - axis(a[1])) > 32) continue;
    if (a[2] <= 0 && b[2] > 0 && Math.abs(b[0] - axis(b[1])) > 18) n++;
  }
  return n;
};
const turnsAt = (method: string, pts: V3[], tight: boolean) =>
  method === 'A'
    ? frontPasses(pts, 790, A_INTERNAL.helixA(tight ? 1 : 0).yAt(A_TURNS.total - 0.5), A_INTERNAL.AX)
    : frontPasses(pts, 530, B_INTERNAL.helixB(tight ? 1 : 0).yAt(B_TURNS - 0.5), () => 540);
// Knot core: the part of the line (and eye) that must stay well inside the stage.
const isCore = (method: string, canonical: number, p: V3) => {
  const [y0, y1] = method === 'A' ? knotExtentA(canonical) : knotExtentB(canonical);
  return Math.abs(p[0] - 535) < 45 && p[1] >= y0 && p[1] <= y1;
};
// One-sided shape distance: how far points of `a` are from the polyline `b` (ignores sliding along itself).
const shapeDist = (a: V3[], b: V3[]) => {
  let worst = 0;
  for (const p of a) {
    let best = Infinity;
    for (const q of b) {
      const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
      if (d < best) best = d;
    }
    worst = Math.max(worst, Math.sqrt(best));
  }
  return worst;
};
// Caption width estimate for Inter Bold 64 px (avg advance ~0.56 em).
const captionWidth = (s: string) => s.length * 64 * 0.56;

// --- per-version QA ----------------------------------------------------------
interface Result { name: string; failures: string[]; lines: string[] }

const qaTimeline = (name: string, T: ResolvedTimeline, opts: {holdRange?: [number, number]; topologyRef?: ResolvedTimeline; pacingInfoOnly?: boolean}): Result => {
  const failures: string[] = [];
  const notes: string[] = [];
  const pacing = (msg: string) => (opts.pacingInfoOnly ? notes : failures).push(msg);
  const lines: string[] = [];
  const fps = T.fps;
  let maxGap = 0, maxTail = 0, maxTailF = 0, maxBody = 0, maxBodyF = 0, maxDz = 0, minZ = 9, maxZ = 0, coreOut = 0, captionMasked = 0;
  let prev: {pts: V3[]; scene: string; method: string; zoom: number} | null = null;
  const lastDiff: Record<string, number> = {};
  const finals: Record<string, V3[]> = {};
  for (const m of T.methods) finals[m.id] = lineFor(m.id, locate(T, m.end).canonical).pts;

  for (let f = 0; f < T.durationInFrames; f++) {
    const loc = locate(T, f);
    const {pts} = lineFor(loc.scene.method, loc.canonical);
    const cam = cameraState(loc.method.camera, loc.canonical);
    const op = stageOpacity(T, f);
    for (let i = 1; i < pts.length; i++) maxGap = Math.max(maxGap, dist(pts[i - 1], pts[i]));
    minZ = Math.min(minZ, cam.zoom); maxZ = Math.max(maxZ, cam.zoom);
    // completion = last frame differing from the method's final geometry (or camera still moving)
    const fin = finals[loc.method.id];
    const same = fin.length === pts.length && maxDisp(fin, pts) < 0.05 && Math.abs(cam.zoom - cameraState(loc.method.camera, locate(T, loc.method.end).canonical).zoom) < 1e-4;
    if (!same) lastDiff[loc.method.id] = f;
    if (op > 0.5) {
      for (const p of pts) {
        const [sx, sy] = toScreen(cam, p[0], p[1]);
        if (isCore(loc.scene.method, loc.canonical, p) && (sy < LAYOUT.stageTop + 70 || sy > LAYOUT.stageBottom - 50 || sx < 30 || sx > 1050)) { coreOut++; break; }
      }
      for (const p of pts) { const [, sy] = toScreen(cam, p[0], p[1]); if (sy > LAYOUT.captionTop - 10 && sy < LAYOUT.safeBottom) { captionMasked++; break; } }
    }
    if (prev && prev.method === loc.method.id) {
      const body = shapeDist(resample(pts, 160, 0.7), resample(prev.pts, 900)) * cam.zoom * 1.25;
      if (body > maxBody) { maxBody = body; maxBodyF = f; }
      const tail = dist(prev.pts[prev.pts.length - 1], pts[pts.length - 1]) * cam.zoom * 1.25;
      if (tail > maxTail) { maxTail = tail; maxTailF = f; }
      maxDz = Math.max(maxDz, Math.abs(cam.zoom - prev.zoom));
      if (prev.scene !== loc.scene.id) {
        const d = maxDisp(resample(prev.pts, 400), resample(pts, 400));
        lines.push(`| ${prev.scene} → ${loc.scene.id} | f${f} | ${d.toFixed(2)} px | ${d < 12 ? 'OK' : 'FAIL'} |`);
        if (d >= 12) failures.push(`boundary ${prev.scene}->${loc.scene.id}: line jumps ${d.toFixed(1)} px`);
      }
    } else if (prev) {
      lines.push(`| ${prev.scene} → ${loc.scene.id} | f${f} | reset (method change, stage dip) | — |`);
    }
    prev = {pts, scene: loc.scene.id, method: loc.method.id, zoom: cam.zoom};
  }
  if (maxGap > 8) failures.push(`polyline gap ${maxGap.toFixed(1)} px`);
  if (maxBody > 60) pacing(`line body moves ${maxBody.toFixed(1)} screen px in one frame (f${maxBodyF})`);
  if (maxTail > 260) pacing(`free end moves ${maxTail.toFixed(1)} screen px in one frame (f${maxTailF})`);
  if (minZ < 1 - 1e-6 || maxZ > 1.5) failures.push(`zoom out of range [${minZ}, ${maxZ}]`);
  if (maxDz > 0.02) failures.push(`zoom changes ${maxDz.toFixed(3)} per frame`);
  if (coreOut) failures.push(`knot core leaves the safe stage area on ${coreOut} frames`);

  // Final holds.
  const holds: string[] = [];
  for (const m of T.methods) {
    const fadeStart = m.fadeOut ? m.end - T.methodFade - 1 : m.end + 1;
    const hold = fadeStart - (lastDiff[m.id] + 1);
    holds.push(`${m.id}: ${hold} frames (${(hold / fps).toFixed(2)} s)`);
    if (opts.holdRange && (hold < opts.holdRange[0] || hold > opts.holdRange[1])) failures.push(`method ${m.id} final hold ${hold} frames outside ${opts.holdRange}`);
  }

  // Topology at checkpoints (canonical geometry is version-independent).
  const topo: string[] = [];
  for (const s of T.scenes) {
    for (const [label, f] of [['start', s.start], ['mid', s.start + Math.floor(s.duration / 2)], ['end', s.start + s.duration - 1]] as const) {
      const loc = locate(T, f);
      const {pts} = lineFor(s.method, loc.canonical);
      const c = crossings(pts);
      const tight = (s.method === 'A' && loc.canonical >= 444) || (s.method === 'B' && loc.canonical >= 872);
      topo.push(`| ${s.id} | ${label} | ${f} | ${loc.canonical.toFixed(1)} | ${c.ll} | ${c.lh} | ${c.hl} | ${turnsAt(s.method, pts, tight)} |`);
    }
  }
  const finalA = turnsAt('A', finals.A, true), finalB = turnsAt('B', finals.B, true);
  if (finalA !== A_TURNS.total) failures.push(`method A final turns ${finalA} != ${A_TURNS.total}`);
  if (finalB !== B_TURNS) failures.push(`method B final turns ${finalB} != ${B_TURNS}`);
  if (opts.topologyRef) {
    const ref = opts.topologyRef;
    for (const m of ['A', 'B']) {
      const a = crossings(finals[m]);
      const refM = ref.methods.find((x) => x.id === m)!;
      const b = crossings(lineFor(m, locate(ref, refM.end).canonical).pts);
      if (JSON.stringify(a) !== JSON.stringify(b)) failures.push(`method ${m}: final crossing structure differs from approved v1 (${JSON.stringify(a)} vs ${JSON.stringify(b)})`);
    }
  }

  // Captions.
  const caps: string[] = [];
  for (const s of T.scenes) {
    const w = captionWidth(s.caption);
    const minFrames = Math.max(30, Math.ceil((s.caption.length / 15) * fps));
    const ok = s.duration >= minFrames && w <= 780;
    caps.push(`| ${s.id} | ${s.caption} | ${(s.duration / fps).toFixed(2)} s | ~${w.toFixed(0)} px | ${ok ? 'OK' : 'FAIL'} |`);
    if (!ok) failures.push(`caption ${s.id} not readable (duration ${s.duration} f, width ~${w.toFixed(0)} px)`);
    if (/\d+\s*\/\s*\d+/.test(s.caption)) failures.push(`caption ${s.id} contains a step indicator`);
  }

  // Narration sync / overlap / clipping.
  const narr: string[] = [];
  const audioSpec = {...DEFAULT_AUDIO, ...PROJECT.audio};
  const clips = T.audio.filter((a) => a.kind === 'narration');
  clips.forEach((a, i) => {
    const sc = T.scenes.find((s) => s.id === a.sceneId)!;
    const spec = PROJECT.scenes.find((s) => s.id === a.sceneId)!;
    const cue = spec.narration!.cue;
    const expected = (cue === 'start' ? sc.start : sc.cues[cue]) + Math.max(0, spec.narration!.offset ?? 0);
    cueFrame(spec, cue);
    const end = a.start + a.durationFrames;
    const sceneEnd = sc.start + sc.duration;
    const next = clips[i + 1];
    const gap = next ? next.start - end : Infinity;
    const peakOut = (a.peakDb ?? -99) + 20 * Math.log10(a.volume || 1e-9);
    const ok = a.start === expected && end <= sceneEnd - audioSpec.tailPadFrames && gap >= audioSpec.minGapFrames && peakOut <= audioSpec.peakTargetDb + 0.05;
    narr.push(`| ${a.sceneId} | ${cue} | ${a.start} | ${expected} | ${(a.durationFrames / fps).toFixed(2)} s | ${end} ≤ ${sceneEnd - audioSpec.tailPadFrames} | ${Number.isFinite(gap) ? gap : '—'} | ${peakOut.toFixed(1)} dBFS | ${a.placeholder ? 'PLACEHOLDER' : ''} | ${ok ? 'OK' : 'FAIL'} |`);
    if (!ok) failures.push(`narration ${a.sceneId}: sync/overlap/peak check failed`);
  });

  const body = `## ${name}
- Duration: ${T.durationInFrames} frames (${(T.durationInFrames / fps).toFixed(2)} s) · narrated: ${T.narrated}
- Max gap between line points: ${maxGap.toFixed(2)} px (limit 8)
- Max per-frame shape change of the line body (first 70% of length, screen px): ${maxBody.toFixed(1)} at f${maxBodyF} (limit 60)
- Max per-frame motion of the free end (screen px): ${maxTail.toFixed(1)} at f${maxTailF} (limit 260)
- Camera zoom range: ${minZ.toFixed(2)}–${maxZ.toFixed(2)} (allowed 1.00–1.50); max change ${maxDz.toFixed(4)}/frame (limit 0.02)
- Knot core inside safe stage area on all visible frames: ${coreOut ? `NO (${coreOut} frames)` : 'yes'}
- Frames where some line passes into the caption zone (masked to invisible by the stage fade): ${captionMasked}
- Final knot hold (full opacity, geometry and camera static): ${holds.join('; ')}${opts.holdRange ? ` (required ${opts.holdRange[0]}–${opts.holdRange[1]} frames)` : ''}
- Final turns: method A ${finalA} (model ${A_TURNS.total}), method B ${finalB} (model ${B_TURNS})

### Scene boundaries
| Boundary | Frame | Max line displacement | Result |
|---|---|---|---|
${lines.join('\n')}

### Topology at checkpoints
| Scene | Still | Frame | Canonical | Line/line | Line over hook | Hook over line | Turns |
|---|---|---|---|---|---|---|---|
${topo.join('\n')}

### Captions
| Scene | Caption | On screen | Est. width (max 780) | Result |
|---|---|---|---|---|
${caps.join('\n')}
${clips.length ? `
### Narration
| Scene | Cue | Start | Expected | Length | End ≤ limit | Gap to next | Peak after gain | Note | Result |
|---|---|---|---|---|---|---|---|---|---|
${narr.join('\n')}
` : ''}
### Result
${notes.map((x) => `- NOTE (frozen reference, not changed): ${x}`).join('\n')}
${failures.length ? failures.map((x) => `- FAIL: ${x}`).join('\n') : '- All checks passed.'}
`;
  return {name, failures, lines: [body]};
};

const results: Result[] = [];
results.push(qaTimeline('v1 — approved silent preview (frozen)', TIMELINE_V1, {pacingInfoOnly: true}));
results.push(qaTimeline('v2 — silent', TIMELINE_SILENT, {holdRange: [45, 60], topologyRef: TIMELINE_V1}));
const narratedPath = path.resolve('public/voiceover', PROJECT.id, 'timeline.json');
if (fs.existsSync(narratedPath)) {
  const T = JSON.parse(fs.readFileSync(narratedPath, 'utf8')) as ResolvedTimeline;
  results.push(qaTimeline(`v2 — narrated (${T.audio.some((a) => a.placeholder) ? 'PLACEHOLDER audio' : 'audio'})`, T, {holdRange: [45, 60], topologyRef: TIMELINE_V1}));
}

// Final mix clipping check on a rendered file.
let mix = '';
if (mixFile) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', mixFile, '-map', '0:a:0', '-af', 'volumedetect', '-f', 'null', '-'], {encoding: 'utf8'});
  const m = /max_volume:\s*(-?[\d.]+) dB/.exec(r.stderr ?? '');
  const peak = m ? Number(m[1]) : NaN;
  const ok = Number.isFinite(peak) && peak <= -0.5;
  mix = `\n## Rendered mix: ${path.basename(mixFile)}\n- Peak: ${peak} dBFS (limit -0.5) — ${ok ? 'OK' : 'FAIL'}\n`;
  if (!ok) results[results.length - 1].failures.push(`rendered mix peak ${peak} dBFS`);
  // Sync: every narration start must coincide with an audio onset in the rendered file (±3 frames).
  if (fs.existsSync(narratedPath)) {
    const T = JSON.parse(fs.readFileSync(narratedPath, 'utf8')) as ResolvedTimeline;
    const sd = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', mixFile, '-map', '0:a:0', '-af', 'silencedetect=n=-40dB:d=0.1', '-f', 'null', '-'], {encoding: 'utf8'});
    const onsets = [...(sd.stderr ?? '').matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]) * T.fps);
    // A clip may begin with its own short lead-in silence (real TTS does); expected onset = start + lead-in.
    const leadIn = (file: string) => {
      const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', path.resolve('public', file), '-af', 'silencedetect=n=-40dB:d=0.02', '-f', 'null', '-'], {encoding: 'utf8'});
      const m = /silence_start: (-?[\d.e-]+)[\s\S]*?silence_end: ([\d.]+)/.exec(r.stderr ?? '');
      return m && Number(m[1]) <= 0.001 ? Number(m[2]) * T.fps : 0;
    };
    const rows = T.audio.filter((a) => a.kind === 'narration').map((a) => {
      const exp = a.start + Math.max(0, leadIn(a.file) - (a.trimBefore ?? 0));
      const near = onsets.reduce((b, o) => (Math.abs(o - exp) < Math.abs(b - exp) ? o : b), Infinity);
      const d = near - exp;
      if (!(Math.abs(d) <= 3)) results[results.length - 1].failures.push(`rendered mix: narration ${a.sceneId} onset off by ${d.toFixed(1)} frames`);
      return `| ${a.sceneId} | ${exp.toFixed(1)} | ${Number.isFinite(near) ? near.toFixed(1) : '—'} | ${Number.isFinite(d) ? d.toFixed(1) : '—'} | ${Math.abs(d) <= 3 ? 'OK' : 'FAIL'} |`;
    });
    mix += `\n| Scene | Planned start (frame, + clip lead-in) | Detected onset | Δ frames | Result |\n|---|---|---|---|---|\n${rows.join('\n')}\n`;
  }
}

const all = results.flatMap((r) => r.failures.map((f) => `${r.name}: ${f}`));
const report = `# Technical QA (scripts/qa.ts)\nEye: ${EYE.join(',')} · generated ${new Date().toISOString()}\n\n${results.map((r) => r.lines.join('\n')).join('\n')}${mix}\n## Summary\n${all.length ? all.map((f) => `- FAIL ${f}`).join('\n') : 'All automated checks passed. Flagged topology (VERIFICATION.md) still needs human review.'}\n`;
fs.mkdirSync('out/qa', {recursive: true});
fs.writeFileSync('out/qa/qa_report.md', report);
console.log(all.length ? all.join('\n') : 'QA: all checks passed');
console.log('report: out/qa/qa_report.md');
process.exit(all.length ? 1 : 0);
