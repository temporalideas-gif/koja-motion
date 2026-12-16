// Parts of the hook the line never touches: tapered point and barb (drawn under the line).
import React from 'react';
import {COLORS, STROKE} from '../theme';
import {POINT_BASE_Y, POINT_X} from '../geometry/hook';

export const HookPoint: React.FC = () => {
  const x = POINT_X;
  const y = POINT_BASE_Y;
  const half = STROKE.hook / 2;
  const d = `M ${x - half} ${y} L ${x + 1} ${y - 62} L ${x + half} ${y} Z`;
  const barb = `M ${x - half + 1} ${y - 14} L ${x - 18} ${y + 14} L ${x - half + 1} ${y + 6} Z`;
  return (
    <g stroke={COLORS.outline} strokeWidth={STROKE.outline} strokeLinejoin="round" fill={COLORS.hook}>
      <path d={barb} />
      <path d={d} />
    </g>
  );
};
