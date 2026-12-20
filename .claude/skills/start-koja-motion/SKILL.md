---
name: start-koja-motion
description: Start a new KOJA Motion video (KOJA Ilustrasi style): ask for the reference video to ATM, then run the 4-step workflow (analysis → script table with time codes for ACC → Gemini brief → render with Edge voice).
---

Follow `docs/WORKFLOW_KOJA_MOTION.md` exactly. Reply in Indonesian.

1. Greet briefly and ask the user to send: (a) the reference video for ATM (mp4/link), (b) optional topic,
   title or notes. Also remind them: Gemini base kit status — check `public/illustrated/kit-koja/manifest.json`;
   if missing, point to `docs/GEMINI_PROMPTS.md` sections 0–5 first.
2. When the video arrives: analyse (ffmpeg frames, transcription), choose a slug, write
   `projects/<slug>/storyboard.json`, and send the filled `templates/STORY_TABLE.md` table. Wait for ACC.
   Respect docs/STYLE_V3_ILUSTRASI.md, docs/PLATFORM_SAFE_ZONES.md and CLAUDE.md (no copied overlays,
   no invented strength claims).
3. After ACC: write `projects/<slug>/project.json` (scenes + narration + `shot` stubs) and
   `projects/<slug>/GEMINI_BRIEF.md` (only assets missing from kit-koja, prompts from docs/GEMINI_PROMPTS.md),
   paste the brief in chat, and tell the user where to upload (`projects/<slug>/package/`).
4. When the package arrives: ingest, fill the shots, register in `ILLUSTRATED` (src/timeline.ts) and add the
   composition to `.github/workflows/render.yml` options, run QA, send start/middle/end stills plus the
   SafeZone sheet for approval; after approval dispatch the render workflow with `<Comp>Narrated` + `edge`
   and give the artifact link. Never publish or use billable voices without explicit approval.
