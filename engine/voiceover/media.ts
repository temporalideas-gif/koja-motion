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

/** Leading and trailing silence (seconds) below `db`, via silencedetect. */
export const silenceBounds = (file: string, db = -45, total?: number): {lead: number; trail: number} => {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', `silencedetect=n=${db}dB:d=0.03`, '-f', 'null', '-'], {encoding: 'utf8'});
  const err = r.stderr ?? '';
  const starts = [...err.matchAll(/silence_start: (-?[\d.e-]+)/g)].map((m) => Math.max(0, Number(m[1])));
  const ends = [...err.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]));
  const dur = total ?? probeDuration(file);
  const lead = starts.length && starts[0] <= 0.001 ? (ends[0] ?? dur) : 0;
  // A trailing silence has a start but no end (or ends at the file end).
  const lastStart = starts[starts.length - 1];
  const trail = starts.length && (ends.length < starts.length || ends[ends.length - 1] >= dur - 0.02) && lastStart > 0.001 ? dur - lastStart : 0;
  if (lead >= dur - 0.05) return {lead: 0, trail: 0}; // all silent: leave untouched
  return {lead: Math.round(lead * 1000) / 1000, trail: Math.round(Math.max(0, trail) * 1000) / 1000};
};

export const run = (bin: string, args: string[]) => {
  const r = spawnSync(bin, args, {encoding: 'utf8'});
  if (r.status !== 0) throw new Error(`${bin} failed (${r.status}): ${(r.stderr || r.stdout || '').slice(-800)}`);
  return r.stdout;
};
