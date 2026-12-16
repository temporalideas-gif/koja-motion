import React from 'react';
import {COLORS} from '../theme';
import type {Arrow} from '../geometry/types';
import {prog} from '../geometry/vec';

// Thin arrows, drawn on, only where they clarify a movement.
const head = (d: string): string => {
  const nums = d.match(/-?\d+(\.\d+)?/g)!.map(Number);
  const [x2, y2] = nums.slice(-2);
  const [x1, y1] = nums.slice(-4, -2);
  const a = Math.atan2(y2 - y1, x2 - x1);
  const l = 22;
  const p = (da: number) => `${x2 - l * Math.cos(a + da)} ${y2 - l * Math.sin(a + da)}`;
  return `M ${p(0.45)} L ${x2} ${y2} L ${p(-0.45)}`;
};

export const ArrowLayer: React.FC<{arrows: Arrow[]; frame: number}> = ({arrows, frame}) => (
  <g fill="none" stroke={COLORS.arrow} strokeLinecap="round" strokeLinejoin="round">
    {arrows.map((ar, i) => {
      const draw = prog(frame, ar.from, ar.from + 14);
      const fade = Math.min(prog(frame, ar.from, ar.from + 6), 1 - prog(frame, ar.to - 8, ar.to));
      if (fade <= 0) return null;
      return (
        <g key={i} opacity={0.85 * fade}>
          <path d={ar.d} strokeWidth={4} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
          {draw > 0.95 ? <path d={head(ar.d)} strokeWidth={4} /> : null}
        </g>
      );
    })}
  </g>
);
