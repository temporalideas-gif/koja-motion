// "Bang Koja": KOJA's human character (concept v3, for approval), a stylised take on the KOJA owner:
// messy dark hair with a fringe, thin silver round-hex glasses, dark puffer jacket (lime zip + collar lining).
// KOJA style rules: flat geometric shapes, full rounded limbs (no stick limbs), one dark outline
// (#070D14, 6 px, the same outline as the fishing line), flat fills without gradients, KOJA palette
// (navy, lime, silver, off-white) + one warm skin tone; ≈ 3.8 heads tall; lime cap brim + lime vest
// (jacket zip, collar lining, chest text) are the identity marks. Origin (0,0) = ground point under the character.
import React from 'react';
import {COLORS} from '../theme';

export type Expression = 'happy' | 'talk' | 'surprised' | 'think' | 'proud';
export type FrontPose = 'idle' | 'point' | 'thumbs' | 'surprised' | 'fish';

const O = COLORS.outline;
const OW = 6;
const LIME = COLORS.line;
const WHITE = COLORS.text;
const SILVER = COLORS.hook;
const SKIN = '#C98E5F';
const SKIN_DARK = '#A8714A';
const HAIR = '#141C26';
const ROD = '#3A4756';
const JACKET = '#2E4562';
const JACKET_DARK = '#22354C';
const PANTS = '#A2937B';
const GLASS = '#D9DEE5';
const r = Math.PI / 180;

/** Thick limb: two capsules (outline + fill) ending in a hand. Angles in degrees (0 = right, 90 = down). */
const Limb: React.FC<{x: number; y: number; a1: number; a2: number; l1: number; l2: number; w: number; fill: string; hand?: 'round' | 'point' | 'thumb' | 'none'; handFill?: string}> = ({x, y, a1, a2, l1, l2, w, fill, hand = 'round', handFill = SKIN}) => {
  const ex = x + Math.cos(a1 * r) * l1;
  const ey = y + Math.sin(a1 * r) * l1;
  const hx = ex + Math.cos(a2 * r) * l2;
  const hy = ey + Math.sin(a2 * r) * l2;
  const d = `M ${x} ${y} L ${ex} ${ey} L ${hx} ${hy}`;
  const hr = w * 0.62;
  const fx = hx + Math.cos(a2 * r) * hr * 1.7;
  const fy = hy + Math.sin(a2 * r) * hr * 1.7;
  const tx = hx + Math.cos((a2 - 90) * r) * hr * 1.6;
  const ty = hy + Math.sin((a2 - 90) * r) * hr * 1.6;
  return (
    <g strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={d} stroke={O} strokeWidth={w + OW * 2} />
      <path d={d} stroke={fill} strokeWidth={w} />
      {hand === 'point' ? (
        <>
          <path d={`M ${hx} ${hy} L ${fx} ${fy}`} stroke={O} strokeWidth={hr * 0.75 + OW * 2} />
          <path d={`M ${hx} ${hy} L ${fx} ${fy}`} stroke={handFill} strokeWidth={hr * 0.75} />
        </>
      ) : null}
      {hand === 'thumb' ? (
        <>
          <path d={`M ${hx} ${hy} L ${tx} ${ty}`} stroke={O} strokeWidth={hr * 0.8 + OW * 2} />
          <path d={`M ${hx} ${hy} L ${tx} ${ty}`} stroke={handFill} strokeWidth={hr * 0.8} />
        </>
      ) : null}
      {hand !== 'none' ? <circle cx={hx} cy={hy} r={hr} fill={handFill} stroke={O} strokeWidth={OW} /> : null}
    </g>
  );
};

