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

// --- Tips: "Cara Baca Warna Senar Multicolor" (draft; checkpoints pending approval) ---
import projectMulticolor from '../projects/cara-baca-warna-senar-multicolor/project.json';
export const PROJECT_MULTICOLOR = projectMulticolor as unknown as ProjectSpec;
export const TIMELINE_MULTICOLOR: ResolvedTimeline = solveTimeline(PROJECT_MULTICOLOR);
export const NARRATED_MULTICOLOR_PATH = `voiceover/${PROJECT_MULTICOLOR.id}/timeline.json`;

// --- Tips/quiz: "Ombak atau Ikan?" (draft; checkpoints pending approval) ---
import projectOmbak from '../projects/ombak-atau-ikan/project.json';
export const PROJECT_OMBAK = projectOmbak as unknown as ProjectSpec;
export const TIMELINE_OMBAK: ResolvedTimeline = solveTimeline(PROJECT_OMBAK);
export const NARRATED_OMBAK_PATH = `voiceover/${PROJECT_OMBAK.id}/timeline.json`;

// --- KOJA Ilustrasi (style v3) projects: rendered by src/illustrated/IllustratedVideo.tsx ---
import projectDemoIllu from '../projects/demo-ilustrasi/project.json';
import projectJembatan from '../projects/3-titik-ikan-jembatan/project.json';
import projectZonk from '../projects/kenapa-mancing-bikin-ketagihan/project.json';
import type {IlluProject} from './illustrated/types';
/** Add new illustrated projects here (composition id → project). */
export const ILLUSTRATED: {comp: string; project: IlluProject}[] = [
  {comp: 'IlluDemo', project: projectDemoIllu as unknown as IlluProject},
  {comp: 'TitikIkanJembatan', project: projectJembatan as unknown as IlluProject},
  {comp: 'ZonkMancingLagi', project: projectZonk as unknown as IlluProject},
];
export const illuTimeline = (p: IlluProject): ResolvedTimeline => solveTimeline(p as unknown as ProjectSpec);
export const illuNarratedPath = (p: IlluProject) => `voiceover/${p.id}/timeline.json`;

/** Composition id -> silent timeline / narrated timeline path (used by scripts). */
export const COMPOSITIONS: Record<string, {silent: ResolvedTimeline; narratedPath?: string; project: string; qa: string}> = {
  KojaKnots: {silent: TIMELINE_SILENT, project: 'projects/koja-knots/project.json', qa: 'scripts/qa.ts'},
  KojaKnotsNarrated: {silent: TIMELINE_SILENT, narratedPath: NARRATED_TIMELINE_PATH, project: 'projects/koja-knots/project.json', qa: 'scripts/qa.ts'},
  KojaKnotsV1: {silent: TIMELINE_V1, project: 'projects/koja-knots/project.v1.json', qa: 'scripts/qa.ts'},
  SenarMulticolor: {silent: TIMELINE_MULTICOLOR, project: 'projects/cara-baca-warna-senar-multicolor/project.json', qa: 'scripts/qa-tips.ts'},
  SenarMulticolorNarrated: {silent: TIMELINE_MULTICOLOR, narratedPath: NARRATED_MULTICOLOR_PATH, project: 'projects/cara-baca-warna-senar-multicolor/project.json', qa: 'scripts/qa-tips.ts'},
  OmbakAtauIkan: {silent: TIMELINE_OMBAK, project: 'projects/ombak-atau-ikan/project.json', qa: 'scripts/qa-ombak.ts'},
  OmbakAtauIkanNarrated: {silent: TIMELINE_OMBAK, narratedPath: NARRATED_OMBAK_PATH, project: 'projects/ombak-atau-ikan/project.json', qa: 'scripts/qa-ombak.ts'},
};
for (const {comp, project} of ILLUSTRATED) {
  const dir = `projects/${project.id}/project.json`;
  COMPOSITIONS[comp] = {silent: illuTimeline(project), project: dir, qa: 'scripts/qa-illustrated.ts'};
  COMPOSITIONS[`${comp}Narrated`] = {silent: illuTimeline(project), narratedPath: illuNarratedPath(project), project: dir, qa: 'scripts/qa-illustrated.ts'};
}
