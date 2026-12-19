// "Cara Baca Warna Senar Multicolor": stage geometry as a pure function of the canonical frame.
// Coordinates are SCREEN pixels at zoom 1 (the camera zoom is applied on top, about its focus).
// The line is ONE continuous curve described by its free end (`tip`), the direction from the tip
// toward the reel (`theta`) and a turn that bends it into an arc. The line is MULTICOLOUR: one colour
// per SPACING of material, so colour changes ("markers") always move with the line material:
// rotations, the descents and the final arc are continuous morphs (no cuts inside the video).
// Character (Bang Koja) layout is derived here too, so the hand holds the line's free end exactly
// (S01–S03) and the rod tip is where the line leaves the rod (S04–S05B).
import {easeInOut, lerp, prog} from '../geometry/vec';

export type P2 = [number, number];

/** Distance along the line between colour changes (screen px at zoom 1). */
export const SPACING = 270;
export const MARKERS = 5;
export const LINE_LEN = 1500;
export const STEP = 3; // sampling step; SPACING / STEP is an integer, so markers fall on samples
const TURN_LEN = 420; // length over which the arc turn happens
export const SURFACE_Y = 740; // reference line (S04/S05)
const DEG = Math.PI / 180;

interface Pose {
  tip: P2;
  theta: number;
  turn: number;
}
/** Segment colours from the free end (index 0 = segment touching the lure/hook), repeating. */
export const SEG_COLORS = ['#C7FA5C', '#4FA8FF', '#FF9F45', '#FF5D8F', '#FFD84A'];
export const segColor = (j: number) => SEG_COLORS[((j % SEG_COLORS.length) + SEG_COLORS.length) % SEG_COLORS.length];

/** Bang Koja, S01–S03: front view, holding the free end of the line in the (viewer's) right hand. */
export const HOLDER = {feet: [170, 1310] as P2, scale: 1};
/** Hand offset of the front 'idle' pose (see BangKojaFront: shoulder 62,-250; 54@72°, 52@88°). */
const IDLE_HAND: P2 = [62 + 54 * Math.cos(72 * DEG) + 52 * Math.cos(88 * DEG), -250 + 54 * Math.sin(72 * DEG) + 52 * Math.sin(88 * DEG)];
const HOLD_TIP: P2 = [HOLDER.feet[0] + IDLE_HAND[0] * HOLDER.scale, HOLDER.feet[1] + IDLE_HAND[1] * HOLDER.scale];
/** S04–S05B: side view in a boat; the rod tip (BangKojaFishing: 340,-500) is on the line at x 540. */
export const ROD: P2 = [260, -430]; // rod tip offset in BangKojaFishing units
export const ANGLER = {scale: 0.72, feet: [540 - ROD[0] * 0.72, SURFACE_Y] as P2};
export const ROD_TIP: P2 = [540, SURFACE_Y + ROD[1] * 0.72];
/** S06/END: front view, bottom left. */
export const HOST = {feet: [210, 1345] as P2, scale: 0.95};

const POSE = {
  diag: {tip: HOLD_TIP, theta: -50 * DEG, turn: 0},
  horiz: {tip: [110, 900], theta: 0, turn: 0},
  vTop: {tip: [540, 640], theta: -90 * DEG, turn: 0},
  vBottom: {tip: [540, SURFACE_Y + 2 * SPACING], theta: -90 * DEG, turn: 0},
  arc: {tip: [540, 1010], theta: -90 * DEG, turn: 80 * DEG},
} satisfies Record<string, Pose>;

const ROT_PIVOT: P2 = [540, 900];
const ROT_M = 540 - 110; // distance from the horizontal tip to the pivot

const mixPose = (a: Pose, b: Pose, t: number): Pose => ({
  tip: [lerp(a.tip[0], b.tip[0], t), lerp(a.tip[1], b.tip[1], t)],
  theta: lerp(a.theta, b.theta, t),
  turn: lerp(a.turn, b.turn, t),
});

