// Hook geometry: one hook, identical in both methods (same position, proportions, strokes).
// The eye ring and shank are 3D polylines so the line can pass in front of / behind them.
import {V3, add, mul, norm, catmull} from './vec';

export const EYE: V3 = [540, 760, 0];
export const RING_R = 21; // centre-line radius of the eye ring

/** Ring normal: the eye is turned so the line threads through it from right-front to left-back. */
export const RING_N: V3 = norm([0.72, 0, 0.69]);
const U: V3 = [0, 1, 0];
const V: V3 = [-RING_N[2], 0, RING_N[0]]; // RING_N x U, normalised

export const ringPoint = (phi: number): V3 =>
  add(EYE, add(mul(U, RING_R * Math.cos(phi)), mul(V, RING_R * Math.sin(phi))));

/** Point on the threading axis through the eye; s > 0 is the entry (right) side. */
export const throughEye = (s: number): V3 => add(EYE, mul(RING_N, s));
export const X_IN = throughEye(30); // where the line enters the eye
export const X_OUT = throughEye(-30); // where the line leaves the eye

const SHANK_TOP_Y = EYE[1] + RING_R;
const SHANK_BOTTOM_Y = 1250;
/** Shank centre-line x at height y (slight lean, as in the reference). */
export const shankX = (y: number): number =>
  540 + ((y - SHANK_TOP_Y) * -12) / (SHANK_BOTTOM_Y - SHANK_TOP_Y);

const BEND_C: [number, number] = [shankX(SHANK_BOTTOM_Y) + 95, SHANK_BOTTOM_Y];
const BEND_R = 95;

export const ringPolyline = (): V3[] => {
  const pts: V3[] = [];
  const n = 72;
  for (let i = 0; i <= n; i++) pts.push(ringPoint((i / n) * Math.PI * 2));
  return pts;
};

export const hookBodyPolyline = (): V3[] => {
  const pts: V3[] = [];
  for (let y = SHANK_TOP_Y; y < SHANK_BOTTOM_Y; y += 3) pts.push([shankX(y), y, 0]);
  for (let i = 0; i <= 60; i++) {
    const a = Math.PI - (i / 60) * Math.PI; // left -> bottom -> right
    pts.push([BEND_C[0] + Math.cos(a) * BEND_R, BEND_C[1] + Math.sin(a) * BEND_R, 0]);
  }
  return [
    ...pts,
    ...catmull(
      [
        [BEND_C[0] + BEND_R, BEND_C[1], 0],
        [BEND_C[0] + BEND_R + 2, 1160, 0],
        [BEND_C[0] + BEND_R + 1, POINT_BASE_Y, 0],
      ],
      3,
    ),
  ];
};

export const POINT_BASE_Y = 1112;
export const POINT_X = BEND_C[0] + BEND_R + 1;
