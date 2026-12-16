// Visual system. Change here only with approval (see CLAUDE.md).
export const W = 1080;
export const H = 1920;
export const FPS = 30;
export const DURATION = 960; // 32 s

export const COLORS = {
  bg: '#101923',
  bgInner: '#16222E',
  line: '#C7FA5C',
  outline: '#070D14',
  hook: '#C5CBD3',
  hookDark: '#7E8792',
  text: '#F3F1EA',
  textDim: 'rgba(243,241,234,0.62)',
  arrow: '#F3F1EA',
} as const;

export const STROKE = {
  rope: 9, // fishing line
  hook: 10, // hook wire
  outline: 4, // extra width of the dark outline that makes crossings readable
} as const;

// Layout zones (px). Text never enters the stage; the line never enters the text zones.
export const LAYOUT = {
  marginX: 96,
  headerTop: 150,
  stageTop: 345,
  stageBottom: 1470,
  captionTop: 1490,
  // Below ~1640 and the right ~130 px are reserved for platform UI.
  safeBottom: 1640,
} as const;

/** Uniform stage scale: geometry is authored at 1x around the eye, then scaled for legibility. */
export const STAGE = {scale: 1.25, eyeScreenY: 700} as const;

export const FONT = 'Inter, "Helvetica Neue", Arial, sans-serif';
