// Helical wraps. A turn parameter u (0..turns) maps to an angle theta = THETA0 + 2*pi*u.
// THETA0 = -pi/2 puts the start of the wrap at the back, so that with u = 0 the tail points
// right; the tail then travels right -> front -> left -> back (front crossings slope "/").
import {V3, catmull, lerp, norm, sub, add, mul} from './vec';

export const THETA0 = -Math.PI / 2;

export interface HelixSpec {
  axisX: (y: number) => number;
  radius: number;
  /** y of the wrap at turn u (monotonic). */
  yAt: (u: number) => number;
}

export const helixPoint = (h: HelixSpec, u: number): V3 => {
  const th = THETA0 + 2 * Math.PI * u;
  const y = h.yAt(u);
  return [h.axisX(y) + h.radius * Math.cos(th), y, h.radius * Math.sin(th)];
};

export const helixTangent = (h: HelixSpec, u: number): V3 => {
  const e = 1e-3;
  return norm(sub(helixPoint(h, u + e), helixPoint(h, Math.max(0, u - e))));
};

/** Sampled wrap from u = 0 to uEnd (~3 px steps). */
export const helixPolyline = (h: HelixSpec, uEnd: number): V3[] => {
  if (uEnd <= 0) return [helixPoint(h, 0)];
  const steps = Math.max(2, Math.ceil(uEnd * 52));
  const pts: V3[] = [];
  for (let i = 0; i <= steps; i++) pts.push(helixPoint(h, (uEnd * i) / steps));
  return pts;
};

/**
 * Where the (unseen) hand holds the tail while wrapping: always leading the wrap by a
 * quarter turn, on an ellipse around the axis. Moves continuously with u.
 */
export const tailHold = (h: HelixSpec, u: number, dx: number, dz: number, dy: number): V3 => {
  const th = THETA0 + 2 * Math.PI * u + Math.PI / 2;
  const y = h.yAt(u);
  return [h.axisX(y) + dx * Math.cos(th), y + dy, dz * Math.sin(th)];
};

/** Tail control points (always 7) from the wrap end P with tangent T to the hold point. */
export const tailControl = (P: V3, T: V3, hold: V3): V3[] => {
  const a = add(P, mul(T, 24));
  return [P, a, ...[0.2, 0.4, 0.6, 0.8, 1].map((f) => lerpV(a, hold, f))];
};

const lerpV = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

/** Wrap time-warp: each half turn eases in/out, so the tail dwells at the far left/right
 * like a real hand and passes quickly through the foreshortened front/back positions. */
export const wrapWarp = (u: number): number => {
  const half = Math.floor(u * 2);
  const f = u * 2 - half;
  const e = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
  return (half + 0.5 * f + 0.5 * e) / 2; // half eased, half linear: dwell without whip
};

export const tailSpline = (ctrl: V3[]): V3[] => catmull(ctrl, 3);
