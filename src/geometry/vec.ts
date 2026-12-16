// Deterministic 3D helpers. Screen space: x right, y down, z towards the viewer.
// Projection is orthographic (x, y); z is used only for depth ordering / shading.
export type V3 = readonly [number, number, number];

export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const len = (a: V3): number => Math.hypot(a[0], a[1], a[2]);
export const dist = (a: V3, b: V3): number => len(sub(a, b));
export const norm = (a: V3): V3 => {
  const l = len(a) || 1;
  return mul(a, 1 / l);
};
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const lerp3 = (a: V3, b: V3, t: number): V3 => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];
export const clamp = (v: number, lo = 0, hi = 1): number => Math.min(hi, Math.max(lo, v));

/** Same-length control-point arrays interpolated point by point (stable control points). */
export const lerpPts = (a: readonly V3[], b: readonly V3[], t: number): V3[] => {
  if (a.length !== b.length) throw new Error(`control point mismatch ${a.length} vs ${b.length}`);
  return a.map((p, i) => lerp3(p, b[i], t));
};

/** Piecewise interpolation through a list of keyed control-point arrays, progress 0..1. */
export const keyPts = (keys: readonly (readonly V3[])[], t: number): V3[] => {
  const n = keys.length - 1;
  const x = clamp(t) * n;
  const i = Math.min(n - 1, Math.floor(x));
  return lerpPts(keys[i], keys[i + 1], easeInOut(x - i));
};

/** Rotate-and-scale interpolation around a pivot in the xy plane (for swinging a strand). */
export const lerpPolar = (a: V3, b: V3, pivot: V3, t: number): V3 => {
  const da = sub(a, pivot);
  const db = sub(b, pivot);
  const ra = Math.hypot(da[0], da[1]);
  const rb = Math.hypot(db[0], db[1]);
  let aa = Math.atan2(da[1], da[0]);
  let ab = Math.atan2(db[1], db[0]);
  if (ab - aa > Math.PI) ab -= 2 * Math.PI;
  if (aa - ab > Math.PI) aa -= 2 * Math.PI;
  const ang = lerp(aa, ab, t);
  const r = lerp(ra, rb, t);
  return [pivot[0] + Math.cos(ang) * r, pivot[1] + Math.sin(ang) * r, lerp(a[2], b[2], t)];
};

// Easing ------------------------------------------------------------------
export const easeInOut = (t: number): number => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const easeOut = (t: number): number => 1 - Math.pow(1 - clamp(t), 3);

/** Eased progress of `frame` between frames a and b. */
export const prog = (frame: number, a: number, b: number, ease = easeInOut): number =>
  ease(clamp((frame - a) / (b - a)));

// Curves ------------------------------------------------------------------
/**
 * Centripetal Catmull-Rom (alpha = 0.5) through control points: no cusps or self-loops when
 * control points bunch up (e.g. while the knot tightens). Adaptively sampled to <= ~step px.
 */
export const catmull = (pts: readonly V3[], step = 3): V3[] => {
  const n = pts.length;
  if (n === 1) return [pts[0]];
  const out: V3[] = [];
  const knot = (a: V3, b: V3) => Math.max(1e-4, Math.sqrt(dist(a, b)));
  for (let i = 0; i < n - 1; i++) {
    const p1 = pts[i];
    const p2 = pts[i + 1];
    // Phantom end points continue the end chord (keeps end tangents natural).
    const p0 = i > 0 ? pts[i - 1] : sub(mul(p1, 2), p2);
    const p3 = i < n - 2 ? pts[i + 2] : sub(mul(p2, 2), p1);
    if (dist(p1, p2) < 1e-6) continue;
    const t0 = 0;
    const t1 = t0 + knot(p0, p1);
    const t2 = t1 + knot(p1, p2);
    const t3 = t2 + knot(p2, p3);
    const at = (t: number): V3 => {
      const L = (a: V3, b: V3, ta: number, tb: number): V3 => lerp3(a, b, (t - ta) / (tb - ta));
      const a1 = L(p0, p1, t0, t1);
      const a2 = L(p1, p2, t1, t2);
      const a3 = L(p2, p3, t2, t3);
      const b1 = L(a1, a2, t0, t2);
      const b2 = L(a2, a3, t1, t3);
      return L(b1, b2, t1, t2);
    };
    let count = Math.max(1, Math.ceil(dist(p1, p2) / step));
    let seg: V3[] = [];
    for (let pass = 0; pass < 6; pass++) {
      seg = [];
      for (let k = 0; k < count; k++) seg.push(at(t1 + ((t2 - t1) * k) / count));
      seg.push(p2);
      let maxGap = 0;
      for (let k = 1; k < seg.length; k++) maxGap = Math.max(maxGap, dist(seg[k - 1], seg[k]));
      if (maxGap <= step * 1.5) break;
      count = Math.ceil((count * maxGap) / step);
    }
    seg.pop();
    out.push(...seg);
  }
  out.push(pts[n - 1]);
  return out;
};

/** Join polylines into one continuous path, dropping duplicated joint points. */
export const join = (...parts: V3[][]): V3[] => {
  const out: V3[] = [];
  for (const part of parts) {
    for (const p of part) {
      const last = out[out.length - 1];
      if (last && dist(last, p) < 0.01) continue;
      out.push(p);
    }
  }
  return out;
};

export const polyLength = (pts: readonly V3[]): number => {
  let l = 0;
  for (let i = 1; i < pts.length; i++) l += dist(pts[i - 1], pts[i]);
  return l;
};

/** Remove `amount` px of length from the end of a polyline (used for trimming the tag). */
export const trimEnd = (pts: readonly V3[], amount: number): V3[] => {
  if (amount <= 0) return [...pts];
  let remaining = polyLength(pts) - amount;
  if (remaining <= 0) return [pts[0]];
  const out: V3[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const d = dist(pts[i - 1], pts[i]);
    if (d >= remaining) {
      out.push(lerp3(pts[i - 1], pts[i], remaining / d));
      return out;
    }
    remaining -= d;
    out.push(pts[i]);
  }
  return out;
};
