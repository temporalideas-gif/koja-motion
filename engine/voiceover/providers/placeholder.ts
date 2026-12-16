// Placeholder narration for timing tests only (quiet tone; length estimated from text).
// Never use for publication — the timeline marks these clips as placeholders.
import {run} from '../media';
import type {SynthesisProvider} from './types';

export const placeholderProvider: SynthesisProvider = {
  id: 'placeholder',
  billable: false,
  ext: 'wav',
  params: (v) => ({...(v.placeholder ?? {charsPerSecond: 14})}),
  synthesize: async (text, outFile, v) => {
    const cps = v.placeholder?.charsPerSecond ?? 14;
    const d = Math.max(0.8, text.length / cps).toFixed(3);
    const fadeOut = (Number(d) - 0.08).toFixed(3);
    run('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', `sine=frequency=220:sample_rate=24000:duration=${d}`, '-af', `volume=6,afade=t=in:d=0.04,afade=t=out:st=${fadeOut}:d=0.08`, '-ac', '1', outFile]);
  },
};
