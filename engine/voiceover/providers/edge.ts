// Edge TTS (internal testing only): uses the `edge-tts` CLI (pip install edge-tts).
import {spawnSync} from 'node:child_process';
import type {SynthesisProvider} from './types';

export const edgeProvider: SynthesisProvider = {
  id: 'edge',
  billable: false,
  ext: 'mp3',
  params: (v) => ({...(v.edge ?? {})}),
  synthesize: async (text, outFile, v) => {
    const voice = v.edge?.voice ?? 'id-ID-ArdiNeural';
    const args = ['--voice', voice, '--text', text, '--write-media', outFile];
    if (v.edge?.rate) args.push(`--rate=${v.edge.rate}`);
    const r = spawnSync('edge-tts', args, {encoding: 'utf8'});
    if (r.error) throw new Error('edge-tts not found: install with "pip install edge-tts"');
    if (r.status !== 0) throw new Error(`edge-tts failed: ${(r.stderr || '').slice(-600)}`);
  },
};
