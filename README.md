# NEXUS 0646 — Musée des réussites de l'Humanité (2006–2046)

A time-travel museum for **La Nuit de l'Info 2026** (20th edition). *Nexus* means "link":
**0646** links 2006 to 2046 — twenty years of real history and twenty years of imagined future.

Unofficial site, made during La Nuit de l'Info 2026 — https://www.nuitdelinfo.com

## Stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · React Router (hash routes) · Zustand ·
Vitest + Testing Library · Playwright · Netlify. Three.js / React Three Fiber and GSAP arrive with the 3D museum (Part 03).

## Run

**On Windows, the quickest way:** double-click `LANCER-LE-SITE.bat`. It installs the
dependencies the first time, starts the site and opens http://localhost:5173. Without Node.js it
opens `preview/index.html` instead: a no-install preview (stand-ins for React Router and Zustand,
system fonts, captions unavailable from a file). Opening the root `index.html` directly shows a
black page: it is the Vite source, it needs `npm run dev`.

```bash
npm install
npx playwright install chromium   # once, for the end-to-end tests and the teaser renderer
npm run dev                       # http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Typecheck (`tsc -b`) then production build in `dist/` |
| `npm run preview` | Serve the production build |
| `npm run typecheck` | TypeScript only |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | End-to-end tests (Playwright, desktop + mobile) |
| `npm run teaser` | Re-render the placeholder 30 s transmission (needs ffmpeg) |

## Routes

Hash routes, so Netlify needs no rewrites and every overlay has a shareable URL:
`#/` landing · `#/musee` · `#/musee/2017` · `#/salle/2026` · `#/salle/climat` ·
`#/defi/casse-site` · `#/defi/cyber-escape` · `#/defi/greenskill` · `#/defi/ia` · `#/defi/televora` · `#/a-propos`.
A URL with a year opens the museum directly (useful for the jury).

## What exists so far

- **Part 01 — shell and design system:** tokens, brass/ink design language, HUD, help panel
  (motion, low-power, sound, reset), mobile menu, timeline slider 2006–2046, artifact dock,
  route overlays with focus trap, toasts, loading screen, error boundary, stores and hooks.
- **Part 02 — hero transmission:** 30-second film, captions, transcript, and the replay gate:
  after the film ends, HD replay is locked for 30 s ("Mode frugal"), the 360p version is
  available at once, the cooldown survives a reload, the visitor can always skip.
  The current film is an original placeholder (see `public/media/README.md`).

## Local data

`localStorage` keys, experience state only (no personal data): `nexus0646:prefs`,
`nexus0646:cooldown`, `nexus0646:best-score`. "Réinitialiser l'expérience" (help panel or menu) clears them.

## Deploy (Netlify)

Connect the repository; `netlify.toml` already sets `npm run build`, `dist/`, Node 22 and the headers.
Or: `npx netlify deploy --build --prod`.

## Project rules

See `CLAUDE.md` (project constitution) and `docs/DECISIONS.md` (assumptions).

## Data and AI foundation

The museum's content lives in `src/data/*.ts` (the site needs no database). `npm run data:export` writes
`supabase/seed.sql` and `data/museum.json` (the context file for Nexi and the MCP server). The Supabase schema
is `supabase/migrations/20261204000000_fondation.sql`. Details and the comparison with the team's
`public.donnees` model: `docs/DATA-FOUNDATION.md`.

## Writing skill

`.claude/skills/humanizer/` holds the Humanizer skill (blader/humanizer, MIT). In Claude Code, ask it to
humanize a file or a paragraph of site copy to remove AI writing patterns.
