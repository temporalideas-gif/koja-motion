// FFprobe / FFmpeg helpers (no shell; arguments passed as arrays).
import {execFileSync, spawnSync} from 'node:child_process';

export const hasTool = (bin: string): boolean => spawnSync(bin, ['-version'], {stdio: 'ignore'}).status === 0;

export const requireTools = () => {
  for (const t of ['ffmpeg', 'ffprobe']) if (!hasTool(t)) throw new Error(`${t} not found on PATH`);
};

/** Exact media duration in seconds (container duration). */
export const probeDuration = (file: string): number => {
  const out = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', file]).toString().trim();
  const d = Number(out);
  if (!Number.isFinite(d) || d <= 0) throw new Error(`ffprobe: bad duration for ${file}: "${out}"`);
  return d;
};

/** Sample peak in dBFS (ffmpeg volumedetect). */
export const peakDb = (file: string): number => {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', 'volumedetect', '-f', 'null', '-'], {encoding: 'utf8'});
  const m = /max_volume:\s*(-?[\d.]+|-inf) dB/.exec(r.stderr ?? '');
  if (!m) throw new Error(`volumedetect failed for ${file}`);
  return m[1] === '-inf' ? -120 : Number(m[1]);
};

export const run = (bin: string, args: string[]) => {
  const r = spawnSync(bin, args, {encoding: 'utf8'});
  if (r.status !== 0) throw new Error(`${bin} failed (${r.status}): ${(r.stderr || r.stdout || '').slice(-800)}`);
  return r.stdout;
};
