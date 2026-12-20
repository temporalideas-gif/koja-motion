// Composition: "Ombak atau Ikan?" (tips / quiz video, KOJA Visual v2).
// Layers (back → front): Beach environment · character · rod + line · stage cards (intro, top view,
// summary) · UI (headline, round chip, answer buttons, countdown, stamp) · trace card · caption.
import React from 'react';
import {Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {COLORS, FONT, W, H} from '../../theme';
import {locate, outputFrameOf} from '../../../engine/timeline/remap';
import type {ResolvedTimeline} from '../../../engine/timeline/types';
import {AudioTracks, TipsProps, TipsQA, useFonts} from '../TipsShell';
import {Beach} from '../env/Beach';
import {BangKojaFront} from '../../characters/BangKoja';
import {BASE, BEATS, BUTT, KIND_COLOR, Kind, P2, SC, TV, TV_SHORE, WATER, beatsBetween, lineCtrl, rodCurve, sfxEvents, tapTimes, topViewAt, traceAt, uiState} from './state';

export const END_CTA = 'Follow KOJA untuk tips mancing lainnya.';
// Platform-safe layout (src/platform/safeZones.ts, docs/PLATFORM_SAFE_ZONES.md):
// readable content between y 300 (grid 3:4 / feed 4:5 crop, Reels top UI) and y 1470 (Reels username/caption),
// and left of x 940 in the lower half (like/comment/share/save column).
export const LAYOUT = {
  marginX: 96,
  right: 930,
  brandTop: 300,
  headlineTop: 348,
  headlineSize: 60,
  chipY: 490,
  buttonsY: 548,
  buttonW: 390,
  stampY: 704,
  traceY: 1118,
  traceH: 176,
  captionTop: 1318,
  /** END: caption + CTA (no trace card), lifted to stay above the Reels caption UI. */
  endCaptionTop: 1240,
  captionSize: 60,
  captionWidth: 820,
  safeBottom: 1470,
  summaryTop: 484,
  summaryStep: 272,
  summaryH: 250,
  scoreY: 506,
  char: {feet: [172, 1100] as P2, scale: 0.66},
} as const;
const DARK = COLORS.outline;
const CARD = 'rgba(9,16,24,0.84)';

/** Text with *highlighted* words (lime). */
export const Marked: React.FC<{text: string; color?: string; hi?: string}> = ({text, color = COLORS.text, hi = COLORS.line}) => (
  <>
    {text.split('*').map((part, i) => (
      <span key={i} style={{color: i % 2 ? hi : color}}>
        {part}
      </span>
    ))}
  </>
);
export const plain = (t: string) => t.replace(/\*/g, '');

const Rod: React.FC<{d: number}> = ({d}) => {
  const rod = rodCurve(d);
  const n = 30;
  const pts = Array.from({length: n + 1}, (_, i) => rod.at(i / n));
  const width = (t: number) => (t < 0.16 ? 20 : 15 - 10 * t);
  const nrm = (t: number): P2 => {
    const a = rod.at(Math.max(0, t - 0.01));
    const b = rod.at(Math.min(1, t + 0.01));
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; // underside of the rod (toward the ground)
  };
  const seg = (stroke: string, extra: number) =>
    pts.slice(0, -1).map((p, i) => <line key={i} x1={p[0]} y1={p[1]} x2={pts[i + 1][0]} y2={pts[i + 1][1]} stroke={stroke} strokeWidth={width(i / n) + extra} strokeLinecap="round" />);
  const reelT = 0.21;
  const rp = rod.at(reelT);
  const rn = nrm(reelT);
  return (
    <g>
      <ellipse cx={BUTT[0] + 22} cy={BUTT[1] + 62} rx={46} ry={9} fill="#05080C" opacity={0.5} />
      <line x1={BUTT[0]} y1={BUTT[1] - 6} x2={BUTT[0] + 6} y2={BUTT[1] + 60} stroke={DARK} strokeWidth={16} strokeLinecap="round" />
      <line x1={BUTT[0]} y1={BUTT[1] - 6} x2={BUTT[0] + 6} y2={BUTT[1] + 60} stroke="#7E8792" strokeWidth={9} strokeLinecap="round" />
      {seg(DARK, 6)}
      {seg('#33465A', 0)}
      {pts.slice(0, -1).map((p, i) => <line key={`h${i}`} x1={p[0]} y1={p[1]} x2={pts[i + 1][0]} y2={pts[i + 1][1]} stroke="#6F8799" strokeWidth={Math.max(1.5, width(i / n) * 0.22)} strokeLinecap="round" transform={`translate(${-nrm(i / n)[0] * width(i / n) * 0.25} ${-nrm(i / n)[1] * width(i / n) * 0.25})`} />)}
      {(() => {
        const g = rod.at(0.165);
        return <circle cx={g[0]} cy={g[1]} r={12} fill="none" stroke={COLORS.line} strokeWidth={4} />;
      })()}
      {/* reel under the rod */}
      <line x1={rp[0]} y1={rp[1]} x2={rp[0] + rn[0] * 30} y2={rp[1] + rn[1] * 30} stroke={DARK} strokeWidth={10} />
      <circle cx={rp[0] + rn[0] * 44} cy={rp[1] + rn[1] * 44} r={24} fill={COLORS.hook} stroke={DARK} strokeWidth={5} />
      <circle cx={rp[0] + rn[0] * 44} cy={rp[1] + rn[1] * 44} r={8} fill={COLORS.hookDark} />
      {/* guides */}
      {[0.34, 0.5, 0.64, 0.77, 0.88, 0.96].map((t, i) => {
        const p = rod.at(t);
        const q = nrm(t);
        const r = 9 - i * 1.1;
        const o = width(t) / 2 + r;
        return (
          <g key={t}>
            <line x1={p[0]} y1={p[1]} x2={p[0] + q[0] * (o - r)} y2={p[1] + q[1] * (o - r)} stroke={COLORS.hook} strokeWidth={3} />
            <circle cx={p[0] + q[0] * o} cy={p[1] + q[1] * o} r={r} fill="none" stroke={COLORS.hook} strokeWidth={2.5} />
          </g>
        );
      })}
      <circle cx={rod.tip[0]} cy={rod.tip[1]} r={4} fill={COLORS.text} />
    </g>
  );
};

const Line: React.FC<{d: number; slack: number}> = ({d, slack}) => {
  const {tip} = rodCurve(d);
  const c = lineCtrl(tip, slack);
  const path = `M ${tip[0]} ${tip[1]} Q ${c[0]} ${c[1]} ${WATER[0]} ${WATER[1]}`;
  return (
    <g fill="none" strokeLinecap="round">
      <path d={path} stroke={DARK} strokeWidth={7} opacity={0.8} />
      <path d={path} stroke={COLORS.line} strokeWidth={3.5} />
    </g>
  );
};

const TipMarker: React.FC<{d: number; alpha: number; frame: number}> = ({d, alpha, frame}) => {
  if (alpha <= 0) return null;
  const {tip} = rodCurve(d);
  return (
    <g opacity={alpha}>
      <circle cx={tip[0]} cy={tip[1]} r={28} fill="none" stroke={COLORS.line} strokeWidth={3} strokeDasharray="7 7" transform={`rotate(${frame * 2} ${tip[0]} ${tip[1]})`} />
      <text x={tip[0] + 38} y={tip[1] - 30} fill={COLORS.line} fontFamily={FONT} fontWeight={800} fontSize={24} letterSpacing={2}>
        UJUNG JORAN
      </text>
    </g>
  );
};

const StampBadge: React.FC<{text: string; kind: Kind; t: number; alpha: number}> = ({text, kind, t, alpha}) => {
  const pop = t < 8 ? 1.3 - 0.3 * Math.sin((Math.PI / 2) * (t / 8)) : 1;
  const w = text.length * 52 + 64;
  return (
    <g transform={`translate(${LAYOUT.marginX + w / 2 + 6} ${LAYOUT.stampY}) rotate(-6) scale(${pop})`} opacity={alpha * Math.min(1, t / 3)}>
      <rect x={-w / 2} y={-62} width={w} height={124} rx={18} fill={KIND_COLOR[kind]} stroke={DARK} strokeWidth={7} />
      <text x={0} y={30} textAnchor="middle" fill={DARK} fontFamily={FONT} fontWeight={800} fontSize={84} letterSpacing={1}>
        {text}
      </text>
    </g>
  );
};

const Check: React.FC<{x: number; y: number; color: string}> = ({x, y, color}) => <path d={`M ${x} ${y} l 9 10 l 18 -22`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />;

const Buttons: React.FC<{b: NonNullable<ReturnType<typeof uiState>['buttons']>; kind: Kind}> = ({b, kind}) => (
  <g opacity={b.alpha} fontFamily={FONT}>
    {b.options.map((label, i) => {
      const x = i === 0 ? LAYOUT.marginX : LAYOUT.right - LAYOUT.buttonW;
      const w = LAYOUT.buttonW;
      const y = LAYOUT.buttonsY;
      const correct = i === b.correct;
      const r = b.revealed;
      const fill = correct && r > 0 ? KIND_COLOR[kind] : CARD;
      const textW = label.length * 20;
      return (
        <g key={i} opacity={!correct && b.correct >= 0 ? 1 - 0.55 * r : 1}>
          <rect x={x} y={y} width={w} height={76} rx={20} fill={fill} stroke={correct && r > 0 ? DARK : COLORS.text} strokeOpacity={correct && r > 0 ? 1 : 0.4} strokeWidth={correct && r > 0 ? 4 : 2.5} />
          {correct && r > 0 ? <Check x={x + w / 2 - textW / 2 - 40} y={y + 40} color={DARK} /> : null}
          <text x={x + w / 2 + (correct && r > 0 ? 16 : 0)} y={y + 51} textAnchor="middle" fill={correct && r > 0 ? DARK : COLORS.text} fontWeight={700} fontSize={36}>
            {label}
          </text>
          {!correct && b.correct >= 0 && r > 0 ? <line x1={x + w / 2 - textW / 2 - 6} y1={y + 39} x2={x + w / 2 - textW / 2 - 6 + (textW + 12) * r} y2={y + 39} stroke={COLORS.text} strokeWidth={3} /> : null}
        </g>
      );
    })}
  </g>
);

const Countdown: React.FC<{n: number; frac: number}> = ({n, frac}) => {
  const cx = 902;
  const cy = LAYOUT.chipY + 22;
  const r = 30;
  const a = 2 * Math.PI * (1 - frac);
  const end: P2 = [cx + r * Math.sin(a), cy - r * Math.cos(a)];
  return (
    <g fontFamily={FONT}>
      <circle cx={cx} cy={cy} r={r} fill={CARD} stroke={COLORS.text} strokeOpacity={0.25} strokeWidth={4} />
      <path d={`M ${cx} ${cy - r} A ${r} ${r} 0 ${a > Math.PI ? 1 : 0} 1 ${end[0]} ${end[1]}`} fill="none" stroke={COLORS.line} strokeWidth={5} strokeLinecap="round" />
      <text x={cx} y={cy + 12} textAnchor="middle" fill={COLORS.text} fontWeight={800} fontSize={34}>
        {n}
      </text>
    </g>
  );
};

const TraceCard: React.FC<{c: number; ui: ReturnType<typeof uiState>}> = ({c, ui}) => {
  if (ui.traceAlpha <= 0) return null;
  const n = 150;
  const x0 = 128;
  const x1 = LAYOUT.right - 32;
  const y0 = LAYOUT.traceY + 80;
  const y1 = LAYOUT.traceY + LAYOUT.traceH - 22;
  const X = (k: number) => x0 + ((x1 - x0) * k) / (n - 1);
  const Y = (d: number) => y1 - (Math.max(0, Math.min(1.6, d)) / 1.6) * (y1 - y0);
  const tr = traceAt(c, n);
  const color = ui.status.kind === 'neutral' ? COLORS.text : KIND_COLOR[ui.status.kind];
  const path = tr.map((d, k) => `${k ? 'L' : 'M'} ${X(k).toFixed(1)} ${Y(d).toFixed(1)}`).join(' ');
  const beats = beatsBetween(c - n + 1, c);
  const taps = tapTimes(SC.S05[0] + 20, SC.S07[0] + 20).filter((t) => t + 2 > c - n + 1 && t + 2 <= c);
  return (
    <g opacity={ui.traceAlpha} fontFamily={FONT}>
      <rect x={LAYOUT.marginX} y={LAYOUT.traceY} width={LAYOUT.right - LAYOUT.marginX} height={LAYOUT.traceH} rx={22} fill={CARD} stroke={COLORS.text} strokeOpacity={0.14} strokeWidth={2} />
      <circle cx={128} cy={LAYOUT.traceY + 36} r={6} fill={color} />
      <text x={144} y={LAYOUT.traceY + 44} fill={COLORS.text} opacity={0.75} fontWeight={800} fontSize={22} letterSpacing={3}>
        GERAK UJUNG JORAN
      </text>
      <text x={LAYOUT.right - 32} y={LAYOUT.traceY + 44} textAnchor="end" fill={color} fontWeight={800} fontSize={22} letterSpacing={2}>
        {ui.status.text}
      </text>
      <line x1={x0} y1={Y(0.1)} x2={x1} y2={Y(0.1)} stroke={KIND_COLOR.slack} strokeOpacity={0.55} strokeWidth={2} strokeDasharray="8 8" />
      <text x={x0} y={Y(0.1) - 8} fill={KIND_COLOR.slack} opacity={0.75} fontWeight={700} fontSize={17} letterSpacing={2}>
        KENDOR
      </text>
      <line x1={x0} y1={Y(BASE)} x2={x1} y2={Y(BASE)} stroke={COLORS.text} strokeOpacity={0.12} strokeWidth={2} />
      {ui.beatMarks > 0
        ? beats.map((b) => {
            const x = X(b - (c - n + 1));
            return (
              <g key={b} opacity={ui.beatMarks}>
                <line x1={x} y1={y0 - 6} x2={x} y2={y1} stroke={KIND_COLOR.wave} strokeOpacity={0.6} strokeWidth={2.5} strokeDasharray="5 6" />
                <text x={x} y={y0 - 12} textAnchor="middle" fill={KIND_COLOR.wave} fontWeight={700} fontSize={16} letterSpacing={1}>
                  ombak
                </text>
              </g>
            );
          })
        : null}
      <path d={path} fill="none" stroke={color} strokeWidth={3.5} strokeLinejoin="round" />
      {ui.tapMarks > 0 ? taps.map((t) => <circle key={t} cx={X(t + 2 - (c - n + 1))} cy={Y(tr[t + 2 - (c - n + 1)]) - 4} r={7} fill="none" stroke={KIND_COLOR.bite} strokeWidth={3} opacity={ui.tapMarks} />) : null}
      <circle cx={X(n - 1)} cy={Y(tr[n - 1])} r={13} fill={color} opacity={0.25} />
      <circle cx={X(n - 1)} cy={Y(tr[n - 1])} r={7} fill={color} />
    </g>
  );
};

const TopFish: React.FC<{at: P2; angle: number; alpha: number}> = ({at, angle, alpha}) => (
  <g transform={`translate(${at[0]} ${at[1]}) rotate(${angle})`} opacity={alpha}>
    <path d="M -38 0 L -58 -14 L -54 0 L -58 14 Z" fill={COLORS.hookDark} stroke={DARK} strokeWidth={4} strokeLinejoin="round" />
    <ellipse cx={0} cy={0} rx={40} ry={14} fill={COLORS.hook} stroke={DARK} strokeWidth={4} />
    <circle cx={24} cy={-6} r={3} fill={DARK} />
    <circle cx={24} cy={6} r={3} fill={DARK} />
  </g>
);

const TopView: React.FC<{c: number; alpha: number; frame: number}> = ({c, alpha, frame}) => {
  if (alpha <= 0) return null;
  const tv = topViewAt(c);
  const y0 = TV.y0;
  const y1 = TV.y1;
  const shore = TV_SHORE;
  const mid: P2 = [(tv.you[0] + tv.sinker[0]) / 2, (tv.you[1] + tv.sinker[1]) / 2];
  const dx = tv.sinker[0] - tv.you[0];
  const dy = tv.sinker[1] - tv.you[1];
  const l = Math.hypot(dx, dy) || 1;
  const ctrl: P2 = [mid[0] - (dy / l) * tv.bow * 1.6, mid[1] + (dx / l) * tv.bow * 1.6];
  const labelColor = KIND_COLOR.slack;
  return (
    <g opacity={alpha} transform={`translate(0 ${(1 - alpha) * 30})`} fontFamily={FONT}>
      <defs>
        <clipPath id="tv-clip">
          <rect x={LAYOUT.marginX} y={y0} width={LAYOUT.right - LAYOUT.marginX} height={y1 - y0} rx={26} />
        </clipPath>
      </defs>
      <g clipPath="url(#tv-clip)">
        <rect x={LAYOUT.marginX} y={y0} width={LAYOUT.right - LAYOUT.marginX} height={y1 - y0} fill="#0E2334" />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const y = y0 + ((frame * 1.2 + i * 75) % (shore - y0));
          return <path key={i} d={`M ${LAYOUT.marginX} ${y} q 60 -8 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0`} fill="none" stroke={COLORS.text} strokeOpacity={0.12} strokeWidth={2.5} />;
        })}
        <path d={`M ${LAYOUT.marginX} ${shore} q 107 -14 214 0 t 214 0 t 214 0 t 214 0 L ${LAYOUT.right} ${y1} L ${LAYOUT.marginX} ${y1} Z`} fill="#26323C" />
        <path d={`M ${LAYOUT.marginX} ${shore} q 107 -14 214 0 t 214 0 t 214 0 t 214 0`} fill="none" stroke={COLORS.text} strokeOpacity={0.45} strokeWidth={3} />
      </g>
      <rect x={LAYOUT.marginX} y={y0} width={LAYOUT.right - LAYOUT.marginX} height={y1 - y0} rx={26} fill="none" stroke={COLORS.text} strokeOpacity={0.16} strokeWidth={2} />
      <text x={124} y={y0 + 44} fill={COLORS.text} opacity={0.75} fontWeight={800} fontSize={22} letterSpacing={3}>
        TAMPAK ATAS · APA YANG TERJADI
      </text>
      <text x={LAYOUT.right - 40} y={shore + 46} textAnchor="end" fill={COLORS.text} opacity={0.5} fontWeight={700} fontSize={20} letterSpacing={2}>
        PANTAI
      </text>
      {/* line you → sinker (bows when the distance shrinks: slack) */}
      <path d={`M ${tv.you[0]} ${tv.you[1]} Q ${ctrl[0]} ${ctrl[1]} ${tv.sinker[0]} ${tv.sinker[1]}`} fill="none" stroke={COLORS.line} strokeWidth={4} />
      <path d={`M ${tv.sinker[0]} ${tv.sinker[1]} L ${tv.bait[0]} ${tv.bait[1]}`} stroke={COLORS.line} strokeWidth={2.5} />
      <circle cx={tv.bait[0]} cy={tv.bait[1]} r={9} fill="#E8A07A" stroke={DARK} strokeWidth={3} />
      <path d={`M ${tv.sinker[0]} ${tv.sinker[1] - 16} Q ${tv.sinker[0] + 14} ${tv.sinker[1] + 6} ${tv.sinker[0]} ${tv.sinker[1] + 14} Q ${tv.sinker[0] - 14} ${tv.sinker[1] + 6} ${tv.sinker[0]} ${tv.sinker[1] - 16} Z`} fill={COLORS.hookDark} stroke={DARK} strokeWidth={4} />
      <text x={tv.sinker[0] - 30} y={tv.sinker[1] + 8} textAnchor="end" fill={tv.pop > 0 ? labelColor : COLORS.text} opacity={0.9} fontWeight={800} fontSize={22} letterSpacing={2}>
        {tv.pop > 0 ? 'TIMAH TERCABUT' : 'TIMAH'}
      </text>
      <TopFish at={tv.fish} angle={tv.fishAngle} alpha={tv.fishAlpha} />
      {tv.bite > 0 ? (
        <g stroke={COLORS.line} strokeWidth={4} strokeLinecap="round" opacity={1 - tv.bite}>
          {Array.from({length: 8}, (_, i) => {
            const a = (i * Math.PI) / 4;
            const r0 = 22 + 24 * tv.bite;
            return <line key={i} x1={tv.bait[0] + Math.cos(a) * r0} y1={tv.bait[1] + Math.sin(a) * r0} x2={tv.bait[0] + Math.cos(a) * (r0 + 16)} y2={tv.bait[1] + Math.sin(a) * (r0 + 16)} />;
          })}
        </g>
      ) : null}
      {/* run toward the beach */}
      <g opacity={tv.labels.run}>
        <line x1={tv.fish[0] + 70} y1={tv.fish[1] - 40} x2={tv.fish[0] + 70} y2={tv.fish[1] + 60} stroke={labelColor} strokeWidth={4} strokeDasharray="8 8" />
        <path d={`M ${tv.fish[0] + 58} ${tv.fish[1] + 48} L ${tv.fish[0] + 70} ${tv.fish[1] + 64} L ${tv.fish[0] + 82} ${tv.fish[1] + 48}`} fill="none" stroke={labelColor} strokeWidth={4} />
        <text x={tv.fish[0] + 94} y={tv.fish[1] + 14} fill={labelColor} fontWeight={800} fontSize={24} letterSpacing={1}>
          LARI KE PANTAI
        </text>
      </g>
      <text x={ctrl[0] - 24} y={(tv.you[1] + tv.sinker[1]) / 2 + 20} textAnchor="end" fill={labelColor} opacity={tv.labels.slack} fontWeight={800} fontSize={26} letterSpacing={1}>
        SENAR KENDOR
      </text>
      <circle cx={tv.you[0]} cy={tv.you[1]} r={12} fill={COLORS.line} stroke={DARK} strokeWidth={4} />
      <text x={tv.you[0] + 24} y={tv.you[1] + 9} fill={COLORS.text} fontWeight={800} fontSize={24} letterSpacing={2}>
        KAMU
      </text>
    </g>
  );
};

