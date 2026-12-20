// KOJA Ilustrasi (style v3): hand-inked illustration on paper, cut-out animation.
// Source of truth for colours/type; see docs/STYLE_V3_ILUSTRASI.md. Change only with approval.
import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

export const ILLU = {
  paper: '#FAF6EC', // matches the paper of the Gemini backgrounds (measured)
  paperShade: '#EFEDE6',
  ink: '#151515',
  inkSoft: '#4A4A48',
  teal: '#005A5C', // KOJA logo teal
  orange: '#F0680C', // KOJA logo orange
  navy: '#2B3346', // hoodie
  water: '#BCD3D6',
  wood: '#B98F62',
  grass: '#8FA35A',
  skin: '#E7B48F',
} as const;

export const HAND = '"Gochi Hand", "Comic Neue", cursive';

export const TYPE = {
  title: {size: 76, lineHeight: 1.12},
  label: {size: 46, lineHeight: 1.15},
  caption: {size: 58, lineHeight: 1.12},
} as const;

/** Default text boxes inside the platform safe zones (src/platform/safeZones.ts). */
export const ILLU_LAYOUT = {
  marginX: 84,
  right: 940,
  logo: {y: 300, h: 96},
  title: {top: 420, bottom: 640},
  caption: {bottom: 1460},
} as const;

export const handFontReady = loadFont({family: 'Gochi Hand', url: staticFile('fonts/GochiHand-Regular.woff2'), weight: '400', format: 'woff2'});

/** Shared base asset kit (character poses, props, backgrounds) used by every illustrated video. */
export const KIT_ID = 'kit-koja';
