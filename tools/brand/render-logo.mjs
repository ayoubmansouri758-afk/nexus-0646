// Renders the NEXUS 0646 mark from src/components/shell/LogoMark.tsx to PNG.
// Uses the system Chrome through Playwright, so no browser download is needed.
//
//   node tools/brand/render-logo.mjs
//
// Outputs in public/brand/:
//   nexus-0646-logo.png        dark ink on transparent (for light backgrounds)
//   nexus-0646-logo-dark.png   paper on transparent (for dark backgrounds)
//   nexus-0646-emblem.png      emblem only, dark ink on transparent
//   nexus-0646-card.png        1600×900 dark card with the full lockup and taglines

import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from '@playwright/test';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'public', 'brand');
// `channel: 'chrome'` uses an installed Chrome; set CHROME_PATH to override.
const CHROME = process.env.CHROME_PATH;

await mkdir(OUT, { recursive: true });

const fontFile = await readFile(
  path.join(ROOT, 'node_modules', '@fontsource-variable', 'manrope', 'files', 'manrope-latin-wght-normal.woff2'),
);
const FONT_FACE = `@font-face{font-family:'Manrope';src:url(data:font/woff2;base64,${fontFile.toString('base64')}) format('woff2');font-weight:200 800;font-style:normal;font-display:block;}`;

const THEMES = {
  ink: { text: '#0d1424', brass: '#9a7437' },
  paper: { text: '#f3ecdd', brass: '#c9a46a' },
};

function emblem(cx, cy, r, theme) {
  const k = r / 100;
  const node = (x, y) =>
    `<circle cx="${cx + x * k}" cy="${cy + y * k}" r="${4.2 * k}" fill="${theme.text}" stroke="${theme.brass}" stroke-width="${2 * k}"/>`;
  return `<g>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${theme.text}" stroke-width="${3.2 * k}"/>
    <g stroke="${theme.brass}" stroke-width="${2 * k}" fill="none">
      <path d="M ${cx - 38 * k} ${cy - 28 * k} L ${cx - 38 * k} ${cy - 46 * k} L ${cx - 20 * k} ${cy - 46 * k} L ${cx} ${cy - 64 * k} L ${cx + 20 * k} ${cy - 46 * k} L ${cx + 38 * k} ${cy - 46 * k} L ${cx + 38 * k} ${cy - 28 * k}"/>
      <path d="M ${cx - 38 * k} ${cy + 28 * k} L ${cx - 38 * k} ${cy + 46 * k} L ${cx - 20 * k} ${cy + 46 * k} L ${cx} ${cy + 64 * k} L ${cx + 20 * k} ${cy + 46 * k} L ${cx + 38 * k} ${cy + 46 * k} L ${cx + 38 * k} ${cy + 28 * k}"/>
    </g>
    ${node(-38, -28)}${node(-38, -46)}${node(0, -64)}${node(38, -46)}${node(38, -28)}
    ${node(-38, 28)}${node(-38, 46)}${node(0, 64)}${node(38, 46)}${node(38, 28)}
    <text x="${cx}" y="${cy + 10 * k}" text-anchor="middle" fill="${theme.text}" font-family="Manrope" font-weight="600" font-size="${30 * k}" letter-spacing="${2.4 * k}">NEXUS</text>
  </g>`;
}

function numeral(text, cx, side, W, digitW, fs, base, theme, suffix) {
  const parts = [
    ['top', 0, 86, side * 2],
    ['mid', 86, 18, side * -7],
    ['bot', 104, 96, 0],
  ];
  const clips = parts
    .map(
      ([name, y, height]) =>
        `<clipPath id="clip-${name}-${suffix}"><rect x="0" y="${y}" width="${W}" height="${height}"/></clipPath>`,
    )
    .join('');
  const digits = parts
    .map(
      ([name, , , shift]) =>
        `<text x="${cx + shift}" y="${base}" text-anchor="middle" font-family="Manrope" font-weight="800" font-size="${fs}" letter-spacing="${-0.02 * fs}" fill="${theme.text}" clip-path="url(#clip-${name}-${suffix})">${text}</text>`,
    )
    .join('');
  const speed = `<g fill="${theme.text}" opacity="0.55">
    <rect x="${cx - side * (digitW / 2 + 26) - 30}" y="62" width="58" height="3"/>
    <rect x="${cx - side * (digitW / 2 + 12) - 38}" y="91" width="76" height="2"/>
    <rect x="${cx + side * (digitW / 2 - 4) - 20}" y="126" width="44" height="2"/>
    <rect x="${cx + side * 20}" y="68" width="8" height="8" opacity="0.55"/>
  </g>`;
  const block = `<rect x="${cx - side * (digitW / 2 + 16) - 5}" y="${base - fs * 0.62}" width="11" height="11" fill="${theme.text}"/>`;
  return `${clips}${digits}${speed}${block}`;
}

