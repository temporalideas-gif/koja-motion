# KOJA Ilustrasi — house style v3 (from Dec 2026)

Approved direction: the sample illustration the owner supplied (“Pulang kerja kamu free ngga?”).
All new videos use this style. Older videos (knot, multicolor, ombak) keep their own style.
The sample image is **not stored in this public repository** (owner likeness + logo); the owner keeps it
and attaches it to Gemini. Code: `src/illustrated/` · colours/type: `src/illustrated/style.ts`.

## Look
| Element | Rule |
|---|---|
| Background | Warm white paper `#FAF6EC` (measured from the Gemini backgrounds) with very light grain. Scenes are *vignettes*: the ground (dock, sand, rocks, grass, water edge) is drawn as an island that fades into white — no full-bleed painted backgrounds. |
| Line | Hand-inked black outline, slightly uneven weight (thicker on the outer contour, thinner inside), no pure-vector look. |
| Colour | Soft flat colour with light gouache/watercolour shading and a few highlights. Muted natural palette: navy hoodie `#2B3346`, skin `#E7B48F`, wood `#B98F62`, grass `#8FA35A`, water `#BCD3D6`, silver fish. Brand accents only from the logo: teal `#005A5C`, orange `#F0680C`. |
| Character | **Bang Koja** as in the sample: young Indonesian man, short messy black hair, round thin-rim glasses, big friendly smile with visible teeth, navy/black hoodie with drawstrings, dark trousers, black fishing gloves, dark sneakers. Same face, proportions and outfit in every asset. |
| Type | **Gochi Hand** (OFL, `public/fonts/GochiHand-Regular.woff2`), black ink, sentence case, optional orange accent word (`*kata*`). A thin paper-coloured outline keeps text readable over art. |
| Logo | Approved KOJA FISHING logo file only (`brand_koja.png` in the package → top centre, y 300–396). Until that file is supplied: plain text “KOJA” in teal. Never let Gemini draw the logo. |
| Tone | Relatable angler humour / meme framing (“aku abis pulang kerja:”), tips stay practical, no invented strength claims. |

## Layout (1080×1920, platform-safe — see docs/PLATFORM_SAFE_ZONES.md)
| Block | y |
|---|---|
| Logo | 300 – 396 |
| Title / hook (≤ 2 lines, 76 px) | 420 – 640, visible on frame 0 |
| Label (“aku abis pulang kerja:”) | 640 – 760 |
| Illustration | 640 – 1450 (key action 700 – 1300) |
| Caption (≤ 2 lines, 58 px) | ends at 1460 |
Nothing readable right of x 940 below y 1000, above y 300 or below y 1470.

## Motion language (cut-out animation)
Gemini delivers still drawings; the repo animates them. No frame-by-frame redrawing.
- **Pose swaps** on beats (sitting → holding fish → thumbs up) with a 6–10-frame pop or cross-fade.
- **Talk**: alternate the pose with its `_talk` twin (mouth open) every 4 frames while the narration plays.
- **Idle life**: breathe (1 % vertical scale), bob, sway (± 1.6°) for rods and hats, float for fx.
- **Entrances**: pop, drop (props), rise, slide, wipe; exits fade.
- **Camera**: slow push-in / drift per scene (≤ 1.2×), background with parallax; never crops text.
- **Line boil**: 2 px hand-drawn wobble that changes every 3 frames (on by default).
- Presets are in `animate()` (`src/illustrated/IllustratedVideo.tsx`); scenes are written in
  `project.json → scenes[].shot` (bg, camera, layers, texts).