/** Mini trace used on the summary rows (synthetic, same shapes as the rounds). */
const Spark: React.FC<{kind: Kind; x: number; y: number; w: number; h: number; t: number}> = ({kind, x, y, w, h, t}) => {
  const n = 90;
  const v = (k: number) => {
    const p = k / (n - 1);
    if (kind === 'wave') return 0.45 + 0.3 * Math.pow(Math.max(0, Math.sin(p * Math.PI * 4 - 0.6)), 2);
    if (kind === 'bite') {
      const taps = [0.2, 0.26, 0.52, 0.58, 0.84].reduce((s, c) => s + Math.max(0, 1 - Math.abs(p - c) * 60), 0);
      return 0.45 + 0.06 * Math.sin(p * Math.PI * 4) + 0.3 * taps;
    }
    return p < 0.5 ? 0.5 + 0.3 * Math.max(0, 1 - Math.abs(p - 0.38) * 40) : 0.06 + 0.08 * Math.exp(-(p - 0.5) * 18) * Math.cos((p - 0.5) * 60);
  };
  const m = Math.max(2, Math.round(n * t));
  const d = Array.from({length: m}, (_, k) => `${k ? 'L' : 'M'} ${x + (w * k) / (n - 1)} ${y + h - v(k) * h}`).join(' ');
  return (
    <g>
      <rect x={x - 12} y={y - 12} width={w + 24} height={h + 24} rx={14} fill="#0B141D" stroke={KIND_COLOR[kind]} strokeOpacity={0.35} strokeWidth={2} />
      <path d={d} fill="none" stroke={KIND_COLOR[kind]} strokeWidth={3.5} strokeLinejoin="round" />
    </g>
  );
};

