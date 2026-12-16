import React from 'react';
import {Composition} from 'remotion';
import {KojaKnots, KojaProps} from './KojaKnots';
import {DURATION, FPS, H, W} from './theme';

export const Root: React.FC = () => (
  <>
    <Composition id="KojaKnots" component={KojaKnots} durationInFrames={DURATION} fps={FPS} width={W} height={H} defaultProps={{qa: false} as KojaProps} />
    <Composition id="KojaKnotsQA" component={KojaKnots} durationInFrames={DURATION} fps={FPS} width={W} height={H} defaultProps={{qa: true} as KojaProps} />
  </>
);
