import React from 'react';
import {COLORS, FONT, LAYOUT} from '../theme';
import {METHOD_TITLE, Scene, stepIndex} from '../timeline';
import {prog} from '../geometry/vec';

export const Header: React.FC<{scene: Scene; frame: number; methodStart: number}> = ({scene, frame, methodStart}) => {
  const sub = prog(frame, methodStart, methodStart + 12);
  return (
    <div style={{position: 'absolute', left: LAYOUT.marginX, top: LAYOUT.headerTop, right: LAYOUT.marginX + 40, fontFamily: FONT}}>
      <div style={{color: COLORS.text, fontSize: 30, fontWeight: 800, letterSpacing: 8}}>KOJA</div>
      <div style={{color: COLORS.text, fontSize: 70, fontWeight: 800, lineHeight: 1.05, marginTop: 18, letterSpacing: -1}}>
        2 Cara Ikat Mata Kail
      </div>
      <div style={{color: COLORS.line, fontSize: 32, fontWeight: 600, marginTop: 14, opacity: sub, transform: `translateY(${(1 - sub) * 10}px)`}}>
        {METHOD_TITLE[scene.method]}
      </div>
    </div>
  );
};

export const Caption: React.FC<{scene: Scene; frame: number}> = ({scene, frame}) => {
  const t = prog(frame, scene.from, scene.from + 10);
  const {index, total} = stepIndex(scene);
  return (
    <div style={{position: 'absolute', left: LAYOUT.marginX, top: LAYOUT.captionTop, width: 780, fontFamily: FONT, opacity: t, transform: `translateY(${(1 - t) * 16}px)`}}>
      <div style={{color: COLORS.line, fontSize: 28, fontWeight: 700, letterSpacing: 3}}>
        {String(index).padStart(2, '0')} / {String(total).padStart(2, '0')}
      </div>
      <div style={{color: COLORS.text, fontSize: 64, fontWeight: 700, marginTop: 8, lineHeight: 1.1}}>{scene.caption}</div>
    </div>
  );
};

/** Checkpoint-only overlay (never in the final render). */
export const QAOverlay: React.FC<{scene: Scene; frame: number}> = ({scene, frame}) => (
  <div style={{position: 'absolute', right: 24, bottom: 24, fontFamily: 'JetBrains Mono, monospace', fontSize: 26, color: '#ffffff', background: scene.review ? '#B4232A' : '#2A3B4D', padding: '8px 14px', borderRadius: 6}}>
    {scene.id} · f{frame} · t{(frame / 30).toFixed(2)}s{scene.review ? ' · REVIEW' : ''}
  </div>
);
