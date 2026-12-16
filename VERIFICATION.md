# Source-motion verification — KOJA “2 Cara Ikat Mata Kail”

Method: `reference.mp4` (AV1, 1080×1920, 30 fps, 40.43 s) was decoded with ffmpeg
at 4 fps for the whole video, at 5 fps for the critical intervals (9–13 s, 26.5–30.5 s,
30.5–35.5 s), and as full-resolution crops of the knot at 8.5, 9.4, 11.5, 15.5, 20.3,
31.0, 36.0, 38.0 and 39.8 s. All 12 keyframes and both storyboard pages were checked
against those frames. Source frames are used for reference only and are not part of
the project or the render.

Conventions below: screen-left/right as seen in the video; “front” = towards camera.
Hook orientation (both methods): eye at the top, shank vertical (slight lean), bend at
the bottom, point on the right pointing up.

## Method 1 — Simpul pada batang kail (source 0–23 s)

| Step | Source | What the video shows | Confidence |
|---|---|---|---|
| Thread | 0.5–2.5 s | Tag end comes in from the **right** (point side) and passes through the eye to the **left**. | High |
| Lay strands | 2.75–4.0 s | Main line swings **up / up-right** from the eye. Tag is pulled long to lower-left, then laid **down the left side of the shank**, forming a long **loop below**, and comes back **up** beside the shank to just under the eye. Two separate tag strands run along the shank. | High |
| Wrap group 1 | 4.25–9.4 s | Tag end wraps around **shank + both loop strands**, starting **directly under the eye** and progressing **downward**. Tail swings right ⇄ left, crossing alternately in front and behind. **5 turns** counted at 9.4 s. | High (count ±0) |
| Transition | 9.4–12.5 s | Loop strands are lifted out to the upper-left (hand partly occludes at ~9.8 s and ~11.6 s); ~3 more turns are made, then the strands are laid back down along the shank. In the finished knot (15.5 s, 20.3 s) a **diagonal strand** separates an upper and a lower wrap group. | **LOW — see A-1** |
| Wrap group 2 | 12.5–16 s | More turns below, same direction. Final count ≈ **6 turns** in the lower group (15.5 s / 20.3 s crops). | Medium (±1) |
| Tuck | 16.3–18.3 s | Tail end is passed **through the loop below the wraps** and pulled out to the **left**. | Medium — see A-2 |
| Tighten | 18.3–20.3 s | Loop shrinks up to the bottom of the wraps; tag ends **horizontal to the left** at the bottom of the wraps; main line exits **up** from the eye. | High |
| Trim | 20.5–22.5 s | Scissors clearly cut the horizontal tag close to the knot. | High (shown, per storyboard A06) |

### Unresolved — Method 1
- **A-1 (blocks A03/A04 sign-off):** during 9.4–12.5 s it cannot be confirmed whether the
  middle turns enclose the loop strands or only the shank, nor exactly how the diagonal
  strand between the groups is routed. The animation models it as **one continuous helix
  around shank + both strands, with one elongated (diagonal) turn between a 5-turn upper
  group and a 6-turn lower group**. This reproduces the finished appearance but is an
  interpretation. **A03/A04 are marked “REVIEW” and are not publishable until you confirm.**
- **A-2:** the tuck direction (front→back through the loop vs. back→front) is partly hidden.
  Modelled as **front→back**, exiting behind the left strand, then out to the left.
- **A-3:** wrap handedness (which way the tail travels when seen from above) is not
  resolvable at this resolution. Modelled so that front crossings slope down-left (“/”),
  matching the visible bands; same handedness in both methods.

## Method 2 — Simpul pada senar ganda (source 23–40.4 s)

| Step | Source | What the video shows | Confidence |
|---|---|---|---|
| Reset | 22.8–23.6 s | Fade to a clean hook (no knot). | High |
| Thread | 24–26 s | Tag comes in from the **right** and passes through the eye to the **left**. | High |
| Double line | 26–29 s | Both legs are raised **straight up** from the eye and pinched together at the top, forming a narrow doubled line. | High |
| Wrap | 29.4–33 s | A free strand comes out of the pinch at the top and wraps around **both legs**, progressing **downward toward the eye**. Count ≈ **5 turns** (31 s / 36 s crops). | Medium (count ±1) |
| Tuck | 33–35.4 s | Tail end goes through the **gap between the two legs just above the eye**, then is taken **up**. Fingers cover the gap at 33.5–34.7 s. | Medium — see B-2 |
| Tighten | 35.4–38 s | Wraps compress into a barrel and **slide down onto the eye**. | High |
| Final | 38–40.4 s | Barrel sits just above the eye; **two strands exit upward** (main line + tag). No trim shown. | High |

### Unresolved — Method 2
- **B-1 (blocks B02/B03 sign-off):** the top of the doubled line is under the fingers for the
  entire wrap phase. The animation assumes the tag leg **turns over in a small bight at the
  top and becomes the wrapping strand** (the only routing consistent with three strands being
  visible during wrapping and two strands in the final knot). The bight is visible in the
  animation; in the source it is hidden. **Marked “REVIEW”.**
- **B-2:** the tuck direction through the gap is hidden by fingers; modelled as
  **front→back, then up behind the barrel**.
- **B-3:** turn count 5 is a best read (4–6 possible).

## Status
Geometry is an interpretation of the visible topology. **No knot is claimed correct, and no
strength claim is made.** Shots A03, A04, B02, B03 (and, more weakly, A05, B04) need your
review against the source before final production rendering.

## Preview approval (2026-12-16)
The checkpoints were approved **for preview rendering only**, using the routing assumptions
above (A-1, A-2, A-3, B-1, B-2, B-3) unchanged. These concerns remain **unresolved** and the
preview (`preview/koja-2-cara-ikat-mata-kail_PREVIEW.mp4`) is **not approved for publication**.
Approved revisions applied: step indicators removed; no QA/REVIEW overlays in the export.

## v2 revision (motion pacing, camera, narration engine) — 2026-12-16
**Topology is unchanged.** v2 only remaps *time* (stretch, end holds, narration pauses) and
adds a camera (zoom about a focus point + small pan). Line/hook geometry is evaluated on the
same canonical animation clock as v1, so every routing assumption above is carried over as is.
- Automated check (`scripts/qa.ts`): per scene, the crossing structure and the final turn count
  (A = 11, B = 5) are identical to v1; there are no polyline gaps, no teleporting, and the knot core stays
  inside the safe stage area at every zoom level.
- **A-1, A-2, A-3, B-1, B-2 and B-3 remain UNRESOLVED.** The camera zoom makes the assumed routing
  *more* visible (notably the B-1 bight at the top of the doubled line and the A-1 middle
  transition), so these shots need review against the source before anything is published.
- The caption “Bentuk loop” became “Buat lengkungan” (“Bentuk loop ganda” → “Buat lengkungan ganda”).
  No topology claim is attached to the wording.
- The narrated version has been tested with **placeholder tones only**. Real speech has not been
  generated (no billable audio without approval), so narration timing must be re-checked
  with `scripts/qa.ts --mix` once real audio exists.
- Status: v2 silent preview (`preview/koja-2-cara-ikat-mata-kail_v2-silent_PREVIEW.mp4`) is
  **for review only — not finalized or approved for publication.**
