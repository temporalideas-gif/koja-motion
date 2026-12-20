// "Ombak atau Ikan?" — all stage state as a pure function of the canonical frame.
// Rod-tip physics (simplified, illustrative): the sinker holds bottom, so the line is under light
// tension and the rod is slightly bent (BASE). Waves reach the line on a regular beat and make the
// tip nod and return ON the beat. A bite shows as sharp small taps OFF the beat. When a fish swims
// toward the beach it pulls the sinker loose: tension drops, the rod springs straight and the line
// goes slack. Reeling in removes the slack until the line is tight and the rod loads again.
import project from '../../../projects/ombak-atau-ikan/project.json';
import {easeInOut, lerp, prog} from '../../geometry/vec';

export type P2 = [number, number];
export const SC: Record<string, [number, number]> = Object.fromEntries(project.scenes.map((s) => [s.id, s.src as [number, number]]));
const start = (id: string) => SC[id][0];
const local = (c: number, id: string) => c - start(id);
export const END_FRAME = SC.END[1] + 1;

// ---- wave beat ------------------------------------------------------------------------------
export const BEAT = 84; // frames between wave sets (2.8 s)
const BEAT0 = 40;
export const beatsBetween = (a: number, b: number) => {
  const out: number[] = [];
  for (let k = Math.ceil((a - BEAT0) / BEAT); BEAT0 + k * BEAT <= b; k++) out.push(BEAT0 + k * BEAT);
  return out;
};
/** All crest arrival frames (for the environment). */
export const BEATS = beatsBetween(-BEAT, END_FRAME + BEAT);
const sin2 = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, t)));
/** Nod of the rod tip around a beat: rises 22 frames before, settles 30 frames after. */
const nodShape = (x: number) => (x < -22 || x > 30 ? 0 : x < 0 ? sin2((x + 22) / 22) : 1 - sin2(x / 30));
export const nod = (c: number) => beatsBetween(c - 30, c + 22).reduce((s, b) => s + nodShape(c - b), 0);

// ---- bites (taps between beats) -------------------------------------------------------------
const tapShape = (x: number) => (x < 0 || x > 6 ? 0 : x < 2 ? x / 2 : 1 - (x - 2) / 4);
/** Tap times in the interval after each beat: a double tap, sometimes a third. */
export const tapTimes = (a: number, b: number) => {
  const out: number[] = [];
  for (const bt of beatsBetween(a - BEAT, b)) {
    const k = Math.round((bt - BEAT0) / BEAT);
    for (const o of k % 2 ? [36, 44, 58] : [34, 43]) if (bt + o >= a && bt + o <= b) out.push(bt + o);
  }
  return out;
};
const taps = (c: number, from: number, to: number) => tapTimes(from, to).reduce((s, t) => s + tapShape(c - t), 0);

export const BASE = 0.55;
const SLACK_D = 0.03;
/** Slack event (S01 and its replay in S08): local frame of the moment the sinker pops loose. */
const EVENT = {S01: 74, S08: 84} as const;
const hookTaps = (u: number) => [24, 32, 52].reduce((s, t) => s + 0.9 * tapShape(u - t), 0);
const springBack = (t: number) => lerp(BASE, SLACK_D + 0.16 * Math.exp(-t / 9) * Math.cos(0.55 * t), Math.min(1, t / 3));
const jitter = (c: number) => 0.06 * (Math.sin(c * 0.9) + 0.6 * Math.sin(c * 1.7 + 1)) + 0.03 * Math.sin(c * 3.1);

interface Rig {
  /** Rod load (0 = straight, BASE = sinker holding, ≥1 = fish pulling). */
  d: number;
  /** Line slack 0..1. */
  slack: number;
}
const calm = (c: number): Rig => ({d: BASE + 0.42 * nod(c), slack: 0});
const r2 = (c: number): Rig => ({d: BASE + 0.1 * nod(c) + 0.3 * taps(c, start('S05') + 20, SC.S07[0] + 20), slack: 0});
const mix = (a: Rig, b: Rig, t: number): Rig => ({d: lerp(a.d, b.d, t), slack: lerp(a.slack, b.slack, t)});
const slackAfter = (t: number): Rig => ({d: t < 0 ? BASE : springBack(t), slack: t < 0 ? 0 : Math.min(1, t / 8)});
const replay = (c: number, id: 'S01' | 'S08'): Rig => {
  const u = local(c, id);
  const ev = EVENT[id];
  if (u < ev) return {d: BASE + 0.1 * nod(c) + 0.3 * hookTaps(u - (id === 'S08' ? 10 : 0)), slack: 0};
  return slackAfter(u - ev);
};
const loaded = (c: number): Rig => ({d: 1.3 + jitter(c), slack: 0});

