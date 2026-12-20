// Composition: "Cara Baca Warna Senar Multicolor" (tips video).
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS, FONT, STAGE, STROKE, W, H} from '../theme';
import {DepthScene} from '../render/DepthScene';
import {EYE, POINT_BASE_Y, POINT_X, hookBodyPolyline, ringPolyline} from '../geometry/hook';
import type {V3} from '../geometry/vec';
import {cameraAt, locate} from '../../engine/timeline/remap';
import {AudioTracks, Background, StageMask, TipsCaption, TipsHeader, TipsProps, TipsQA, useFonts} from './TipsShell';
import {ANGLER, HOLDER, HOST, ROD, MulticolorState, P2, ROD_TIP, SPACING, STEP, SURFACE_Y, StageArrow, multicolorState, segColor} from './multicolor';
import {BangKojaFishing, BangKojaFront, Fish} from '../characters/BangKoja';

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

/** Emphasis at colour changes: pulse ring (S02/S03) and crossing ring at the surface (S04/S05B). */
const MarkerRings: React.FC<{st: MulticolorState}> = ({st}) => (
  <g fill="none" stroke={COLORS.text} strokeWidth={2.5}>
    {st.markers.map((m) => {
      const [x, y] = [m.pos[0] / S, m.pos[1] / S];
      return (
        <g key={m.k}>
          {m.pulse > 0 ? <circle cx={x} cy={y} r={13 + 9 * m.pulse} opacity={0.75 * m.pulse} /> : null}
          {m.ring >= 0 ? <circle cx={x} cy={y} r={12 + 26 * m.ring} opacity={0.85 * (1 - m.ring)} /> : null}
        </g>
      );
    })}
  </g>
);

const poly = (pts: P2[]) => pts.map((p, i) => `${i ? 'L' : 'M'} ${(p[0] / S).toFixed(2)} ${(p[1] / S).toFixed(2)}`).join(' ');

/** Multicolour line: one dark outline, then one colour per SPACING of material (hard colour changes). */
const MulticolorLine: React.FC<{pts: P2[]}> = ({pts}) => {
  const per = SPACING / STEP;
  const segs: React.ReactNode[] = [];
  for (let j = 0; j * per < pts.length - 1; j++) {
    const part = pts.slice(j * per, Math.min(pts.length, (j + 1) * per + 1));
    segs.push(<path key={j} d={poly(part)} stroke={segColor(j)} strokeWidth={STROKE.rope} strokeLinecap="butt" strokeLinejoin="round" fill="none" />);
  }
  return (
    <g>
      <path d={poly(pts)} stroke={COLORS.outline} strokeWidth={STROKE.rope + STROKE.outline} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {segs}
      <circle cx={pts[0][0] / S} cy={pts[0][1] / S} r={STROKE.rope / 2} fill={segColor(0)} />
    </g>
  );
};

const WATER = '#13283A';
/** Water body + surface line + small boat; the angler stands in the boat. */
const Water: React.FC<{alpha: number}> = ({alpha}) =>
  alpha <= 0 ? null : (
    <g opacity={alpha}>
      <rect x={0} y={SURFACE_Y} width={W} height={H - SURFACE_Y} fill={WATER} opacity={0.75} />
      <path d={`M 0 ${SURFACE_Y} ${Array.from({length: 18}, (_, i) => `q 30 ${i % 2 ? 7 : -7} 60 0`).join(' ')}`} fill="none" stroke={COLORS.text} strokeOpacity={0.4} strokeWidth={3} />
    </g>
  );
const Boat: React.FC<{alpha: number}> = ({alpha}) => {
  if (alpha <= 0) return null;
  const x = ANGLER.feet[0];
  const y = SURFACE_Y;
  return (
    <g opacity={alpha} strokeLinejoin="round">
      <path d={`M ${x - 150} ${y - 22} L ${x + 140} ${y - 22} L ${x + 104} ${y + 26} L ${x - 120} ${y + 26} Z`} fill="#3A5470" stroke={COLORS.outline} strokeWidth={6} />
      <path d={`M ${x - 140} ${y - 8} L ${x + 130} ${y - 8}`} stroke={COLORS.line} strokeWidth={5} />
    </g>
  );
};

