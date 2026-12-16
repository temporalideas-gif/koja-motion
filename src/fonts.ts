// Inter is bundled (public/fonts, OFL-1.1) so renders are identical locally and on CI runners.
import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

const faces: [string, string][] = [
  ['600', 'fonts/Inter-SemiBold.otf'],
  ['700', 'fonts/Inter-Bold.otf'],
  ['800', 'fonts/Inter-ExtraBold.otf'],
];

export const fontsReady = Promise.all(
  faces.map(([weight, file]) => loadFont({family: 'Inter', url: staticFile(file), weight, format: 'opentype'})),
);
