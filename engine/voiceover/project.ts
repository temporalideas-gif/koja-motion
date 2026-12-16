import fs from 'node:fs';
import path from 'node:path';
import type {ProjectSpec} from '../timeline/types';
import {cueFrame} from '../timeline/solve';

export interface LoadedProject {
  spec: ProjectSpec;
  /** Directory containing project.json. */
  dir: string;
  /** Repository root (where public/ lives). */
  root: string;
}

export const loadProject = (file: string, root = process.cwd()): LoadedProject => {
  const spec = JSON.parse(fs.readFileSync(file, 'utf8')) as ProjectSpec;
  const errors: string[] = [];
  if (!spec.id || !/^[a-z0-9-]+$/.test(spec.id)) errors.push('id must be kebab-case');
  const ids = new Set<string>();
  for (const s of spec.scenes) {
    if (ids.has(s.id)) errors.push(`duplicate scene ${s.id}`);
    ids.add(s.id);
    if (s.src[1] < s.src[0]) errors.push(`${s.id}: src range reversed`);
    if (s.narration) {
      try {
        cueFrame(s, s.narration.cue);
      } catch (e) {
        errors.push(`${s.id}: ${(e as Error).message}`);
      }
      if (!s.narration.text?.trim()) errors.push(`${s.id}: empty narration text`);
    }
  }
  if (errors.length) throw new Error(`invalid project ${file}:\n - ${errors.join('\n - ')}`);
  return {spec, dir: path.dirname(path.resolve(file)), root};
};

export const outDir = (p: LoadedProject) => path.join(p.root, 'public', 'voiceover', p.spec.id);
export const audioDir = (p: LoadedProject) => path.join(outDir(p), 'audio');
export const manifestPath = (p: LoadedProject) => path.join(outDir(p), 'manifest.json');
export const timelinePath = (p: LoadedProject) => path.join(outDir(p), 'timeline.json');
export const usagePath = (p: LoadedProject) => path.join(outDir(p), 'usage.json');
/** Path relative to public/ (what Remotion's staticFile() expects). */
export const publicRel = (p: LoadedProject, abs: string) => path.relative(path.join(p.root, 'public'), abs).split(path.sep).join('/');
