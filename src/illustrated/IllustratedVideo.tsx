// Generic renderer for KOJA Ilustrasi videos: paper background, cut-out layers from a Gemini asset
// package, hand-lettered text, gentle camera, narration. Everything is driven by project.json.
import React from 'react';
import {AbsoluteFill, Img, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {locate} from '../../engine/timeline/remap';
import type {ResolvedTimeline} from '../../engine/timeline/types';
import {AudioTracks, TipsQA} from '../tips/TipsShell';
import {HAND, ILLU, ILLU_LAYOUT, TYPE, handFontReady} from './style';
import {fontsReady} from '../fonts';
import type {AnimToken, AssetEntry, IlluProject, LayerSpec, Manifest, MoveSpec, TextSpec, VectorSpec} from './types';

export type IllustratedProps = {
  timeline: ResolvedTimeline;
  project: IlluProject;
  manifest: Manifest;
  qa?: boolean;
  withAudio?: boolean;
  note?: string;
  /** Hand-drawn line boil (tiny displacement that changes every 3 frames). */
  boil?: boolean;
};

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const backOut = (t: number) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);

/** Deterministic transform for one layer at scene-local frame u. */
export const animate = (tokens: AnimToken[] = [], u: number, abs: number, seed: number) => {
  let dx = 0, dy = 0, s = 1, sy = 1, rot = 0, alpha = 1, clip = 1;
  for (const tok of tokens) {
    const m = tok.match(/^(in|out):(\w+)@(\d+)$/);
    if (m) {
      const [, dir, p, f] = m;
      const len = p === 'pop' ? 12 : 14;
      const t = dir === 'in' ? clamp01((u - Number(f)) / len) : 1 - clamp01((u - Number(f)) / len);
      const e = ease(t);
      if (p === 'fade') alpha *= e;
      else if (p === 'pop') { alpha *= clamp01(t * 3); s *= t >= 1 ? 1 : 0.4 + 0.6 * backOut(t); }
      else if (p === 'slideL') { dx -= (1 - e) * 160; alpha *= e; }
      else if (p === 'slideR') { dx += (1 - e) * 160; alpha *= e; }
      else if (p === 'rise') { dy += (1 - e) * 120; alpha *= e; }
      else if (p === 'drop') { dy -= (1 - backOut(t)) * 140; alpha *= clamp01(t * 4); }
      else if (p === 'wipe') clip *= e;
      continue;
    }
    const ph = seed * 1.7;
    if (tok === 'breathe') sy *= 1 + 0.012 * Math.sin(abs / 22 + ph);
    else if (tok === 'bob') dy += 6 * Math.sin(abs / 15 + ph);
    else if (tok === 'sway') rot += 1.6 * Math.sin(abs / 28 + ph);
    else if (tok === 'float') { dy += 10 * Math.sin(abs / 24 + ph); rot += 2 * Math.sin(abs / 37 + ph); }
    else if (tok === 'wiggle') rot += 3 * Math.sin(abs / 4 + ph) * (Math.floor(abs / 45) % 3 === 0 ? 1 : 0);
  }
  return {dx, dy, s, sy, rot, alpha, clip};
};

/** Offset of an anchor after its sequential moves at local frame u (eased, deterministic). */
export const moveOffset = (start: [number, number], moves: MoveSpec[] = [], u: number): [number, number] => {
  let [px, py] = start;
  let dx = 0, dy = 0;
  for (const m of moves) {
    const e = ease(clamp01((u - m.at) / Math.max(1, m.len)));
    dx += (m.to[0] - px) * e;
    dy += (m.to[1] - py) * e;
    [px, py] = m.to;
  }
  return [dx, dy];
};

const fadeOf = (u: number, inAt?: number, outAt?: number) => (inAt === undefined ? 1 : clamp01((u - inAt) / 10)) * (outAt === undefined ? 1 : 1 - clamp01((u - outAt) / 10));

