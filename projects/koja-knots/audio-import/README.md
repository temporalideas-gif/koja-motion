# Imported narration (ElevenLabs or any recording)
Upload one file per scene here, named by scene id, then run the **Render video** workflow with
Narration source = `import`:

A01 A02 A03 A04 A05 A06 B01 B02 B03 B04 B05 B06 — e.g. `A01.mp3`, `B05.wav`
(`.mp3 .wav .m4a .flac .ogg`). The text for each scene is in `../project.json` → `scenes[].narration.text`.
Audio is played at natural speed; the animation timeline adapts to each clip's length.
