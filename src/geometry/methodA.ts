// Method 1 — Simpul pada batang kail. Topology: see VERIFICATION.md (Method 1).
// Tag through the eye (right -> left), laid down the left of the shank as a loop and back up,
// wrapped downward from the eye around shank + both strands (5 turns, one diagonal turn,
// 6 turns), tucked through the loop (front -> back), loop pulled closed, tag exits left, trimmed.
import {V3, add, catmull, join, keyPts, lerp, lerp3, lerpPolar, lerpPts, mul, prog, sub, trimEnd} from './vec';
import {X_IN, X_OUT, shankX, throughEye} from './hook';
import {HelixSpec, helixPoint, helixPolyline, helixTangent, tailControl, tailHold, wrapWarp} from './helix';
import type {Arrow, LineState} from './types';

export const A_TIMES = {
  threadStart: 8, threadEnd: 72,
  swingStart: 94, swingEnd: 128,
  pullStart: 94, pullEnd: 114, loopEnd: 146,
  wrap1Start: 152, wrap1End: 264, // 0 -> 5 turns
  wrap2Start: 272, wrap2End: 326, // 5 -> 11 turns
  tuckStart: 334, tuckEnd: 410,
  tightStart: 421, tightEnd: 444,
  trimStart: 446, trimEnd: 454,
} as const;

export const A_TURNS = {group1: 5, diagonal: 1, group2: 5, total: 11} as const;
const TAG_STUB = 42; // tag length past the eye after threading (px)

const AX = (y: number): number => shankX(y) - 11; // wrap axis: encloses shank (+11) and strands (-3, -13)
const WRAP_TOP = 803;

const helixA = (k: number): HelixSpec => {
  const p = lerp(11, 10, k); // turn pitch (compresses slightly when tightened)
  const tp = lerp(26, 20, k); // the single diagonal turn between the two groups
  return {
    axisX: AX,
    radius: 25,
    yAt: (u) =>
      u <= 5 ? WRAP_TOP + p * u : u <= 6 ? WRAP_TOP + 5 * p + tp * (u - 5) : WRAP_TOP + 5 * p + tp + p * (u - 6),
  };
};

// Main line control points (5, ending at the eye entry).
const MAIN_STRAIGHT: V3[] = [throughEye(900), throughEye(600), throughEye(300), throughEye(120), X_IN];
const MAIN_UP: V3[] = [[660, 330, 8], [630, 450, 12], [598, 620, 16], [574, 712, 19], X_IN];
const mainCtrl = (t: number): V3[] => MAIN_STRAIGHT.map((p, i) => lerpPolar(p, MAIN_UP[i], X_IN, t));

/** Tag strand control points from the eye exit to the start of the wrap (9 points). */
const strandCtrl = (k: number, wb: number, h: HelixSpec): V3[] => {
  const y2 = lerp(965, wb + 4, k);
  const y3 = lerp(1105, wb + 10, k);
  const y4 = lerp(1225, wb + 15, k);
  return [
    X_OUT,
    [AX(806) - 3, 806, 1], // strand 1, down the left of the shank
    [AX(y2) - 3, y2, 1],
    [AX(y3) - lerp(22, 7, k), y3, 1],
    [AX(y4) - lerp(48, 11, k), y4, 0], // loop end
    [AX(y3) - lerp(80, 16, k), y3, -1], // strand 2, back up
    [AX(y2) - 13, y2, -1],
    [AX(806) - 13, 806, -1],
    helixPoint(h, 0),
  ];
};

/** Opening of the loop (where the tag is tucked through). */
const loopEye = (k: number, wb: number): V3 => {
  const y3 = lerp(1105, wb + 10, k);
  return [AX(y3) - lerp(51, 11.5, k), y3, 0];
};

/** Straight control points (strand 9 + tail 6 = 15) along a line from the eye exit. */
const straightCtrl = (to: V3): V3[] => {
  const pts: V3[] = [];
  for (let i = 0; i < 15; i++) pts.push(lerp3(X_OUT, to, i / 14));
  return pts;
};
const STUB_END = throughEye(-30 - TAG_STUB);
const PULLED_END: V3 = [300, 1150, -30];

