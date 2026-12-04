# Decisions — NEXUS 0646

Assumptions taken before Part 01, following `CLAUDE.md` (section 10, "First task").
Each one can be changed; say so before the part that depends on it.

## State of the repository

- Parts 01 and 02 are written. Not committed yet.
- Written without `npm install` (the registry was not reachable from the build session).
  Checked instead with: TypeScript against minimal type stubs, the unit tests through a
  small Vitest stand-in, and a browser preview bundled with esbuild using small stand-ins for
  React Router and Zustand (outside the repository). The real `npm run build`,
  `npm run typecheck`, `npm test` and `npm run test:e2e` still need to be run once.

## Stack

- React 19 + TypeScript + Vite, Tailwind CSS v4, React Three Fiber + Drei, GSAP, Motion,
  Zustand, Vitest + Testing Library, Playwright. Netlify for hosting.
- Hash router (`#/`, `#/musee`, `#/musee/2017`, `#/defi/casse-site`, …) so Netlify needs no rewrites.
- Canvas 2D for the Casse-site game.

## Scaffold (Part 01)

Package installs are blocked in the current working session (no access to the npm registry).
Part 01 needs them. Two ways forward:

1. Allow package installs in the network settings and continue in a new chat, or
2. Run the scaffold on a machine with internet:

```bash
npm create vite@latest nexus-0646 -- --template react-ts
cd nexus-0646
npm install
npm install three @react-three/fiber @react-three/drei gsap zustand motion lucide-react
npm install -D tailwindcss @tailwindcss/vite vitest @testing-library/react @testing-library/jest-dom jsdom @playwright/test @types/three
npm run dev
```

Then copy `CLAUDE.md` and `docs/` into it.

## Part 01–02 choices

- Icons: original inline SVG (`Icons.tsx`) instead of Lucide, to keep the look consistent.
- `manualChunks` is a function, not the object form: three/gsap/motion are not imported yet,
  and the object form would create empty chunks.
- The transmission never autoplays (no sound surprise, no accidental cooldown, eco-friendly):
  poster + play button. « Démarrer le Détour » starts the film; « Passer la transmission »
  appears while it plays; after it ends, « Entrer dans le musée ». The Détour transition comes in Part 03.
- The cooldown uses wall-clock time (keeps running while the tab is hidden), stored in
  `nexus0646:cooldown`. During the cooldown the native video controls are hidden so the HD
  film cannot be restarted; the 360p replay is offered only after a first full viewing.
- Before the film starts (desktop) the title block overlaps the bottom of the projection;
  once it plays, the block moves below so the video controls stay reachable.
- A placeholder 30 s film (1080p + 360p), poster, captions and transcript were generated
  (`npm run teaser`), plus a 2 s clip for the end-to-end tests.

## Content and language

- All visitor-facing copy in French ("vous"), code, comments and commits in English.
- Real events labelled « Fait réel » with a source; future labelled « Fiction prospective » or « Projection ».
- Climate figures only from NASA, NOAA, WMO, IPCC (see Appendix A when provided).

## Hero video

- No real 30-second MP4 yet. Ship a poster + CSS/SVG animated placeholder and a transcript;
  swap in `public/media/nexus-0646-teaser.mp4` when it exists. The same film is the TELEVORA entry.

## Assistant and MCP

- The in-site mascot "Nexi" is scripted / retrieval-based, works offline, no API key.
- A live LLM stays optional and, if used, goes through a Netlify Function (key server-side).
- The MCP server (`mcp-server/`) is a separate deliverable for "IA qu'à demander".

## Official branding

- No official Nuit de l'Info logo (no written permission known). Text
  « La Nuit de l'Info 2026 — 20e édition » + link to https://www.nuitdelinfo.com and the note
  « Site non officiel, réalisé dans le cadre de la Nuit de l'Info 2026. »

## Relationship with the earlier MIND BLOWERS site

- The earlier site (vanilla HTML/CSS/JS, `mindblowers/`) is a separate project and stays untouched.
- Its constraints differ: it was strictly frontend-only, whereas NEXUS 0646 allows Netlify
  Functions and an MCP server. NEXUS 0646 follows its own `CLAUDE.md`.
- Its Casse-site (cursor weapons, 9 eras) is not copied automatically. Part 05 defines the new
  game (hammer → glass crack → weapon menu → Breakout). If parts of the old game should be reused,
  say so before Part 05. Note: NEXUS 0646 forbids real weapon brands, so the old arsenal's
  "type AK / M4 / FAL / M2" references would be removed if reused.

## Part 03 + Part 10 + Appendix A (museum, timeline, content)

