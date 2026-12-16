import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS, H, LAYOUT, STAGE, W} from './theme';
import {sceneAt} from './timeline';
import {DepthScene} from './render/DepthScene';
import {HookPoint} from './components/HookStatic';
import {ArrowLayer} from './components/ArrowLayer';
import {Caption, Header, QAOverlay} from './components/Typography';
import {EYE, hookBodyPolyline, ringPolyline} from './geometry/hook';
import {buildA} from './geometry/methodA';
import {buildB, B0} from './geometry/methodB';
import {prog} from './geometry/vec';

export interface KojaProps {
  qa?: boolean;
}

const RING = ringPolyline();
const BODY = hookBodyPolyline();

export const lineAt = (frame: number) => (frame < B0 ? buildA(frame) : buildB(frame));

export const KojaKnots: React.FC<KojaProps> = ({qa = false}) => {
  const frame = useCurrentFrame();
  const scene = sceneAt(frame);
  const line = lineAt(frame);
  // Reset between methods only: dip the stage to background and back (no camera move).
  const stage = frame < B0 ? 1 - prog(frame, 470, 479) : prog(frame, B0, B0 + 8);
  const {stageTop: st, stageBottom: sb} = LAYOUT;

  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 42%, ${COLORS.bgInner} 0%, ${COLORS.bg} 62%)`}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
        <defs>
          <linearGradient id="stageFade" x1="0" y1="0" x2="0" y2={H} gradientUnits="userSpaceOnUse">
            <stop offset={(st - 30) / H} stopColor="#fff" stopOpacity={0} />
            <stop offset={(st + 70) / H} stopColor="#fff" stopOpacity={1} />
            <stop offset={(sb - 50) / H} stopColor="#fff" stopOpacity={1} />
            <stop offset={sb / H} stopColor="#fff" stopOpacity={0} />
          </linearGradient>
          <mask id="stageMask" maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
            <rect x={0} y={0} width={W} height={H} fill="url(#stageFade)" />
          </mask>
        </defs>
        <g opacity={stage} mask="url(#stageMask)">
          <g transform={`translate(${EYE[0]} ${STAGE.eyeScreenY}) scale(${STAGE.scale}) translate(${-EYE[0]} ${-EYE[1]})`}>
          <HookPoint />
          <DepthScene
            strands={[
              {pts: BODY, kind: 'hook'},
              {pts: RING, kind: 'hook'},
              {pts: line.pts, kind: 'line'},
            ]}
          />
          <ArrowLayer arrows={line.arrows} frame={frame} />
          </g>
        </g>
      </svg>
      <Header scene={scene} frame={frame} methodStart={scene.method === 'A' ? 0 : B0} />
      <Caption scene={scene} frame={frame} />
      {qa ? <QAOverlay scene={scene} frame={frame} /> : null}
    </AbsoluteFill>
  );
};