const Vector: React.FC<{v: VectorSpec; u: number; id: string}> = ({v, u, id}) => {
  const alpha = fadeOf(u, v.in, v.out) * (v.opacity ?? 1);
  if (alpha <= 0) return null;
  const stroke = v.stroke ?? ILLU.ink;
  const width = v.width ?? 6;
  if (v.kind === 'ellipse' || v.kind === 'dot') {
    const [cx, cy] = v.c ?? [0, 0];
    const [dx, dy] = moveOffset([cx, cy], v.moves, u);
    const [rx, ry] = v.r ?? [10, 10];
    return <ellipse cx={cx + dx} cy={cy + dy} rx={rx} ry={v.kind === 'dot' ? rx : ry} fill={v.fill ?? 'none'} stroke={v.stroke ? stroke : 'none'} strokeWidth={width} strokeDasharray={v.dash?.join(' ')} strokeDashoffset={v.flow ? -u * v.flow : undefined} opacity={alpha} />;
  }
  const p = v.draw ? ease(clamp01((u - v.draw[0]) / Math.max(1, v.draw[1]))) : 1;
  if (p <= 0) return null;
  return (
    <g opacity={alpha}>
      {v.arrow ? (
        <defs>
          <marker id={`${id}-head`} viewBox="0 0 10 10" refX={5} refY={5} markerWidth={4} markerHeight={4} orient="auto-start-reverse" markerUnits="strokeWidth">
            <path d="M0 0 L10 5 L0 10 Z" fill={stroke} />
          </marker>
        </defs>
      ) : null}
      {p < 1 ? (
        <mask id={`${id}-m`} maskUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920}>
          <path d={v.d} pathLength={1} fill="none" stroke="#fff" strokeWidth={width * 8} strokeLinecap="round" strokeDasharray={`${p} 2`} />
        </mask>
      ) : null}
      <path d={v.d} fill={v.fill ?? 'none'} stroke={stroke} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={v.dash?.join(' ')} strokeDashoffset={v.flow ? -u * v.flow : undefined} markerEnd={v.arrow && p >= 0.98 ? `url(#${id}-head)` : undefined} mask={p < 1 ? `url(#${id}-m)` : undefined} />
    </g>
  );
};

const Vectors: React.FC<{list: VectorSpec[]; u: number; prefix: string}> = ({list, u, prefix}) =>
  list.length ? (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      {list.map((v, i) => <Vector key={i} v={v} u={u} id={`${prefix}${i}`} />)}
    </svg>
  ) : null;

const Marked: React.FC<{text: string; accent: string}> = ({text, accent}) => (
  <>{text.split(/(\*[^*]+\*)/).map((p, i) => (p.startsWith('*') ? <span key={i} style={{color: accent}}>{p.slice(1, -1)}</span> : <React.Fragment key={i}>{p}</React.Fragment>))}</>
);

const Text: React.FC<{t: TextSpec; u: number}> = ({t, u}) => {
  const k = clamp01((u - (t.in ?? 0)) / 10);
  if (k <= 0 && (t.in ?? 0) > 0) return null;
  const ko = t.out === undefined ? 1 : 1 - clamp01((u - t.out) / 10);
  if (ko <= 0) return null;
  const type = TYPE[t.role];
  const common: React.CSSProperties = {position: 'absolute', fontFamily: HAND, color: t.color ?? ILLU.ink, fontSize: type.size, lineHeight: type.lineHeight, opacity: ((t.in ?? 0) === 0 ? 1 : k) * ko, transform: `translateY(${(1 - ease(k)) * 14}px)`, textAlign: t.align ?? (t.role === 'title' ? 'center' : 'left'), WebkitTextStroke: `${t.role === 'title' ? 12 : 10}px ${ILLU.paper}`, paintOrder: 'stroke fill'};
  const left = ILLU_LAYOUT.marginX;
  const width = ILLU_LAYOUT.right - ILLU_LAYOUT.marginX;
  const body = <Marked text={t.text} accent={t.accent ?? ILLU.orange} />;
  if (t.role === 'title') return <div style={{...common, left, width, top: ILLU_LAYOUT.title.top}}>{body}</div>;
  if (t.role === 'caption') return <div style={{...common, left, width, bottom: 1920 - ILLU_LAYOUT.caption.bottom}}>{body}</div>;
  const [x, y] = t.at ?? [left, 700];
  return <div style={{...common, left: x, top: y, width: ILLU_LAYOUT.right - x}}>{body}</div>;
};

const Layer: React.FC<{l: LayerSpec; a: AssetEntry; talkAsset?: AssetEntry; u: number; abs: number; seed: number; talking: boolean}> = ({l, a, talkAsset, u, abs, seed, talking}) => {
  const tokens = [...(l.anim ?? []), ...(talking && l.talk && !talkAsset ? ['bob'] : [])];
  const m = animate(tokens, u, abs, seed);
  const [mx, my] = moveOffset(l.at, l.moves, u);
  m.dx += mx;
  m.dy += my;
  const sc = (l.scale ?? 1) * m.s;
  const useTalk = talking && l.talk && talkAsset && Math.floor(abs / 4) % 2 === 0;
  const img = useTalk ? talkAsset : a;
  return (
    <div style={{position: 'absolute', left: l.at[0] - a.anchor[0], top: l.at[1] - a.anchor[1], width: a.w, height: a.h, transformOrigin: `${a.anchor[0]}px ${a.anchor[1]}px`, transform: `translate(${m.dx}px, ${m.dy}px) rotate(${(l.rotate ?? 0) + m.rot}deg) scale(${sc * (l.flip ? -1 : 1)}, ${sc * m.sy})`, opacity: m.alpha, clipPath: m.clip < 1 ? `inset(0 ${(1 - m.clip) * 100}% 0 0)` : undefined}}>
      <Img src={staticFile(img!.file)} style={{width: a.w, height: a.h}} />
    </div>
  );
};

