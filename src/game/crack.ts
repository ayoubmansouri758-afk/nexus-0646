// Part 05 §5 — procedural glass crack. Deterministic for a given seed,
// so the overlay looks identical after a reload without storing a bitmap.

export interface Point {
  x: number;
  y: number;
}

/** Small, fast, deterministic PRNG (Mulberry32). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Build `branches` jagged SVG paths radiating from `origin`.
 * Each branch is a single `M … L …` path; callers animate the stroke.
 */
export function generateCrack(origin: Point, seed: number, branches = 9): string[] {
  const rand = mulberry32(seed);
  const paths: string[] = [];
  for (let i = 0; i < branches; i++) {
    const angle = (i / branches) * Math.PI * 2 + rand() * 0.5;
    let x = origin.x;
    let y = origin.y;
    let d = `M ${x.toFixed(1)} ${y.toFixed(1)}`;
    const segments = 4 + Math.floor(rand() * 4);
    for (let s = 0; s < segments; s++) {
      const len = 40 + rand() * 90;
      const jitter = (rand() - 0.5) * 0.8;
      x += Math.cos(angle + jitter) * len;
      y += Math.sin(angle + jitter) * len;
      d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    paths.push(d);
  }
  return paths;
}

/** A short seed that fits a session: stable per click, easy to persist. */
export function newCrackSeed(): number {
  return (Date.now() ^ Math.floor(Math.random() * 0xffff)) >>> 0;
}
