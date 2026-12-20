# KOJA Fishing — production instructions

Read STORYBOARD.md and storyboard.pdf; inspect the JPG keyframes and reference.mp4. The original video is the authoritative motion reference; storyboard timestamps and action labels are editorial approximations. Where fingers obscure the rope, inspect adjacent frames; do not invent a knot or claim correctness. If unresolved, mark the shot for review and do not treat it as publishable.

## Deliverables
- Create a reusable Remotion / React / TypeScript project with original SVG geometry, a 1080x1920 composition at 30 fps and a 32-second proposed timeline (960 frames).
- Preserve the two methods, hook orientation, entry/exit of the line, the actual wrapping order, and the final knot shape. Do not copy the source overlay or render original frames in the final video.
- Use dark navy (#101923), lime green (#C7FA5C) line, silver hook, off-white type, uncluttered layout. KOJA as plain text until approved logo is supplied. Indonesian captions; title: “2 Cara Ikat Mata Kail”. No invented strength claims.
- Separate hook geometry, line geometry, depth/occlusion layers, captions and timeline. Animate continuous paths with stable control points and explicit front/back occlusion masks. Do not fake wrapping with unrelated disconnected coil sprites. Match first/last paths across each scene; cut/reset only between methods. Show arrows only where they clarify movement. Keep text clear of line and platform UI areas.
- Use deterministic interpolation and smooth easing; maintain consistent hook proportions, stroke widths and colors. No camera moves that hide knot geometry.

## Workflow / QA checkpoint
1. Verify source motion from all keyframes and adjacent frames using ffmpeg if available. Record any ambiguity. Build geometry for each scene and map the real line topology; establish crossing order.
2. Render stills at the start, middle and end of each scene, and create a contact sheet for review. Verify entry/exit points, line continuity, crossing order, count of visible turns, no teleportation, and no clipping. If topology is uncertain, flag it and stop before final production rendering.
3. After user approval of these visual checkpoints, render a preview MP4, review transitions, then render the full 1080x1920 MP4. Use Remotion CLI and a compatible Chromium environment; if environment cannot render, provide project files and exact reproducible render commands instead of claiming success.

No audio required for the first preview. Do not change the approved storyboard or style without approval.

## Platform safe zones (all videos)
Follow docs/PLATFORM_SAFE_ZONES.md (values in src/platform/safeZones.ts): dominant title inside y 300–640 and fully visible on frame 0 (grid 3:4 and feed 4:5 crops, Reels top bar); captions and all readable text end at y ≤ 1470 (Reels username/Follow/caption); nothing readable right of x 940 in the lower half (like/comment/share/save). Render a `SafeZone-<Composition>` sheet with the checkpoints.

## House style v3 — KOJA Ilustrasi (new videos, approved Dec 2026)
New videos use docs/STYLE_V3_ILUSTRASI.md: hand-inked illustration on paper, Bang Koja as in the owner's sample, Gochi Hand type, cut-out animation of Gemini-made assets (docs/GEMINI_PROMPTS.md, docs/ASSET_PACKAGE.md) rendered by src/illustrated/. Workflow: docs/WORKFLOW_KOJA_MOTION.md (`/start-koja-motion`). Voice: Edge by default. Deliver renders as the direct `.mp4` link from the render workflow's `publish` job (GitHub Release `video-<run id>`), never as the zipped Artifacts link. Earlier videos keep their own style. Logo: only the approved file (brand_koja.png); otherwise plain-text KOJA.