/** Face features for a head centred at (cx, cy) with radius R, facing the viewer. */
export const Face: React.FC<{cx: number; cy: number; R: number; e: Expression}> = ({cx, cy, R, e}) => {
  const ex = R * 0.36;
  const ey = cy + R * 0.12;
  const eyeR = e === 'surprised' ? R * 0.13 : R * 0.105;
  const brow = (s: number) => {
    const lift = e === 'surprised' ? -R * 0.12 : e === 'think' && s > 0 ? -R * 0.1 : 0;
    const tilt = e === 'think' && s < 0 ? R * 0.04 : 0;
    const x0 = cx + s * ex - R * 0.17;
    const x1 = cx + s * ex + R * 0.17;
    const y = ey - R * 0.4 + lift;
    return <path key={s} d={`M ${x0} ${y + (s < 0 ? tilt : 0)} Q ${(x0 + x1) / 2} ${y - R * 0.08} ${x1} ${y + (s > 0 ? tilt : 0)}`} fill="none" stroke={HAIR} strokeWidth={R * 0.09} strokeLinecap="round" />;
  };
  const eyes =
    e === 'proud'
      ? [-1, 1].map((s) => <path key={s} d={`M ${cx + s * ex - R * 0.11} ${ey + R * 0.03} Q ${cx + s * ex} ${ey - R * 0.12} ${cx + s * ex + R * 0.11} ${ey + R * 0.03}`} fill="none" stroke={O} strokeWidth={R * 0.08} strokeLinecap="round" />)
      : [-1, 1].map((s) => {
          const look = e === 'think' ? [R * 0.03, -R * 0.05] : [0, 0];
          return (
            <g key={s}>
              <circle cx={cx + s * ex + look[0]} cy={ey + look[1]} r={eyeR} fill={O} />
              <circle cx={cx + s * ex + look[0] + eyeR * 0.35} cy={ey + look[1] - eyeR * 0.35} r={eyeR * 0.32} fill={WHITE} />
            </g>
          );
        });
  const my = cy + R * 0.5;
  const mouth =
    e === 'talk' || e === 'proud' ? (
      <path d={`M ${cx - R * 0.26} ${my - R * 0.04} Q ${cx} ${my + R * 0.34} ${cx + R * 0.26} ${my - R * 0.04} Z`} fill="#6B2B2B" stroke={O} strokeWidth={R * 0.06} strokeLinejoin="round" />
    ) : e === 'surprised' ? (
      <ellipse cx={cx} cy={my + R * 0.06} rx={R * 0.11} ry={R * 0.15} fill="#6B2B2B" stroke={O} strokeWidth={R * 0.06} />
    ) : e === 'think' ? (
      <path d={`M ${cx - R * 0.12} ${my + R * 0.06} Q ${cx + R * 0.06} ${my} ${cx + R * 0.2} ${my + R * 0.03}`} fill="none" stroke={O} strokeWidth={R * 0.08} strokeLinecap="round" />
    ) : (
      <path d={`M ${cx - R * 0.22} ${my} Q ${cx} ${my + R * 0.22} ${cx + R * 0.22} ${my}`} fill="none" stroke={O} strokeWidth={R * 0.08} strokeLinecap="round" />
    );
  return (
    <g>
      {[-1, 1].map(brow)}
      {eyes}
      <path d={`M ${cx} ${ey + R * 0.08} q ${R * 0.06} ${R * 0.12} 0 ${R * 0.16}`} fill="none" stroke={SKIN_DARK} strokeWidth={R * 0.06} strokeLinecap="round" />
      {mouth}
    </g>
  );
};

/** Glasses: thin silver rounded-hex lenses, bridge and temples. */
const Glasses: React.FC<{cx: number; ey: number; R: number}> = ({cx, ey, R}) => {
  const lr = R * 0.235;
  const lens = (x: number) =>
    Array.from({length: 6}, (_, i) => {
      const a = (i * 60 + 30) * r;
      return `${i ? 'L' : 'M'} ${x + Math.cos(a) * lr * 1.05} ${ey + Math.sin(a) * lr * 0.95}`;
    }).join(' ') + ' Z';
  return (
    <g fill="none" strokeLinejoin="round" strokeLinecap="round">
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={lens(cx + s * R * 0.36)} fill={GLASS} fillOpacity={0.14} stroke={GLASS} strokeWidth={R * 0.055} />
          <path d={`M ${cx + s * (R * 0.36 + lr)} ${ey - R * 0.06} L ${cx + s * R * 0.9} ${ey - R * 0.1}`} stroke={GLASS} strokeWidth={R * 0.05} />
        </g>
      ))}
      <path d={`M ${cx - R * 0.1} ${ey - R * 0.08} Q ${cx} ${ey - R * 0.16} ${cx + R * 0.1} ${ey - R * 0.08}`} stroke={GLASS} strokeWidth={R * 0.05} />
    </g>
  );
};

