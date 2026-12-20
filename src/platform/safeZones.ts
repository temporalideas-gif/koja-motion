// Platform safe zones for 1080x1920 vertical video (Instagram Reels / feed / profile grid,
// also compatible with TikTok and YouTube Shorts). Values are deliberately conservative:
// the platform UI differs by device, app version and caption length.
// See docs/PLATFORM_SAFE_ZONES.md for the reasoning and the review checklist.

export const FRAME = {w: 1080, h: 1920} as const;

/** Crops that show only part of the 9:16 frame (centred vertically). */
export const CROPS = {
  /** Profile grid tile, 3:4 → 1080x1440. */
  grid34: {top: 240, bottom: 1680},
  /** Feed post preview, 4:5 → 1080x1350. */
  feed45: {top: 285, bottom: 1635},
  /** Older square grid, 1:1 → 1080x1080 (title-only check). */
  square: {top: 420, bottom: 1500},
} as const;

/** Areas covered by the Reels player UI (organic). Nothing readable may sit here. */
export const REELS_UI = {
  /** Status bar, "Reels" label, camera icon. */
  top: 250,
  /** Username + Follow, 1–2 caption lines, audio/collab row, progress bar. */
  bottom: 1480,
  /** Like / comment / share / save / more column and audio disc (lower half only). */
  rightColumn: {x: 940, top: 1000, bottom: 1850},
  left: 60,
} as const;

/**
 * Where text may go.
 * - title: the dominant title / hook. Visible in the Reels player, the 4:5 feed crop and the 3:4 grid.
 *   It must be on screen from frame 0 (the first frame and the cover are what people see while scrolling).
 * - caption: per-scene captions (≤ 2 lines), above the Reels bottom UI.
 */
export const TEXT_SAFE = {
  x0: 72,
  x1: 940,
  title: {top: 300, bottom: 640},
  caption: {top: 1100, bottom: REELS_UI.bottom - 10},
  /** Everything readable (labels, cards, buttons): inside these bounds. */
  any: {top: 300, bottom: 1470},
} as const;

export type Box = {id: string; x0: number; y0: number; x1: number; y1: number};

/** Returns human-readable violations of a text box against the platform zones. */
export const checkTextBox = (b: Box, kind: 'title' | 'caption' | 'any' = 'any'): string[] => {
  const out: string[] = [];
  const zone = kind === 'title' ? TEXT_SAFE.title : kind === 'caption' ? TEXT_SAFE.caption : TEXT_SAFE.any;
  if (b.y0 < zone.top) out.push(`${b.id}: top ${Math.round(b.y0)} < ${zone.top} (${kind}: cut by grid/feed crop or Reels top UI)`);
  if (b.y1 > zone.bottom) out.push(`${b.id}: bottom ${Math.round(b.y1)} > ${zone.bottom} (${kind}: under Reels username/caption UI)`);
  if (b.x0 < TEXT_SAFE.x0) out.push(`${b.id}: left ${Math.round(b.x0)} < ${TEXT_SAFE.x0}`);
  const rc = REELS_UI.rightColumn;
  if (b.x1 > TEXT_SAFE.x1 && b.y1 > rc.top && b.y0 < rc.bottom) out.push(`${b.id}: right ${Math.round(b.x1)} > ${TEXT_SAFE.x1} (under like/comment/share/save column)`);
  return out;
};
