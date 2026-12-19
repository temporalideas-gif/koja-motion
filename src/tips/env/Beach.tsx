// KOJA Visual v2 — reusable layered environment: beach at blue hour (sky → horizon glow → sea →
// wet sand → dry sand), with depth cues (haze, glints, vignette, film grain). Flat-vector shapes,
// KOJA navy family + one muted atmosphere tone; no photos or copied artwork.
// Wave crests roll in on a fixed beat (`beats`) so that on-screen motion can be synced to them.
import React from 'react';
import {W, H} from '../../theme';

export const ENV = {
  horizonY: 880,
  shoreY: 1040,
  skyTop: '#0A121B',
  skyMid: '#112434',
  skyLow: '#1C3647',
  glow: '#D9B26B', // muted dusk tone (atmosphere only, never UI)
  sea: '#0F2131',
  seaNear: '#163044',
  wetSand: '#1E2C36',
  sand: '#161E26',
  foam: '#E9EEF0',
} as const;

const rand = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const R = rand(7);
const STARS = Array.from({length: 46}, () => ({x: R() * W, y: 40 + R() * 640, r: 0.8 + R() * 1.8, p: R() * 6.28, s: 0.03 + R() * 0.05}));
const GLINTS = Array.from({length: 22}, () => ({x: 380 + R() * 640, y: 0.06 + R() * 0.5, w: 14 + R() * 40, p: R() * 6.28}));

/** Shore line height at x (gentle curve). */
export const shoreAt = (x: number) => ENV.shoreY + 14 * Math.sin((x / W) * Math.PI * 1.3 + 0.4);

export interface BeachProps {
  /** Absolute frame (ambient motion keeps running during pauses). */
  frame: number;
  /** Canonical frame (wave crests are tied to the content beat). */
  canonical: number;
  /** Canonical frames at which a wave crest reaches the shore. */
  beats: number[];
  /** 0..1 darkening for scenes where cards cover the stage. */
  dim?: number;
}

