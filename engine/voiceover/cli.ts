#!/usr/bin/env -S npx tsx
// Voice-over engine CLI (provider-independent, cache-first, audio-driven timeline).
//
//   tsx engine/voiceover/cli.ts plan     --project projects/koja-knots/project.json [--provider P]
//   tsx engine/voiceover/cli.ts generate --project ... [--provider P] [--confirm-billable] [--char-limit N] [--force]
//   tsx engine/voiceover/cli.ts resolve  --project ... [--sfx]
//   tsx engine/voiceover/cli.ts build    (= generate + resolve)
//   tsx engine/voiceover/cli.ts check-google --project ...   (free: verifies credentials + voice, no synthesis)
//
// Providers: google (billable; Chirp 3 HD), edge (testing), import (files), placeholder (timing tests).
// Env: TTS_PROVIDER, TTS_CHAR_LIMIT (default 1500), TTS_CONFIRM_BILLABLE=true,
//      GOOGLE_TTS_API_KEY | GOOGLE_APPLICATION_CREDENTIALS (+ GOOGLE_CLOUD_PROJECT).
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import type {ClipMeasure, ProviderId} from '../timeline/types';
import {DEFAULT_AUDIO, solveTimeline} from '../timeline/solve';
import {audioDir, loadProject, LoadedProject, manifestPath, outDir, publicRel, timelinePath, usagePath} from './project';
import {peakDb, probeDuration, requireTools, silenceBounds} from './media';
import {googleProvider, listGoogleVoices} from './providers/google';
import {edgeProvider} from './providers/edge';
import {placeholderProvider} from './providers/placeholder';
import type {SynthesisProvider} from './providers/types';

// Local convenience: load .env if present (git-ignored). CI passes secrets as env vars instead.
if (fs.existsSync('.env')) process.loadEnvFile('.env');

const ENGINE_VERSION = 1;
const PROVIDERS: Record<Exclude<ProviderId, 'import'>, SynthesisProvider> = {google: googleProvider, edge: edgeProvider, placeholder: placeholderProvider};

interface Manifest {
  projectId: string;
  provider: ProviderId;
  generatedAt: string;
  clips: Record<string, ClipMeasure>;
}

const args = process.argv.slice(2);
const cmd = args[0];
const flag = (name: string) => args.includes(`--${name}`);
const opt = (name: string, def?: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : def;
};

const sha = (s: string | Buffer) => crypto.createHash('sha256').update(s).digest('hex').slice(0, 20);

const providerOf = (p: LoadedProject): ProviderId => (opt('provider') ?? process.env.TTS_PROVIDER ?? p.spec.voice?.provider ?? 'placeholder') as ProviderId;

interface Job {
  sceneId: string;
  text: string;
  hash: string;
  file: string; // absolute
  cached: boolean;
  source?: string; // import provider: source file
}

const IMPORT_EXT = ['.wav', '.mp3', '.m4a', '.flac', '.ogg'];
/** Clean-up for human recordings (phone voice memos): low-cut, light denoise, gentle compression,
 *  loudness normalised to -16 LUFS / -1.5 dBTP, mono 48 kHz. */
export const VOICE_POLISH = 'highpass=f=85,lowpass=f=12000,afftdn=nf=-28,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2,loudnorm=I=-16:TP=-1.5:LRA=9';

const planJobs = (p: LoadedProject, provider: ProviderId): Job[] => {
  const voice = p.spec.voice ?? {provider};
  const jobs: Job[] = [];
  for (const s of p.spec.scenes) {
    if (!s.narration) continue;
    const text = s.narration.text.trim();
    if (provider === 'import') {
      const base = s.narration.importFile ?? path.join(voice.importDir ?? 'audio-import', s.id);
      const candidates = s.narration.importFile ? [path.join(p.dir, base)] : IMPORT_EXT.map((e) => path.join(p.dir, base + e));
      const source = candidates.find((c) => fs.existsSync(c));
      if (!source) throw new Error(`import: no audio for ${s.id} (looked for ${candidates.map((c) => path.relative(p.root, c)).join(', ')})`);
      const hash = sha(Buffer.concat([Buffer.from(`import:${ENGINE_VERSION}:${VOICE_POLISH}:`), fs.readFileSync(source)]));
      const file = path.join(audioDir(p), `${s.id}-${hash}.wav`);
      jobs.push({sceneId: s.id, text, hash, file, cached: fs.existsSync(file), source});
    } else {
      const prov = PROVIDERS[provider];
      if (!prov) throw new Error(`unknown provider "${provider}"`);
      const hash = sha(JSON.stringify({v: ENGINE_VERSION, provider, params: prov.params(voice), text}));
      const file = path.join(audioDir(p), `${s.id}-${hash}.${prov.ext}`);
      jobs.push({sceneId: s.id, text, hash, file, cached: fs.existsSync(file)});
    }
  }
  return jobs;
};