const Logo: React.FC<{manifest: Manifest}> = ({manifest}) => {
  const logo = manifest.assets.find((x) => x.kind === 'brand');
  const {y, h} = ILLU_LAYOUT.logo;
  if (logo) {
    const w = (logo.w / logo.h) * h;
    return <Img src={staticFile(logo.file)} style={{position: 'absolute', left: 540 - w / 2, top: y, width: w, height: h}} />;
  }
  // Plain text until the approved logo file is supplied (CLAUDE.md).
  return <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 64, letterSpacing: 10, color: ILLU.teal}}>KOJA</div>;
};

const Paper: React.FC<{boil: boolean; frame: number}> = ({boil, frame}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    <defs>
      <filter id="paper-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} />
        <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.05 0" />
      </filter>
      <filter id="boil">
        <feTurbulence type="turbulence" baseFrequency="0.02" numOctaves={2} seed={Math.floor(frame / 3) % 4} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={boil ? 2.2 : 0} />
      </filter>
    </defs>
    <rect width={1080} height={1920} fill={ILLU.paper} />
    <rect width={1080} height={1920} filter="url(#paper-grain)" />
  </svg>
);

export const IllustratedVideo: React.FC<IllustratedProps> = ({timeline, project, manifest, qa = false, withAudio = false, note, boil = true}) => {
  const [handle] = React.useState(() => delayRender('hand font'));
  React.useEffect(() => { Promise.all([handFontReady, fontsReady]).then(() => continueRender(handle)).catch(() => continueRender(handle)); }, [handle]);
  const frame = useCurrentFrame();
  const {scene, canonical} = locate(timeline, frame);
  const spec = project.scenes.find((s) => s.id === scene.id);
  const shot = spec?.shot ?? {};
  const u = canonical - scene.src[0];
  const len = Math.max(1, scene.src[1] - scene.src[0]);
  const byId = new Map(manifest.assets.map((x) => [x.id, x]));
  const talking = timeline.audio.some((a) => a.kind === 'narration' && a.sceneId === scene.id && frame >= a.start && frame < a.start + a.durationFrames);
  const [z0, fx0, fy0] = shot.camera?.from ?? [1, 540, 960];
  const [z1, fx1, fy1] = shot.camera?.to ?? [z0, fx0, fy0];
  const ct = ease(clamp01(u / len));
  const zoom = z0 + (z1 - z0) * ct;
  const fx = fx0 + (fx1 - fx0) * ct;
  const fy = fy0 + (fy1 - fy0) * ct;
  // p = parallax (0 moves with the camera, 1 fixed): screen = centre + (x - focus) * zoom
  const cam = (p = 0) => {
    const z = 1 + (zoom - 1) * (1 - p);
    const cx = 540 + (fx - 540) * (1 - p);
    const cy = 960 + (fy - 960) * (1 - p);
    return `translate(${540 - cx * z}px, ${960 - cy * z}px) scale(${z})`;
  };
  const bg = shot.bg ? byId.get(shot.bg) : undefined;
  return (
    <AbsoluteFill style={{background: ILLU.paper}}>
      <Paper boil={boil} frame={frame} />
      <div style={{position: 'absolute', inset: 0, filter: boil ? 'url(#boil)' : undefined}}>
        {bg ? <div style={{position: 'absolute', inset: 0, transformOrigin: '0 0', transform: cam(0.6)}}><Img src={staticFile(bg.file)} style={{width: 1080, height: 1920, objectFit: 'cover'}} /></div> : null}
        <div style={{position: 'absolute', inset: 0, transformOrigin: '0 0', transform: cam(0)}}>
          <Vectors list={(shot.vectors ?? []).filter((v) => !v.front)} u={u} prefix={`${scene.id}b`} />
          {(shot.layers ?? []).map((l, i) => {
            const a = byId.get(l.asset);
            if (!a) return qa ? <div key={i} style={{position: 'absolute', left: l.at[0] - 120, top: l.at[1] - 60, width: 240, padding: 10, background: '#FF3B30', color: '#fff', fontSize: 24}}>missing {l.asset}</div> : null;
            return <Layer key={i} l={l} a={a} talkAsset={byId.get(`${l.asset}_talk`)} u={u} abs={frame} seed={i} talking={talking} />;
          })}
          <Vectors list={(shot.vectors ?? []).filter((v) => v.front)} u={u} prefix={`${scene.id}f`} />
        </div>
      </div>
      {shot.logo === false ? null : <Logo manifest={manifest} />}
      {(shot.texts ?? []).map((t, i) => <Text key={i} t={t} u={u} />)}
      {withAudio ? <AudioTracks timeline={timeline} /> : null}
      {qa ? <TipsQA scene={scene} frame={frame} canonical={canonical} zoom={zoom} note={note} /> : null}
    </AbsoluteFill>
  );
};
