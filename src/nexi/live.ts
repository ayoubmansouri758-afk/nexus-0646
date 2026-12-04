// Optional live answers (Part 06 §4.2). Off by default; the scripted assistant
// works without it. Any failure — no function, timeout, bad JSON — returns null
// and the caller falls back to the local answer.

import { buildMuseumContext } from './context';

export interface LiveTurn {
  role: 'visitor' | 'nexi';
  text: string;
}

// The live endpoint follows the MCP server base, which is where `/api/nex`
// lives. `VITE_NEX_ENDPOINT` can still override it with a full URL.
const BASE = (import.meta.env.VITE_MCP_URL ?? 'http://127.0.0.1:8787').replace(/\/$/, '');
const ENDPOINT = import.meta.env.VITE_NEX_ENDPOINT ?? `${BASE}/api/nex`;
const TIMEOUT_MS = 8000;

export async function askLive(messages: LiveTurn[]): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        messages: messages.slice(-8),
        context: buildMuseumContext(),
      }),
      signal: controller.signal,
    });
    if (!response.ok) return null;
    const data: unknown = await response.json();
    if (!data || typeof data !== 'object') return null;
    const reply = (data as { reply?: unknown }).reply;
    if (typeof reply !== 'string') return null;
    const clean = reply.trim().slice(0, 800);
    return clean || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
