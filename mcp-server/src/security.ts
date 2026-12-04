// HTTP hardening: bearer auth, origin allowlist, body cap and a per-token
// rate limiter. These are also the functions the tests exercise directly.
// Nothing here touches tool inputs; the MCP layer validates those with Zod.

import { createHash, timingSafeEqual } from 'node:crypto';

export const DEFAULT_ALLOWED_ORIGINS = ['http://localhost:5173', 'http://127.0.0.1:5173'];
export const DEFAULT_BODY_LIMIT = 64 * 1024;
export const DEFAULT_RATE_MAX = 60;
export const DEFAULT_RATE_WINDOW_MS = 60_000;

/** Read `Authorization: Bearer <token>` without accepting anything else. */
export function parseBearer(header: string | string[] | undefined): string | null {
  const value = Array.isArray(header) ? header[0] : header;
  if (!value) return null;
  const match = /^Bearer\s+([A-Za-z0-9._~+/=-]+)$/i.exec(value.trim());
  return match?.[1] ?? null;
}

/**
 * Constant-time token comparison. Hashing both sides first keeps the compare
 * length-independent, so a short guess cannot be timed.
 */
export function tokenMatches(provided: string | null, expected: string): boolean {
  if (!provided || !expected) return false;
  const a = createHash('sha256').update(provided).digest();
  const b = createHash('sha256').update(expected).digest();
  return timingSafeEqual(a, b);
}

/** Browser origins are checked only when an Origin header is present. */
export function isOriginAllowed(origin: string | undefined, allowlist: string[]): boolean {
  if (!origin) return true;
  return allowlist.includes(origin);
}

export interface RateDecision {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

interface Window {
  start: number;
  count: number;
}

/** Fixed-window limiter keyed by token hash. Small and enough for a demo. */
export class RateLimiter {
  private readonly windows = new Map<string, Window>();
  private readonly max: number;
  private readonly windowMs: number;
  private readonly now: () => number;

  constructor(max = DEFAULT_RATE_MAX, windowMs = DEFAULT_RATE_WINDOW_MS, now: () => number = Date.now) {
    this.max = max;
    this.windowMs = windowMs;
    this.now = now;
  }

  consume(key: string): RateDecision {
    const time = this.now();
    const current = this.windows.get(key);
    if (!current || time - current.start >= this.windowMs) {
      this.windows.set(key, { start: time, count: 1 });
      return { allowed: true, remaining: this.max - 1, retryAfterSeconds: 0 };
    }
    current.count += 1;
    if (current.count > this.max) {
      const retry = Math.max(1, Math.ceil((current.start + this.windowMs - time) / 1000));
      return { allowed: false, remaining: 0, retryAfterSeconds: retry };
    }
    return { allowed: true, remaining: this.max - current.count, retryAfterSeconds: 0 };
  }

  reset(): void {
    this.windows.clear();
  }
}

/** A stable, non-reversible key for rate limiting; never log it. */
export function tokenKey(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function parseAllowedOrigins(value: string | undefined): string[] {
  if (!value) return [...DEFAULT_ALLOWED_ORIGINS];
  return value
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}
