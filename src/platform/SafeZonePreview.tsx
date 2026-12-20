// QA only: draws the platform UI zones and crops over a composition. Never exported in a video.
// Generic shapes (no platform logos or branding) stand in for the Reels UI.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CROPS, FRAME, REELS_UI, TEXT_SAFE} from './safeZones';

const RED = 'rgba(255,60,60,0.30)';
const MONO = 'JetBrains Mono, monospace';

export const SafeZoneOverlay: React.FC<{mode?: 'reels' | 'grid' | 'both'}> = ({mode = 'both'}) => {
  const {w, h} = FRAME;
  const rc = REELS_UI.rightColumn;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{position: 'absolute', inset: 0}}>
      {mode !== 'grid' ? (
        <g>
          <rect x={0} y={0} width={w} height={REELS_UI.top} fill={RED} />
          <rect x={0} y={REELS_UI.bottom} width={w} height={h - REELS_UI.bottom} fill={RED} />
          <rect x={rc.x} y={rc.top} width={w - rc.x} height={rc.bottom - rc.top} fill={RED} />
          {/* mock UI: camera icon, action column, username row, caption lines, audio row */}
          <rect x={w - 110} y={120} width={56} height={46} rx={10} fill="none" stroke="#fff" strokeWidth={5} />
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={1010} cy={1180 + i * 130} r={34} fill="none" stroke="#fff" strokeWidth={5} />
          ))}
          <rect x={980} y={1800} width={60} height={60} rx={12} fill="#fff" opacity={0.7} />
          <circle cx={90} cy={1610} r={32} fill="#fff" opacity={0.8} />
          <rect x={138} y={1592} width={230} height={36} rx={8} fill="#fff" opacity={0.8} />
          <rect x={388} y={1586} width={140} height={48} rx={12} fill="none" stroke="#fff" strokeWidth={4} />
          <rect x={58} y={1668} width={760} height={30} rx={8} fill="#fff" opacity={0.6} />
          <rect x={58} y={1712} width={540} height={30} rx={8} fill="#fff" opacity={0.6} />
          <rect x={58} y={1770} width={420} height={28} rx={8} fill="#fff" opacity={0.45} />
          <text x={20} y={REELS_UI.top - 16} fill="#fff" fontFamily={MONO} fontSize={26}>REELS UI top {REELS_UI.top}</text>
          <text x={20} y={REELS_UI.bottom + 40} fill="#fff" fontFamily={MONO} fontSize={26}>REELS UI bottom {REELS_UI.bottom}</text>
        </g>
      ) : null}
      {mode !== 'reels' ? (
        <g fill="none" strokeWidth={5}>
          <line x1={0} x2={w} y1={CROPS.grid34.top} y2={CROPS.grid34.top} stroke="#FFD43B" />
          <line x1={0} x2={w} y1={CROPS.grid34.bottom} y2={CROPS.grid34.bottom} stroke="#FFD43B" />
          <line x1={0} x2={w} y1={CROPS.feed45.top} y2={CROPS.feed45.top} stroke="#4FA8FF" strokeDasharray="20 12" />
          <line x1={0} x2={w} y1={CROPS.feed45.bottom} y2={CROPS.feed45.bottom} stroke="#4FA8FF" strokeDasharray="20 12" />
          <rect x={TEXT_SAFE.x0} y={TEXT_SAFE.title.top} width={TEXT_SAFE.x1 - TEXT_SAFE.x0} height={TEXT_SAFE.title.bottom - TEXT_SAFE.title.top} stroke="#C7FA5C" strokeDasharray="8 8" />
          <rect x={TEXT_SAFE.x0} y={TEXT_SAFE.caption.top} width={TEXT_SAFE.x1 - TEXT_SAFE.x0} height={TEXT_SAFE.caption.bottom - TEXT_SAFE.caption.top} stroke="#C7FA5C" strokeDasharray="8 8" />
          <text x={w - 330} y={CROPS.grid34.top + 34} fill="#FFD43B" stroke="none" fontFamily={MONO} fontSize={24}>grid 3:4</text>
          <text x={w - 330} y={CROPS.feed45.top + 34} fill="#4FA8FF" stroke="none" fontFamily={MONO} fontSize={24}>feed 4:5</text>
        </g>
      ) : null}
    </svg>
  );
};

/** Wraps any composition component with the overlay (registered as SafeZone-* compositions). */
export const withSafeZones = <P extends object>(C: React.FC<P>): React.FC<P & {zoneMode?: 'reels' | 'grid' | 'both'}> => {
  const Wrapped: React.FC<P & {zoneMode?: 'reels' | 'grid' | 'both'}> = (props) => (
    <AbsoluteFill>
      <C {...props} />
      <SafeZoneOverlay mode={props.zoneMode} />
    </AbsoluteFill>
  );
  return Wrapped;
};