export const rig = (c: number): Rig => {
  if (c < start('S02')) return replay(c, 'S01');
  if (c < start('S03')) return mix(replay(start('S02') - 1, 'S01'), calm(c), prog(c, start('S02'), start('S02') + 30));
  if (c < start('S05')) return calm(c);
  if (c < start('S07')) return mix(calm(c), r2(c), prog(c, start('S05'), start('S05') + 24));
  if (c < start('S08')) {
    const u = local(c, 'S07');
    return mix(r2(c), loaded(c), prog(u, 22, 58));
  }
  if (c < start('S09')) return mix(loaded(c), replay(c, 'S08'), prog(c, start('S08'), start('S08') + 24));
  if (c < start('S10')) return slackAfter(c - start('S08') - EVENT.S08);
  if (c < start('S11')) {
    const u = local(c, 'S10');
    const s = 1 - prog(u, 14, 54);
    const loadT = prog(u, 30, 72);
    const d = lerp(slackAfter(c - start('S08') - EVENT.S08).d, 1.25 + jitter(c) * loadT, loadT);
    return {d, slack: s};
  }
  if (c < start('S11') + 40) return mix({d: 1.25 + jitter(c), slack: 0}, calm(c), prog(c, start('S11'), start('S11') + 40));
  return calm(c);
};

// ---- rod / line geometry --------------------------------------------------------------------
// Platform-safe layout (docs/PLATFORM_SAFE_ZONES.md): scene sits between the quiz UI (≤ 624) and the trace card (≥ 1118).
export const BUTT: P2 = [300, 1090];
const TIP0: P2 = [740, 690];
const ROD_LEN = Math.hypot(TIP0[0] - BUTT[0], TIP0[1] - BUTT[1]);
const A0 = Math.atan2(TIP0[1] - BUTT[1], TIP0[0] - BUTT[0]);
const K = (13 * Math.PI) / 180; // tip angle per unit load
export const WATER: P2 = [1120, 902]; // where the line meets the water (off frame right)

export const rodCurve = (d: number) => {
  const a = A0 + K * d;
  const len = ROD_LEN * (1 - 0.025 * d);
  const tip: P2 = [BUTT[0] + len * Math.cos(a), BUTT[1] + len * Math.sin(a)];
  const ctrl: P2 = [BUTT[0] + 0.5 * ROD_LEN * Math.cos(A0), BUTT[1] + 0.5 * ROD_LEN * Math.sin(A0)];
  const at = (t: number): P2 => [(1 - t) ** 2 * BUTT[0] + 2 * (1 - t) * t * ctrl[0] + t * t * tip[0], (1 - t) ** 2 * BUTT[1] + 2 * (1 - t) * t * ctrl[1] + t * t * tip[1]];
  return {tip, ctrl, at};
};
export const lineCtrl = (tip: P2, slack: number): P2 => [(tip[0] + WATER[0]) / 2 - 30 * slack, (tip[1] + WATER[1]) / 2 + 8 + 170 * slack];

// ---- quiz / UI state ------------------------------------------------------------------------
export type Kind = 'wave' | 'bite' | 'slack';
export const KIND_COLOR: Record<Kind, string> = {wave: '#4FA8FF', bite: '#C7FA5C', slack: '#FF9F45'};