const charLimit = () => Number(opt('char-limit') ?? process.env.TTS_CHAR_LIMIT ?? 1500);

const plan = (p: LoadedProject) => {
  const provider = providerOf(p);
  const jobs = planJobs(p, provider);
  const billable = provider !== 'import' && PROVIDERS[provider].billable;
  const pending = jobs.filter((j) => !j.cached);
  const chars = pending.reduce((a, j) => a + j.text.length, 0);
  console.log(`project ${p.spec.id} · provider ${provider}${billable ? ' (BILLABLE)' : ''}`);
  for (const j of jobs) console.log(`  ${j.sceneId}  ${j.cached ? 'cached ' : 'MISSING'}  ${String(j.text.length).padStart(3)} chars  ${j.text}`);
  console.log(`  total ${jobs.reduce((a, j) => a + j.text.length, 0)} chars; to synthesize: ${pending.length} clips, ${chars} chars${billable ? ` (limit ${charLimit()})` : ''}`);
  return {provider, jobs, pending, chars, billable};
};

const generate = async (p: LoadedProject) => {
  requireTools();
  const {provider, jobs, pending, chars, billable} = plan(p);
  fs.mkdirSync(audioDir(p), {recursive: true});
  if (flag('force')) pending.push(...jobs.filter((j) => j.cached && !pending.includes(j)));
  if (billable && pending.length) {
    const confirmed = flag('confirm-billable') || process.env.TTS_CONFIRM_BILLABLE === 'true';
    if (!confirmed) throw new Error(`refusing billable synthesis of ${chars} chars without --confirm-billable (or TTS_CONFIRM_BILLABLE=true)`);
    if (chars > charLimit()) throw new Error(`character limit exceeded: ${chars} > ${charLimit()} (raise TTS_CHAR_LIMIT deliberately)`);
  }
  const voice = {...(p.spec.voice ?? {}), provider};
  for (const j of pending) {
    const tmp = `${j.file}.tmp${path.extname(j.file)}`;
    if (provider === 'import') {
      const r = spawnSync('ffmpeg', ['-nostdin', '-v', 'error', '-y', '-i', j.source!, '-af', VOICE_POLISH, '-ac', '1', '-ar', '48000', tmp], {encoding: 'utf8'});
      if (r.status !== 0) throw new Error(`import: could not process ${path.basename(j.source!)}: ${r.stderr}`);
    }
    else await PROVIDERS[provider].synthesize(j.text, tmp, voice);
    probeDuration(tmp); // validate before committing to the cache
    fs.renameSync(tmp, j.file);
    console.log(`  synthesized ${j.sceneId} -> ${path.relative(p.root, j.file)}`);
  }
  if (billable && pending.length) {
    const ledger = fs.existsSync(usagePath(p)) ? JSON.parse(fs.readFileSync(usagePath(p), 'utf8')) : {entries: []};
    ledger.entries.push({at: new Date().toISOString(), provider, chars: pending.reduce((a, j) => a + j.text.length, 0), clips: pending.length});
    ledger.totalChars = ledger.entries.reduce((a: number, e: {chars: number}) => a + e.chars, 0);
    fs.writeFileSync(usagePath(p), JSON.stringify(ledger, null, 2));
  }
  writeManifest(p, provider, jobs);
};

const writeManifest = (p: LoadedProject, provider: ProviderId, jobs: Job[]) => {
  const target = (p.spec.audio ?? DEFAULT_AUDIO).peakTargetDb;
  const clips: Record<string, ClipMeasure> = {};
  for (const j of jobs) {
    if (!fs.existsSync(j.file)) throw new Error(`missing audio for ${j.sceneId}; run generate`);
    const durationSec = probeDuration(j.file);
    const peak = peakDb(j.file);
    const gain = peak > target ? Math.pow(10, (target - peak) / 20) : 1; // attenuate only
    clips[j.sceneId] = {sceneId: j.sceneId, file: publicRel(p, j.file), durationSec, peakDb: peak, gain: Math.round(gain * 1000) / 1000, provider, placeholder: provider === 'placeholder', text: j.text, hash: j.hash};
  }
  const m: Manifest = {projectId: p.spec.id, provider, generatedAt: new Date().toISOString(), clips};
  fs.mkdirSync(outDir(p), {recursive: true});
  fs.writeFileSync(manifestPath(p), JSON.stringify(m, null, 2));
  console.log(`manifest: ${path.relative(p.root, manifestPath(p))}`);
};

