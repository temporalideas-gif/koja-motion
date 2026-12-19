// Composition: "Cara Baca Warna Senar Multicolor" (tips video).
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS, FONT, STAGE, STROKE, W, H} from '../theme';
import {DepthScene} from '../render/DepthScene';
import {EYE, POINT_BASE_Y, POINT_X, hookBodyPolyline, ringPolyline} from '../geometry/hook';
import type {V3} from '../geometry/vec';
import {cameraAt, locate} from '../../engine/timeline/remap';
import {AudioTracks, Background, StageMask, TipsCaption, TipsHeader, TipsProps, TipsQA, useFonts} from './TipsShell';
import {MulticolorState, P2, StageArrow, multicolorState} from './multicolor';

export const END_CTA = 'Follow KOJA untuk tips mancing lainnya.';
const S = STAGE.scale; // strokes are drawn 1.25x, exactly as in the knot video

export interface Cam {
  zoom: number;
  focus: P2;
}
export const camAt = (timeline: TipsProps['timeline'], canonical: number): Cam => {
  const c = cameraAt(timeline.methods[0].camera, canonical, [540, 900]);
  return {zoom: c.zoom, focus: c.focus};
};
/** Zoom-1 screen point -> screen point under the camera (the focus keeps its position). */
export const camMap = (cam: Cam, p: P2): P2 => [cam.focus[0] + (p[0] - cam.focus[0]) * cam.zoom, cam.focus[1] + (p[1] - cam.focus[1]) * cam.zoom];
const camTransform = (cam: Cam) => `translate(${cam.focus[0]} ${cam.focus[1]}) scale(${cam.zoom}) translate(${-cam.focus[0]} ${-cam.focus[1]})`;

const RING = ringPolyline();
const BODY = hookBodyPolyline();
const hookPts = (pts: V3[], eye: P2, k: number): V3[] => pts.map(([x, y, z]) => [(eye[0] + (x - EYE[0]) * k) / S, (eye[1] + (y - EYE[1]) * k) / S, z * k]);

const arrowHead = (from: P2, to: P2): string => {
  const a = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const l = 22;
  const p = (da: number) => `${to[0] - l * Math.cos(a + da)} ${to[1] - l * Math.sin(a + da)}`;
  return `M ${p(0.45)} L ${to[0]} ${to[1]} L ${p(-0.45)}`;
};

const Arrows: React.FC<{arrows: StageArrow[]}> = ({arrows}) => (
  <g fill="none" stroke={COLORS.arrow} strokeLinecap="round" strokeLinejoin="round">
    {arrows.map((ar, i) => {
      const d = `M ${ar.from[0]} ${ar.from[1]} L ${ar.to[0]} ${ar.to[1]}`;
      return (
        <g key={i} opacity={0.85 * ar.alpha}>
          <path d={d} strokeWidth={4} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ar.draw} />
          {ar.draw > 0.95 ? <path d={arrowHead(ar.from, ar.to)} strokeWidth={4} /> : null}
          {ar.heads === 2 && ar.draw > 0.95 ? <path d={arrowHead(ar.to, ar.from)} strokeWidth={4} /> : null}
          {ar.heads === 2 ? (
            <>
              <path d={`M ${ar.from[0] - 14} ${ar.from[1] - 16} L ${ar.from[0] - 14} ${ar.from[1] + 16}`} strokeWidth={3} opacity={ar.draw} />
              <path d={`M ${ar.to[0] + 14} ${ar.to[1] - 16} L ${ar.to[0] + 14} ${ar.to[1] + 16}`} strokeWidth={3} opacity={ar.draw} />
            </>
          ) : null}
        </g>
      );
    })}
  </g>
);

const Hook: React.FC<{st: MulticolorState}> = ({st}) => {
  const {alpha, eye, scale: k} = st.hook;
  if (alpha <= 0) return null;
  // Tapered point + barb, transformed like the body; widths stay in stroke units.
  const px = (eye[0] + (POINT_X - EYE[0]) * k) / S;
  const py = (eye[1] + (POINT_BASE_Y - EYE[1]) * k) / S;
  const half = STROKE.hook / 2;
  const h = (62 * k) / S;
  const d = `M ${px - half} ${py} L ${px + 1} ${py - Math.max(h, half * 2.2)} L ${px + half} ${py} Z`;
  const barb = `M ${px - half + 1} ${py - 9} L ${px - 13} ${py + 9} L ${px - half + 1} ${py + 4} Z`;
  return (
    <g opacity={alpha}>
      <g stroke={COLORS.outline} strokeWidth={STROKE.outline} strokeLinejoin="round" fill={COLORS.hook}>
        <path d={barb} />
        <path d={d} />
      </g>
      <DepthScene strands={[{pts: hookPts(BODY, eye, k), kind: 'hook'}, {pts: hookPts(RING, eye, k), kind: 'hook'}]} />
    </g>
  );
};

