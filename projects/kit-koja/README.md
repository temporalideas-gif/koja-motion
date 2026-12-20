# kit-koja — shared base assets (KOJA Ilustrasi)

Made once in Gemini with `docs/GEMINI_PROMPTS.md` (sections 1–5) and reused by every illustrated video.
Upload the files to `package/` with the names from the prompt tables, then
`python3 scripts/ingest-assets.py kit-koja` (the render workflow does it automatically).
A video's own `package/` can override a kit asset by using the same name.
⚠ This repository is public: anything in `package/` is public too.
