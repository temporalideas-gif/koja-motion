import React from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {COLORS, H, LAYOUT, W} from './theme';
import {DepthScene} from './render/DepthScene';
import {HookPoint} from './components/HookStatic';
import {ArrowLayer} from './components/ArrowLayer';
import {Caption, Header, QAOverlay} from './components/Typography';
import {hookBodyPolyline, ringPolyline} from './geometry/hook';
import {lineFor} from './geometry/lineFor';
import {locate, stageOpacity} from '../engine/timeline/remap';
import type {ResolvedTimeline} from '../engine/timeline/types';
import {cameraState, cameraTransform} from './camera';
import {fontsReady} from './fonts';

export type KojaProps = {
  timeline: ResolvedTimeline;
  qa?: boolean;
  /** Render audio tracks (narration / sfx) present in the timeline. */
  withAudio?: boolean;
  note?: string;
};

const RING = ringPolyline();
const BODY = hookBodyPolyline();


const useFonts = () => {
  const [handle] = React.useState(() => delayRender('fonts'));
  React.useEffect(() => {
    fontsReady.then(() => continueRender(handle)).catch((e) => {
      console.error(e);
      continueRender(handle);
    });
  }, [handle]);
};

export const KojaKnots: React.FC<KojaProps> = ({timeline, qa = false, withAudio = false, note}) => {
  useFonts();
  const frame = useCurrentFrame();
  const {scene, method, canonical} = locate(timeline, frame);
  const cam = cameraState(method.camera, canonical);
  const line = lineFor(scene.method, canonical);
  const stage = stageOpacity(timeline, frame);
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
          <g transform={cameraTransform(cam)}>
            <HookPoint />
            <DepthScene
              strands={[
                {pts: BODY, kind: 'hook'},
                {pts: RING, kind: 'hook'},
                {pts: line.pts, kind: 'line'},
              ]}
            />
            <ArrowLayer arrows={line.arrows} frame={canonical} />
          </g>
        </g>
      </svg>
      <Header method={method} frame={frame} />
      <Caption scene={scene} frame={frame} />
      {withAudio
        ? timeline.audio.map((a, i) => (
            <Sequence key={i} from={a.start} durationInFrames={a.durationFrames} layout="none">
              <Audio src={staticFile(a.file)} volume={a.volume} trimBefore={a.trimBefore || undefined} />
            </Sequence>
          ))
        : null}
      {qa ? <QAOverlay scene={scene} frame={frame} canonical={canonical} zoom={cam.zoom} note={note} /> : null}
    </AbsoluteFill>
  );
};