// Timing (canonical frames; scene ranges are in projects/.../project.json).
export const T = {
  s02Pulses: [132, 162, 192, 222],
  s03Morph: [270, 302] as P2,
  s03Pulses: [306, 324, 342],
  s03Dim: [346, 366] as P2,
  s04Morph: [390, 420] as P2, // rotate about the stage centre to vertical
  s04Reel: [420, 458] as P2, // lift the line along its axis
  s04Descent: [460, 532] as P2,
  s04Arrow: 462,
  s05Brackets: [562, 590] as P2,
  s05Text1: 578,
  s05Text2: 622,
  // S05B (new scene): strike → remember the colour → lift → drop back to the same colour.
  fishIn: [690, 718] as P2,
  strike: 718,
  remember: [726, 792] as P2,
  lift: [794, 824] as P2,
  drop: [828, 858] as P2,
  same: 852,
  s06Morph: [880, 932] as P2,
  s06Hook: [916, 946] as P2,
  s06Koja: 948,
  s06Cta: 982,
  sway: [950, 1090] as P2,
  end: 1090,
  // Character layers.
  holderOut: [262, 280] as P2,
  boatIn: [420, 448] as P2,
  boatOut: [880, 904] as P2,
  hostIn: [900, 924] as P2,
};

// Sine ease (peak speed π/2 × average) for the large S04 moves.
const easeSine = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, t)));
const descentT = (c: number) => prog(c, T.s04Descent[0], T.s04Descent[1], easeSine);
const dropT = (c: number) => prog(c, T.drop[0], T.drop[1], easeSine);

export const poseAt = (c: number): Pose => {
  if (c < T.s03Morph[0]) return POSE.diag;
  if (c < T.s04Morph[0]) return mixPose(POSE.diag, POSE.horiz, prog(c, T.s03Morph[0], T.s03Morph[1], easeSine));
  if (c < T.s04Reel[0]) {
    // Rigid rotation about the point of the horizontal line at the stage centre (material ROT_M).
    const th = lerp(POSE.horiz.theta, POSE.vTop.theta, prog(c, T.s04Morph[0], T.s04Morph[1], easeSine));
    return {tip: [ROT_PIVOT[0] - ROT_M * Math.cos(th), ROT_PIVOT[1] - ROT_M * Math.sin(th)], theta: th, turn: 0};
  }
  if (c < T.s04Descent[0]) {
    const low = ROT_PIVOT[1] + ROT_M; // tip height right after the rotation
    return {tip: [540, lerp(low, POSE.vTop.tip[1], prog(c, T.s04Reel[0], T.s04Reel[1], easeSine))], theta: POSE.vTop.theta, turn: 0};
  }
  if (c < T.lift[0]) return mixPose(POSE.vTop, POSE.vBottom, descentT(c));
  if (c < T.drop[0]) return mixPose(POSE.vBottom, POSE.vTop, prog(c, T.lift[0], T.lift[1], easeSine));
  if (c < T.s06Morph[0]) return mixPose(POSE.vTop, POSE.vBottom, dropT(c));
  const p = mixPose(POSE.vBottom, POSE.arc, prog(c, T.s06Morph[0], T.s06Morph[1]));
  // Slow, gentle sway of the arc that settles to zero before the end card (static hold).
  const s = c > T.sway[0] && c < T.sway[1] ? Math.sin((Math.PI * (c - T.sway[0])) / (T.sway[1] - T.sway[0])) : 0;
  return {...p, turn: p.turn + 3 * DEG * s * s};
};

/** Line samples from the tip (index 0) toward the reel. */
export const linePoints = (pose: Pose): P2[] => {
  const pts: P2[] = [pose.tip];
  let [x, y] = pose.tip;
  for (let m = STEP; m <= LINE_LEN; m += STEP) {
    const th = pose.theta + pose.turn * Math.min(1, (m - STEP / 2) / TURN_LEN);
    x += STEP * Math.cos(th);
    y += STEP * Math.sin(th);
    pts.push([x, y]);
  }
  return pts;
};

