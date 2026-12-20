// QA for KOJA Ilustrasi projects: assets present, text inside platform safe zones, title on frame 0,
// narration fits its scene.   npx tsx scripts/qa-illustrated.ts [projectId]   → out/qa/qa_illustrated_<id>.md
import fs from 'node:fs';
import path from 'node:path';
import {ILLUSTRATED, illuNarratedPath, illuTimeline} from '../src/timeline';
import {ILLU_LAYOUT, KIT_ID, TYPE} from '../src/illustrated/style';
import type {Manifest, TextSpec} from '../src/illustrated/types';
import {checkTextBox} from '../src/platform/safeZones';
import type {ResolvedTimeline} from '../engine/timeline/types';

const plain = (t: string) => t.replace(/\*/g, '');
// Gochi Hand: average glyph width ≈ 0.47 em (measured on Indonesian sample text)
const lines = (text: string, size: number, width: number) => {
  const cw = size * 0.47;
  let n = 1, cur = 0;
  for (const w of plain(text).split(' ')) {
    const len = w.length * cw;
    if (cur > 0 && cur + cw + len > width) [n, cur] = [n + 1, len];
    else cur += (cur > 0 ? cw : 0) + len;
  }
  return n;
};
const box = (t: TextSpec) => {
  const ty = TYPE[t.role];
  const left = t.role === 'label' ? (t.at?.[0] ?? ILLU_LAYOUT.marginX) : ILLU_LAYOUT.marginX;
  const width = ILLU_LAYOUT.right - left;
  const h = lines(t.text, ty.size, width) * ty.size * ty.lineHeight;
  if (t.role === 'title') return {x0: left, x1: ILLU_LAYOUT.right, y0: ILLU_LAYOUT.title.top, y1: ILLU_LAYOUT.title.top + h, n: lines(t.text, ty.size, width)};
  if (t.role === 'caption') return {x0: left, x1: ILLU_LAYOUT.right, y0: ILLU_LAYOUT.caption.bottom - h, y1: ILLU_LAYOUT.caption.bottom, n: lines(t.text, ty.size, width)};
  const y = t.at?.[1] ?? 700;
  return {x0: left, x1: ILLU_LAYOUT.right, y0: y, y1: y + h, n: lines(t.text, ty.size, width)};
};

const only = process.argv[2];
let total = 0;
for (const {comp, project} of ILLUSTRATED) {
  if (only && project.id !== only) continue;
  const fail: string[] = [];
  const rows: string[] = [];
  const mpath = path.resolve('public/illustrated', project.id, 'manifest.json');
  const read = (p: string): Manifest['assets'] => (fs.existsSync(p) ? (JSON.parse(fs.readFileSync(p, 'utf8')) as Manifest).assets : []);
  const own = read(mpath);
  const kit = project.id === KIT_ID ? [] : read(path.resolve('public/illustrated', KIT_ID, 'manifest.json'));
  const manifest: Manifest = {project: project.id, assets: [...kit.filter((k) => !own.some((o) => o.id === k.id)), ...own]};
  if (!manifest.assets.length) fail.push(`no manifest at ${mpath} — run: python3 scripts/ingest-assets.py ${project.id} (and ${KIT_ID})`);
  const ids = new Set(manifest.assets.map((a) => a.id));
  for (const a of manifest.assets) if (!fs.existsSync(path.resolve('public', a.file))) fail.push(`asset file missing: ${a.file}`);
  project.scenes.forEach((s, i) => {
    const shot = s.shot ?? {};
    for (const id of [shot.bg, ...(shot.layers ?? []).map((l) => l.asset)]) if (id && !ids.has(id)) fail.push(`${s.id}: asset "${id}" not in manifest`);
    const texts = shot.texts ?? [];
    if (i === 0) {
      const title = texts.find((t) => t.role === 'title');
      if (!title) fail.push(`${s.id}: first scene has no title (dominant text must show on frame 0)`);
      else if ((title.in ?? 0) !== 0) fail.push(`${s.id}: title appears at frame ${title.in}, must be 0`);
    }
    for (const t of texts) {
      const b = box(t);
      const kind = t.role === 'title' ? 'title' : t.role === 'caption' ? 'caption' : 'any';
      const v = checkTextBox({id: `${s.id} ${t.role} "${plain(t.text)}"`, ...b}, kind);
      if (b.n > 2) v.push(`${s.id} ${t.role}: ${b.n} lines (max 2)`);
      if (t.role === 'title' && b.y1 > ILLU_LAYOUT.title.bottom) v.push(`${s.id} title bottom ${Math.round(b.y1)} > ${ILLU_LAYOUT.title.bottom}`);
      fail.push(...v);
      rows.push(`| ${s.id} | ${t.role} | ${plain(t.text)} | ${b.n} | ${Math.round(b.y0)}–${Math.round(b.y1)} | ${v.length ? 'FAIL' : 'OK'} |`);
    }
  });
  const runs: [string, ResolvedTimeline][] = [['silent', illuTimeline(project)]];
  const np = path.resolve('public', illuNarratedPath(project));
  if (fs.existsSync(np)) runs.push(['narrated', JSON.parse(fs.readFileSync(np, 'utf8'))]);
  const narr: string[] = [];
  for (const [name, T] of runs) {
    for (const a of T.audio.filter((x) => x.kind === 'narration')) {
      const s = T.scenes.find((x) => x.id === a.sceneId)!;
      const room = s.start + s.duration - (a.start + a.durationFrames);
      if (room < 0 || a.start < s.start) fail.push(`${name} narration ${a.sceneId} does not fit (room ${room} f)`);
      narr.push(`| ${name} | ${a.sceneId} | ${a.start} | ${a.start + a.durationFrames} | ${room} |`);
    }
  }
  const report = [`# QA — ${project.id} (${comp})`, '', `Assets: ${manifest.assets.length}`, '', '| Scene | Role | Text | Lines | y | Result |', '|---|---|---|---|---|---|', ...rows, '', ...(narr.length ? ['| Run | Narration | Start | End | Room |', '|---|---|---|---|---|', ...narr, ''] : []), fail.length ? `**FAIL (${fail.length})**\n${fail.map((f) => `- ${f}`).join('\n')}` : '**All checks passed.**', ''];
  fs.mkdirSync('out/qa', {recursive: true});
  fs.writeFileSync(`out/qa/qa_illustrated_${project.id}.md`, report.join('\n'));
  for (const f of fail) console.log(`${project.id}: ${f}`);
  console.log(fail.length ? `QA illustrated ${project.id}: ${fail.length} failure(s)` : `QA illustrated ${project.id}: all checks passed`);
  total += fail.length;
}
process.exit(total ? 1 : 0);
