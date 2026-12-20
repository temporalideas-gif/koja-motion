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
  /** Sequential moves of the anchor: ease from the previous position to `to` over [at, at+len] (local frames). */
  moves?: MoveSpec[];
}

export interface MoveSpec {
  to: [number, number];
  at: number;
  len: number;
}

/** Hand-drawn vector overlay (diagram lines, arrows, zones), in scene space (moves with the camera). */
export interface VectorSpec {
  kind: 'path' | 'ellipse' | 'dot';
  /** SVG path data (kind "path"). */
  d?: string;
  /** Centre (ellipse/dot) and radii (ellipse) / radius (dot uses r[0]). */
  c?: [number, number];
  r?: [number, number];
  stroke?: string;
  width?: number;
  fill?: string;
  opacity?: number;
  /** Dash pattern; `flow` scrolls it (px per frame, positive = along the path) to show current. */
  dash?: [number, number];
  flow?: number;
  /** Arrowhead at the end of the path. */
  arrow?: boolean;
  /** Draw-on: [start local frame, length]. */
  draw?: [number, number];
  /** Fade in / out at local frames. */
  in?: number;
  out?: number;
  moves?: MoveSpec[];
  /** Draw above the cut-out layers (default: between background and layers). */
  front?: boolean;
}

export interface TextSpec {
  text: string;
  role: 'title' | 'label' | 'caption';
  /** Top-left for labels; titles and captions use the layout boxes. */
  at?: [number, number];
  /** Local frame the text appears (title of the first scene must be 0). */
  in?: number;
  /** Local frame the text fades out (optional). */
  out?: number;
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
  vectors?: VectorSpec[];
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
