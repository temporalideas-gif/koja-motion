// Method 2 — Simpul pada senar ganda. Topology: see VERIFICATION.md (Method 2).
// Tag through the eye (right -> left); both legs raised; tag leg turns over at the top (bight,
// hidden by fingers in the source — REVIEW B-1) and wraps 5 turns downward around both legs;
// tail tucked through the gap between the legs above the eye (front -> back), then up;
// wraps compress and slide down onto the eye; main line and tag exit upward.
import {V3, add, catmull, join, keyPts, lerp, lerp3, lerpPolar, lerpPts, mul, prog} from './vec';
import {X_IN, X_OUT, throughEye} from './hook';
import {HelixSpec, helixPoint, helixPolyline, helixTangent, tailControl, tailHold, wrapWarp} from './helix';
import type {Arrow, LineState} from './types';

export const B0 = 480; // method start frame
export const B_TIMES = {
  threadStart: B0 + 6, threadEnd: B0 + 50,
  swingStart: 544, swingEnd: 592,
  pullStart: 548, pullEnd: 576, legsEnd: 622,
  wrapStart: 632, wrapEnd: 744,
  tuckStart: 752, tuckEnd: 802,
  tightStart: 812, tightEnd: 872,
} as const;
export const B_TURNS = 5;
const TAG_STUB = 42;
const G: V3 = [540, 728, 0]; // gap between the legs just above the eye

const helixB = (k: number): HelixSpec => {
  const top = lerp(565, 663, k);
  const p = lerp(26, 11, k);
  return {axisX: () => 540, radius: 22, yAt: (u) => top + p * u};
};

const MAIN_STRAIGHT: V3[] = [throughEye(900), throughEye(600), throughEye(300), throughEye(120), X_IN];
const MAIN_UP: V3[] = [[552, 330, 0], [552, 500, 0], [552, 650, 0], [556, 722, 8], X_IN];
const mainCtrl = (t: number): V3[] => MAIN_STRAIGHT.map((p, i) => lerpPolar(p, MAIN_UP[i], X_IN, t));

/** Tag leg up to the bight at the top and over into the wrap start (8 points). */
const legCtrl = (k: number, h: HelixSpec): V3[] => {
  const top = h.yAt(0);
  const hp = top - lerp(25, 12, k); // bight height
  return [
    X_OUT,
    [524, 722, -6],
    [528, 700, 0],
    [528, (700 + hp) / 2, 0],
    [528, hp + 12, 0],
    [534, hp - 2, -6],
    [541, hp + 6, -18],
    helixPoint(h, 0),
  ];
};

const straightCtrl = (to: V3): V3[] => {
  const pts: V3[] = [];
  for (let i = 0; i < 14; i++) pts.push(lerp3(X_OUT, to, i / 13));
  return pts;
};
const STUB_END = throughEye(-30 - TAG_STUB);
const RAISED_END: V3 = [450, 520, -10];

export const buildB = (f: number): LineState => {
  const T = B_TIMES;
  const arrows: Arrow[] = [];

  if (f < T.swingStart) {
    const sTip = lerp(480, -30 - TAG_STUB, prog(f, T.threadStart, T.threadEnd));
    arrows.push({d: 'M 820 700 C 740 684, 660 686, 598 708', from: B0 + 2, to: B0 + 44});
    return {pts: catmull([throughEye(900), throughEye(sTip)], 3), arrows};
  }

  const k = prog(f, T.tightStart, T.tightEnd);
  const h = helixB(k);
  const u = wrapWarp(B_TURNS * prog(f, T.wrapStart, T.wrapEnd, (x) => x));
  const wb = h.yAt(B_TURNS);
  const main = catmull(mainCtrl(prog(f, T.swingStart, T.swingEnd)), 3);
  const eye = catmull([X_IN, X_OUT], 3);

  if (f < T.wrapStart) {
    const legsCtrl = [
      ...legCtrl(k, h),
      ...tailControl(helixPoint(h, 0), helixTangent(h, 0), tailHold(h, 0, 180, 100, 6)).slice(1),
    ];
    const a = prog(f, T.pullStart, T.pullEnd);
    const b = prog(f, T.pullEnd, T.legsEnd);
    const ctrl = lerpPts(lerpPts(straightCtrl(STUB_END), straightCtrl(RAISED_END), a), legsCtrl, b);
    return {pts: join(main, eye, catmull(ctrl.slice(0, 8)), catmull(ctrl.slice(7))), arrows};
  }

  const leg = catmull(legCtrl(k, h));
  const wraps = helixPolyline(h, u);
  const P = helixPoint(h, u);
  const Tg = helixTangent(h, u);
  let tail: V3[];
  if (f < T.tuckStart) {
    tail = tailControl(P, Tg, tailHold(h, u, 180, 100, 6));
  } else {
    const a = add(P, mul(Tg, 24));
    const K0 = tailControl(P, Tg, tailHold(h, B_TURNS, 180, 100, 6));
    const K1: V3[] = [P, a, [572, wb + 12, 0], [566, wb + 25, 26], [550, 718, 28], [541, 726, 14], [536, 729, 4]];
    const K2: V3[] = [P, a, [572, wb + 12, 0], [562, 705, 26], [547, 722, 22], G, [546, 690, -30]];
    const K3: V3[] = [P, a, [572, wb + 12, 0], [560, 710, 26], G, [552, 700, -28], [610, 470, -20]];
    const KF: V3[] = [P, [560, wb, -12], [566, wb + 3, 6], [552, 725, 22], G, [552, 712, -26], [612, 470, -20]];
    tail = lerpPts(keyPts([K0, K1, K2, K3], prog(f, T.tuckStart, T.tuckEnd, (x) => x)), KF, k);
    if (f <= T.tuckEnd) arrows.push({d: 'M 660 640 C 630 700, 590 742, 545 744', from: 752, to: 798});
    if (f >= T.tightStart - 2) {
      arrows.push({d: 'M 590 640 L 590 540', from: 812, to: 852});
      arrows.push({d: 'M 650 640 L 668 540', from: 812, to: 852});
    }
  }
  return {pts: join(main, eye, leg, wraps, catmull(tail, 3)), arrows};
};

/** Vertical extent of the knot (bight top to the eye) at a canonical frame — used by camera QA. */
export const knotExtentB = (f: number): [number, number] => {
  const k = prog(f, B_TIMES.tightStart, B_TIMES.tightEnd);
  const top = helixB(k).yAt(0);
  return [top - lerp(25, 12, k) - 6, 785];
};

export const B_INTERNAL = {helixB, G};
