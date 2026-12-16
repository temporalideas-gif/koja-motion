// Explicit occlusion: every hook and line polyline is cut into short segments that are
// depth-sorted (painter's algorithm, back -> front). Each segment draws a dark outline
// (butt caps) and then its fill, so wherever one strand passes in front of another the
// front strand visibly cuts the back one. Same input -> same output (deterministic).
import React from 'react';
import {COLORS, STROKE} from '../theme';
import type {V3} from '../geometry/vec';

export interface Strand {
  pts: V3[];
  kind: 'line' | 'hook';
}

interface Seg {
  a: V3;
  b: V3;
  z: number;
  kind: 'line' | 'hook';
  end: boolean; // first/last segment of an open strand (round outline cap)
  order: number;
}

const mix = (hexA: string, hexB: string, t: number): string => {
  const pa = [1, 3, 5].map((i) => parseInt(hexA.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(hexB.slice(i, i + 2), 16));
  const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
};

const shade = (kind: 'line' | 'hook', z: number): string => {
  const back = Math.min(1, Math.max(0, -z / 26));
  return kind === 'line'
    ? mix(COLORS.line, '#5E7A2C', 0.5 * back)
    : mix(COLORS.hook, COLORS.hookDark, 0.7 * back);
};

export const DepthScene: React.FC<{strands: Strand[]}> = ({strands}) => {
  const segs: Seg[] = [];
  let order = 0;
  for (const s of strands) {
    const closed = s.kind === 'hook';
    for (let i = 0; i < s.pts.length - 1; i++) {
      const a = s.pts[i];
      const b = s.pts[i + 1];
      segs.push({
        a,
        b,
        z: (a[2] + b[2]) / 2 + (s.kind === 'hook' ? -0.01 : 0),
        kind: s.kind,
        end: !closed && (i === 0 || i === s.pts.length - 2),
        order: order++,
      });
    }
  }
  segs.sort((p, q) => p.z - q.z || p.order - q.order);

  return (
    <g>
      {segs.map((s) => {
        const w = s.kind === 'line' ? STROKE.rope : STROKE.hook;
        const color = shade(s.kind, s.z);
        const x1 = s.a[0].toFixed(2);
        const y1 = s.a[1].toFixed(2);
        const x2 = s.b[0].toFixed(2);
        const y2 = s.b[1].toFixed(2);
        // Outline is extended 0.75 px past both ends so neighbouring butt caps overlap (no seams).
        const dx = s.b[0] - s.a[0];
        const dy = s.b[1] - s.a[1];
        const l = Math.hypot(dx, dy) || 1;
        const ex = (dx / l) * 0.75;
        const ey = (dy / l) * 0.75;
        const ox1 = (s.a[0] - ex).toFixed(2);
        const oy1 = (s.a[1] - ey).toFixed(2);
        const ox2 = (s.b[0] + ex).toFixed(2);
        const oy2 = (s.b[1] + ey).toFixed(2);
        return (
          <g key={s.order}>
            <line x1={ox1} y1={oy1} x2={ox2} y2={oy2} stroke={COLORS.outline} strokeWidth={w + STROKE.outline} strokeLinecap={s.end ? 'round' : 'butt'} />
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w} strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
};