/** Messy hair with a jagged fringe (front view). */
const hairFront = (cx: number, cy: number, R: number) =>
  [
    `M ${cx - R * 0.95} ${cy + R * 0.05}`,
    `Q ${cx - R * 1.12} ${cy - R * 0.95} ${cx - R * 0.45} ${cy - R * 1.12}`,
    `L ${cx - R * 0.3} ${cy - R * 1.2} L ${cx - R * 0.1} ${cy - R * 1.12}`,
    `L ${cx + R * 0.1} ${cy - R * 1.22} L ${cx + R * 0.3} ${cy - R * 1.12}`,
    `Q ${cx + R * 1.12} ${cy - R * 1.0} ${cx + R * 0.95} ${cy + R * 0.02}`,
    `L ${cx + R * 0.84} ${cy - R * 0.2} L ${cx + R * 0.64} ${cy - R * 0.4} L ${cx + R * 0.46} ${cy - R * 0.3}`,
    `L ${cx + R * 0.26} ${cy - R * 0.5} L ${cx + R * 0.04} ${cy - R * 0.32} L ${cx - R * 0.2} ${cy - R * 0.52}`,
    `L ${cx - R * 0.42} ${cy - R * 0.34} L ${cx - R * 0.64} ${cy - R * 0.5} L ${cx - R * 0.84} ${cy - R * 0.18} Z`,
  ].join(' ');

/** Head, front view: hair + fringe + glasses. */
export const HeadFront: React.FC<{cx: number; cy: number; R: number; e: Expression}> = ({cx, cy, R, e}) => (
  <g>
    {[-1, 1].map((s) => (
      <ellipse key={s} cx={cx + s * R * 0.9} cy={cy + R * 0.16} rx={R * 0.16} ry={R * 0.22} fill={SKIN} stroke={O} strokeWidth={OW} />
    ))}
    <ellipse cx={cx} cy={cy + R * 0.04} rx={R * 0.9} ry={R * 1.02} fill={SKIN} stroke={O} strokeWidth={OW} />
    <path d={hairFront(cx, cy, R)} fill={HAIR} stroke={O} strokeWidth={OW} strokeLinejoin="round" />
    <Face cx={cx} cy={cy + R * 0.06} R={R} e={e} />
    <Glasses cx={cx} ey={cy + R * 0.18} R={R} />
  </g>
);

/** Silver fish (generic, original shape) centred at (x, y), facing left. */
export const Fish: React.FC<{x: number; y: number; L: number}> = ({x, y, L}) => {
  const h = L * 0.5;
  return (
    <g strokeLinejoin="round">
      <path d={`M ${x + L * 0.36} ${y} L ${x + L * 0.56} ${y - h * 0.55} Q ${x + L * 0.5} ${y} ${x + L * 0.56} ${y + h * 0.55} Z`} fill={COLORS.hookDark} stroke={O} strokeWidth={OW} />
      <path d={`M ${x - L * 0.1} ${y - h * 0.48} Q ${x + L * 0.06} ${y - h * 0.82} ${x + L * 0.18} ${y - h * 0.42} Z`} fill={COLORS.hookDark} stroke={O} strokeWidth={OW} />
      <path d={`M ${x - L * 0.46} ${y} Q ${x - L * 0.2} ${y - h * 0.62} ${x + L * 0.38} ${y} Q ${x - L * 0.2} ${y + h * 0.62} ${x - L * 0.46} ${y} Z`} fill={SILVER} stroke={O} strokeWidth={OW} />
      <path d={`M ${x - L * 0.24} ${y - h * 0.28} Q ${x - L * 0.18} ${y} ${x - L * 0.24} ${y + h * 0.28}`} fill="none" stroke={COLORS.hookDark} strokeWidth={4} />
      <circle cx={x - L * 0.34} cy={y - h * 0.08} r={L * 0.03} fill={O} />
      <path d={`M ${x - L * 0.14} ${y + h * 0.1} L ${x + L * 0.3} ${y + h * 0.04}`} stroke={GLASS} strokeWidth={4} strokeLinecap="round" opacity={0.7} />
    </g>
  );
};

/** Puffer jacket torso (front): quilting lines, lime zip, collar with lime lining, KOJA text. */
const JacketFront: React.FC = () => (
  <g strokeLinejoin="round">
    <rect x={-76} y={-284} width={152} height={156} rx={38} fill={JACKET} stroke={O} strokeWidth={OW} />
    {[-238, -196, -156].map((y) => (
      <path key={y} d={`M -70 ${y} Q 0 ${y + 10} 70 ${y}`} fill="none" stroke={JACKET_DARK} strokeWidth={5} />
    ))}
    <path d="M 0 -280 L 0 -132" stroke={LIME} strokeWidth={6} />
    <rect x={-6} y={-262} width={12} height={20} rx={4} fill={LIME} stroke={O} strokeWidth={3} />
    <text x={-40} y={-246} textAnchor="middle" fontFamily="Inter, Arial, sans-serif" fontWeight={800} fontSize={17} letterSpacing={2} fill={LIME}>KOJA</text>
    <path d="M -40 -300 L -40 -274 Q 0 -262 40 -274 L 40 -300 Q 0 -288 -40 -300 Z" fill={LIME} stroke={O} strokeWidth={OW} />
    <path d="M -46 -300 L -40 -270 L -8 -264 L -6 -280 Z M 46 -300 L 40 -270 L 8 -264 L 6 -280 Z" fill={JACKET} stroke={O} strokeWidth={OW} />
  </g>
);

