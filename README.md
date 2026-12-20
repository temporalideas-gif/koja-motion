# KOJA Fishing — “2 Cara Ikat Mata Kail” (Remotion)

1080×1920 · 30 fps · original SVG geometry only (no source footage is rendered).
**Status: preview stage — not approved for publication.** Unresolved knot topology is tracked in `VERIFICATION.md`.

## Videos in this repository
| Video | Compositions | Project | Status |
|---|---|---|---|
| 2 Cara Ikat Mata Kail | `KojaKnots`, `KojaKnotsNarrated`, `KojaKnotsV1` | `projects/koja-knots/` | preview |
| Ombak atau Ikan? (quiz) | `OmbakAtauIkan`, `OmbakAtauIkanNarrated` | `projects/ombak-atau-ikan/` | draft-1c |
| Demo KOJA Ilustrasi (placeholder art) | `IlluDemo`, `IlluDemoNarrated` | `projects/demo-ilustrasi/` | pipeline test |
| Cara Baca Warna Senar Multicolor (tips) | `SenarMulticolor`, `SenarMulticolorNarrated` | `projects/cara-baca-warna-senar-multicolor/` | checkpoints for review (`REVIEW.md`) |

**New videos (from Dec 2026) use the KOJA Ilustrasi style** — start with `/start-koja-motion`; see
`docs/WORKFLOW_KOJA_MOTION.md`, `docs/STYLE_V3_ILUSTRASI.md`, `docs/GEMINI_PROMPTS.md`, `docs/ASSET_PACKAGE.md`.

Earlier videos came from a GPT package (storyboard JSON + optional VO/assets/reference). The package is saved
as `projects/<slug>/storyboard.gpt.json`, turned into `project.json` + a scene module, checked
(`npm run qa:tips` / `npm run qa`), reviewed as checkpoints, and only then rendered with the
**Render video** workflow (pick the composition).

## Versions (compositions)
| Composition | What it is | Length |
|---|---|---|
| `KojaKnotsV1` | **Frozen approved preview** (v1): silent, 32 s, original captions. Kept for reference/regression. | 960 f (32.0 s) |
| `KojaKnots` | **v2 silent**: subtle camera zoom during threading/wrapping, ~1.8 s hold on each finished knot, “Buat lengkungan” captions, slower/eased pacing. Same topology as v1. | 1058 f (35.3 s) |
| `KojaKnotsNarrated` | v2 driven by narration audio: timeline stretches/pauses so each spoken line fits its animation event. Needs `npm run vo:build` first. | depends on audio |

---

## 📱 Run everything from your phone (no local installs)

Everything runs on GitHub’s servers. You only need the GitHub app or a mobile browser.

### Render a video
1. Open the repository on github.com (mobile browser: tap **⋯ → Desktop site** if the *Run workflow* button is hidden) or in the GitHub app.
2. **Actions** tab → **Render video** → **Run workflow**.
3. Pick the branch `main` (after the pull request is merged) and the options:
   - **Composition** — `KojaKnots` (silent v2), `KojaKnotsNarrated`, or `KojaKnotsV1`.
   - **Narration source** (narrated only) — `placeholder` (beeps, timing test, free) · `edge` (Microsoft Edge voice, internal testing only, free) · `import` (your own MP3/WAV, e.g. ElevenLabs) · `google` (Chirp 3 HD, **billable**).
   - **I approve billable Google TTS usage** — leave **off** unless you intend to pay for Google audio. When off, a `google` run only checks the credentials (free voice list), prints the character count and stops.
   - **Max characters** — hard cap for billable text per run (1–1500, default 1500; the full script is ~656 characters).
   - **Sound effects** — off by default.
   - **Output scale** — `0.5` for a fast low-res check, `1` for full 1080×1920.
4. Wait for the green tick (about 10–20 min at full size). Open the run: under **Annotations** a notice **Download MP4** shows the link, and the *publish* section of the Summary has **⬇️ Download MP4**. Tap that link and the `.mp4` itself downloads or plays (no zip; on iPhone: long-press → *Download Linked File*, or open it → Share → *Save to Files*). The same link is on the repo's **Releases** page (`video-<run id>`, newest first; the newest 30 are kept).
   - The link works for anyone who has it while the repository is public. Untick **Buat link download MP4 langsung** for a run that must not get a link.
   - Developers: **Artifacts** (bottom of the run page) still holds a `.zip` with the MP4, the QA report and (narrated) the timeline and audio clips.

Artifacts are kept for 14 days. The run page’s **Summary** shows resolution/duration and the QA report.

### Or ask Claude Code
From a Claude Code session on this repository you can say e.g. *“run the Render video workflow for KojaKnots”*; it dispatches the workflow through the GitHub API and gives you the run link.

### Use your own narration (ElevenLabs or any MP3/WAV)
Upload one file per scene to `projects/koja-knots/audio-import/` named by scene id: `A01.mp3 … A06.mp3, B01.mp3 … B06.mp3` (`.wav .m4a .flac .ogg` also work). On the phone: GitHub → that folder → **Add file → Upload files**. Then run the workflow with **Narration source = import**.

---

## 🔑 Google Cloud Text-to-Speech setup (one time, for `google`)
**Android, step by step (recommended): [`docs/GOOGLE_CLOUD_SETUP_ANDROID.md`](docs/GOOGLE_CLOUD_SETUP_ANDROID.md)**, including a *free* credential test. Short version:

Chirp 3 HD voices are **billable** (check current pricing on Google’s Text-to-Speech pricing page; a full run is ~656 characters, cached clips are never re-billed in the same cache).

1. In Google Cloud Console (works in a mobile browser): create or choose a project and make sure **billing** is enabled.
2. **APIs & Services → Library → “Cloud Text-to-Speech API” → Enable.**
3. Choose **one** credential type:
   - **A. API key (simplest):** *APIs & Services → Credentials → Create credentials → API key*. Then **Edit key → API restrictions → Restrict key → Cloud Text-to-Speech API** → Save. Copy the key.
   - **B. Service account:** *IAM & Admin → Service accounts → Create*. No project role is required to call Text-to-Speech, but the account must belong to the billing-enabled project (if calls are refused, add the role *Service Usage Consumer*). Open it → **Keys → Add key → JSON** — a file downloads. Open it and copy all of its text.
4. In GitHub: repository **Settings → Secrets and variables → Actions → New repository secret**:
   - Option A: name `GOOGLE_TTS_API_KEY`, value = the key.
   - Option B: name `GCP_SA_KEY`, value = the full JSON text; optionally `GOOGLE_CLOUD_PROJECT` = project id.
5. Delete the downloaded JSON from your phone afterwards. **Never commit keys or JSON files to the repository** (`.gitignore` blocks `.env` and common credential file names, but do not rely on it).

Voice: `id-ID-Chirp3-HD-Charon` (set in `projects/koja-knots/project.json → voice.google.name`; any `id-ID-Chirp3-HD-*` voice can be used).

---

## How the narration engine works (`engine/`)
Reusable across projects: a project is one JSON file (`projects/<id>/project.json`).

1. **Per-scene narration** — each scene has `narration.text` and a `cue` (an animation event, e.g. `wrapStart`) plus optional `offset`.
2. **Generate (cache-first)** — each clip is cached under `public/voiceover/<id>/audio/<scene>-<hash>` where the hash covers provider + voice settings + text. Unchanged lines are never re-synthesised (and never re-billed). Billable providers need explicit confirmation and respect `TTS_CHAR_LIMIT`; usage is logged to `usage.json`.
3. **Measure** — durations via FFprobe, peaks via FFmpeg (gain only ever attenuates to −1 dBFS). Leading/trailing silence that TTS services add is measured and skipped at playback (`audio.trimSilence`, default on; 0.06 s kept; files untouched, speech speed unchanged).
4. **Solve timeline** — audio is never time-stretched (natural speech speed). If a line is longer than its animation, the scene’s animation is first slowed (up to `maxStretch`), then a pause is inserted at `extendAt`. Clips start on their cue, never overlap (`minGapFrames`) and end before the scene ends (`tailPadFrames`). Output: `timeline.json`, read by the `KojaKnotsNarrated` composition.
5. **Optional SFX** — `sfx.enabled` / `--sfx`, events tied to cues, off by default.

| Path | Role |
|---|---|
| `projects/koja-knots/project.json` | v2 scenes, captions, cues, narration, camera keys, voice, audio, sfx |
| `projects/koja-knots/project.v1.json` | Frozen v1 timeline (approved preview) |
| `engine/timeline/*` | Pure timeline solver + output→animation frame mapping + camera interpolation |
| `engine/voiceover/cli.ts` | `plan` · `generate` · `resolve` · `build` |
| `engine/voiceover/providers/*` | `google` (REST, API key or ADC), `edge` (edge-tts CLI), `placeholder`; `import` is built into the CLI |
| `src/geometry/*` | Hook + line geometry per method (canonical animation clock — unchanged topology) |
| `src/render/DepthScene.tsx` | Depth-sorted, outlined line/hook segments (occlusion) |
| `src/camera.ts` | Zoom about a focus point that keeps its screen position (+ optional pan) |
| `src/KojaKnots.tsx`, `src/Root.tsx` | Composition and the three versions |
| `scripts/qa.ts` | Per-frame QA (continuity, topology, zoom, safe area, captions, holds, narration sync/overlap/peak, `--mix` file check) |
| `scripts/check-env.mjs` | Node / Remotion / FFmpeg / FFprobe / Chromium / fonts / TTS-credential check (never prints secrets) |
| `.github/workflows/render.yml` | Manual “Render video” workflow |

## Commands (desktop / Claude Code / CI)
```bash
npm ci
cp .env.example .env              # local only; fill in if using google
npm run check:env                 # add: -- --tts google   or   -- --render
npm run typecheck
npm run qa                        # geometry/timing QA → out/qa/qa_report.md
npm run stills                    # start/mid/end stills + contact sheets → out/checkpoints/KojaKnots/
npm run vo:plan -- --provider google            # character count / cache status, no synthesis
npx tsx engine/voiceover/cli.ts check-google    # free: verifies Google credentials + voice, no synthesis
npm run vo:build -- --provider placeholder      # free timing test
npm run vo:build -- --provider google --confirm-billable --char-limit 800   # billable
npm run render:silent             # out/koja-v2-silent.mp4
npm run render:narrated           # out/koja-v2-narrated.mp4 (after vo:build)
npx tsx scripts/qa.ts --mix out/koja-v2-narrated.mp4   # audio peak + onset sync on the rendered file
npm run render:v1                 # frozen approved v1
```
Set `REMOTION_BROWSER=/path/to/chrome-headless-shell` to use an existing browser; otherwise Remotion downloads one.