const resolve = (p: LoadedProject) => {
  requireTools();
  if (!fs.existsSync(manifestPath(p))) throw new Error('no manifest; run generate first');
  const m = JSON.parse(fs.readFileSync(manifestPath(p), 'utf8')) as Manifest;
  // Re-measure: the manifest must describe the files actually on disk.
  for (const c of Object.values(m.clips)) {
    const abs = path.join(p.root, 'public', c.file);
    if (!fs.existsSync(abs)) throw new Error(`manifest references missing file ${c.file}`);
    c.durationSec = probeDuration(abs);
    const sb = silenceBounds(abs, p.spec.audio?.silenceDb ?? DEFAULT_AUDIO.silenceDb, c.durationSec);
    c.leadSilenceSec = sb.lead;
    c.trailSilenceSec = sb.trail;
  }
  const spec = flag('sfx') ? {...p.spec, sfx: p.spec.sfx ? {...p.spec.sfx, enabled: true} : undefined} : p.spec;
  let sfxDurations: Record<string, number> | undefined;
  if (spec.sfx?.enabled) {
    sfxDurations = {};
    for (const e of spec.sfx.events) sfxDurations[e.file] = Math.ceil(probeDuration(path.join(p.root, 'public', e.file)) * spec.fps);
  }
  const tl = solveTimeline(spec, {clips: m.clips, sfxDurations});
  fs.writeFileSync(timelinePath(p), JSON.stringify(tl, null, 2));
  const narr = tl.audio.filter((a) => a.kind === 'narration');
  console.log(`timeline: ${path.relative(p.root, timelinePath(p))} · ${tl.durationInFrames} frames (${(tl.durationInFrames / tl.fps).toFixed(2)} s) · ${narr.length} narration clips · sfx ${spec.sfx?.enabled ? 'on' : 'off'}`);
  for (const s of tl.scenes) console.log(`  ${s.id} start ${s.start} dur ${s.duration} stretch ${s.stretch} pauses ${JSON.stringify(s.pauses)}`);
  for (const c of Object.values(m.clips)) if ((c.leadSilenceSec ?? 0) + (c.trailSilenceSec ?? 0) > 0.05) console.log(`  ${c.sceneId} clip ${c.durationSec.toFixed(2)} s · silence lead ${c.leadSilenceSec} s / trail ${c.trailSilenceSec} s${spec.audio?.trimSilence === false ? '' : ' (trimmed at playback)'}`);
  if (narr.some((a) => a.placeholder)) console.log('WARNING: placeholder narration — timing test only, not for publication');
  for (const w of tl.warnings) console.log(`WARNING: ${w}`);
};

// Free Google check: credentials work and the configured voice exists. Makes no synthesis request.
const checkGoogle = async (p: LoadedProject) => {
  const g = p.spec.voice?.google;
  if (!g) throw new Error('voice.google is not configured');
  const voices = await listGoogleVoices(g.languageCode);
  const chirp = voices.filter((v) => v.includes('Chirp3-HD'));
  console.log(`Google credentials OK · ${voices.length} ${g.languageCode} voices (${chirp.length} Chirp 3 HD) · no audio synthesised, nothing billed`);
  if (!voices.includes(g.name)) throw new Error(`configured voice ${g.name} not offered; Chirp 3 HD voices: ${chirp.join(', ') || 'none'}`);
  console.log(`voice ${g.name}: available`);
};

const main = async () => {
  const p = loadProject(opt('project', 'projects/koja-knots/project.json')!);
  if (cmd === 'plan') plan(p);
  else if (cmd === 'check-google') await checkGoogle(p);
  else if (cmd === 'generate') await generate(p);
  else if (cmd === 'resolve') resolve(p);
  else if (cmd === 'build') {
    await generate(p);
    resolve(p);
  } else {
    console.log('usage: cli.ts plan|check-google|generate|resolve|build --project <project.json> [--provider google|edge|import|placeholder] [--confirm-billable] [--char-limit N] [--sfx] [--force]');
    process.exit(2);
  }
};

main().catch((e) => {
  console.error(`ERROR: ${(e as Error).message}`);
  process.exit(1);
});
