// Pure, deterministic timeline solver (usable in Node and in the Remotion bundle).
// Narration is never time-stretched: the animation adapts to the measured audio by
// (1) slowing the scene up to `maxStretch`, then (2) pausing at `extendAt`.
import type {ClipMeasure, ProjectSpec, ResolvedAudio, ResolvedMethod, ResolvedScene, ResolvedTimeline} from './types';

export interface SolveOptions {
  /** Measured narration clips keyed by scene id (omit for a silent timeline). */
  clips?: Record<string, ClipMeasure>;
  /** Include enabled sound effects; durations (frames) keyed by file. */
  sfxDurations?: Record<string, number>;
}

export const DEFAULT_AUDIO = {tailPadFrames: 8, minGapFrames: 6, peakTargetDb: -1, narrationVolume: 1, trimSilence: true, silenceDb: -45, keepPadSec: 0.06};

export const cueFrame = (scene: {src: [number, number]; cues?: Record<string, number>}, cue: string): number => {
  if (cue === 'start') return scene.src[0];
  const c = scene.cues?.[cue];
  if (c === undefined) throw new Error(`unknown cue "${cue}"`);
  if (c < scene.src[0] || c > scene.src[1]) throw new Error(`cue "${cue}" (${c}) outside scene range ${scene.src}`);
  return c;
};

type Pause = {at: number; frames: number};

/** Output offset (within the scene) at which the canonical clock reaches `c`. */
export const localOf = (from: number, stretch: number, pauses: Pause[], c: number): number =>
  Math.round((c - from) * stretch) + pauses.filter((p) => p.at < c).reduce((a, p) => a + p.frames, 0);

const durationOf = (from: number, to: number, stretch: number, pauses: Pause[]) =>
  Math.round((to - from + 1) * stretch) + pauses.reduce((a, p) => a + p.frames, 0);

const addPause = (pauses: Pause[], at: number, frames: number): Pause[] => {
  if (frames <= 0) return pauses;
  const out = pauses.map((p) => ({...p}));
  const same = out.find((p) => p.at === at);
  if (same) same.frames += frames;
  else out.push({at, frames});
  return out.sort((a, b) => a.at - b.at);
};

export const solveTimeline = (p: ProjectSpec, opts: SolveOptions = {}): ResolvedTimeline => {
  const audioSpec = {...DEFAULT_AUDIO, ...p.audio};
  const fps = p.fps;
  const scenes: ResolvedScene[] = [];
  const audio: ResolvedAudio[] = [];
  const warnings: string[] = [];
  let t = 0;

  for (const s of p.scenes) {
    const [from, to] = s.src;
    let stretch = s.stretch ?? 1;
    let pauses: Pause[] = addPause([], to, s.holdEnd ?? 0);
    const clip = opts.clips?.[s.id];
    let narrLocal = 0;
    let narrFrames = 0;
    let trimBefore = 0;

    if (clip && s.narration) {
      const cueC = cueFrame(s, s.narration.cue);
      const offset = Math.max(0, s.narration.offset ?? 0);
      // Speech span: optionally skip measured leading/trailing silence (never time-stretched).
      const trim = audioSpec.trimSilence !== false;
      const pad = audioSpec.keepPadSec ?? 0.06;
      const lead = trim ? Math.max(0, (clip.leadSilenceSec ?? 0) - pad) : 0;
      const trail = trim ? Math.max(0, (clip.trailSilenceSec ?? 0) - pad) : 0;
      trimBefore = Math.floor(lead * fps);
      narrFrames = Math.ceil(Math.max(0.1, clip.durationSec - trail) * fps) - trimBefore;
      const sceneEndNeeded = (st: number, ps: Pause[]) => localOf(from, st, ps, cueC) + offset + narrFrames + audioSpec.tailPadFrames;
      // 1. slow the action (never beyond maxStretch)
      const maxS = Math.max(stretch, s.maxStretch ?? stretch);
      while (stretch < maxS - 1e-9 && sceneEndNeeded(stretch, pauses) > durationOf(from, to, stretch, pauses)) {
        stretch = Math.min(maxS, stretch + 0.01);
      }
      // 2. pause at extendAt (only useful if the pause comes at/after the cue)
      let extendAt = s.extendAt ?? to;
      if (extendAt < cueC) {
        warnings.push(`${s.id}: extendAt ${extendAt} is before cue ${s.narration.cue}; pausing at scene end instead`);
        extendAt = to;
      }
      const deficit = sceneEndNeeded(stretch, pauses) - durationOf(from, to, stretch, pauses);
      pauses = addPause(pauses, extendAt, Math.max(0, deficit));
      narrLocal = localOf(from, stretch, pauses, cueC) + offset;
    } else if (clip && !s.narration) {
      warnings.push(`${s.id}: audio clip present but scene has no narration spec`);
    }
    stretch = Math.round(stretch * 100) / 100;

    const duration = durationOf(from, to, stretch, pauses);
    const cues: Record<string, number> = {start: t};
    for (const [name, c] of Object.entries(s.cues ?? {})) cues[name] = t + localOf(from, stretch, pauses, c);
    scenes.push({id: s.id, method: s.method, caption: s.caption, review: !!s.review, start: t, duration, src: [from, to], stretch, pauses, cues});

    if (clip && s.narration) {
      audio.push({kind: 'narration', sceneId: s.id, file: clip.file, start: t + narrLocal, durationFrames: narrFrames, trimBefore, volume: audioSpec.narrationVolume * clip.gain, text: clip.text, placeholder: clip.placeholder, peakDb: clip.peakDb});
    }
    t += duration;
  }

  // Methods = runs of consecutive scenes; the stage dips only between methods.
  const methods: ResolvedMethod[] = [];
  for (const sc of scenes) {
    const last = methods[methods.length - 1];
    if (last && last.id === sc.method) {
      last.end = sc.start + sc.duration - 1;
    } else {
      const spec = p.methods.find((m) => m.id === sc.method);
      if (!spec) throw new Error(`scene ${sc.id}: unknown method ${sc.method}`);
      methods.push({id: spec.id, title: spec.title, start: sc.start, end: sc.start + sc.duration - 1, fadeIn: methods.length > 0, fadeOut: false, camera: spec.camera ?? []});
    }
  }
  methods.forEach((m, i) => (m.fadeOut = i < methods.length - 1));

  if (p.sfx?.enabled && opts.sfxDurations) {
    for (const e of p.sfx.events) {
      const sc = scenes.find((x) => x.id === e.scene);
      if (!sc) throw new Error(`sfx: unknown scene ${e.scene}`);
      const start = sc.cues[e.cue];
      if (start === undefined) throw new Error(`sfx: unknown cue ${e.cue} in ${e.scene}`);
      audio.push({kind: 'sfx', sceneId: e.scene, file: e.file, start, durationFrames: opts.sfxDurations[e.file] ?? fps, volume: e.volume ?? p.sfx.volume});
    }
  }

  return {
    projectId: p.id,
    version: p.version,
    fps,
    width: p.width,
    height: p.height,
    durationInFrames: t,
    methodFade: p.methodFade,
    scenes,
    methods,
    audio: audio.sort((a, b) => a.start - b.start),
    narrated: audio.some((a) => a.kind === 'narration'),
    warnings,
  };
};
