// Prints a resolved timeline as JSON (used by render-checkpoints.mjs).
import fs from 'node:fs';
import {TIMELINE_SILENT, TIMELINE_V1, NARRATED_TIMELINE_PATH} from '../src/timeline';
const which = process.argv[2] ?? 'KojaKnots';
const t = which === 'KojaKnotsV1' ? TIMELINE_V1 : which === 'KojaKnotsNarrated' ? JSON.parse(fs.readFileSync(`public/${NARRATED_TIMELINE_PATH}`, 'utf8')) : TIMELINE_SILENT;
process.stdout.write(JSON.stringify(t));