- **Facts corrected from the pack, after checking sources (December 2026):**
  - The first Nuit de l'Info was in **2007**, not 2006 (202 students; SIF, 1024 n° 15, 2020). So 2026 is the
    20th edition and the editions wall runs 2007 → 2026.
  - The 2026 Antarctic ozone hole: 27.1 M km² is the **single-day maximum** (18 September). It ranks 7th
    largest by **seasonal mean** area (≈ 25 M km²). NASA/NOAA 2026 report.
  - 2025: +1.19 °C (GISTEMP, vs 1951–1980), effectively tied with 2023 as second warmest. Confirmed.
  - Sea level "+115.1 mm (November 2026)" from Appendix A: **confirmed** later on NASA's sea-level
    indicator page (115.1 ± 4.0 mm, November 2026). Older NASA pages still show 98–103 mm.
    Rate: 4.4 mm/yr (NASA JPL, long-term since the early 1990s), not 4.5. The pack's "more than 16.9 cm
    over the next three decades" was not found in a NASA source and is not used.
  - Ozone 2006 minimum: 84 DU (NASA Ozone Watch annual table), not 92 DU. 2006 holds the record for
    mean area (26.6 M km², 7 Sept–13 Oct); the single-day record is 29.9 M km² on 9 September 2000.
  - The full GISTEMP annual table could not be read (the NASA server refuses automated access).
    The temperature chart uses the eight Appendix A years, labelled "échantillon d'années"; 2024 and
    2025 are confirmed on NASA's indicator page.
  - AlphaGo beat Lee Sedol in **2016** (the pack's card example says 2017).
- **Content curation:** 55 real entries (2006–2026), 24 future entries (20 fiction, 4 projections).
  Politically divisive or violent events listed as suggestions in the pack (elections, attacks, wars)
  are left out: the museum is about achievements and turning points, and a plaque cannot carry their
  context. The 2026 sports events are labelled real because they have taken place.
- **Projections** carry a `basis` (scenario, assessment or legal target) instead of an invented range.
  Only the AR6 temperature entry has a numeric `range` (SSP2-4.5, 2041–2060: 1.6–2.5 °C, vs 1850–1900).
- **Rooms:** six (`origines`, `reseaux`, `resilience`, `anniversaire`, `solutions`, `horizon`).
  `/salle/2026` resolves to the anniversary room. Artifacts are original objects: no logo, no brand.
- **Guided tour:** six stops (Part 10 wins over Part 03's eight). Auto-advance every 6 s; with reduced
  motion there is no auto-advance (Part 10). Speech synthesis is off by default.
- **The Détour** uses one `requestAnimationFrame` loop that writes SVG attributes and CSS variables
  directly, instead of GSAP: no extra runtime cost, nothing to load before the museum, easy to skip.
  3.2 s, 1.2 s crossfade with reduced motion, skippable with "Passer" or Escape.
- **3D:** `@react-three/fiber` + `three` only (no drei), lazy-loaded. Instanced arches, plinths and glass
  cases; props from primitives; no shadows; DPR 1.5 / 1 / 0.75. The render loop stops when the tab is
  hidden, a room overlay is open or the Détour plays. FPS watchdog: medium after 3 s under 45 fps,
  2D gallery after 5 s under 30 fps. Any 3D failure falls back to the 2D gallery.
- **2D gallery** is the accessible equivalent: an illustrated SVG corridor in the era palette. The content
  (plaques) lives in the DOM in both modes, in the year panel. A "Galerie 2D / Passer en 3D" switch is
  always shown when WebGL exists.
- **Verification so far:** the 3D scene has only been type-checked against stubs: three.js could not be
  installed in the build sandbox. Everything else (Détour, timeline, panel, rooms, tour, 2D gallery,
  mobile) was run in a browser on a bundled preview. First real check of the 3D: `npm run dev`.

## Visual identity: logo, themes, visual elements (December 2026)

- **Logo:** the supplied "06 ◯NEXUS 46" circuit mark, redrawn as an SVG component (`LogoMark`):
  glitched numerals, brass circuit bridges in the emblem, speed lines and an off-grid block. Monochrome
  (`currentColor`) so it follows the theme; the 404 page uses the same emblem with "4 / 4". The favicon
  and the PNG lockups/card in `public/brand/` are generated from the same geometry
  (`tools/brand/render-logo.mjs`).
- **Themes:** light by default ("the museum by day"), dark on demand (HUD sun/moon button), saved with the
  other preferences. `public/theme-init.js` applies the theme before the first paint: an external file,
  so the CSP can stay `script-src 'self'`. Token names stay semantic (ink = page, paper = text); the light
  theme overrides their values and darkens brass and teal so text keeps 4.5:1. Each era has a day palette
  (`paletteLight`) used by the 2D gallery and the 3D corridor. The transmission video stays a dark screen.
- **Visual elements for the museum data:** an original line drawing for each artifact (`ArtifactArt`,
  shown in the rooms, the 2D gallery cases and the year panel), an icon for each event category
  (tech, climate, society, science, culture, Nuit), and small instruments for the figures: temperature
  gauge (measured value or projected range), rank grid (ozone), ratio bars (sea-level rate), target bar
  (EU −55 %), recovery timeline (ozone 2040 / 2045). Every number is also in the caption text.
- The room artifacts follow the Part 03 §6 lists (generic objects only: no brand, no logo).

## Part 04: the climate instrument

- **Baselines:** option (a), two aligned axes. Left: NASA observations vs 1951–1980. Right, after the brass
  "AUJOURD'HUI" rule: IPCC AR6 projections vs 1850–1900. No conversion between them.
- **Projections** are drawn only over 2041–2046 (the AR6 values describe the 2041–2060 mean), as hatched
  bands with very likely ranges (SSP1-2.6 1.3–2.2, SSP2-4.5 1.6–2.5, SSP5-8.5 1.9–3.0 °C). Scenarios differ
  by line style and marker shape, not only colour. No interpolated annual curve.
- **Ozone:** full NASA Ozone Watch series 2006–2025 (mean area as bars, daily maximum as dots) + 2026 from the
  NASA/NOAA report. Recovery dates as three clocks (WMO/UNEP 2022, projection).
- **Sea level:** three sourced points (1993, 2023 = 111 mm, Nov. 2026 = 115.1 mm). The 2046 line is the
  museum's own arithmetic at today's rate (≥ 203 mm), labelled as such, because no published 2046 value
  was found.
- No chart library: hand-drawn SVG, each chart with a `<title>` summary and a hidden data table.
- Entry points: dock cloud (chunk preloaded on hover/focus), `#/musee/2026?panneau=climat`, the weather
  station in the anniversary room, and the old `#/salle/climat` redirects there. The 3D loop stops while
  the drawer is open. The data cursor does not change the museum's era.

## Data foundation (Supabase) and the Humanizer skill

- `docs/DATA-FOUNDATION.md` compares Ayoub's `public.donnees` model with the museum data and defines one
  schema for both. His columns are kept unchanged; museum columns are added. Tested on PostgreSQL 16.
- The site still reads `src/data/*.ts` and needs no database. `npm run data:export` regenerates
  `supabase/seed.sql` and `data/museum.json` (the AI's context, with its rules).
- The Humanizer skill (blader/humanizer, MIT) is in `.claude/skills/humanizer/` so anyone working on the
  repo with Claude Code can use it on the site copy.

## Part 05–06: Casse-site, Nexi and the live endpoint (December 2026)

- **First hammer blow:** the glass breaks once — a flash, 24 falling shards and a procedural crack —
  then the overlay removes itself. The "armed" state persists for the session so the next blow opens the
  bottom tool bar; a stored crack from an older session never leaves the museum looking broken.
- **Demolition:** the pointer becomes the selected tool, and clicks/drags destroy the components of a mock
  museum website. Eighteen targets, five era tools plus the bonus RPG, difficulty scaling, combo, score,
  layers and a keyboard "plan de démolition". Reduced motion keeps the crack but drops shards and shake.
- **Nexi:** scripted/offline by default with deterministic intents (identity, help, thanks, goodbye,
  museum, year, era, climate, ozone, sea, challenges, navigation). Unknown questions get an honest menu.
- **Live answers:** opt-in only. The site calls `${VITE_MCP_URL}/api/nex`; the MCP server exposes
  `POST /api/nex` with origin allowlist, payload validation, a 12/minute/IP limit and `503` when
  `GROQ_API_KEY` is absent. Any failure falls back to the scripted answer, so Nexi always replies.
- **Guided years:** "guide-moi en 2017", "take me to 2032", "montre-moi 2017" and a bare year all
  match the navigation intent and start the auto-tour, even when live answers are on; the panel folds,
  the cartouche walks and the URL follows. The live model now receives the full 2006–2046 timeline
  instead of its first thirty entries. 2042 has no dated entry in the catalogue: Nexi says so and
  offers 2041 and 2043 rather than inventing a milestone.

## Part 08: GreenSkill Futures (December 2026)

- **Signal → lever:** the `/defi/greenskill` lab reads three documented signals (temperature, ozone hole,
  sea level) from the Part 04 catalogue and pairs each bad trajectory with concrete levers. Figures come
  from NASA, WMO/UNEP and IPCC AR6; the levers are known courses of action, never invented scores.
- **No mixed baselines:** the temperature reading stays on the 1951–1980 observation baseline; the
  IPCC projection is explicitly labelled 1850–1900.
- **Honest sea level:** the 2046 value is the museum's arithmetic floor at today's rate, presented as a
  minimum, not a forecast.
- **Visitor plan:** each lever can be ticked into a session plan; nothing is stored beyond the page.

## Open questions (Appendix B, needed before Part 07 and Part 11)

1. Real 30-second video available, or placeholder?
2. Live LLM for the mascot, or scripted only?
3. Cyber Escape: beginner or intermediate? Timer or not?
4. Permission to use the official Nuit de l'Info logo?
5. Must-have features if time runs out?