export const BangKojaFront: React.FC<{pose: FrontPose; e?: Expression}> = ({pose, e}) => {
  const exp: Expression = e ?? (pose === 'point' ? 'talk' : pose === 'thumbs' || pose === 'fish' ? 'proud' : pose === 'surprised' ? 'surprised' : 'happy');
  const R = 62;
  if (pose === 'fish') {
    return (
      <g>
        {[-26, 26].map((x) => (
          <g key={x}>
            <rect x={x - 21} y={-152} width={42} height={140} rx={18} fill={PANTS} stroke={O} strokeWidth={OW} />
            <path d={`M ${x - 26} -2 Q ${x - 28} -30 ${x} -30 Q ${x + 34} -30 ${x + 36} -2 Z`} fill={O} />
          </g>
        ))}
        <JacketFront />
        <rect x={-15} y={-300} width={30} height={14} fill={SKIN} />
        <HeadFront cx={0} cy={-358} R={R} e={exp} />
        <Limb x={-60} y={-252} a1={110} a2={160} l1={36} l2={34} w={30} fill={JACKET} hand="none" />
        <Limb x={60} y={-252} a1={70} a2={20} l1={36} l2={34} w={30} fill={JACKET} hand="none" />
        <Fish x={0} y={-200} L={250} />
        <circle cx={-104} cy={-207} r={19} fill={SKIN} stroke={O} strokeWidth={OW} />
        <circle cx={104} cy={-207} r={19} fill={SKIN} stroke={O} strokeWidth={OW} />
      </g>
    );
  }
  const frontArm =
    pose === 'point' ? {a1: -40, a2: -75, hand: 'point' as const} : pose === 'thumbs' ? {a1: 80, a2: -40, hand: 'thumb' as const} : pose === 'surprised' ? {a1: -30, a2: -95, hand: 'round' as const} : {a1: 72, a2: 88, hand: 'round' as const};
  const backArm = pose === 'surprised' ? {a1: -150, a2: -85} : {a1: 108, a2: 94};
  return (
    <g>
      {/* legs + shoes */}
      {[-26, 26].map((x) => (
        <g key={x}>
          <rect x={x - 21} y={-152} width={42} height={140} rx={18} fill={PANTS} stroke={O} strokeWidth={OW} />
          <path d={`M ${x - 26} -2 Q ${x - 28} -30 ${x} -30 Q ${x + 34} -30 ${x + 36} -2 Z`} fill={O} />
        </g>
      ))}
      <Limb x={-62} y={-250} a1={backArm.a1} a2={backArm.a2} l1={54} l2={52} w={30} fill={JACKET} />
      <JacketFront />
      <rect x={-15} y={-300} width={30} height={14} fill={SKIN} />
      <HeadFront cx={0} cy={-358} R={R} e={exp} />
      <Limb x={62} y={-250} a1={frontArm.a1} a2={frontArm.a2} l1={54} l2={52} w={30} fill={JACKET} hand={frontArm.hand} />
    </g>
  );
};

