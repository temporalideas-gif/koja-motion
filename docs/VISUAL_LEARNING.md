# KOJA Visual v2 — learning from the reference reels

Feedback after the first two videos: **too flat** (one-colour background, empty stage). Before the
third ATM, the three reference reels were studied **for their visual language only**. None of their
frames, characters, overlays, logos or audio are used; the reels are not stored in this public repo.

## What the references do that ours did not
| Reference | Seen | Why it holds attention |
|---|---|---|
| Knot tutorial (real footage, `reference.mp4`) | Studio grey gradient, soft vignette, real shadows on hook and vise, shallow depth of field, large readable subject | Light and depth: the subject sits *in* a space, not on a flat card |
| Multicolour line (illustrated reel) | Full environment per beat (sky, sea, pier, boat, underwater light), characters acting, big headline with one highlighted word, fish and splash effects | Every scene has a *place* and a *who*; one keyword colour guides the eye |
| Bite-or-wave (blue-hour surf reel) | Cinematic dusk sky with horizon glow, sea texture, rod silhouette; UI cards for the quiz (round chip, two answer buttons, countdown), tilted answer stamps, a live “rod-tip” graph, replay with explanation, summary card, score CTA | Atmosphere + interaction: the viewer plays along, the graph makes an invisible thing (rhythm) visible |

Common patterns: (1) layered background with a light source and a horizon; (2) foreground subject
with contrast against that background; (3) a UI layer of semi-transparent cards; (4) one highlight
colour for keywords; (5) constant subtle motion (waves, stars, grain) so no frame is static;
(6) a participation device (question, countdown, score).

## KOJA Visual v2 rules (applied from “Ombak atau Ikan?”)
1. **Environment, not a flat fill.** Reusable layered scenes (first: `src/tips/env/Beach.tsx` — sky
   gradient, stars, horizon glow, sea with rolling crests, wet/dry sand, vignette, film grain).
   Palette stays the KOJA navy family; one muted *atmosphere* tone (dusk glow) is allowed in the
   environment only, never in UI or text.
2. **Depth in three planes:** background (environment) · stage (rod, line, character) · UI cards
   (`rgba(9,16,24,0.84)`, 2 px off-white border at 14 %, 20–26 px radius).
3. **Ambient motion** runs on the absolute frame (waves, glints, stars, grain), content motion on the
   canonical frame — so narration pauses never freeze the world.
4. **One keyword highlight** per headline/caption in lime (`*word*` markup).
5. **Meaning colours** (UI only): ombak / ikut irama = blue `#4FA8FF`, ikan / bite = lime `#C7FA5C`,
   kendor / slack = orange `#FF9F45`. Lime stays the brand colour of line and keywords.
6. **Participation:** round chip, two answer buttons, 3-2-1 countdown ring, tilted answer stamp,
   summary card, score chips — reusable for future quiz formats.
7. **Data made visible:** a KOJA “Gerak Ujung Joran” trace card (own design: beat markers labelled
   *ombak*, tap rings, *kendor* threshold) instead of describing motion in words only.
8. **Bang Koja** is present in every environment scene and reacts (think → surprised → proud).
9. Unchanged: Inter, off-white text, lime line, KOJA as plain text, captions ≤ 2 lines above the
   platform UI zone (now ≤ 1470 px — see rule 13), no copied overlays (no “cam” HUD, timestamps or app branding).

## Sound (added after review: “flat because it is only a voice”)
10. **Ambience bed** under every environment (surf rumble + distant foam), ducked ~5 dB while the
    narration plays.
11. **Content-synced effects** from the same canonical events as the animation (mapped to output frames
    with `outputFrameOf`, so they stay in sync with narration pauses): wave wash on every crest, rod-tip
    taps, snap-back when the line goes slack, countdown ticks, chime + stamp on each answer, reel
    ratchet, strike splash, whooshes on cards. All synthesised by `scripts/make-sfx-beach.sh`
    (no samples, no licences).
12. **Voice:** TTS is for drafts. For publication prefer a human recording (`import`, see
    `docs/REKAM_SUARA_ANDROID.md`; cleaned automatically) or Google Chirp 3 HD.

## Platform layout (added after review: “judul kepotong di grid/feed”)
13. **Safe zones** from `docs/PLATFORM_SAFE_ZONES.md` / `src/platform/safeZones.ts`: title in y 300–640 and
    visible on frame 0; captions end ≤ 1470; nothing readable right of x 940 in the lower half or above
    y 300. Check with `scripts/safe-zone-sheet.sh` before every preview.
