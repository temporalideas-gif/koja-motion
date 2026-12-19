# Review — “Cara Baca Warna Senar Multicolor” (draft-1)

Status: **checkpoints for review. Not approved for preview rendering or publication.**
Source: `storyboard.gpt.json` (GPT package, saved unchanged). The reference reel (56.3 s, 720×1280,
illustrated characters) was supplied in the session and checked frame by frame. It is **not stored in
this public repository**, and none of its frames, characters, overlay text or audio are used. Our
version uses objects only (line, markers, hook, arrows, text).

## Reference check (GPT storyboard vs original)
| Storyboard | GPT ref | Original (checked) | Result |
|---|---|---|---|
| S01 hook question | 0–4 s | 0–~5 s: question about the “striped” PE line | OK |
| S02 colour = distance marker | 4–11 s | ~6–10 s: “warna = meteran” | OK |
| S03 changes every 10 m | 11–16 s | 10–15 s: **a specific competitor product** “changes colour every 10 m” | OK, and 10 m is product-specific → shown as “contoh interval”; no brand named |
| S04 jigging, watch the colours | 16–22 s | 16–18 s: lure goes down, “watch the colours” | OK |
| S05 two colours ≈ 20 m | 22–27 s | **19–21.5 s** (“lepas dua warna, 20 meter ke bawah”) | Content OK, **timestamp off** |
| — (not in storyboard) | — | **22–27 s: fish bites → remember the depth/colour → drop back to the same colour, no guessing** | **Missing**: the original's main practical point |
| — | — | 28–50 s: strike, colours pay out, drag; casting distance | Left out (fine for a 30 s version) |
| S06 comment question | 53–56 s | 52–56 s: “berapa warna?” comment CTA | OK |


## How the storyboard was built
| Scene | Storyboard | Built as |
|---|---|---|
| S01 | Diagonal lime line with silver markers, slow zoom, small KOJA at top | As written. Zoom 1.00 → 1.12, KOJA in the header |
| S02 | Markers appear in sequence, arrow points at each | Markers are already present from S01, so each one is **highlighted in turn** (pulse) while an arrow points at it |
| S03 | Horizontal line, 3 markers in turn, “10 METER” with measuring arrow | As written, plus a small **“contoh interval”** label above “10 METER”, because GPT notes that 10 m is not universal |
| S04 | Vertical line moving down, markers pass a reference line, down arrow + “JIGGING” | Line rotates to vertical, lifts, then drops; each marker that crosses the dashed reference line gets a ring |
| S05 | Two segments, zoom, “2 SEGMEN” then “PERKIRAAN JARAK” | As written, with brackets labelled 1 and 2 beside the segments. Zoom 1.25 |
| S06 | Line forms a simple curve, silver hook at the bottom, KOJA centre, question + CTA | As written. The on-stage CTA reads “Tulis jawabanmu di komentar”; the question stays in the caption |
| Ending | 1.5 s, caption + CTA | **3.5 s**: the caption plus a 39-character CTA needs ~3.4 s to read |

## Deviations needing approval
0. **Content gap (decision):** the “remember the colour where the fish bit, drop back to it” point
   (original 22–27 s) is not in the storyboard. Adding it would need one extra scene (~4 s) or a VO change.

1. **Ending 3.5 s instead of 1.5 s**, for readability. To keep the brief's 30 s total (ending
   included, per GPT's review list), scenes S01, S02, S03, S05 and S06 play at 86–91 % speed.
   Silent total: **30.0 s**.
2. **Multicolour shown with silver markers on a lime line**, as the storyboard specifies to
   keep the KOJA palette. The line itself never changes colour, so viewers may not read it as
   “multicolour”. The alternative is real alternating segment colours, which needs a style decision.
3. **Caption layout for tips videos:** captions may wrap to 2 lines (S01 and the ending do).
   The caption zone starts at y = 1400 (knot video: 1532) so that two lines plus the ending CTA
   stay above the platform-UI area (≤ 1640 px). Font, size and colour are unchanged.
4. Captions are kept in the storyboard's Title Case. The knot video used sentence case.

## Content checks (from GPT's review list)
- “10 METER” is shown as an example (“contoh interval”), and the VO tells viewers to check the
  packaging. **Confirm the interval if a specific KOJA line will be named later.**
- S05 VO is conditional (“Jika satu interval sepuluh meter…”), so no universal 20 m claim is made.
- No strength claims, no product photo or logo, KOJA as plain text.
- Narration: 304 characters in total (Google Chirp 3 HD only after approval). S05's VO
  (69 characters) is longer than its 4.4 s scene, so the narrated version adds a short pause
  there (placeholder test: 31.0 s).
