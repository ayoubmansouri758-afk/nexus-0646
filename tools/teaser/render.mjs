// Renders the placeholder 30-second transmission to MP4 (1080p + 360p), the AVIF poster,
// and a 2-second clip used by the end-to-end tests.
// Requirements: the project dev dependencies (Playwright + its Chromium: `npx playwright install chromium`)
// and ffmpeg on the PATH. Usage: `npm run teaser`.
import { chromium } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../..');
const frames = join(here, 'frames');
const media = join(root, 'public/media');
const fixtures = join(root, 'tests/fixtures');
const FPS = 24;
const DUR = 30;

function run(cmd, args) {
  const r = spawnSync(cmd, args, { stdio: 'inherit' });
  if (r.status !== 0) throw new Error(`${cmd} failed`);
}

rmSync(frames, { recursive: true, force: true });
mkdirSync(frames, { recursive: true });
mkdirSync(media, { recursive: true });
mkdirSync(fixtures, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
await page.goto(pathToFileURL(join(here, 'teaser.html')).href);
for (let i = 0; i < FPS * DUR; i++) {
  const data = await page.evaluate((t) => {
    window.draw(t);
    return document.getElementById('c').toDataURL('image/png');
  }, i / FPS);
  writeFileSync(join(frames, `f${String(i).padStart(4, '0')}.png`), Buffer.from(data.split(',')[1], 'base64'));
}
await browser.close();

// original ambient sound: two low sine tones and a slow swell (synthesised, no third-party audio)
const audio = 'sine=frequency=110:duration=30,volume=0.06[a];sine=frequency=164.8:duration=30,volume=0.04[b];[a][b]amix=inputs=2,afade=t=in:d=2,afade=t=out:st=27:d=3[out]';
const input = ['-y', '-framerate', String(FPS), '-i', join(frames, 'f%04d.png'), '-filter_complex', audio, '-map', '0:v', '-map', '[out]'];

run('ffmpeg', [...input, '-c:v', 'libx264', '-preset', 'medium', '-crf', '22', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', '-t', '30', join(media, 'nexus-0646-teaser.mp4')]);
run('ffmpeg', [...input, '-vf', 'scale=640:360', '-c:v', 'libx264', '-preset', 'medium', '-crf', '28', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', '-t', '30', join(media, 'nexus-0646-teaser-360p.mp4')]);
run('ffmpeg', ['-y', '-i', join(media, 'nexus-0646-teaser-360p.mp4'), '-t', '2', '-c:v', 'libx264', '-c:a', 'aac', '-movflags', '+faststart', join(fixtures, 'transmission-2s.mp4')]);
// poster = first frame
run('ffmpeg', ['-y', '-i', join(frames, 'f0000.png'), '-c:v', 'libaom-av1', '-still-picture', '1', '-crf', '38', join(media, 'nexus-0646-poster.avif')]);
console.log('Transmission rendered to public/media/');
