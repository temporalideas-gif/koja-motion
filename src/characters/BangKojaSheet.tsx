// Still: "Bang Koja" character sheet (concept v2) — views, poses, expressions, style rules.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS, FONT} from '../theme';
import {BangKojaFishing, BangKojaFront, Expression, HeadFront} from './BangKoja';
import {useFonts} from '../tips/TipsShell';

const label = (text: string, x: number, y: number) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={26} fill={COLORS.textDim}>
    {text}
  </text>
);

const EXPR: [Expression, string][] = [
  ['happy', 'senang'],
  ['talk', 'menjelaskan'],
  ['surprised', 'kaget'],
  ['think', 'berpikir'],
  ['proud', 'bangga'],
];

const SWATCH: [string, string][] = [
  ['#C7FA5C', 'lime'],
  ['#2E4562', 'jaket'],
  ['#F3F1EA', 'off-white'],
  ['#C5CBD3', 'silver'],
  ['#C98E5F', 'kulit'],
  ['#070D14', 'garis'],
];

export const BangKojaSheet: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 42%, ${COLORS.bgInner} 0%, ${COLORS.bg} 62%)`, fontFamily: FONT}}>
      <div style={{position: 'absolute', left: 72, top: 64, color: COLORS.text}}>
        <div style={{fontSize: 30, fontWeight: 800, letterSpacing: 8}}>KOJA</div>
        <div style={{fontSize: 60, fontWeight: 800, marginTop: 8}}>Bang Koja</div>
        <div style={{fontSize: 30, fontWeight: 600, color: COLORS.textDim, marginTop: 4}}>Karakter gaya KOJA · konsep v3 · terinspirasi owner KOJA</div>
      </div>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        {/* Row 1: front idle, front pointing, side fishing */}
        <g transform="translate(170 800) scale(0.95)"><BangKojaFront pose="idle" /></g>
        <g transform="translate(450 800) scale(0.95)"><BangKojaFront pose="point" /></g>
        <g transform="translate(690 800) scale(0.95)"><BangKojaFishing lineTo={[360, 10]} /></g>
        {label('depan · diam', 170, 850)}
        {label('menjelaskan', 450, 850)}
        {label('samping · memancing', 760, 850)}
        <line x1={72} y1={890} x2={1008} y2={890} stroke={COLORS.text} strokeOpacity={0.08} strokeWidth={2} />
        {/* Row 2: expressions */}
        {EXPR.map(([e, name], i) => (
          <g key={e}>
            <HeadFront cx={140 + i * 200} cy={1030} R={62} e={e} />
            {label(name, 140 + i * 200, 1150)}
          </g>
        ))}
        <line x1={72} y1={1190} x2={1008} y2={1190} stroke={COLORS.text} strokeOpacity={0.08} strokeWidth={2} />
        {/* Row 3: more poses */}
        <g transform="translate(180 1690) scale(0.95)"><BangKojaFront pose="fish" /></g>
        <g transform="translate(470 1690) scale(0.95)"><BangKojaFront pose="thumbs" /></g>
        {label('pamer tangkapan', 180, 1740)}
        {label('jempol', 470, 1740)}
        {/* style rules */}
        <g fontFamily={FONT}>
          <text x={690} y={1290} fontWeight={800} fontSize={30} fill={COLORS.text}>Aturan gaya</text>
          {['Bentuk geometris rata', 'Tangan & kaki penuh,', '  bukan garis', 'Garis luar gelap 6 px', '  (sama dengan senar)', 'Tanpa gradasi', 'Rambut poni & kacamata', '  (ciri owner KOJA)', 'Penanda: resleting lime'].map((t, i) => (
            <text key={i} x={690} y={1336 + i * 36} fontWeight={600} fontSize={25} fill={COLORS.textDim}>{t}</text>
          ))}
          {SWATCH.map(([c, n], i) => (
            <g key={n} transform={`translate(${690 + (i % 3) * 110} ${1650 + Math.floor(i / 3) * 90})`}>
              <rect width={44} height={44} rx={8} fill={c} stroke={COLORS.text} strokeOpacity={0.3} strokeWidth={2} />
              <text y={70} fontWeight={600} fontSize={22} fill={COLORS.textDim}>{n}</text>
            </g>
          ))}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
