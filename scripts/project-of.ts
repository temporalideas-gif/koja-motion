// Prints GITHUB_ENV lines for a composition: project file/dir/id and its QA script.
//   npx tsx scripts/project-of.ts SenarMulticolorNarrated >> "$GITHUB_ENV"
import fs from 'node:fs';
import path from 'node:path';
import {COMPOSITIONS} from '../src/timeline';
const id = process.argv[2];
const c = COMPOSITIONS[id ?? ''];
if (!c) {
  console.error(`unknown composition "${id}". Known: ${Object.keys(COMPOSITIONS).join(', ')}`);
  process.exit(1);
}
const spec = JSON.parse(fs.readFileSync(c.project, 'utf8')) as {id: string};
console.log(`PROJECT=${c.project}`);
console.log(`PROJECT_DIR=${path.dirname(c.project)}`);
console.log(`PROJECT_ID=${spec.id}`);
console.log(`QA_SCRIPT=${c.qa}`);