const ROUND: Record<string, {n: number; options: [string, string]; correct: 0 | 1; q: string; reveal: string}> = {
  S03: {n: 1, options: ['Ombak', 'Ikan'], correct: 0, q: 'S03', reveal: 'S04'},
  S04: {n: 1, options: ['Ombak', 'Ikan'], correct: 0, q: 'S03', reveal: 'S04'},
  S05: {n: 2, options: ['Ombak', 'Ikan'], correct: 1, q: 'S05', reveal: 'S06'},
  S06: {n: 2, options: ['Ombak', 'Ikan'], correct: 1, q: 'S05', reveal: 'S06'},
  S07: {n: 2, options: ['Ombak', 'Ikan'], correct: 1, q: 'S05', reveal: 'S06'},
  S08: {n: 3, options: ['Ikan lepas', 'Ikan makan'], correct: 1, q: 'S08', reveal: 'S09'},
  S09: {n: 3, options: ['Ikan lepas', 'Ikan makan'], correct: 1, q: 'S08', reveal: 'S09'},
  S10: {n: 3, options: ['Ikan lepas', 'Ikan makan'], correct: 1, q: 'S08', reveal: 'S09'},
};
const HEADLINE: Record<string, string> = {
  S01: 'Joran tiba-tiba *lurus*.',
  S02: 'Ombak atau *ikan*?',
  S03: 'Ombak atau *ikan*?',
  S04: 'Ombak atau *ikan*?',
  S05: 'Ombak atau *ikan*?',
  S06: 'Ombak atau *ikan*?',
  S07: 'Ombak atau *ikan*?',
  S08: 'Ikan lepas atau *ikan makan*?',
  S09: 'Ikan lepas atau *ikan makan*?',
  S10: 'Ikan lepas atau *ikan makan*?',
  S11: 'Ombak itu *berirama*.',
  S12: 'Kamu benar *berapa*?',
  END: '',
};
const COUNT = 75; // countdown frames at the end of each question scene (3 × 25)

export const sceneAt = (c: number) => project.scenes.find((s) => c >= s.src[0] && c <= s.src[1])?.id ?? 'END';

export interface Stamp {
  text: string;
  kind: Kind;
  t: number; // frames since shown
  alpha: number;
}

