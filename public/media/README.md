# Nexus 0646 — Hero transmission

## Files
- `nexus-0646-teaser.mp4` — 30.0 s, H.264, 1920×1080, AAC 128 kbps, faststart.
- `nexus-0646-teaser-360p.mp4` — 30.0 s, H.264, 640×360, AAC 64 kbps, faststart.
- `nexus-0646-poster.avif` — 1920×1080, < 120 KB.
- `nexus-0646-teaser.vtt` — French captions.
- `nexus-0646-transcript.md` — full transcript.

## Rules
- The video must be original or fully licensed. No third-party footage, music, or logos.
- No text smaller than 24 px at 1080p.
- Captions are burned in? No — use the VTT track so they can be toggled.
- The first frame must work as a poster.
- The video must not contain flashing > 3 Hz.

## Placeholder (current files)
The files in this folder are an original placeholder made by the team, rendered by
`npm run teaser` from `tools/teaser/teaser.html` (needs Playwright's Chromium and ffmpeg):
- A brass clock hand turns counter-clockwise over a dark museum corridor.
- The years 2006 → 2026 → 2046 appear (2046 in cyan: imagined future).
- The NEXUS 0646 logo resolves.
- The sound is two synthesised sine tones (no third-party audio).
- Smallest text: 40 px at 1080p. No flashing.

When the real film exists, replace the two MP4 files and the poster with the same filenames,
then update the VTT, the transcript and `src/data/transmission.ts` so the text matches.
The same film is the TELEVORA entry (`#/defi/televora`): do not duplicate the file.