const bump = (c: number, at: number, len = 18) => {
  const t = (c - at) / len;
  return t <= 0 || t >= 1 ? 0 : Math.sin(Math.PI * t);
};

/** Canonical frames at which marker k (1-based) reaches the reference line going down (both descents). */
export const crossingFrames = (k: number): number[] => {
  const target = SURFACE_Y + k * SPACING;
  if (target < POSE.vTop.tip[1] || target > POSE.vBottom.tip[1]) return [];
  return ([[T.s04Descent, descentT], [T.drop, dropT]] as [P2, (c: number) => number][]).map(([[lo0, hi0], f]) => {
    let lo = lo0;
    let hi = hi0;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      if (lerp(POSE.vTop.tip[1], POSE.vBottom.tip[1], f(mid)) < target) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  });
};

export interface Marker {
  k: number;
  pos: P2;
  angle: number;
  /** 0..1 extra emphasis (scale pulse). */
  pulse: number;
  /** 0..1 progress of an expanding ring (crossing the reference line), -1 = none. */
  ring: number;
}

export interface StageText {
  id: string;
  text: string;
  /** Anchor in zoom-1 screen coordinates (camera applied by the renderer and QA). */
  at: P2;
  size: number;
  weight: 600 | 700 | 800;
  color: 'text' | 'line' | 'dim';
  align: 'start' | 'middle';
  alpha: number;
  letterSpacing?: number;
  /** true: position follows the camera (zoom/pan); size stays constant. */
  tracked: boolean;
}

export interface StageArrow {
  from: P2;
  to: P2;
  draw: number; // 0..1 draw-on
  alpha: number;
  heads: 1 | 2;
}

export interface MulticolorState {
  pose: Pose;
  pts: P2[];
  markers: Marker[];
  arrows: StageArrow[];
  texts: StageText[];
  /** Reference line (S04/S05). */
  surface: {alpha: number; y: number; x0: number; x1: number};
  /** Segment brackets (S05): [y0, y1, label]. */
  brackets: {alpha: number; draw: number; x: number; spans: [number, number, string][]};
  hook: {alpha: number; scale: number; eye: P2};
  /** Bang Koja layers (alpha 0 = hidden). */
  holder: {alpha: number; dy: number; expression: 'think' | 'talk'; question: number};
  angler: {alpha: number; surprised: boolean; exclaim: number};
  host: {alpha: number; dy: number; pose: 'point' | 'thumbs'; pop: number};
  /** Water + boat alpha; the line above the rod tip is drawn at (1 - boat). */
  boat: number;
  fish: {alpha: number; at: P2; burst: number};
}

/** Fish (S05B): swims to the lure, bites, rides up with the line during the lift, then leaves frame. */
const FISH_FROM: P2 = [900, 1150];
const fishAt = (c: number, tip: P2): MulticolorState['fish'] => {
  if (c < T.fishIn[0] || c > T.lift[1]) return {alpha: 0, at: tip, burst: 0};
  const mouth: P2 = [tip[0] + 72, tip[1] + 6]; // fish centre so that its mouth is at the lure
  const t = easeInOut(prog(c, T.fishIn[0], T.fishIn[1]));
  const at: P2 = c < T.fishIn[1] ? [lerp(FISH_FROM[0], mouth[0], t), lerp(FISH_FROM[1], mouth[1], t)] : mouth;
  const alpha = Math.min(prog(c, T.fishIn[0], T.fishIn[0] + 8), 1 - prog(c, T.lift[0] + 10, T.lift[0] + 22));
  return {alpha, at, burst: c >= T.strike && c <= T.strike + 20 ? (c - T.strike) / 20 : 0};
};

const fadeIn = (c: number, a: number, len = 12) => prog(c, a, a + len);
const fadeWin = (c: number, a: number, b: number, len = 10) => Math.min(fadeIn(c, a, len), 1 - prog(c, b - len, b));