export const uiState = (c: number) => {
  const id = sceneAt(c);
  const u = local(c, id);
  const fadeSceneIn = (len = 10) => prog(u, 0, len);
  const round = ROUND[id];
  // headline crossfade only when the text changes between scenes
  const prevId = project.scenes[Math.max(0, project.scenes.findIndex((s) => s.id === id) - 1)].id;
  // S01 has no fade-in: the dominant text must already be readable on frame 0 (feed autoplay / scrolling).
  const headlineChanged = HEADLINE[prevId] !== HEADLINE[id];
  const headline = {text: HEADLINE[id], alpha: headlineChanged ? fadeSceneIn(12) : 1, dy: headlineChanged ? 14 * (1 - fadeSceneIn(12)) : 0};

  let buttons: null | {options: [string, string]; correct: number; revealed: number; alpha: number} = null;
  if (round) {
    const revealAt = start(round.reveal);
    buttons = {options: round.options, correct: round.correct, revealed: prog(c, revealAt, revealAt + 8), alpha: c - start(round.q) < 14 && round.q === id ? prog(u, 0, 12) : 1};
  } else if (id === 'S01') {
    buttons = {options: ['Ikan lepas?', 'Ikan makan?'], correct: -1, revealed: 0, alpha: prog(u, 96, 110)};
  }
  const chip = round ? {text: `RONDE ${round.n}/3`, alpha: round.q === id ? prog(u, 0, 10) : 1} : null;
  const qEnd = round && round.q === id ? SC[id][1] + 1 : -1;
  const countdown = qEnd > 0 && c >= qEnd - COUNT ? {n: 3 - Math.floor((c - (qEnd - COUNT)) / 25), frac: ((c - (qEnd - COUNT)) % 25) / 25} : null;

  let stamp: Stamp | null = null;
  const stampFor: Record<string, [string, Kind]> = {S04: ['OMBAK.', 'wave'], S06: ['IKAN!', 'bite'], S09: ['IKAN MAKAN!', 'slack']};
  if (stampFor[id] && u < 80) stamp = {text: stampFor[id][0], kind: stampFor[id][1], t: u, alpha: 1 - prog(u, 64, 80)};

  // trace card
  const traceVisible = ['S01', 'S03', 'S04', 'S05', 'S06', 'S07', 'S08', 'S09', 'S10'].includes(id);
  const prevTrace = ['S01', 'S03', 'S04', 'S05', 'S06', 'S07', 'S08', 'S09', 'S10'].includes(prevId);
  const traceAlpha = traceVisible ? (prevTrace || id === 'S01' ? 1 : prog(u, 0, 14)) : prevTrace ? 1 - prog(u, 0, 12) : 0;
  const rg = rig(c);
  let status: {text: string; kind: Kind | 'neutral'} = {text: 'PERHATIKAN UJUNG JORAN', kind: 'neutral'};
  if ((id === 'S01' && u >= EVENT.S01) || (id === 'S08' && u >= EVENT.S08) || id === 'S09') status = {text: 'SENAR KENDOR', kind: 'slack'};
  if (id === 'S04') status = {text: 'IKUT IRAMA OMBAK', kind: 'wave'};
  if (id === 'S06') status = {text: 'DI LUAR IRAMA', kind: 'bite'};
  if (id === 'S07') status = u < 100 ? {text: 'TUNGGU MELENGKUNG', kind: 'bite'} : {text: 'GULUNG SAMPAI TEGANG', kind: 'bite'};
  if (id === 'S10') status = rg.slack > 0.05 ? {text: 'GULUNG CEPAT', kind: 'slack'} : {text: 'SENAR TEGANG · IKAN DAPAT', kind: 'bite'};
  const beatMarks = id === 'S04' || id === 'S06' ? prog(u, 8, 24) : 0;
  const tapMarks = id === 'S06' ? prog(u, 20, 34) : 0;

  // stage overlays
  const topView = id === 'S09' ? prog(u, 0, 18) : id === 'S10' ? 1 - prog(u, 0, 16) : 0;
  const summary = id === 'S11' ? prog(u, 0, 16) : 0;
  const intro = id === 'S02' ? Math.min(prog(u, 0, 12), 1 - prog(u, 108, 120)) : 0;
  const dim = Math.max(topView * 0.8, summary, intro * 0.85, id === 'S12' ? 0.35 : 0, id === 'END' ? 0.25 : 0);
  const tipMarker = ['S03', 'S04', 'S05', 'S06', 'S08'].includes(id) ? (['S03', 'S05', 'S08'].includes(id) && prevId !== id ? prog(u, 4, 16) : 1) : 0;

  // character (Bang Koja on the beach)
  type Pose = 'idle' | 'point' | 'thumbs' | 'surprised';
  type Expr = 'happy' | 'talk' | 'surprised' | 'think' | 'proud';
  let pose: Pose = 'idle';
  let expr: Expr = 'happy';
  if (id === 'S01') [pose, expr] = u >= EVENT.S01 ? ['surprised', 'surprised'] : ['idle', 'think'];
  if (id === 'S02') [pose, expr] = ['point', 'talk'];
  if (round && round.q === id) expr = 'think';
  if (id === 'S04') [pose, expr] = ['idle', 'talk'];
  if (id === 'S06') [pose, expr] = ['point', 'surprised'];
  if (id === 'S07') [pose, expr] = ['idle', 'talk'];
  if (id === 'S10') [pose, expr] = rg.slack > 0.05 ? ['idle', 'surprised'] : ['thumbs', 'proud'];
  if (id === 'S12') [pose, expr] = ['point', 'talk'];
  if (id === 'END') [pose, expr] = ['thumbs', 'proud'];
  const charAlpha = id === 'S11' ? 1 - prog(u, 0, 12) : id === 'S12' && local(c, 'S12') < 14 ? prog(u, 0, 14) : 1;

  const score = id === 'S12' ? {lit: Math.min(4, Math.floor(u / 12)), alpha: prog(u, 6, 18), comment: prog(u, 52, 64)} : null;
  const endKoja = id === 'END' ? prog(u, 0, 14) : 0;
  return {id, u, headline, buttons, chip, countdown, stamp, traceAlpha, status, beatMarks, tapMarks, topView, summary, intro, dim, tipMarker, pose, expr, charAlpha, score, endKoja, rig: rg};
};

/** Trace history (rod load) over the last `n` frames, oldest first. */
export const traceAt = (c: number, n = 150) => Array.from({length: n}, (_, i) => rig(Math.max(0, c - (n - 1) + i)).d);