export const Beach: React.FC<BeachProps> = ({frame, canonical, beats, dim = 0}) => {
  const {horizonY: hy} = ENV;
  const crests = beats
    .map((b) => (canonical - (b - 70)) / 70) // 70 frames from horizon to shore
    .filter((p) => p > 0 && p < 1.6);
  const shorePath = `M 0 ${shoreAt(0)} ${Array.from({length: 13}, (_, i) => `L ${(i + 1) * 90} ${shoreAt((i + 1) * 90)}`).join(' ')} L ${W} ${H} L 0 ${H} Z`;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="env-sky" x1="0" y1="0" x2="0" y2={hy} gradientUnits="userSpaceOnUse">
          <stop offset={0} stopColor={ENV.skyTop} />
          <stop offset={0.55} stopColor={ENV.skyMid} />
          <stop offset={1} stopColor={ENV.skyLow} />
        </linearGradient>
        <radialGradient id="env-glow" cx={700} cy={hy} r={620} gradientUnits="userSpaceOnUse" gradientTransform={`translate(700 ${hy}) scale(1 0.42) translate(-700 ${-hy})`}>
          <stop offset={0} stopColor={ENV.glow} stopOpacity={0.34} />
          <stop offset={0.45} stopColor={ENV.glow} stopOpacity={0.1} />
          <stop offset={1} stopColor={ENV.glow} stopOpacity={0} />
        </radialGradient>
        <linearGradient id="env-sea" x1="0" y1={hy} x2="0" y2={ENV.shoreY + 20} gradientUnits="userSpaceOnUse">
          <stop offset={0} stopColor="#1A3445" />
          <stop offset={0.12} stopColor={ENV.sea} />
          <stop offset={1} stopColor={ENV.seaNear} />
        </linearGradient>
        <linearGradient id="env-sand" x1="0" y1={ENV.shoreY} x2="0" y2={H} gradientUnits="userSpaceOnUse">
          <stop offset={0} stopColor={ENV.wetSand} />
          <stop offset={0.12} stopColor="#1B2630" />
          <stop offset={0.45} stopColor={ENV.sand} />
          <stop offset={1} stopColor="#0C1116" />
        </linearGradient>
        <radialGradient id="env-vignette" cx={W / 2} cy={H * 0.46} r={H * 0.72} gradientUnits="userSpaceOnUse">
          <stop offset={0.55} stopColor="#05080C" stopOpacity={0} />
          <stop offset={1} stopColor="#05080C" stopOpacity={0.75} />
        </radialGradient>
        <filter id="env-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={Math.floor(frame / 2) % 9} result="n" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </defs>
      {/* sky, stars, horizon glow, haze bands */}
      <rect x={0} y={0} width={W} height={hy + 2} fill="url(#env-sky)" />
      {STARS.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#E9EEF0" opacity={(0.18 + 0.22 * (0.5 + 0.5 * Math.sin(frame * s.s + s.p))) * (1 - s.y / 900)} />
      ))}
      <rect x={0} y={hy - 300} width={W} height={300} fill="url(#env-glow)" />
      <ellipse cx={260} cy={hy - 150} rx={420} ry={16} fill="#2A4556" opacity={0.35} />
      <ellipse cx={860} cy={hy - 230} rx={340} ry={12} fill="#2A4556" opacity={0.25} />
      {/* sea */}
      <rect x={0} y={hy} width={W} height={ENV.shoreY - hy + 40} fill="url(#env-sea)" />
      <rect x={0} y={hy} width={W} height={2} fill="#E9D3A6" opacity={0.35} />
      <ellipse cx={700} cy={hy + 26} rx={300} ry={22} fill="url(#env-glow)" opacity={0.9} />
      {GLINTS.map((g, i) => {
        const y = hy + 8 + g.y * (ENV.shoreY - hy - 30);
        const a = 0.12 + 0.18 * (0.5 + 0.5 * Math.sin(frame * 0.07 + g.p));
        return <rect key={i} x={g.x + 8 * Math.sin(frame * 0.02 + g.p)} y={y} width={g.w * (0.6 + g.y)} height={2} rx={1} fill="#E9D3A6" opacity={a * (1 - g.y)} />;
      })}
      {/* wave crests rolling in (perspective: slow and thin far away, wide and bright near shore) */}
      {crests.map((p, i) => {
        if (p >= 1) {
          // foam wash on the sand, then it recedes
          const q = (p - 1) / 0.6;
          const reach = 46 * Math.sin(Math.PI * Math.min(1, q));
          const path = `M 0 ${shoreAt(0)} ${Array.from({length: 13}, (_, k) => `L ${(k + 1) * 90} ${shoreAt((k + 1) * 90) + reach * (0.7 + 0.3 * Math.sin(k * 1.7))}`).join(' ')}`;
          return <path key={i} d={path} fill="none" stroke={ENV.foam} strokeWidth={4} opacity={0.5 * (1 - q)} />;
        }
        const e = Math.pow(p, 1.6);
        const y = hy + 6 + e * (ENV.shoreY - hy - 8);
        const amp = 2 + 7 * e;
        const d = `M -20 ${y} ${Array.from({length: 12}, (_, k) => `Q ${k * 100 + 25} ${y - amp} ${k * 100 + 50} ${y} T ${k * 100 + 100} ${y}`).join(' ')}`;
        return (
          <g key={i} opacity={0.25 + 0.55 * e}>
            <path d={d} fill="none" stroke={ENV.foam} strokeWidth={1.5 + 4 * e} />
            <path d={d} transform={`translate(0 ${6 + 10 * e})`} fill="none" stroke={ENV.foam} strokeWidth={1 + 2 * e} opacity={0.35} />
          </g>
        );
      })}
      {/* sand: wet band with sky reflection, then dry sand with ripples */}
      <path d={shorePath} fill="url(#env-sand)" />
      <path d={`M 0 ${shoreAt(0) + 4} ${Array.from({length: 13}, (_, i) => `L ${(i + 1) * 90} ${shoreAt((i + 1) * 90) + 4}`).join(' ')}`} fill="none" stroke="#9DB3BD" strokeWidth={2} opacity={0.22} />
      <ellipse cx={690} cy={ENV.shoreY + 40} rx={260} ry={14} fill={ENV.glow} opacity={0.07} />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M ${-40 + i * 60} ${1200 + i * 95} q 260 -26 520 0 t 520 0 t 520 0`} fill="none" stroke="#2A3742" strokeWidth={3} opacity={0.5} />
      ))}
      {/* scene dim, vignette, grain */}
      {dim > 0 ? <rect x={0} y={0} width={W} height={H} fill="#070C12" opacity={0.62 * dim} /> : null}
      <rect x={0} y={0} width={W} height={H} fill="url(#env-vignette)" />
      <rect x={0} y={0} width={W} height={H} filter="url(#env-grain)" opacity={0.07} style={{mixBlendMode: 'overlay'}} />
    </svg>
  );
};
