// Camera = zoom about a focus point that keeps its approved screen position, plus an optional
// small screen-space pan (used only to keep the zoomed knot clear of the stage fade).
// Geometry is authored at 1x around the eye; STAGE.scale (1.25) is the approved enlargement.
import {STAGE} from './theme';
import {EYE} from './geometry/hook';
import {cameraAt} from '../engine/timeline/remap';
import type {CameraKey} from '../engine/timeline/types';

export interface CameraState {
  zoom: number;
  focus: [number, number];
  pan: [number, number];
}

export const cameraState = (keys: CameraKey[], canonical: number): CameraState => cameraAt(keys, canonical, [EYE[0], EYE[1]]);

/** Geometry point -> screen point. */
export const toScreen = (cam: CameraState, x: number, y: number): [number, number] => {
  const s = STAGE.scale;
  const [fx, fy] = cam.focus;
  return [EYE[0] + (fx - EYE[0]) * s + cam.pan[0] + (x - fx) * s * cam.zoom, STAGE.eyeScreenY + (fy - EYE[1]) * s + cam.pan[1] + (y - fy) * s * cam.zoom];
};

export const cameraTransform = (cam: CameraState): string => {
  const s = STAGE.scale;
  const [fx, fy] = cam.focus;
  const tx = EYE[0] + (fx - EYE[0]) * s + cam.pan[0];
  const ty = STAGE.eyeScreenY + (fy - EYE[1]) * s + cam.pan[1];
  return `translate(${tx} ${ty}) scale(${s * cam.zoom}) translate(${-fx} ${-fy})`;
};
