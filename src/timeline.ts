// Project configurations and their silent timelines (narrated timelines are produced by the
// voice-over CLI and loaded at render time; see src/Root.tsx).
import type {ProjectSpec, ResolvedTimeline} from '../engine/timeline/types';
import {solveTimeline} from '../engine/timeline/solve';
import projectV2 from '../projects/koja-knots/project.json';
import projectV1 from '../projects/koja-knots/project.v1.json';

export const PROJECT = projectV2 as unknown as ProjectSpec;
export const PROJECT_V1 = projectV1 as unknown as ProjectSpec;

/** Approved preview (frozen, 960 frames, silent). */
export const TIMELINE_V1: ResolvedTimeline = solveTimeline(PROJECT_V1);
/** Current revision, silent. */
export const TIMELINE_SILENT: ResolvedTimeline = solveTimeline(PROJECT);

export const NARRATED_TIMELINE_PATH = `voiceover/${PROJECT.id}/timeline.json`;
