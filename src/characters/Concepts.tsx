// KOJA character concepts (draft for selection). Original flat-vector designs in the KOJA palette,
// built from simple primitives so they can be rigged later (arm angles, expressions).
// Origin (0,0) = ground point under the character; height ≈ 420 units.
import React from 'react';
import {COLORS} from '../theme';

export type Pose = 'idle' | 'point';
const O = COLORS.outline; // #070D14
const SILVER = COLORS.hook;
const SILVER_DARK = COLORS.hookDark;
const LIME = COLORS.line;
const LIME_DARK = '#8DB83A';
const WHITE = COLORS.text;
const NAVY_DEEP = '#1B2836';
const SKIN = '#C98E5F';
const OW = 6; // outline width

const Eyes: React.FC<{x: number; y: number; gap: number; r?: number; look?: number}> = ({x, y, gap, r = 13, look = 2}) => (
  <g>
    {[-1, 1].map((s) => (
      <g key={s}>
        <ellipse cx={x + (s * gap) / 2} cy={y} rx={r} ry={r * 1.18} fill={WHITE} stroke={O} strokeWidth={4} />
        <circle cx={x + (s * gap) / 2 + look} cy={y + 2} r={r * 0.52} fill={O} />
        <circle cx={x + (s * gap) / 2 + look + 2} cy={y - 2} r={r * 0.17} fill={WHITE} />
      </g>
    ))}
  </g>
);
const Smile: React.FC<{x: number; y: number; w: number; open?: boolean}> = ({x, y, w, open}) =>
  open ? (
    <path d={`M ${x - w / 2} ${y} Q ${x} ${y + w * 0.75} ${x + w / 2} ${y} Z`} fill={O} stroke={O} strokeWidth={4} strokeLinejoin="round" />
  ) : (
    <path d={`M ${x - w / 2} ${y} Q ${x} ${y + w * 0.55} ${x + w / 2} ${y}`} fill="none" stroke={O} strokeWidth={6} strokeLinecap="round" />
  );

/** Thin arm (two segments) ending in a round hand; angles in degrees (0 = right, -90 = up). */
const Arm: React.FC<{x: number; y: number; a1: number; a2: number; len: number; color: string; width: number; hand: string; handR: number; finger?: boolean}> = ({x, y, a1, a2, len, color, width, hand, handR, finger}) => {
  const r = Math.PI / 180;
  const ex = x + Math.cos(a1 * r) * len;
  const ey = y + Math.sin(a1 * r) * len;
  const hx = ex + Math.cos(a2 * r) * len;
  const hy = ey + Math.sin(a2 * r) * len;
  const d = `M ${x} ${y} L ${ex} ${ey} L ${hx} ${hy}`;
  const fx = hx + Math.cos(a2 * r) * handR * 1.5;
  const fy = hy + Math.sin(a2 * r) * handR * 1.5;
  return (
    <g strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={d} stroke={O} strokeWidth={width + OW * 2} />
      <path d={d} stroke={color} strokeWidth={width} />
      {finger ? (
        <>
          <path d={`M ${hx} ${hy} L ${fx} ${fy}`} stroke={O} strokeWidth={handR * 0.7 + OW * 2} />
          <path d={`M ${hx} ${hy} L ${fx} ${fy}`} stroke={hand} strokeWidth={handR * 0.7} />
        </>
      ) : null}
      <circle cx={hx} cy={hy} r={handR} fill={hand} stroke={O} strokeWidth={OW} />
    </g>
  );
};