const ROWS: [Kind, string, string, string][] = [
  ['wave', 'IKUT IRAMA', 'Ombak. Biarkan saja.', 'Manggut pelan, lalu balik lagi'],
  ['bite', 'DI LUAR IRAMA', 'Ikan. Tunggu melengkung.', 'Ketukan kecil tapi tajam'],
  ['slack', 'TIBA-TIBA KENDOR', 'Ikan lari. Gulung cepat.', 'Joran lurus, senar kendor'],
];
const Summary: React.FC<{u: number; alpha: number}> = ({u, alpha}) => {
  if (alpha <= 0) return null;
  return (
    <g opacity={alpha} fontFamily={FONT}>
      {ROWS.map(([kind, tag, verdict, detail], i) => {
        const t0 = 24 + i * 62;
        const a = prog01(u, t0, t0 + 14);
        if (a <= 0) return null;
        const y = LAYOUT.summaryTop + i * LAYOUT.summaryStep;
        return (
          <g key={kind} opacity={a} transform={`translate(${(1 - a) * 30} 0)`}>
            <rect x={LAYOUT.marginX} y={y} width={LAYOUT.right - LAYOUT.marginX} height={LAYOUT.summaryH} rx={24} fill={CARD} stroke={KIND_COLOR[kind]} strokeOpacity={0.35} strokeWidth={2} />
            <Spark kind={kind} x={128} y={y + 64} w={230} h={122} t={prog01(u, t0, t0 + 40)} />
            <text x={400} y={y + 76} fill={KIND_COLOR[kind]} fontWeight={800} fontSize={24} letterSpacing={2}>
              {tag}
            </text>
            <text x={400} y={y + 134} fill={COLORS.text} fontWeight={800} fontSize={36}>
              {verdict}
            </text>
            <text x={400} y={y + 180} fill={COLORS.textDim} fontWeight={600} fontSize={26}>
              {detail}
            </text>
          </g>
        );
      })}
    </g>
  );
};
const prog01 = (u: number, a: number, b: number) => Math.min(1, Math.max(0, (u - a) / (b - a)));

