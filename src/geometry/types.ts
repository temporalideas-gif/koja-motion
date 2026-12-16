import type {V3} from './vec';

export interface Arrow {
  /** SVG path in composition coordinates; the arrowhead is drawn at the path end. */
  d: string;
  /** Visible from..to (frames, absolute); fades in/out. */
  from: number;
  to: number;
}

export interface LineState {
  /** The whole line as one continuous polyline (main-line end -> tag end). */
  pts: V3[];
  arrows: Arrow[];
}
