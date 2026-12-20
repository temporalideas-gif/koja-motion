# Review — “Ombak atau Ikan?” (draft-1)

Status: **checkpoints + silent preview for review** (`preview/ombak-atau-ikan_draft1-silent_PREVIEW.mp4`).
Not approved for publication. Narration: Edge (free) via GitHub Actions; no Google audio.
Source: an English surf-fishing quiz reel (74.4 s, supplied in the session, not stored in this public repo).
Speech transcribed locally (Whisper small) and checked against its on-screen text. Its last 15 s are an
app advertisement and were left out. Visual direction: `docs/VISUAL_LEARNING.md` (KOJA Visual v2).

## Topology / physics check (what the video claims)
| Claim | Shown as | Status |
|---|---|---|
| Waves make the tip nod and return **on the beat** of the sets | Nods peak exactly on the crest beat (84 frames); beat markers on the trace line up with the nod peaks | OK (rhythm value is illustrative) |
| A bite = **small sharp taps between waves** | Double/triple taps 34–58 frames after each beat, never on it | OK |
| Don't strike on the taps; **let the rod load, then reel tight** | S07: rod bends deep with head-shake jitter, then “gulung sampai tegang” | OK |
| Rod suddenly **straight + slack line** = fish ran toward the beach, sinker pulled loose | S01/S08: tip springs back past the base, line sags; S09 top view: line length kept, distance shrinks → line bows | OK, simplified |
| Reel fast until tight | S10: slack → 0 before the rod loads again | OK |
No numbers, brands or strength claims.

## Deviations from the source (need approval)
1. **Duration 75.4 s** (source 59 s without the ad): S07 (action step) added; scenes sized for ~15 chars/s
   narration so the world never freezes.
2. Narration is **rewritten**, not translated (angler terms: manggut-manggut, ketukan, dihentak,
   melengkung, timah tercabut, senar kendor). Check “timah” vs “pemberat” for your audience.
3. New visual system (KOJA Visual v2): layered dusk-beach environment, UI cards, meaning colours
   (blue/lime/orange), film grain. Text colours and font unchanged.
4. The trace card is our own design (beat markers, tap rings, “kendor” threshold); no source HUD,
   timestamps, “cam” labels or app branding are reproduced.

## Sound design (draft-1b)
Surf bed + wave wash on every beat (ducked under narration), tip taps, snap, countdown ticks, answer
chime/stamp, reel ratchet, splash, whooshes — all synthesised (`scripts/make-sfx-beach.sh`).
Narration QA now measures onsets on a narration-only stem (`--props '{"sfx":false}'`), peak on the full mix.
Voice: Edge is a draft voice. Human recording route: `docs/REKAM_SUARA_ANDROID.md`.

## Platform layout (draft-1c)
Re-laid out for Instagram safe zones (docs/PLATFORM_SAFE_ZONES.md): KOJA label + headline moved to y 300–475
(visible in grid 3:4 / feed 4:5, below the Reels top bar), first headline visible on frame 0, chip/buttons
490–624, rod and character moved up and slightly smaller (scale 0.72 → 0.66), top-view card 640–1104, trace card
1118–1294, captions 1318–1450 (END 1240–1440), right edge 950 → 930. Colours, font, timing and narration
unchanged. Sheet: checkpoints/platform/safezones_after_ombak.jpg.