const Intro: React.FC<{alpha: number; u: number}> = ({alpha, u}) =>
  alpha <= 0 ? null : (
    <g opacity={alpha} fontFamily={FONT}>
      <text x={540} y={640} textAnchor="middle" fill={COLORS.text} fontWeight={800} fontSize={132} letterSpacing={4}>
        3 RONDE
      </text>
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={480 + i * 60} cy={706} r={14} fill={COLORS.line} opacity={prog01(u, 20 + i * 10, 28 + i * 10)} />
      ))}
      <text x={540} y={784} textAnchor="middle" fill={COLORS.textDim} fontWeight={600} fontSize={34}>
        Tebak sebelum hitungan habis
      </text>
    </g>
  );

const Score: React.FC<{s: NonNullable<ReturnType<typeof uiState>['score']>}> = ({s}) => (
  <g fontFamily={FONT} opacity={s.alpha}>
    {[0, 1, 2, 3].map((i) => {
      const on = s.lit - 1 === i;
      const x = LAYOUT.marginX + i * 112;
      return (
        <g key={i}>
          <rect x={x} y={LAYOUT.scoreY} width={92} height={80} rx={18} fill={on ? COLORS.line : CARD} stroke={on ? DARK : COLORS.text} strokeOpacity={on ? 1 : 0.35} strokeWidth={on ? 4 : 2.5} />
          <text x={x + 46} y={LAYOUT.scoreY + 56} textAnchor="middle" fill={on ? DARK : COLORS.text} fontWeight={800} fontSize={42}>
            {i}
          </text>
        </g>
      );
    })}
    <text x={LAYOUT.marginX + 4 * 112} y={LAYOUT.scoreY + 56} fill={COLORS.textDim} fontWeight={700} fontSize={36}>
      / 3
    </text>
    <g opacity={s.comment}>
      <rect x={LAYOUT.marginX} y={LAYOUT.scoreY + 104} width={560} height={70} rx={35} fill={CARD} stroke={COLORS.line} strokeWidth={2.5} />
      <path d={`M ${LAYOUT.marginX + 30} ${LAYOUT.scoreY + 124} h 34 a 6 6 0 0 1 6 6 v 18 a 6 6 0 0 1 -6 6 h -18 l -10 9 v -9 h -6 a 6 6 0 0 1 -6 -6 v -18 a 6 6 0 0 1 6 -6 z`} fill={COLORS.line} />
      <text x={LAYOUT.marginX + 92} y={LAYOUT.scoreY + 150} fill={COLORS.text} fontWeight={700} fontSize={30}>
        Tulis skormu di komentar
      </text>
    </g>
  </g>
);