function fullLogo(theme) {
  const digitW = 150;
  const W = digitW * 2 + 230;
  const fs = 118;
  const base = 143;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-30 0 ${W + 60} 200" width="1180" height="400" role="img" aria-label="NEXUS 0646">
    ${numeral('06', digitW / 2, 1, W, digitW, fs, base, theme, 'l')}
    ${emblem(W / 2, 100, 92, theme)}
    ${numeral('46', W - digitW / 2, -1, W, digitW, fs, base, theme, 'r')}
  </svg>`;
}

function emblemOnly(theme) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="800" height="800" role="img" aria-label="NEXUS">
    ${emblem(100, 100, 92, theme)}
  </svg>`;
}

const page = (body, background = 'transparent') => `<!doctype html>
<html><head><meta charset="utf-8"><style>
${FONT_FACE}
html, body { margin: 0; padding: 0; background: ${background}; }
#stage { display: inline-block; }
svg { display: block; overflow: visible; }
</style></head><body><div id="stage">${body}</div></body></html>`;

const browser = await chromium.launch({ executablePath: CHROME, channel: CHROME ? undefined : 'chrome', headless: true });
const context = await browser.newContext({ deviceScaleFactor: 2 });
const tab = await context.newPage();

async function shot(html, file, { transparent = true } = {}) {
  await tab.setContent(html, { waitUntil: 'load' });
  await tab.evaluate(() => document.fonts.ready);
  await tab.waitForTimeout(120);
  const stage = tab.locator('#stage');
  await stage.screenshot({ path: path.join(OUT, file), omitBackground: transparent });
  console.log(`  ${file}`);
}

console.log('Rendering NEXUS 0646 logo…');
await shot(page(fullLogo(THEMES.ink)), 'nexus-0646-logo.png');
await shot(page(fullLogo(THEMES.paper)), 'nexus-0646-logo-dark.png');
await shot(page(emblemOnly(THEMES.ink)), 'nexus-0646-emblem.png');

// A ready-to-post card: dark ground, hairline border, full lockup and the taglines.
const card = `<!doctype html><html><head><meta charset="utf-8"><style>
${FONT_FACE}
html, body { margin: 0; padding: 0; }
#stage {
  position: relative; width: 1600px; height: 900px; overflow: hidden;
  display: grid; place-items: center;
  background:
    radial-gradient(circle at 50% 43%, rgb(255 248 230 / 0.07), transparent 38%),
    radial-gradient(circle at 50% 120%, rgb(201 164 106 / 0.08), transparent 55%),
    #07080b;
}
#stage::before {
  content: ''; position: absolute; inset: 24px; border: 1px solid rgb(243 236 221 / 0.17);
  border-radius: 18px; pointer-events: none;
}
.wrap { display: grid; justify-items: center; gap: 30px; transform: translateY(-4px); }
.lockup { width: 880px; }
.lockup svg { width: 100%; height: auto; }
.tagline { margin: 0; color: rgb(243 236 221 / 0.8); font-family: 'Manrope'; font-size: 17px; font-weight: 600; letter-spacing: 0.42em; text-transform: uppercase; }
.years { margin: 0; color: rgb(243 236 221 / 0.48); font-family: 'Manrope'; font-size: 14px; letter-spacing: 0.36em; }
</style></head><body><div id="stage"><div class="wrap">
  <div class="lockup">${fullLogo(THEMES.paper)}</div>
  <p class="tagline">Musée des réussites de l’Humanité</p>
  <p class="years">2006 — 2026 — 2046</p>
</div></div></body></html>`;

await tab.setViewportSize({ width: 1600, height: 900 });
await shot(card, 'nexus-0646-card.png', { transparent: false });

await browser.close();
console.log(`\nDone. Files are in ${OUT}`);
