import React from 'react';
import {COLORS, FONT, LAYOUT} from '../theme';
import type {ResolvedMethod, ResolvedScene} from '../../engine/timeline/types';
import {prog} from '../geometry/vec';

export const Header: React.FC<{method: ResolvedMethod; frame: number}> = ({method, frame}) => {
  const sub = prog(frame, method.start, method.start + 12);
  return (
    <div style={{position: 'absolute', left: LAYOUT.marginX, top: LAYOUT.headerTop, right: LAYOUT.marginX + 40, fontFamily: FONT}}>
      <div style={{color: COLORS.text, fontSize: 30, fontWeight: 800, letterSpacing: 8}}>KOJA</div>
      <div style={{color: COLORS.text, fontSize: 70, fontWeight: 800, lineHeight: 1.05, marginTop: 18, letterSpacing: -1}}>
        2 Cara Ikat Mata Kail
      </div>
      <div style={{color: COLORS.line, fontSize: 32, fontWeight: 600, marginTop: 14, opacity: sub, transform: `translateY(${(1 - sub) * 10}px)`}}>
        {method.title}
      </div>
    </div>
  );
};

/** Instructional caption (no step indicator). Position unchanged from the approved preview. */
export const Caption: React.FC<{scene: ResolvedScene; frame: number}> = ({scene, frame}) => {
  const t = prog(frame, scene.start, scene.start + 10);
  return (
    <div style={{position: 'absolute', left: LAYOUT.marginX, top: LAYOUT.captionTop + 42, width: 780, fontFamily: FONT, opacity: t, transform: `translateY(${(1 - t) * 16}px)`}}>
      <div style={{color: COLORS.text, fontSize: 64, fontWeight: 700, lineHeight: 1.1}}>{scene.caption}</div>
    </div>
  );
};

/** Checkpoint-only overlay (never in an exported video). */
export const QAOverlay: React.FC<{scene: ResolvedScene; frame: number; canonical: number; zoom: number; note?: string}> = ({scene, frame, canonical, zoom, note}) => (
  <div style={{position: 'absolute', right: 24, bottom: 24, fontFamily: 'JetBrains Mono, monospace', fontSize: 24, color: '#ffffff', background: scene.review ? '#B4232A' : '#2A3B4D', padding: '8px 14px', borderRadius: 6, textAlign: 'right'}}>
    {scene.id} · f{frame} · c{canonical.toFixed(1)} · z{zoom.toFixed(2)} · t{(frame / 30).toFixed(2)}s{scene.review ? ' · REVIEW' : ''}
    {note ? <div>{note}</div> : null}
  </div>
);