export const buildA = (f: number): LineState => {
  const T = A_TIMES;
  const arrows: Arrow[] = [];

  // A01 — thread the tag through the eye, right -> left.
  if (f < T.swingStart) {
    const sTip = lerp(480, -30 - TAG_STUB, prog(f, T.threadStart, T.threadEnd));
    const pts = catmull([throughEye(900), throughEye(sTip)], 3);
    arrows.push({d: 'M 820 700 C 740 684, 660 686, 598 708', from: 4, to: 64});
    return {pts, arrows};
  }

  const k = prog(f, T.tightStart, T.tightEnd); // A06 tightening
  const h = helixA(k);
  const u =
    f < T.wrap2Start
      ? wrapWarp(5 * prog(f, T.wrap1Start, T.wrap1End, (x) => x))
      : wrapWarp(5 + 6 * prog(f, T.wrap2Start, T.wrap2End, (x) => x));
  const wb = h.yAt(A_TURNS.total);

  const main = catmull(mainCtrl(prog(f, T.swingStart, T.swingEnd)), 3);
  const eye = catmull([X_IN, X_OUT], 3);

  // A02 — pull the tag long, then lay it into the loop (stable 15-point control set).
  const loopCtrl = [
    ...strandCtrl(k, wb, h),
    ...tailControl(helixPoint(h, 0), helixTangent(h, 0), tailHold(h, 0, 190, 110, 6)).slice(1),
  ];
  if (f < T.wrap1Start) {
    const a = prog(f, T.pullStart, T.pullEnd);
    const b = prog(f, T.pullEnd, T.loopEnd);
    const ctrl = lerpPts(lerpPts(straightCtrl(STUB_END), straightCtrl(PULLED_END), a), loopCtrl, b);
    return {pts: join(main, eye, catmull(ctrl.slice(0, 9)), catmull(ctrl.slice(8))), arrows};
  }

  // A03/A04 — wraps; A05 tuck; A06 tighten + trim.
  const strands = catmull(strandCtrl(k, wb, h));
  const wraps = helixPolyline(h, u);
  const P = helixPoint(h, u);
  const Tg = helixTangent(h, u);
  let tail: V3[];
  if (f < T.tuckStart) {
    tail = tailControl(P, Tg, tailHold(h, u, 190, 110, 6));
  } else {
    const O = loopEye(k, wb);
    const ax = AX(wb);
    const a = add(P, mul(Tg, 24));
    const K0 = tailControl(P, Tg, tailHold(h, A_TURNS.total, 190, 110, 6));
    const K1: V3[] = [P, a, [ax + 36, wb + 8, 10], [ax + 30, wb + 30, 32], [ax + 5, wb + 75, 48], [ax - 25, O[1] - 15, 38], [ax - 45, O[1] - 5, 22]];
    const K2: V3[] = [P, a, [ax + 36, wb + 8, 10], [ax + 26, wb + 30, 32], [ax - 10, wb + 80, 40], O, [ax - 130, O[1] + 10, -35]];
    const K3: V3[] = [P, a, [ax + 36, wb + 8, 10], [ax + 24, wb + 25, 30], [ax - 12, O[1] - 45, 30], O, [ax - 300, O[1] - 10, -5]];
    const KF: V3[] = [P, [ax + 18, wb + 1, -14], [ax + 26, wb + 4, 6], [ax + 8, wb + 7, 24], O, [ax - 45, O[1], -12], [ax - 300, O[1], 0]];
    tail = lerpPts(keyPts([K0, K1, K2, K3], prog(f, T.tuckStart, T.tuckEnd, (x) => x)), KF, k);
    if (f <= T.tuckEnd) {
      arrows.push({d: `M ${ax + 92} ${wb + 40} C ${ax + 60} ${wb + 140}, ${ax - 10} 1150, ${ax - 100} 1140`, from: 336, to: 396});
    }
    if (f >= T.tightStart - 2) {
      arrows.push({d: 'M 628 640 L 648 540', from: 420, to: 446});
      arrows.push({d: `M ${ax - 110} ${O[1] + 34} L ${ax - 230} ${O[1] + 34}`, from: 420, to: 446});
    }
  }
  let pts = join(main, eye, strands, wraps, catmull(tail, 3));
  const trim = prog(f, T.trimStart, T.trimEnd);
  if (trim > 0) pts = trimEnd(pts, 250 * trim);
  return {pts, arrows};
};

/** Vertical extent of the knot (wraps + loop) at a canonical frame — used by camera QA. */
export const knotExtentA = (f: number): [number, number] => {
  const k = prog(f, A_TIMES.tightStart, A_TIMES.tightEnd);
  const wb = helixA(k).yAt(A_TURNS.total);
  return [WRAP_TOP - 58, lerp(1225, wb + 15, k) + 10];
};

// Exposed for QA.
export const A_INTERNAL = {helixA, AX, WRAP_TOP, loopEye, sub};