/** Side view (facing right) holding a rod, line running from the rod tip. */
export const BangKojaFishing: React.FC<{lineTo?: [number, number] | null; surprised?: boolean; rodTip?: [number, number]}> = ({lineTo = [330, 40], surprised = false, rodTip = [340, -500]}) => {
  const hx = 70;
  const hy = -214;
  const tip = rodTip;
  return (
    <g>
      {/* back leg, front leg */}
      <rect x={-34} y={-152} width={44} height={140} rx={18} fill={PANTS} stroke={O} strokeWidth={OW} transform="rotate(-6 -12 -150)" />
      <path d="M -46 -2 Q -48 -30 -20 -30 Q 16 -30 18 -2 Z" fill={O} />
      <rect x={-4} y={-152} width={44} height={140} rx={18} fill={PANTS} stroke={O} strokeWidth={OW} transform="rotate(5 18 -150)" />
      <path d="M 4 -2 Q 2 -30 30 -30 Q 66 -30 68 -2 Z" fill={O} />
      {/* back arm to the rod */}
      <Limb x={-10} y={-250} a1={70} a2={-15} l1={50} l2={62} w={30} fill={JACKET_DARK} handFill={SKIN} />
      {/* torso side: puffer jacket, lime zip at the front edge */}
      <rect x={-54} y={-284} width={114} height={156} rx={36} fill={JACKET} stroke={O} strokeWidth={OW} />
      {[-238, -196, -156].map((y) => (
        <path key={y} d={`M -48 ${y} Q 4 ${y + 8} 54 ${y}`} fill="none" stroke={JACKET_DARK} strokeWidth={5} />
      ))}
      <path d="M 52 -270 L 52 -134" stroke={LIME} strokeWidth={6} />
      <path d="M -20 -302 L -24 -272 Q 20 -262 46 -276 L 44 -302 Z" fill={JACKET} stroke={O} strokeWidth={OW} strokeLinejoin="round" />
      <path d="M 30 -300 L 44 -300 L 46 -278 L 32 -276 Z" fill={LIME} />
      {/* rod + reel */}
      <path d={`M ${hx - 60} ${hy + 40} L ${tip[0]} ${tip[1]}`} stroke={O} strokeWidth={14} strokeLinecap="round" />
      <path d={`M ${hx - 60} ${hy + 40} L ${tip[0]} ${tip[1]}`} stroke={ROD} strokeWidth={8} strokeLinecap="round" />
      <path d={`M ${hx - 60} ${hy + 40} L ${hx + 10} ${hy - 30}`} stroke="#B9875A" strokeWidth={10} strokeLinecap="round" />
      <circle cx={hx + 18} cy={hy + 10} r={18} fill={SILVER} stroke={O} strokeWidth={OW} />
      <circle cx={hx + 18} cy={hy + 10} r={6} fill={COLORS.hookDark} />
      {/* line (KOJA lime) */}
      {lineTo ? <path d={`M ${tip[0]} ${tip[1]} Q ${tip[0] + 10} ${(tip[1] + lineTo[1]) / 2} ${lineTo[0]} ${lineTo[1]}`} fill="none" stroke={LIME} strokeWidth={3.5} /> : null}
      {/* neck + head (profile, facing right) */}
      <rect x={-6} y={-300} width={28} height={14} fill={SKIN} />
      <g>
        <ellipse cx={8} cy={-354} rx={58} ry={64} fill={SKIN} stroke={O} strokeWidth={OW} />
        <path d="M 60 -350 q 16 8 2 22" fill={SKIN} stroke={O} strokeWidth={OW} strokeLinejoin="round" />
        <ellipse cx={-14} cy={-344} rx={10} ry={14} fill={SKIN} stroke={O} strokeWidth={OW} />
        <path d="M -52 -330 Q -66 -400 -20 -424 L -12 -432 L 2 -424 L 16 -432 L 30 -420 Q 66 -410 70 -380 L 58 -386 L 50 -368 L 36 -384 L 22 -366 L 12 -384 Q -6 -376 -20 -360 Q -28 -340 -40 -326 Z" fill={HAIR} stroke={O} strokeWidth={OW} strokeLinejoin="round" />
        <path d="M 30 -368 q 10 -6 22 -2" fill="none" stroke={HAIR} strokeWidth={6} strokeLinecap="round" />
        <circle cx={40} cy={-344} r={6} fill={O} />
        <path d="M 22 -350 L 32 -338 L 48 -336 L 56 -348 L 48 -360 L 30 -362 Z" fill={GLASS} fillOpacity={0.14} stroke={GLASS} strokeWidth={3.5} strokeLinejoin="round" />
        <path d="M 22 -352 L -10 -356" stroke={GLASS} strokeWidth={3.2} strokeLinecap="round" />
        {surprised ? (
          <ellipse cx={48} cy={-316} rx={7} ry={10} fill="#6B2B2B" stroke={O} strokeWidth={4} />
        ) : (
          <path d="M 38 -318 Q 48 -312 56 -320" fill="none" stroke={O} strokeWidth={5} strokeLinecap="round" />
        )}
      </g>
      {/* front arm to the rod */}
      <Limb x={20} y={-252} a1={65} a2={-20} l1={48} l2={56} w={30} fill={JACKET} handFill={SKIN} />
    </g>
  );
};
