import React from 'react';
import {CalculateMetadataFunction, Composition, staticFile} from 'remotion';
import {KojaKnots, KojaProps} from './KojaKnots';
import {NARRATED_TIMELINE_PATH, TIMELINE_SILENT, TIMELINE_V1} from './timeline';
import type {ResolvedTimeline} from '../engine/timeline/types';

// Narrated version: the timeline (durations, audio placement) is produced by
// `npm run vo:resolve` and read here, so the video length follows the measured narration.
const narratedMetadata: CalculateMetadataFunction<KojaProps> = async ({props}) => {
  try {
    const res = await fetch(staticFile(NARRATED_TIMELINE_PATH));
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const timeline = (await res.json()) as ResolvedTimeline;
    return {durationInFrames: timeline.durationInFrames, props: {...props, timeline, withAudio: true}};
  } catch (e) {
    if (props.qa) {
      return {durationInFrames: TIMELINE_SILENT.durationInFrames, props: {...props, timeline: TIMELINE_SILENT, withAudio: false, note: 'NO NARRATION TIMELINE'}};
    }
    throw new Error(`KojaKnotsNarrated needs public/${NARRATED_TIMELINE_PATH} — run "npm run vo:resolve" first (${String(e)})`);
  }
};

export const Root: React.FC = () => (
  <>
    {/* Current revision, silent. */}
    <Composition id="KojaKnots" component={KojaKnots} durationInFrames={TIMELINE_SILENT.durationInFrames} fps={30} width={1080} height={1920} defaultProps={{timeline: TIMELINE_SILENT, qa: false} as KojaProps} />
    {/* Current revision with narration (and optional sfx). */}
    <Composition id="KojaKnotsNarrated" component={KojaKnots} durationInFrames={TIMELINE_SILENT.durationInFrames} fps={30} width={1080} height={1920} defaultProps={{timeline: TIMELINE_SILENT, qa: false} as KojaProps} calculateMetadata={narratedMetadata} />
    {/* Approved silent preview v1 (frozen; 960 frames). */}
    <Composition id="KojaKnotsV1" component={KojaKnots} durationInFrames={TIMELINE_V1.durationInFrames} fps={30} width={1080} height={1920} defaultProps={{timeline: TIMELINE_V1, qa: false} as KojaProps} />
  </>
);