const SFX = sfxEvents();
const sfxFile = (name: string) => staticFile(`sfx/beach/${name}.mp3`);
/** Ambience + content-synced effects. Waves and bed duck under the narration. */
const SoundDesign: React.FC<{timeline: ResolvedTimeline}> = ({timeline}) => {
  const narr = timeline.audio.filter((a) => a.kind === 'narration');
  const duck = (f: number) => {
    let d = 0;
    for (const a of narr) d = Math.max(d, Math.min(1, (f - a.start + 6) / 6, (a.start + a.durationFrames + 6 - f) / 10));
    return 1 - 0.45 * Math.max(0, d);
  };
  const bedLen = 90 * 30;
  return (
    <>
      {Array.from({length: Math.ceil(timeline.durationInFrames / bedLen)}, (_, i) => (
        <Sequence key={`bed${i}`} from={i * bedLen} durationInFrames={bedLen} layout="none">
          <Audio src={sfxFile('surf_bed')} volume={(f) => 0.5 * duck(f + i * bedLen) * Math.min(1, (timeline.durationInFrames - (f + i * bedLen)) / 20)} />
        </Sequence>
      ))}
      {SFX.map((e, i) => {
        const at = outputFrameOf(timeline, e.at);
        if (at === null || at >= timeline.durationInFrames) return null;
        const base = e.file === 'wave' ? (f: number) => e.volume * duck(f + at) : e.volume;
        return (
          <Sequence key={i} from={at} durationInFrames={Math.min(110, timeline.durationInFrames - at)} layout="none">
            <Audio src={sfxFile(e.file)} volume={base} />
          </Sequence>
        );
      })}
    </>
  );
};

