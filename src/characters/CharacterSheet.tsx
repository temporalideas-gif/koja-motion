// Still composition: three KOJA character directions, two poses each (for selection, not for videos).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS, FONT} from '../theme';
import {Angler, HookBuddy, Pose, Spool} from './Concepts';
import {useFonts} from '../tips/TipsShell';

const ROWS: {id: string; name: string; note: string; C: React.FC<{pose: Pose}>}[] = [
  {id: 'A', name: 'Si Kail', note: 'Kail silver hidup, senar lime jadi syal', C: HookBuddy},
  {id: 'B', name: 'Bang Koja', note: 'Pemancing ramah, rompi lime, topi lime', C: Angler},
  {id: 'C', name: 'Si Gulung', note: 'Gulungan senar, ujung senar jadi antena', C: Spool},
];

export const CharacterSheet: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 42%, ${COLORS.bgInner} 0%, ${COLORS.bg} 62%)`, fontFamily: FONT}}>
      <div style={{position: 'absolute', left: 72, top: 70, color: COLORS.text}}>
        <div style={{fontSize: 30, fontWeight: 800, letterSpacing: 8}}>KOJA</div>
        <div style={{fontSize: 60, fontWeight: 800, marginTop: 10}}>Konsep karakter</div>
        <div style={{fontSize: 30, fontWeight: 600, color: COLORS.textDim, marginTop: 6}}>Draft untuk dipilih · pose diam & menunjuk</div>
      </div>
      {ROWS.map((r, i) => {
        const top = 300 + i * 540;
        return (
          <React.Fragment key={r.id}>
            <div style={{position: 'absolute', left: 72, top, color: COLORS.text}}>
              <span style={{fontSize: 40, fontWeight: 800, color: COLORS.line}}>{r.id}</span>
              <span style={{fontSize: 40, fontWeight: 800, marginLeft: 16}}>{r.name}</span>
              <div style={{fontSize: 28, fontWeight: 600, color: COLORS.textDim, marginTop: 4}}>{r.note}</div>
            </div>
            <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
              <line x1={72} y1={top + 520} x2={1008} y2={top + 520} stroke={COLORS.text} strokeOpacity={0.08} strokeWidth={2} />
              <g transform={`translate(330 ${top + 515}) scale(0.92)`}>
                <r.C pose="idle" />
              </g>
              <g transform={`translate(760 ${top + 515}) scale(0.92)`}>
                <r.C pose="point" />
              </g>
            </svg>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};