const Markers: React.FC<{st: MulticolorState}> = ({st}) => (
  <g>
    {st.markers.map((m) => {
      const [x, y] = [m.pos[0] / S, m.pos[1] / S];
      const sc = 1 + 0.4 * m.pulse;
      return (
        <g key={m.k}>
          {m.pulse > 0 ? <circle cx={x} cy={y} r={14 + 10 * m.pulse} fill="none" stroke={COLORS.text} strokeWidth={2.5} opacity={0.55 * m.pulse} /> : null}
          {m.ring >= 0 ? <circle cx={x} cy={y} r={12 + 26 * m.ring} fill="none" stroke={COLORS.text} strokeWidth={2.5} opacity={0.8 * (1 - m.ring)} /> : null}
          <g transform={`translate(${x} ${y}) rotate(${(m.angle * 180) / Math.PI}) scale(${sc})`}>
            <rect x={-10} y={-8.5} width={20} height={17} rx={3} fill={COLORS.hook} stroke={COLORS.outline} strokeWidth={3} />
            <rect x={-10} y={-8.5} width={6} height={17} rx={2} fill={COLORS.hookDark} opacity={0.55} />
          </g>
        </g>
      );
    })}
  </g>
);

const colorOf = (c: 'text' | 'line' | 'dim') => (c === 'line' ? COLORS.line : c === 'dim' ? COLORS.textDim : COLORS.text);

export const SenarMulticolor: React.FC<TipsProps> = ({timeline, qa = false, withAudio = false, note}) => {
  useFonts();
  const frame = useCurrentFrame();
  const {scene, canonical, method} = locate(timeline, frame);
  const cam = camAt(timeline, canonical);
  const st = multicolorState(canonical);
  const {surface, brackets} = st;
  const lineV3: V3[] = st.pts.map(([x, y]) => [x / S, y / S, 0]);

  return (
    <Background>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
        <StageMask id="tipsStage" />
        <g mask="url(#tipsStage)">
          <g transform={camTransform(cam)}>
            {surface.alpha > 0 ? <line x1={surface.x0} y1={surface.y} x2={surface.x1} y2={surface.y} stroke={COLORS.text} strokeWidth={3} strokeDasharray="14 12" opacity={0.5 * surface.alpha} /> : null}
            {brackets.alpha > 0 ? (
              <g stroke={COLORS.text} strokeWidth={3} fill="none" opacity={0.8 * brackets.alpha} strokeLinecap="round">
                {brackets.spans.map(([y0, y1, label], i) => {
                  const a = y0 + 8;
                  const b = y0 + 8 + (y1 - y0 - 16) * brackets.draw;
                  return (
                    <g key={i}>
                      <path d={`M ${brackets.x - 10} ${a} L ${brackets.x} ${a} L ${brackets.x} ${b} L ${brackets.x - 10} ${b}`} />
                      <text x={brackets.x + 22} y={(y0 + y1) / 2 + 13} fill={COLORS.line} stroke="none" fontFamily={FONT} fontWeight={800} fontSize={36} opacity={brackets.draw}>
                        {label}
                      </text>
                    </g>
                  );
                })}
              </g>
            ) : null}
            <Arrows arrows={st.arrows} />
            <g transform={`scale(${S})`}>
              <Hook st={st} />
              <DepthScene strands={[{pts: lineV3, kind: 'line'}]} />
              <Markers st={st} />
            </g>
          </g>
        </g>
        {st.texts.map((t) => {
          const [x, y] = t.tracked ? camMap(cam, t.at) : t.at;
          return (
            <text key={t.id} x={x} y={y} textAnchor={t.align} fill={colorOf(t.color)} fontFamily={FONT} fontWeight={t.weight} fontSize={t.size} letterSpacing={t.letterSpacing ?? 0} opacity={t.alpha}>
              {t.text}
            </text>
          );
        })}
      </svg>
      <TipsHeader title={method.title} />
      <TipsCaption scene={scene} frame={frame} sub={scene.id === 'END' ? END_CTA : undefined} />
      {withAudio ? <AudioTracks timeline={timeline} /> : null}
      {qa ? <TipsQA scene={scene} frame={frame} canonical={canonical} zoom={cam.zoom} note={note} /> : null}
    </Background>
  );
};
