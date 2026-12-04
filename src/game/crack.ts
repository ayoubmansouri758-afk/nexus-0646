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

/** One falling pane of glass in the break effect. */
export interface Shard {
  /** SVG path in viewport pixels. */
  d: string;
  /** How far the shard travels, in CSS pixels. */
  dx: number;
  dy: number;
  /** Rotation in degrees. */
  rot: number;
  /** Animation delay in seconds. */
  delay: number;
  /** Fill opacity, low on purpose so the museum stays readable. */
  opacity: number;
}

/**
 * Build a fan of jagged glass shards around `origin`, large enough to cover
 * the viewport. The DOM layer animates them outward once and then removes the
 * overlay. Deterministic for a given seed.
 */
export function generateShards(
  origin: Point,
  seed: number,
  width: number,
  height: number,
  count = 24,
): Shard[] {
  const rand = mulberry32(seed ^ 0x9e3779b9);
  const maxR =
    Math.hypot(Math.max(origin.x, width - origin.x), Math.max(origin.y, height - origin.y)) * 1.25;
  const rays: Array<{ angle: number; r: number }> = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (rand() - 0.5) * 0.32;
    const r = maxR * (0.62 + rand() * 0.5);
    rays.push({ angle, r });
  }
  rays.sort((a, b) => a.angle - b.angle);

  const shards: Shard[] = [];
  for (let i = 0; i < rays.length; i++) {
    const a = rays[i]!;
    const b = rays[(i + 1) % rays.length]!;
    const midAngle = (a.angle + b.angle) / 2;
    const midR = ((a.r + b.r) / 2) * (0.82 + rand() * 0.24);
    const p1 = {
      x: origin.x + Math.cos(a.angle) * a.r,
      y: origin.y + Math.sin(a.angle) * a.r,
    };
    const p2 = {
      x: origin.x + Math.cos(b.angle) * b.r,
      y: origin.y + Math.sin(b.angle) * b.r,
    };
    const pm = {
      x: origin.x + Math.cos(midAngle) * midR,
      y: origin.y + Math.sin(midAngle) * midR,
    };
    shards.push({
      d: `M ${origin.x.toFixed(1)} ${origin.y.toFixed(1)} L ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} L ${pm.x.toFixed(1)} ${pm.y.toFixed(1)} L ${p2.x.toFixed(1)} ${p2.y.toFixed(1)} Z`,
      dx: Math.cos(midAngle) * (50 + rand() * 110),
      dy: Math.sin(midAngle) * (50 + rand() * 110) + 26,
      rot: (rand() - 0.5) * 16,
      delay: rand() * 0.07,
      opacity: 0.018 + rand() * 0.045,
    });
  }
  return shards;
}

/** A short seed that fits a session: stable per click, easy to persist. */
export function newCrackSeed(): number {
  return (Date.now() ^ Math.floor(Math.random() * 0xffff)) >>> 0;
}
