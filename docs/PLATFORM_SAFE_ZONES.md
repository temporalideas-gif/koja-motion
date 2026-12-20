# Platform safe zones (Instagram Reels / feed / profile grid)

Learned from the review of our own posts (profile grid screenshot, Dec 2026): the dominant title of
*2 Cara Ikat Mata Kail* and *Cara Baca Warna Senar Multicolor* was **cut off in the profile grid**, and
in the Reels player the title sat under the top bar while captions sat under the username/caption UI.
Values live in code in `src/platform/safeZones.ts`; this page explains them.

## Where the 1080×1920 frame is cut or covered
| Surface | What is visible / covered | Pixels (1080×1920) |
|---|---|---|
| Profile grid tile (3:4) | only the centre 1080×1440 | y **240 – 1680** visible |
| Feed preview (4:5) | only the centre 1080×1350 | y **285 – 1635** visible |
| Old square grid (1:1) | centre 1080×1080 | y 420 – 1500 (title-only check) |
| Reels — top | status bar, “Reels” label, camera icon | y **0 – 250** covered |
| Reels — bottom | avatar + username + **Follow**, 1–2 caption lines (more when expanded), audio/collab row, progress bar | y **1480 – 1920** covered |
| Reels — right | **like, comment, share, save, more** + audio disc | x **940 – 1080**, y **1000 – 1850** covered |
| Reels — left | edge padding | x < 60 |

The UI differs per phone, app version and caption length; these limits are conservative and also fit
TikTok and YouTube Shorts closely enough.

## Rules (KOJA)
1. **Title / hook text: y 300 – 640, x 72 – 940.** It is then readable in the Reels player, the 4:5 feed
   crop and the 3:4 grid. Max 2 lines.
2. **The title is fully visible on frame 0** — no fade-in on the first scene. Feed autoplay, scrolling
   and the default cover all show the first frame.
3. **Captions end at y ≤ 1470** (≤ 2 lines). With 2 lines at 60–64 px that means caption top ≈ 1310–1320.
4. **Nothing readable right of x 940 in the lower half** (y ≥ 1000): cards, buttons, labels, captions.
   Lines, rods, water may pass behind the buttons; text and key events may not.
5. **Nothing readable above y 300** (brand label included) and **nothing below y 1470**.
   Background, environment and ambient motion fill the whole 1080×1920 (no empty bars).
6. **Cover:** pick (or upload) a cover whose title sits inside rule 1; check it in the 3:4 grid preview
   before posting.
7. Key action (knot, rod tip, fish) stays roughly in y 640 – 1300 so it is not under any UI.

### Vertical budget used by the tips/quiz layout (Ombak atau Ikan, draft-1c)
| Block | y |
|---|---|
| KOJA label | 300 – 336 |
| Headline (≤ 2 lines, 60 px) | 348 – 475 |
| Round chip / quiz buttons | 490 – 624 |
| Scene (rod, character, beach) / top-view card | 640 – 1104 |
| Trace card | 1118 – 1294 |
| Caption (≤ 2 lines, 60 px) | 1318 – 1450 |
| END caption + CTA | 1240 – 1440 |

## Evaluation of our three videos (before this change)
Sheet: `checkpoints/platform/safezones_before_3videos.jpg` (red = Reels UI, yellow = grid 3:4,
blue dashed = feed 4:5).

| Video | Title | Captions | Right column | Verdict |
|---|---|---|---|---|
| 2 Cara Ikat Mata Kail | y ≈ 200 – 300: under Reels top bar, **cut in grid and feed** | y ≈ 1532 – 1600: **under username / Follow** | clear | fails rules 1, 3, 5 |
| Cara Baca Warna Senar Multicolor | 2 lines, y ≈ 200 – 360: **cut in grid and feed** | 1 line OK (1400 – 1470); 2-line caption reaches 1540: **under username** | clear | fails rules 1, 3 |
| Ombak atau Ikan? (draft-1) | y 196 – 330: cut; headline faded in, **not on frame 0** | 1 line OK; 2 lines would reach 1536 | trace card to x 950 (slightly under the buttons) | fails rules 1, 2, 4 |

**Fixed:** *Ombak atau Ikan?* → draft-1c (`checkpoints/platform/safezones_after_ombak.jpg`), enforced
by `scripts/qa-ombak.ts` (title box, caption box, UI blocks, frame-0 headline).
**Not changed:** the knot and multicolor compositions are already posted and approved; they are kept
as they are. If either is re-posted, move the header to y 300 and the caption to end ≤ 1470 first
(knot stage then needs ~70 px less height; multicolor stage content must be re-fitted).

## How to check a video
```bash
npx tsx scripts/qa-ombak.ts                       # numeric check (fails the build on violations)
scripts/safe-zone-sheet.sh OmbakAtauIkan 0 560 1300 1900 2200   # visual sheet → out/qa/
```
`SafeZone-<Composition>` compositions (Root.tsx) draw the zones over any video; they are QA-only and are
never exported.

## Rules for the GPT storyboard package
- Title / hook: ≤ 2 lines of ~22 characters, must make sense on its own on frame 0.
- Caption: ≤ 31 characters (≤ 2 lines at 60–64 px within 820 px width).
- Do not plan text in the bottom ~450 px or the right ~140 px; do not plan text at the very top.
- Say which frame should be the cover.
