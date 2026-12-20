import React from 'react';
import {CalculateMetadataFunction, Composition, staticFile} from 'remotion';
import {KojaKnots, KojaProps} from './KojaKnots';
import {NARRATED_MULTICOLOR_PATH, NARRATED_OMBAK_PATH, NARRATED_TIMELINE_PATH, TIMELINE_MULTICOLOR, TIMELINE_OMBAK, TIMELINE_SILENT, TIMELINE_V1} from './timeline';
import {SenarMulticolor} from './tips/SenarMulticolor';
import {OmbakAtauIkan} from './tips/ombak/OmbakAtauIkan';
import {CharacterSheet} from './characters/CharacterSheet';
import {BangKojaSheet} from './characters/BangKojaSheet';
import type {TipsProps} from './tips/TipsShell';
import {withSafeZones} from './platform/SafeZonePreview';

const KojaKnotsZ = withSafeZones(KojaKnots);
const SenarMulticolorZ = withSafeZones(SenarMulticolor);
const OmbakAtauIkanZ = withSafeZones(OmbakAtauIkan);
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

// Same loader for any project: narrated timeline from public/, silent fallback only in QA mode.
const narratedFrom =
  (file: string, silent: ResolvedTimeline): CalculateMetadataFunction<TipsProps> =>
  async ({props}) => {
    try {
      const res = await fetch(staticFile(file));
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const timeline = (await res.json()) as ResolvedTimeline;
      return {durationInFrames: timeline.durationInFrames, props: {...props, timeline, withAudio: true}};
    } catch (e) {
      if (props.qa) return {durationInFrames: silent.durationInFrames, props: {...props, timeline: silent, withAudio: false, note: 'NO NARRATION TIMELINE'}};
      throw new Error(`needs public/${file} — run the voice-over build first (${String(e)})`);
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
    {/* Tips: "Cara Baca Warna Senar Multicolor" (draft). */}
    <Composition id="SenarMulticolor" component={SenarMulticolor} durationInFrames={TIMELINE_MULTICOLOR.durationInFrames} fps={30} width={1080} height={1920} defaultProps={{timeline: TIMELINE_MULTICOLOR, qa: false} as TipsProps} />
    <Composition id="SenarMulticolorNarrated" component={SenarMulticolor} durationInFrames={TIMELINE_MULTICOLOR.durationInFrames} fps={30} width={1080} height={1920} defaultProps={{timeline: TIMELINE_MULTICOLOR, qa: false} as TipsProps} calculateMetadata={narratedFrom(NARRATED_MULTICOLOR_PATH, TIMELINE_MULTICOLOR)} />
    {/* KOJA character concepts (still, for selection only). */}
    {/* Tips/quiz: "Ombak atau Ikan?" (draft, KOJA Visual v2). */}
    <Composition id="OmbakAtauIkan" component={OmbakAtauIkan} durationInFrames={TIMELINE_OMBAK.durationInFrames} fps={30} width={1080} height={1920} defaultProps={{timeline: TIMELINE_OMBAK, qa: false} as TipsProps} />
    <Composition id="OmbakAtauIkanNarrated" component={OmbakAtauIkan} durationInFrames={TIMELINE_OMBAK.durationInFrames} fps={30} width={1080} height={1920} defaultProps={{timeline: TIMELINE_OMBAK, qa: false} as TipsProps} calculateMetadata={narratedFrom(NARRATED_OMBAK_PATH, TIMELINE_OMBAK)} />
    {/* QA only: platform safe-zone overlays (Reels UI, feed 4:5, grid 3:4). Never exported. */}
    <Composition id="SafeZone-KojaKnots" component={KojaKnotsZ} durationInFrames={TIMELINE_SILENT.durationInFrames} fps={30} width={1080} height={1920} defaultProps={{timeline: TIMELINE_SILENT, qa: false} as KojaProps} />
    <Composition id="SafeZone-SenarMulticolor" component={SenarMulticolorZ} durationInFrames={TIMELINE_MULTICOLOR.durationInFrames} fps={30} width={1080} height={1920} defaultProps={{timeline: TIMELINE_MULTICOLOR, qa: false} as TipsProps} />
    <Composition id="SafeZone-OmbakAtauIkan" component={OmbakAtauIkanZ} durationInFrames={TIMELINE_OMBAK.durationInFrames} fps={30} width={1080} height={1920} defaultProps={{timeline: TIMELINE_OMBAK, qa: false} as TipsProps} />
    <Composition id="KojaCharacterConcepts" component={CharacterSheet} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="BangKojaSheet" component={BangKojaSheet} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
