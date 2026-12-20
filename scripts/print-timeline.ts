// Prints a resolved timeline as JSON (used by render-checkpoints.mjs).
import fs from 'node:fs';
import {COMPOSITIONS} from '../src/timeline';
const which = process.argv[2] ?? 'KojaKnots';
const c = COMPOSITIONS[which];
if (!c) throw new Error(`unknown composition ${which}`);
const t = c.narratedPath && fs.existsSync(`public/${c.narratedPath}`) ? JSON.parse(fs.readFileSync(`public/${c.narratedPath}`, 'utf8')) : c.silent;
process.stdout.write(JSON.stringify(t));
