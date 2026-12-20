# Agent instructions (Codex and other agents)

Read `CLAUDE.md` (production rules) first; it applies to every agent working in this repository.

## `/start-koja-motion`
When the user writes `/start-koja-motion` (or “start koja motion”), run the production workflow in
`docs/WORKFLOW_KOJA_MOTION.md`, step by step, in Indonesian — the same steps as
`.claude/skills/start-koja-motion/SKILL.md`:
1. ask for the reference video to ATM (+ optional topic/notes);
2. analyse it and send the script table (`templates/STORY_TABLE.md`) with time codes, VO and visuals; wait for **ACC**;
3. write `projects/<slug>/GEMINI_BRIEF.md` with copy-ready Gemini prompts (`docs/GEMINI_PROMPTS.md`);
4. ingest the asset package (`scripts/ingest-assets.py`), build the shots, QA, review stills, then render
   with the GitHub Actions workflow (voice: Edge).

House style for new videos: `docs/STYLE_V3_ILUSTRASI.md`. Safe zones: `docs/PLATFORM_SAFE_ZONES.md`.
Never commit credentials; never use billable TTS or publish without the user's explicit approval.