export const multicolorState = (c: number): MulticolorState => {
  const pose = poseAt(c);
  const pts = linePoints(pose);

  const markers: Marker[] = [];
  for (let k = 1; k <= MARKERS; k++) {
    const i = (k * SPACING) / STEP;
    const a = pts[i - 1];
    const b = pts[i + 1];
    let pulse = 0;
    T.s02Pulses.forEach((t, j) => j === k - 1 && (pulse = Math.max(pulse, bump(c, t, 22))));
    T.s03Pulses.forEach((t, j) => j === k - 1 && (pulse = Math.max(pulse, bump(c, t, 22))));
    const cf = crossingFrames(k).find((f) => c >= f && c <= f + 22);
    const ring = cf !== undefined ? (c - cf) / 22 : -1;
    markers.push({k, pos: pts[i], angle: Math.atan2(b[1] - a[1], b[0] - a[0]), pulse, ring});
  }

  const arrows: StageArrow[] = [];
  // S02: an arrow points at each marker in turn (from below-right of the diagonal line).
  T.s02Pulses.forEach((t, j) => {
    const alpha = fadeWin(c, t - 8, t + 26, 6);
    if (alpha <= 0) return;
    const m = markers[j];
    const n: P2 = [Math.sin(-pose.theta), Math.cos(-pose.theta)]; // unit normal, below-right
    arrows.push({from: [m.pos[0] + n[0] * 120, m.pos[1] + n[1] * 120], to: [m.pos[0] + n[0] * 34, m.pos[1] + n[1] * 34], draw: prog(c, t - 8, t + 4), alpha, heads: 1});
  });
  // S03: measuring arrow between marker 1 and 2, above the horizontal line.
  const dimAlpha = fadeWin(c, T.s03Dim[0], T.s04Morph[0] + 8);
  if (dimAlpha > 0) {
    const y = POSE.horiz.tip[1] - 56;
    const x0 = POSE.horiz.tip[0] + SPACING + 14;
    const x1 = POSE.horiz.tip[0] + 2 * SPACING - 14;
    arrows.push({from: [x0, y], to: [x1, y], draw: prog(c, T.s03Dim[0], T.s03Dim[1]), alpha: dimAlpha, heads: 2});
  }
  // S04: downward arrow beside the line.
  const downAlpha = fadeWin(c, T.s04Arrow, 556);
  if (downAlpha > 0) arrows.push({from: [640, 810], to: [640, 1000], draw: prog(c, T.s04Arrow, T.s04Arrow + 14), alpha: downAlpha, heads: 1});

  const texts: StageText[] = [];
  const add = (t: Omit<StageText, 'alpha'>, alpha: number) => alpha > 0 && texts.push({...t, alpha});
  const midX = POSE.horiz.tip[0] + 1.5 * SPACING;
  add({id: 'dim-label', text: '10 METER', at: [midX, POSE.horiz.tip[1] - 84], size: 44, weight: 800, color: 'text', align: 'middle', letterSpacing: 2, tracked: true}, fadeWin(c, T.s03Dim[0] + 8, T.s04Morph[0] + 8));
  add({id: 'dim-note', text: 'contoh interval', at: [midX, POSE.horiz.tip[1] - 140], size: 30, weight: 600, color: 'dim', align: 'middle', tracked: true}, fadeWin(c, T.s03Dim[0] + 14, T.s04Morph[0] + 8));
  add({id: 'jigging', text: 'JIGGING', at: [672, 918], size: 44, weight: 800, color: 'text', align: 'start', letterSpacing: 2, tracked: true}, fadeWin(c, T.s04Arrow + 6, 556));
  add({id: 'seg-count', text: '2 SEGMEN', at: [96, 960], size: 56, weight: 800, color: 'text', align: 'start', tracked: false}, fadeWin(c, T.s05Text1, T.strike + 12));
  add({id: 'seg-note', text: 'PERKIRAAN JARAK', at: [96, 1022], size: 36, weight: 700, color: 'line', align: 'start', letterSpacing: 1, tracked: false}, fadeWin(c, T.s05Text2, T.strike + 12));
  add({id: 'koja', text: 'KOJA', at: [540, 560], size: 150, weight: 800, color: 'text', align: 'middle', letterSpacing: 14, tracked: false}, fadeIn(c, T.s06Koja, 16));
  add({id: 'cta-comment', text: 'Tulis jawabanmu di komentar', at: [540, 640], size: 40, weight: 700, color: 'line', align: 'middle', tracked: false}, fadeWin(c, T.s06Cta, T.end + 12));

  // S05B: remember the colour at the surface, then confirm the same colour after the drop.
  add({id: 'remember-1', text: 'INGAT', at: [660, 562], size: 40, weight: 800, color: 'text', align: 'start', letterSpacing: 2, tracked: true}, fadeWin(c, T.remember[0], T.remember[1]));
  add({id: 'remember-2', text: 'WARNA INI', at: [660, 610], size: 40, weight: 800, color: 'line', align: 'start', letterSpacing: 2, tracked: true}, fadeWin(c, T.remember[0] + 6, T.remember[1]));
  add({id: 'same-1', text: 'WARNA', at: [660, 562], size: 40, weight: 800, color: 'text', align: 'start', letterSpacing: 2, tracked: true}, fadeWin(c, T.same, T.s06Morph[0] + 12));
  add({id: 'same-2', text: 'YANG SAMA', at: [660, 610], size: 40, weight: 800, color: 'line', align: 'start', letterSpacing: 2, tracked: true}, fadeWin(c, T.same + 6, T.s06Morph[0] + 12));
  const pointAlpha = Math.max(fadeWin(c, T.remember[0] + 4, T.remember[1]), fadeWin(c, T.same + 4, T.s06Morph[0] + 12));
  if (pointAlpha > 0) {
    const t0 = c < T.same ? T.remember[0] + 4 : T.same + 4;
    arrows.push({from: [644, 586], to: [568, 586], draw: prog(c, t0, t0 + 10), alpha: pointAlpha, heads: 1});
  }

  const surfaceAlpha = fadeWin(c, T.s04Reel[1] - 6, T.s06Morph[0] + 16, 14);
  const bracketsAlpha = fadeWin(c, T.s05Brackets[0], T.strike + 12);
  const hookT = prog(c, T.s06Hook[0], T.s06Hook[1]);
  const boat = Math.min(prog(c, T.boatIn[0], T.boatIn[1]), 1 - prog(c, T.boatOut[0], T.boatOut[1]));
  const hookScale = 0.5 * lerp(0.85, 1, easeInOut(hookT));
  return {
    pose,
    pts,
    markers,
    arrows,
    texts,
    surface: {alpha: surfaceAlpha, y: SURFACE_Y, x0: 200, x1: 880},
    brackets: {
      alpha: bracketsAlpha,
      draw: prog(c, T.s05Brackets[0], T.s05Brackets[1]),
      x: 586,
      spans: [
        [SURFACE_Y, SURFACE_Y + SPACING, '1'],
        [SURFACE_Y + SPACING, SURFACE_Y + 2 * SPACING, '2'],
      ],
    },
    // The eye ring's top touches the line's free end.
    hook: {alpha: hookT, scale: hookScale, eye: [pose.tip[0], pose.tip[1] + 21 * hookScale]},
    holder: {
      alpha: 1 - prog(c, T.holderOut[0], T.holderOut[1]),
      dy: 24 * easeInOut(prog(c, T.holderOut[0], T.holderOut[1])),
      expression: c < 120 ? 'think' : 'talk',
      question: fadeWin(c, 16, 116, 10),
    },
    angler: {alpha: boat, surprised: c >= T.strike && c < T.lift[0], exclaim: fadeWin(c, T.strike, T.strike + 34, 6)},
    host: {
      alpha: prog(c, T.hostIn[0], T.hostIn[1]),
      dy: 30 * (1 - easeInOut(prog(c, T.hostIn[0], T.hostIn[1]))),
      pose: c < T.end ? 'point' : 'thumbs',
      pop: bump(c, T.end, 12),
    },
    boat,
    fish: fishAt(c, pose.tip),
  };
};
