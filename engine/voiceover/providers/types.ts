import type {ProviderId, VoiceSpec} from '../../timeline/types';

export interface SynthesisProvider {
  id: ProviderId;
  /** True if requests cost money (subject to the character limit and explicit confirmation). */
  billable: boolean;
  ext: 'mp3' | 'wav';
  /** Parameters that affect the audio (part of the cache key). */
  params: (voice: VoiceSpec) => Record<string, unknown>;
  synthesize: (text: string, outFile: string, voice: VoiceSpec) => Promise<void>;
}
