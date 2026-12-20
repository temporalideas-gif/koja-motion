// Reusable, project-independent timeline + narration types.
// A project is described in JSON (see projects/*/project.json). Animation code works on
// "canonical" frames (the approved animation clock); the solver maps output frames onto it.

export type Vec2 = [number, number];

export interface CameraKey {
  /** Canonical frame of this key. */
  at: number;
  /** 1 = approved framing. Zoom is about `focus`, which keeps its approved screen position. */
  zoom: number;
  /** Focus point in geometry (authoring) coordinates. */
  focus: Vec2;
  /** Optional screen-space pan (px) keeping the zoomed knot centred in the stage. */
  pan?: Vec2;
}

export interface NarrationSpec {
  text: string;
  /** Name of a cue in the scene's `cues` (or "start") — narration starts on this animation event. */
  cue: string;
  /** Extra frames after the cue (>= 0). */
  offset?: number;
  /** Optional per-scene file for the "import" provider (relative to the project directory). */
  importFile?: string;
}

export interface SceneSpec {
  id: string;
  method: string;
  /** Canonical frame range [from, to] (inclusive) this scene plays. */
  src: [number, number];
  caption: string;
  review?: boolean;
  /** Playback slow-down of the scene's action (1 = canonical speed). */
  stretch?: number;
  /** Upper bound the solver may raise `stretch` to when narration needs more time. */
  maxStretch?: number;
  /** Frames to hold the last canonical frame at the end of the scene (designed hold). */
  holdEnd?: number;
  /** Canonical frame where narration-driven extra time is inserted as a pause (default: `to`). */
  extendAt?: number;
  /** Named animation events (canonical frames). */
  cues?: Record<string, number>;
  narration?: NarrationSpec;
}

export interface MethodSpec {
  id: string;
  title: string;
  camera?: CameraKey[];
}

export interface VoiceSpec {
  provider: ProviderId;
  google?: {languageCode: string; name: string; speakingRate?: number};
  edge?: {voice: string; rate?: string};
  placeholder?: {charsPerSecond: number};
  /** Directory (relative to project dir) holding <sceneId>.mp3|wav for the import provider. */
  importDir?: string;
}

export type ProviderId = 'google' | 'edge' | 'import' | 'placeholder';

export interface AudioSpec {
  /** Silence kept after each narration clip before its scene may end. */
  tailPadFrames: number;
  /** Minimum silence between two narration clips. */
  minGapFrames: number;
  /** Peak ceiling (dBFS). Clips above it are attenuated (never boosted). */
  peakTargetDb: number;
  narrationVolume: number;
  /** Skip leading/trailing silence of each clip at playback (files are not modified). Default true. */
  trimSilence?: boolean;
  /** Level below which audio counts as silence. Default -45 dBFS. */
  silenceDb?: number;
  /** Silence kept before/after speech when trimming. Default 0.06 s. */
  keepPadSec?: number;
}

export interface SfxEvent {
  scene: string;
  cue: string;
  /** File relative to public/. */
  file: string;
  volume?: number;
}

export interface ProjectSpec {
  id: string;
  version: string;
  fps: number;
  width: number;
  height: number;
  /** Frames of the stage dip between methods (fade-out uses fade + 1). */
  methodFade: number;
  methods: MethodSpec[];
  scenes: SceneSpec[];
  voice?: VoiceSpec;
  audio?: AudioSpec;
  sfx?: {enabled: boolean; volume: number; events: SfxEvent[]};
}

/** Measured narration clip (written by the voice-over CLI). */
export interface ClipMeasure {
  sceneId: string;
  /** Path relative to public/. */
  file: string;
  durationSec: number;
  /** Leading/trailing silence measured in the file (seconds). */
  leadSilenceSec?: number;
  trailSilenceSec?: number;
  peakDb: number;
  gain: number;
  provider: ProviderId;
  placeholder: boolean;
  text: string;
  hash: string;
}

export interface ResolvedScene {
  id: string;
  method: string;
  caption: string;
  review: boolean;
  start: number;
  duration: number;
  src: [number, number];
  stretch: number;
  /** Frozen pauses inserted when the canonical clock reaches `at` (sorted by `at`). */
  pauses: {at: number; frames: number}[];
  /** Cue name -> output frame. */
  cues: Record<string, number>;
}

export interface ResolvedMethod {
  id: string;
  title: string;
  start: number;
  end: number; // inclusive
  fadeIn: boolean;
  fadeOut: boolean;
  camera: CameraKey[];
}

export interface ResolvedAudio {
  kind: 'narration' | 'sfx';
  sceneId: string;
  file: string;
  start: number;
  durationFrames: number;
  /** Source frames skipped at the start of the file (leading silence). */
  trimBefore?: number;
  volume: number;
  text?: string;
  placeholder?: boolean;
  peakDb?: number;
}

export interface ResolvedTimeline {
  projectId: string;
  version: string;
  fps: number;
  width: number;
  height: number;
  durationInFrames: number;
  methodFade: number;
  scenes: ResolvedScene[];
  methods: ResolvedMethod[];
  audio: ResolvedAudio[];
  narrated: boolean;
  warnings: string[];
}
