// Google Cloud Text-to-Speech (REST v1), e.g. Chirp 3 HD Indonesian voices.
// Auth (first match): GOOGLE_TTS_API_KEY (API key restricted to the Text-to-Speech API), or
// Application Default Credentials (GOOGLE_APPLICATION_CREDENTIALS service-account file, set by
// google-github-actions/auth in CI). Credentials are never written to disk by this code.
import fs from 'node:fs';
import type {SynthesisProvider} from './types';

const ENDPOINT = 'https://texttospeech.googleapis.com/v1/text:synthesize';
const VOICES = 'https://texttospeech.googleapis.com/v1/voices';

const authHeaders = async (endpoint = ENDPOINT, query = ''): Promise<{url: string; headers: Record<string, string>}> => {
  const key = process.env.GOOGLE_TTS_API_KEY;
  if (key) return {url: `${endpoint}?${query}${query ? '&' : ''}key=${encodeURIComponent(key)}`, headers: {}};
  const {GoogleAuth} = await import('google-auth-library');
  const auth = new GoogleAuth({scopes: ['https://www.googleapis.com/auth/cloud-platform']});
  const client = await auth.getClient();
  const token = (await client.getAccessToken()).token;
  if (!token) throw new Error('Google auth: no access token (set GOOGLE_TTS_API_KEY or GOOGLE_APPLICATION_CREDENTIALS)');
  const headers: Record<string, string> = {Authorization: `Bearer ${token}`};
  const project = process.env.GOOGLE_CLOUD_PROJECT;
  if (project) headers['x-goog-user-project'] = project;
  return {url: `${endpoint}${query ? '?' + query : ''}`, headers};
};

const redact = (t: string) => t.replace(/key=[^&\s"]+/g, 'key=***').slice(0, 600);

/** Free credential check: lists voices (no synthesis, not billed). Returns voice names for the language. */
export const listGoogleVoices = async (languageCode: string): Promise<string[]> => {
  const {url, headers} = await authHeaders(VOICES, `languageCode=${encodeURIComponent(languageCode)}`);
  const res = await fetch(url, {headers});
  if (!res.ok) throw new Error(`Google TTS voices HTTP ${res.status}: ${redact(await res.text())}`);
  const json = (await res.json()) as {voices?: {name: string}[]};
  return (json.voices ?? []).map((v) => v.name).sort();
};

export const googleProvider: SynthesisProvider = {
  id: 'google',
  billable: true,
  ext: 'mp3',
  params: (v) => ({...(v.google ?? {}), audioEncoding: 'MP3', sampleRateHertz: 24000}),
  synthesize: async (text, outFile, v) => {
    if (!v.google) throw new Error('voice.google is not configured');
    const {url, headers} = await authHeaders();
    const body = {
      input: {text},
      voice: {languageCode: v.google.languageCode, name: v.google.name},
      audioConfig: {audioEncoding: 'MP3', sampleRateHertz: 24000, ...(v.google.speakingRate ? {speakingRate: v.google.speakingRate} : {})},
    };
    const res = await fetch(url, {method: 'POST', headers: {'Content-Type': 'application/json', ...headers}, body: JSON.stringify(body)});
    if (!res.ok) {
      const msg = redact(await res.text());
      throw new Error(`Google TTS HTTP ${res.status}: ${msg}`);
    }
    const json = (await res.json()) as {audioContent?: string};
    if (!json.audioContent) throw new Error('Google TTS: empty audioContent');
    fs.writeFileSync(outFile, Buffer.from(json.audioContent, 'base64'));
  },
};