const Burst: React.FC<{at: P2; t: number}> = ({at, t}) =>
  t <= 0 ? null : (
    <g stroke={COLORS.line} strokeWidth={5} strokeLinecap="round" opacity={1 - t}>
      {Array.from({length: 8}, (_, i) => {
        const a = (i * Math.PI) / 4 + Math.PI / 8;
        const r0 = 26 + 30 * t;
        const r1 = r0 + 22;
        return <path key={i} d={`M ${at[0] + Math.cos(a) * r0} ${at[1] + Math.sin(a) * r0} L ${at[0] + Math.cos(a) * r1} ${at[1] + Math.sin(a) * r1}`} />;
      })}
    </g>
  );

const Pop: React.FC<{text: string; at: P2; t: number; size: number}> = ({text, at, t, size}) =>
  t <= 0 ? null : (
    <text x={at[0]} y={at[1]} textAnchor="middle" fill={COLORS.line} fontFamily={FONT} fontWeight={800} fontSize={size * (0.8 + 0.2 * Math.min(1, t * 1.5))} opacity={t} stroke={COLORS.outline} strokeWidth={6} paintOrder="stroke">
      {text}
    </text>
  );

const colorOf = (c: 'text' | 'line' | 'dim') => (c === 'line' ? COLORS.line : c === 'dim' ? COLORS.textDim : COLORS.text);

export const SenarMulticolor: React.FC<TipsProps> = ({timeline, qa = false, withAudio = false, note}) => {
  useFonts();
  const frame = useCurrentFrame();
  const {scene, canonical, method} = locate(timeline, frame);
  const cam = camAt(timeline, canonical);
  const st = multicolorState(canonical);
  const {brackets} = st;

  return (
    <Background>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
        <StageMask id="tipsStage" />
        <defs>
          <clipPath id="belowRod" clipPathUnits="userSpaceOnUse">
            <rect x={-2000} y={ROD_TIP[1] / S} width={6000} height={6000} />
          </clipPath>
          <clipPath id="aboveRod" clipPathUnits="userSpaceOnUse">
            <rect x={-2000} y={-6000} width={6000} height={6000 + ROD_TIP[1] / S} />
          </clipPath>
        </defs>
        <g mask="url(#tipsStage)">
          <g transform={camTransform(cam)}>
            <Water alpha={Math.max(st.boat, 0)} />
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
            {/* Line: below the rod tip always; above it only while no angler holds the rod. */}
            <g transform={`scale(${S})`}>
              <Hook st={st} />
              <g clipPath="url(#belowRod)">
                <MulticolorLine pts={st.pts} />
              </g>
              <g clipPath="url(#aboveRod)" opacity={1 - st.boat}>
                <MulticolorLine pts={st.pts} />
              </g>
              <MarkerRings st={st} />
            </g>
            {st.fish.alpha > 0 ? (
              <g opacity={st.fish.alpha}>
                <Fish x={st.fish.at[0]} y={st.fish.at[1]} L={150} />
              </g>
            ) : null}
            <Burst at={st.pose.tip} t={st.fish.burst} />
            <Boat alpha={st.boat} />
            {st.angler.alpha > 0 ? (
              <g opacity={st.angler.alpha} transform={`translate(${ANGLER.feet[0]} ${ANGLER.feet[1]}) scale(${ANGLER.scale})`}>
                <BangKojaFishing lineTo={null} surprised={st.angler.surprised} rodTip={ROD} />
              </g>
            ) : null}
            <Pop text="!" at={[ANGLER.feet[0] - 95, ANGLER.feet[1] - 215]} t={st.angler.exclaim} size={72} />
            {st.holder.alpha > 0 ? (
              <g opacity={st.holder.alpha} transform={`translate(${HOLDER.feet[0]} ${HOLDER.feet[1] + st.holder.dy}) scale(${HOLDER.scale})`}>
                <BangKojaFront pose="idle" e={st.holder.expression} />
              </g>
            ) : null}
            <Pop text="?" at={[HOLDER.feet[0] + 95 * HOLDER.scale, HOLDER.feet[1] - 470 * HOLDER.scale]} t={st.holder.question * st.holder.alpha} size={76} />
            {st.host.alpha > 0 ? (
              <g opacity={st.host.alpha} transform={`translate(${HOST.feet[0]} ${HOST.feet[1] + st.host.dy}) scale(${HOST.scale * (1 + 0.05 * st.host.pop)})`}>
                <BangKojaFront pose={st.host.pose} />
              </g>
            ) : null}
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
