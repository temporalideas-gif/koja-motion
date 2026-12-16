# KOJA Fishing — “2 Cara Ikat Mata Kail” (Remotion)

1080×1920, 30 fps, 960 frames (32 s). Original SVG geometry only; no source footage is rendered.
**Status: preview rendered (`preview/`, approved for preview only — not for publication).** Unresolved topology: see `VERIFICATION.md`.

## Structure
| Path | Role |
|---|---|
| `src/theme.ts` | Colours, stroke widths, layout zones, stage scale |
| `src/timeline.ts` | Scene list (frames, Indonesian captions, review flags) |
| `src/geometry/hook.ts` | Hook geometry (3D eye ring, shank, bend), threading axis |
| `src/geometry/helix.ts` | Wrap helix, tail hold point, wrap timing |
| `src/geometry/methodA.ts` / `methodB.ts` | Line topology + motion per method. One continuous polyline per frame |
| `src/geometry/vec.ts` | Deterministic math, centripetal Catmull-Rom, easing |
| `src/render/DepthScene.tsx` | Depth/occlusion: line + hook segments depth-sorted, outlined crossings |
| `src/components/*` | Static hook point, arrows, header/caption, QA overlay |
| `scripts/qa.ts` | Per-frame geometry QA → `out/checkpoints/qa_report.md` |
| `scripts/render-checkpoints.mjs` | Start/mid/end stills per scene + contact sheets |
| `VERIFICATION.md` | Source-motion analysis, turn counts, **unresolved topology** |
| `checkpoints/` | Committed review set (contact sheets, key stills, QA report) |

## Commands
```bash
npm install
export REMOTION_BROWSER=/path/to/chrome-headless-shell   # optional; else Remotion downloads one
npm run typecheck
npx tsx scripts/qa.ts                 # geometry QA (exit 1 on failure)
node scripts/render-checkpoints.mjs   # QA stills + contact sheets in out/checkpoints/
npm run studio                        # interactive preview
npm run preview                       # out/preview.mp4 (1080x1920, H.264, no QA overlay)
npm run render                        # out/koja-2-cara-ikat-mata-kail.mp4 (full 1080x1920 H.264)
```
`KojaKnotsQA` is the same composition with the scene/frame/REVIEW badge; the final render uses `KojaKnots`.