// ---- top view (S09): fish takes the bait, swims to the beach, sinker pops loose ----------------
/** Top-view card bounds (y) and mapping from the authored 548–1158 card into the platform-safe one. */
export const TV = {y0: 640, y1: 1104} as const;
const TV_K = (TV.y1 - TV.y0) / (1158 - 548);
const tvY = (y: number) => TV.y0 + (y - 548) * TV_K;
export const TV_SHORE = tvY(1046);
export const topViewAt = (c: number) => {
  const u = c - start('S09');
  const you: P2 = [540, tvY(1100)];
  const sinker0: P2 = [600, tvY(650)];
  const fishIn = prog(u, 24, 52);
  const run = prog(u, 64, 150);
  const pop = u >= 84;
  const sinker: P2 = pop ? [lerp(sinker0[0], 560, prog(u, 84, 150)), lerp(sinker0[1], tvY(830), prog(u, 84, 150))] : sinker0;
  const bait: P2 = [sinker[0] + 70, sinker[1] - 40];
  const fish: P2 = u < 60 ? [lerp(900, bait[0] + 20, easeInOut(fishIn)), lerp(tvY(560), bait[1] - 10, easeInOut(fishIn))] : [bait[0] + 20, bait[1] + 26 * TV_K * run];
  const fishAngle = u < 60 ? 200 : 100; // degrees (head direction)
  // Line length stays the same, distance shrinks → sideways bow proportional to the lost distance.
  const L0 = Math.hypot(sinker0[0] - you[0], sinker0[1] - you[1]);
  const Ld = Math.hypot(sinker[0] - you[0], sinker[1] - you[1]);
  const reel = c >= start('S10') ? prog(c, start('S10') + 14, start('S10') + 54) : 0;
  const bow = Math.sqrt(Math.max(0, L0 * L0 - Ld * Ld)) * 0.5 * (1 - reel);
  return {u, you, sinker, bait, fish, fishAngle, fishAlpha: Math.min(prog(u, 20, 30), 1), bite: u >= 56 && u < 76 ? (u - 56) / 20 : 0, bow, pop: pop ? prog(u, 84, 96) : 0, labels: {pop: prog(u, 90, 104), run: prog(u, 70, 84), slack: prog(u, 130, 144)}};
};

// ---- sound events (canonical frames; mapped to output frames by the composition) -------------
export interface SfxEvent {
  at: number;
  file: string;
  volume: number;
}
export const sfxEvents = (): SfxEvent[] => {
  const ev: SfxEvent[] = [];
  const add = (at: number, file: string, volume: number) => ev.push({at: Math.round(at), file, volume});
  // waves: the wash starts ~1 s before the crest reaches the shore
  for (const b of BEATS) if (b - 30 >= 0 && b - 30 < END_FRAME) add(b - 30, 'wave', 0.62);
  // taps: hook (S01), replay (S08), round 2 (S05–S07)
  for (const t of [24, 32, 52]) add(start('S01') + t, 'tap', 0.55);
  for (const t of [24, 32, 52]) add(start('S08') + 10 + t, 'tap', 0.55);
  for (const t of tapTimes(start('S05') + 20, SC.S07[0] + 20)) add(t, 'tap', 0.5);
  add(start('S01') + EVENT.S01, 'snap', 0.6);
  add(start('S08') + EVENT.S08, 'snap', 0.6);
  // round UI: countdown ticks, reveal (chime + stamp)
  for (const q of ['S03', 'S05', 'S08']) for (const k of [75, 50, 25]) add(SC[q][1] + 1 - k, 'tick', 0.5);
  for (const r of ['S04', 'S06', 'S09']) {
    add(start(r), 'correct', 0.45);
    add(start(r) + 1, 'stamp', 0.55);
  }
  add(start('S02'), 'whoosh', 0.5);
  // reeling: S07 (after "gulung") and S10 (reel fast)
  add(start('S07') + 100, 'reel', 0.45);
  add(start('S10') + 14, 'reel', 0.5);
  add(start('S10') + 34, 'reel', 0.45);
  // top view: the strike
  add(start('S09') + 56, 'splash', 0.45);
  add(start('S09'), 'whoosh', 0.4);
  // summary rows and score chips
  for (const t of [24, 86, 148]) add(start('S11') + t, 'whoosh', 0.35);
  for (const t of [12, 24, 36, 48]) add(start('S12') + t, 'tick', 0.4);
  return ev.filter((e) => e.at >= 0 && e.at < END_FRAME).sort((a, b) => a.at - b.at);
};