// ---------------------------------------------------------------------------------------------
// A · "Si Kail": a chunky silver hook with a face; the lime line is tied through its eye like a scarf.
export const HookBuddy: React.FC<{pose: Pose}> = ({pose}) => {
  const W = 92; // wire thickness
  const body = 'M 0 -330 L 0 -150 A 78 78 0 0 0 156 -150 L 156 -205';
  return (
    <g>
      {/* lime line through the eye, trailing like a scarf */}
      <path d="M -40 -398 C -80 -420 -120 -380 -150 -330 C -170 -295 -200 -290 -230 -300" fill="none" stroke={O} strokeWidth={13 + 8} strokeLinecap="round" />
      <path d="M -40 -398 C -80 -420 -120 -380 -150 -330 C -170 -295 -200 -290 -230 -300" fill="none" stroke={LIME} strokeWidth={13} strokeLinecap="round" />
      {/* hook body */}
      <path d={body} fill="none" stroke={O} strokeWidth={W + OW * 2} strokeLinecap="round" strokeLinejoin="round" />
      <path d={body} fill="none" stroke={SILVER} strokeWidth={W} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M -30 -300 L -30 -160" fill="none" stroke="#E4E8EC" strokeWidth={10} strokeLinecap="round" opacity={0.8} />
      {/* point + barb */}
      <path d={`M 122 -205 L 156 -276 L 190 -205 Z`} fill={SILVER} stroke={O} strokeWidth={OW} strokeLinejoin="round" />
      <path d={`M 126 -226 L 104 -196 L 134 -212 Z`} fill={SILVER_DARK} stroke={O} strokeWidth={4} strokeLinejoin="round" />
      {/* eye ring (head top) */}
      <circle cx={0} cy={-395} r={40} fill="none" stroke={O} strokeWidth={28 + OW * 2} />
      <circle cx={0} cy={-395} r={40} fill="none" stroke={SILVER} strokeWidth={28} />
      {/* face */}
      <Eyes x={0} y={-282} gap={44} r={15} />
      <Smile x={0} y={-238} w={36} open={pose === 'point'} />
      <ellipse cx={-34} cy={-246} rx={9} ry={5} fill="#E9A3A3" opacity={0.6} />
      <ellipse cx={34} cy={-246} rx={9} ry={5} fill="#E9A3A3" opacity={0.6} />
      {/* arms */}
      <Arm x={-44} y={-210} a1={150} a2={110} len={48} color={SILVER_DARK} width={10} hand={SILVER} handR={14} />
      {pose === 'point' ? (
        <Arm x={44} y={-222} a1={-35} a2={-70} len={52} color={SILVER_DARK} width={10} hand={SILVER} handR={14} finger />
      ) : (
        <Arm x={44} y={-210} a1={30} a2={70} len={48} color={SILVER_DARK} width={10} hand={SILVER} handR={14} />
      )}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------
// B · "Bang Koja": a friendly angler, lime fishing vest over an off-white shirt, dark cap with lime brim.
export const Angler: React.FC<{pose: Pose}> = ({pose}) => (
  <g>
    {/* legs */}
    {[-26, 26].map((x) => (
      <g key={x}>
        <rect x={x - 19} y={-130} width={38} height={118} rx={14} fill={NAVY_DEEP} stroke={O} strokeWidth={OW} />
        <path d={`M ${x - 24} -6 Q ${x - 24} -28 ${x} -28 Q ${x + 30} -28 ${x + 34} -6 Z`} fill={O} />
      </g>
    ))}
    {/* back arm */}
    <Arm x={-62} y={-236} a1={115} a2={95} len={56} color={WHITE} width={26} hand={SKIN} handR={16} />
    {/* torso: shirt + vest */}
    <rect x={-70} y={-262} width={140} height={150} rx={34} fill={WHITE} stroke={O} strokeWidth={OW} />
    <path d="M -70 -228 Q -70 -262 -36 -262 L -14 -262 L -14 -112 L -70 -112 Z" fill={LIME} stroke={O} strokeWidth={OW} strokeLinejoin="round" />
    <path d="M 70 -228 Q 70 -262 36 -262 L 14 -262 L 14 -112 L 70 -112 Z" fill={LIME} stroke={O} strokeWidth={OW} strokeLinejoin="round" />
    <rect x={-58} y={-196} width={34} height={28} rx={5} fill={LIME_DARK} stroke={O} strokeWidth={4} />
    <rect x={24} y={-196} width={34} height={28} rx={5} fill={LIME_DARK} stroke={O} strokeWidth={4} />
    {/* head */}
    <rect x={-14} y={-282} width={28} height={26} fill={SKIN} stroke={O} strokeWidth={OW} />
    <circle cx={0} cy={-338} r={66} fill={SKIN} stroke={O} strokeWidth={OW} />
    {/* cap */}
    <path d="M -64 -350 Q -62 -420 0 -420 Q 62 -420 64 -350 Z" fill={NAVY_DEEP} stroke={O} strokeWidth={OW} strokeLinejoin="round" />
    <path d="M 20 -356 L 112 -350 Q 118 -340 104 -336 L 20 -340 Z" fill={LIME} stroke={O} strokeWidth={OW} strokeLinejoin="round" />
    <text x={-22} y={-366} fontFamily="Inter, Arial, sans-serif" fontWeight={800} fontSize={34} fill={LIME}>K</text>
    {/* face */}
    <path d="M -34 -318 q 10 -8 20 0 M 14 -318 q 10 -8 20 0" fill="none" stroke={O} strokeWidth={5} strokeLinecap="round" />
    <circle cx={-24} cy={-304} r={7} fill={O} />
    <circle cx={24} cy={-304} r={7} fill={O} />
    <Smile x={2} y={-284} w={34} open={pose === 'point'} />
    {/* front arm */}
    {pose === 'point' ? (
      <Arm x={62} y={-236} a1={-30} a2={-62} len={58} color={WHITE} width={26} hand={SKIN} handR={16} finger />
    ) : (
      <Arm x={62} y={-236} a1={65} a2={85} len={56} color={WHITE} width={26} hand={SKIN} handR={16} />
    )}
  </g>
);

// ---------------------------------------------------------------------------------------------
// C · "Si Gulung": a line spool; the body is lime line wound on a silver spool, the free end curls up.
export const Spool: React.FC<{pose: Pose}> = ({pose}) => (
  <g>
    {/* legs */}
    {[-36, 36].map((x) => (
      <g key={x}>
        <path d={`M ${x} -70 L ${x} -18`} stroke={O} strokeWidth={14} strokeLinecap="round" />
        <ellipse cx={x + (x > 0 ? 8 : -8)} cy={-12} rx={24} ry={12} fill={SILVER} stroke={O} strokeWidth={OW} />
      </g>
    ))}
    {/* free line end curling up (antenna) */}
    <path d="M 80 -330 C 120 -360 130 -420 90 -432 C 60 -440 54 -404 80 -398" fill="none" stroke={O} strokeWidth={21} strokeLinecap="round" />
    <path d="M 80 -330 C 120 -360 130 -420 90 -432 C 60 -440 54 -404 80 -398" fill="none" stroke={LIME} strokeWidth={13} strokeLinecap="round" />
    {/* arms (behind flanges) */}
    <Arm x={-96} y={-200} a1={160} a2={115} len={46} color={O} width={8} hand={SILVER} handR={15} />
    {pose === 'point' ? (
      <Arm x={96} y={-214} a1={-25} a2={-62} len={50} color={O} width={8} hand={SILVER} handR={15} finger />
    ) : (
      <Arm x={96} y={-200} a1={20} a2={65} len={46} color={O} width={8} hand={SILVER} handR={15} />
    )}
    {/* wound line body */}
    <rect x={-100} y={-318} width={200} height={238} rx={18} fill={LIME} stroke={O} strokeWidth={OW} />
    {Array.from({length: 9}, (_, i) => (
      <path key={i} d={`M -96 ${-300 + i * 25} Q 0 ${-292 + i * 25} 96 ${-300 + i * 25}`} fill="none" stroke={LIME_DARK} strokeWidth={4} opacity={0.75} />
    ))}
    {/* flanges */}
    <rect x={-128} y={-352} width={256} height={40} rx={14} fill={SILVER} stroke={O} strokeWidth={OW} />
    <rect x={-128} y={-88} width={256} height={40} rx={14} fill={SILVER} stroke={O} strokeWidth={OW} />
    <rect x={-112} y={-344} width={120} height={10} rx={5} fill="#E4E8EC" opacity={0.8} />
    {/* face on a clean band */}
    <rect x={-70} y={-262} width={140} height={110} rx={40} fill={WHITE} stroke={O} strokeWidth={OW} />
    <Eyes x={0} y={-222} gap={50} r={14} />
    <Smile x={0} y={-182} w={34} open={pose === 'point'} />
  </g>
);