export const OmbakAtauIkan: React.FC<TipsProps & {sfx?: boolean}> = ({timeline, qa = false, withAudio = false, note, sfx = true}) => {
  useFonts();
  const frame = useCurrentFrame();
  const {scene, canonical: c} = locate(timeline, frame);
  const ui = uiState(c);
  const {d, slack} = ui.rig;
  const roundKind: Kind = ui.id === 'S03' || ui.id === 'S04' ? 'wave' : 'bite';
  const capT = Math.min(1, Math.max(0, (frame - scene.start) / 10));
  return (
    <div style={{position: 'absolute', inset: 0, background: COLORS.bg, fontFamily: FONT}}>
      <Beach frame={frame} canonical={c} beats={BEATS} dim={ui.dim} />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
        <g opacity={ui.charAlpha} transform={`translate(${LAYOUT.char.feet[0]} ${LAYOUT.char.feet[1]}) scale(${LAYOUT.char.scale})`}>
          <BangKojaFront pose={ui.pose} e={ui.expr} />
        </g>
        <g opacity={1 - 0.75 * Math.max(ui.summary, ui.intro, ui.endKoja)}>
          <Line d={d} slack={slack} />
          <Rod d={d} />
          <TipMarker d={d} alpha={ui.tipMarker * (1 - ui.topView)} frame={frame} />
        </g>
        <Intro alpha={ui.intro} u={ui.u} />
        <TopView c={c} alpha={ui.topView} frame={frame} />
        <Summary u={ui.u} alpha={ui.summary} />
        {ui.endKoja > 0 ? (
          <text x={540} y={720} textAnchor="middle" fill={COLORS.text} opacity={ui.endKoja} fontWeight={800} fontSize={150} letterSpacing={14}>
            KOJA
          </text>
        ) : null}
        {ui.stamp ? <StampBadge {...ui.stamp} /> : null}
        {ui.chip ? (
          <g opacity={ui.chip.alpha}>
            <rect x={LAYOUT.marginX} y={LAYOUT.chipY} width={190} height={44} rx={10} fill="rgba(199,250,92,0.12)" stroke={COLORS.line} strokeWidth={2} />
            <text x={LAYOUT.marginX + 95} y={LAYOUT.chipY + 31} textAnchor="middle" fill={COLORS.line} fontWeight={800} fontSize={23} letterSpacing={3}>
              {ui.chip.text}
            </text>
          </g>
        ) : null}
        {ui.countdown ? <Countdown {...ui.countdown} /> : null}
        {ui.buttons && ui.buttons.alpha > 0 ? <Buttons b={ui.buttons} kind={roundKind} /> : null}
        {ui.score ? <Score s={ui.score} /> : null}
        <TraceCard c={c} ui={ui} />
      </svg>
      {/* header + headline */}
      <div style={{position: 'absolute', left: LAYOUT.marginX, top: LAYOUT.brandTop, right: W - LAYOUT.right, color: COLORS.text}}>
        <div style={{fontSize: 30, fontWeight: 800, letterSpacing: 8}}>KOJA</div>
      </div>
      {ui.headline.text ? (
        <div style={{position: 'absolute', left: LAYOUT.marginX, top: LAYOUT.headlineTop, width: LAYOUT.right - LAYOUT.marginX, fontSize: LAYOUT.headlineSize, fontWeight: 800, lineHeight: 1.06, letterSpacing: -1, textShadow: '0 2px 12px rgba(0,0,0,0.5)', opacity: ui.headline.alpha, transform: `translateY(${ui.headline.dy}px)`}}>
          <Marked text={ui.headline.text} />
        </div>
      ) : null}
      {/* caption */}
      <div style={{position: 'absolute', left: LAYOUT.marginX, top: scene.id === 'END' ? LAYOUT.endCaptionTop : LAYOUT.captionTop, width: LAYOUT.captionWidth}}>
        <div style={{fontSize: LAYOUT.captionSize, fontWeight: 700, lineHeight: 1.1, opacity: capT, transform: `translateY(${(1 - capT) * 16}px)`, textShadow: '0 2px 12px rgba(0,0,0,0.6)'}}>
          <Marked text={scene.caption} />
        </div>
        {scene.id === 'END' ? <div style={{color: COLORS.textDim, fontSize: 34, fontWeight: 600, marginTop: 14, opacity: Math.min(1, Math.max(0, (frame - scene.start - 12) / 12))}}>{END_CTA}</div> : null}
      </div>
      {withAudio ? <AudioTracks timeline={timeline} /> : null}
      {sfx ? <SoundDesign timeline={timeline} /> : null}
      {qa ? <TipsQA scene={scene} frame={frame} canonical={c} zoom={1} note={note} /> : null}
    </div>
  );
};
