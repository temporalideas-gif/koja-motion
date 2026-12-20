// Reusable shell for "tips" videos: same visual system as the knot video (background, Inter,
// colours, header, caption style), with a layout that allows two-line captions.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile} from 'remotion';
import {COLORS, FONT, H, LAYOUT, W} from '../theme';
import {prog} from '../geometry/vec';
import type {ResolvedScene, ResolvedTimeline} from '../../engine/timeline/types';
import {fontsReady} from '../fonts';

/** Tips layout: header (title may wrap to 2 lines), stage, caption zone (≤ 2 lines). */
export const TIPS_LAYOUT = {
  marginX: LAYOUT.marginX,
  headerTop: LAYOUT.headerTop,
  stageTop: 400,
  stageBottom: 1370,
  captionTop: 1400,
  captionWidth: 780,
  captionSize: 64,
  captionLineHeight: 1.1,
  subSize: 34,
  safeBottom: LAYOUT.safeBottom,
  /** Right edge for stage text (platform UI column on the right). */
  textMaxX: 950,
} as const;

export type TipsProps = {
  timeline: ResolvedTimeline;
  qa?: boolean;
  withAudio?: boolean;
  note?: string;
};

export const useFonts = () => {
  const [handle] = React.useState(() => delayRender('fonts'));
  React.useEffect(() => {
    fontsReady.then(() => continueRender(handle)).catch((e) => {
      console.error(e);
      continueRender(handle);
    });
  }, [handle]);
};

export const TipsHeader: React.FC<{title: string}> = ({title}) => (
  <div style={{position: 'absolute', left: TIPS_LAYOUT.marginX, top: TIPS_LAYOUT.headerTop, right: TIPS_LAYOUT.marginX + 40, fontFamily: FONT}}>
    <div style={{color: COLORS.text, fontSize: 30, fontWeight: 800, letterSpacing: 8}}>KOJA</div>
    <div style={{color: COLORS.text, fontSize: 70, fontWeight: 800, lineHeight: 1.05, marginTop: 18, letterSpacing: -1}}>{title}</div>
  </div>
);

export const TipsCaption: React.FC<{scene: ResolvedScene; frame: number; sub?: string}> = ({scene, frame, sub}) => {
  const t = prog(frame, scene.start, scene.start + 10);
  const s = sub ? prog(frame, scene.start + 12, scene.start + 24) : 0;
  return (
    <div style={{position: 'absolute', left: TIPS_LAYOUT.marginX, top: TIPS_LAYOUT.captionTop, width: TIPS_LAYOUT.captionWidth, fontFamily: FONT}}>
      <div style={{color: COLORS.text, fontSize: TIPS_LAYOUT.captionSize, fontWeight: 700, lineHeight: TIPS_LAYOUT.captionLineHeight, opacity: t, transform: `translateY(${(1 - t) * 16}px)`}}>{scene.caption}</div>
      {sub ? <div style={{color: COLORS.textDim, fontSize: TIPS_LAYOUT.subSize, fontWeight: 600, lineHeight: 1.2, marginTop: 14, opacity: s}}>{sub}</div> : null}
    </div>
  );
};

/** Stage fade mask (same idea as the knot video: the stage dissolves into header / caption zones). */
export const StageMask: React.FC<{id: string}> = ({id}) => {
  const {stageTop: st, stageBottom: sb} = TIPS_LAYOUT;
  return (
    <defs>
      <linearGradient id={`${id}-fade`} x1="0" y1="0" x2="0" y2={H} gradientUnits="userSpaceOnUse">
        <stop offset={(st - 30) / H} stopColor="#fff" stopOpacity={0} />
        <stop offset={(st + 70) / H} stopColor="#fff" stopOpacity={1} />
        <stop offset={(sb - 50) / H} stopColor="#fff" stopOpacity={1} />
        <stop offset={sb / H} stopColor="#fff" stopOpacity={0} />
      </linearGradient>
      <mask id={id} maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
        <rect x={0} y={0} width={W} height={H} fill={`url(#${id}-fade)`} />
      </mask>
    </defs>
  );
};

export const Background: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 42%, ${COLORS.bgInner} 0%, ${COLORS.bg} 62%)`}}>{children}</AbsoluteFill>
);

export const AudioTracks: React.FC<{timeline: ResolvedTimeline}> = ({timeline}) => (
  <>
    {timeline.audio.map((a, i) => (
      <Sequence key={i} from={a.start} durationInFrames={a.durationFrames} layout="none">
        <Audio src={staticFile(a.file)} volume={a.volume} trimBefore={a.trimBefore || undefined} />
      </Sequence>
    ))}
  </>
);

export const TipsQA: React.FC<{scene: ResolvedScene; frame: number; canonical: number; zoom: number; note?: string}> = ({scene, frame, canonical, zoom, note}) => (
  <div style={{position: 'absolute', right: 24, bottom: 24, fontFamily: 'JetBrains Mono, monospace', fontSize: 24, color: '#ffffff', background: scene.review ? '#B4232A' : '#2A3B4D', padding: '8px 14px', borderRadius: 6, textAlign: 'right'}}>
    {scene.id} · f{frame} · c{canonical.toFixed(1)} · z{zoom.toFixed(2)} · t{(frame / 30).toFixed(2)}s{scene.review ? ' · REVIEW' : ''}
    {note ? <div>{note}</div> : null}
  </div>
);
