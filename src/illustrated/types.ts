// Scene recipe for illustrated (cut-out) videos. Lives in project.json → scenes[].shot.
import type {ProjectSpec, SceneSpec} from '../../engine/timeline/types';

/** "<preset>" for loops, "<in|out>:<preset>@<localFrame>" for entrances/exits. */
export type AnimToken = string;

export interface LayerSpec {
  /** Asset id from the project's manifest (public/illustrated/<id>/manifest.json). */
  asset: string;
  /** Screen position of the asset's anchor (px, 1080×1920). */
  at: [number, number];
  scale?: number;
  rotate?: number;
  flip?: boolean;
  anim?: AnimToken[];
  /** Swap to "<asset>_talk" (if present) or bob while the scene's narration plays. */
  talk?: boolean;
  /** 0 = moves with the camera, 1 = fixed (parallax depth in between). Default 0. */
  parallax?: number;
}

export interface TextSpec {
  text: string;
  role: 'title' | 'label' | 'caption';
  /** Top-left for labels; titles and captions use the layout boxes. */
  at?: [number, number];
  /** Local frame the text appears (title of the first scene must be 0). */
  in?: number;
  align?: 'left' | 'center';
  color?: string;
  /** Words wrapped in *stars* use the accent colour. */
  accent?: string;
}

export interface ShotSpec {
  bg?: string;
  camera?: {from?: [number, number, number]; to?: [number, number, number]};
  layers?: LayerSpec[];
  texts?: TextSpec[];
  /** Show the KOJA logo (approved file) or plain-text KOJA. Default true. */
  logo?: boolean;
}

export type IlluScene = SceneSpec & {shot?: ShotSpec};
export type IlluProject = Omit<ProjectSpec, 'scenes'> & {scenes: IlluScene[]; style: 'koja-ilustrasi-v1'};

export interface AssetEntry {
  id: string;
  /** Path relative to public/. */
  file: string;
  w: number;
  h: number;
  /** Pivot in the image (px), default bottom-centre. */
  anchor: [number, number];
  kind: 'bg' | 'char' | 'prop' | 'fx' | 'brand';
}
export type Manifest = {project: string; assets: AssetEntry[]};
