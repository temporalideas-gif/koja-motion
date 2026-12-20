# Asset package (what Gemini delivers, what the repo needs)

Put the files in `projects/<slug>/package/` (GitHub web upload works from the phone), then
`python3 scripts/ingest-assets.py <slug>` (the render workflow runs it automatically) removes the
background, trims, and writes `public/illustrated/<slug>/manifest.json`.

## File names (lowercase, underscores) — the prefix decides how the file is processed
| Prefix | What | Background | Size |
|---|---|---|---|
| `bg_` | scene vignette (dock, beach, office…) | white paper, drawn, **9:16** | ≥ 1080×1920 |
| `char_` | one character pose, full body, one per file | **solid magenta #FF00FF** | long side ≥ 1500 px |
| `char_<pose>_talk` | same pose, only the mouth open | magenta | identical size and framing to `char_<pose>` |
| `prop_` | one object (rod, reel, tackle box, fish, hat…) | magenta | long side ≥ 1000 px |
| `fx_` | sparkle, sweat drop, splash, motion lines, “!” | magenta | ≥ 600 px |
| `brand_` | approved logo file only (never AI-drawn) | transparent PNG | — |
Examples: `char_bangkoja_duduk_ikan.png`, `char_bangkoja_duduk_ikan_talk.png`, `prop_tacklebox.png`,
`bg_dermaga_sore.png`, `fx_kilau.png`.

## Rules
- One subject per image, whole subject visible, not touching the edges, no cast shadow on the background,
  **no text, letters, logos or watermarks** in any image (all text is set by the repo).
- Magenta must not appear inside the drawing. If Gemini returns white instead of magenta, the ingest
  script falls back to removing the white connected to the border (highlights inside are kept).
  A fake checkerboard “transparent” background is rejected with a warning — ask Gemini again.
- Same character sheet attached to every Gemini request, so face/outfit stay identical.
- Optional `package/anchors.json` sets the pivot of an asset in px, e.g. `{"prop_joran": [40, 880]}`
  (default: bottom centre). Rods rotate around the grip, characters around their feet.
- Optional `package/NOTES.md`: anything the illustrator wants the editor to know.

## Minimum kit per video
1 background per location · every pose the storyboard needs (+ `_talk` twin for speaking poses) · every prop
that moves on its own · fx used in the storyboard.
