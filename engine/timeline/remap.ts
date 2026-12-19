// Output frame -> scene + canonical animation frame; stage dip between methods; camera.
import type {CameraKey, ResolvedMethod, ResolvedScene, ResolvedTimeline, Vec2} from './types';

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeInOut = (t: number): number => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const ramp = (f: number, a: number, b: number) => easeInOut((f - a) / (b - a));

export interface Located {
  scene: ResolvedScene;
  index: number;
  method: ResolvedMethod;
  /** Frame within the scene. */
  local: number;
  /** Canonical (animation) frame; fractional while a scene is stretched. */
  canonical: number;
}

export const locate = (t: ResolvedTimeline, f: number): Located => {
  const frame = Math.min(Math.max(0, f), t.durationInFrames - 1);
  let index = t.scenes.findIndex((s) => frame >= s.start && frame < s.start + s.duration);
  if (index < 0) index = t.scenes.length - 1;
  const scene = t.scenes[index];
  const local = frame - scene.start;
  const [from, to] = scene.src;
  // Walk the frozen pauses: before each pause the canonical clock runs at 1/stretch.
  let acc = 0;
  let canonical = -1;
  for (const p of scene.pauses) {
    const pStart = Math.round((p.at - from) * scene.stretch) + acc;
    if (local < pStart) {
      canonical = from + (local - acc) / scene.stretch;
      break;
    }
    if (local < pStart + p.frames) {
      canonical = p.at;
      break;
    }
    acc += p.frames;
  }
  if (canonical < 0) canonical = from + (local - acc) / scene.stretch;
  canonical = Math.min(to, Math.max(from, canonical));
  const method = t.methods.find((m) => frame >= m.start && frame <= m.end) ?? t.methods[t.methods.length - 1];
  return {scene, index, method, local, canonical};
};

/** Stage opacity: dips to the background only between methods (same curve as the approved preview). */
export const stageOpacity = (t: ResolvedTimeline, f: number): number => {
  const m = locate(t, f).method;
  let o = 1;
  if (m.fadeIn) o = Math.min(o, ramp(f, m.start, m.start + t.methodFade));
  if (m.fadeOut) o = Math.min(o, 1 - ramp(f, m.end - t.methodFade - 1, m.end));
  return o;
};

/** Camera at a canonical frame: eased interpolation between keys; held outside them. */
export const cameraAt = (keys: CameraKey[], canonical: number, fallbackFocus: Vec2): {zoom: number; focus: Vec2; pan: Vec2} => {
  if (!keys.length) return {zoom: 1, focus: fallbackFocus, pan: [0, 0]};
  const pan = (k: CameraKey): Vec2 => k.pan ?? [0, 0];
  if (canonical <= keys[0].at) return {zoom: keys[0].zoom, focus: keys[0].focus, pan: pan(keys[0])};
  const last = keys[keys.length - 1];
  if (canonical >= last.at) return {zoom: last.zoom, focus: last.focus, pan: pan(last)};
  const i = keys.findIndex((k, j) => canonical >= k.at && canonical < keys[j + 1].at);
  const a = keys[i];
  const b = keys[i + 1];
  const e = easeInOut((canonical - a.at) / (b.at - a.at));
  return {
    zoom: a.zoom + (b.zoom - a.zoom) * e,
    focus: [a.focus[0] + (b.focus[0] - a.focus[0]) * e, a.focus[1] + (b.focus[1] - a.focus[1]) * e],
    pan: [pan(a)[0] + (pan(b)[0] - pan(a)[0]) * e, pan(a)[1] + (pan(b)[1] - pan(a)[1]) * e],
  };
};

/** Canonical frame -> first output frame showing it (inverse of `locate`; null if not on screen). */
export const outputFrameOf = (t: ResolvedTimeline, canonical: number): number | null => {
  const scene = t.scenes.find((s) => canonical >= s.src[0] && canonical <= s.src[1]);
  if (!scene) return null;
  let acc = 0;
  for (const p of scene.pauses) if (p.at < canonical) acc += p.frames;
  return scene.start + Math.round((canonical - scene.src[0]) * scene.stretch) + acc;
};
