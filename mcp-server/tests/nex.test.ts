import { afterEach, describe, expect, it } from 'vitest';
import { createHttpServer, type HttpServerHandle, type HttpServerOptions } from '../src/httpServer.js';

const TOKEN = 'test-token-0123456789abcdef';
const ORIGIN = 'http://localhost:5173';

const open: HttpServerHandle[] = [];

async function start(
  overrides: Partial<HttpServerOptions> = {},
): Promise<{ handle: HttpServerHandle; base: string }> {
  const handle = createHttpServer({
    token: TOKEN,
    allowedOrigins: [ORIGIN],
    rateLimit: { max: 50, windowMs: 60_000 },
    liveRateLimit: { max: 10, windowMs: 60_000 },
    bodyLimit: 16 * 1024,
    live: { apiKey: 'test-groq-key' },
    ...overrides,
  });
  open.push(handle);
  await new Promise<void>((resolve, reject) => {
    handle.server.once('error', reject);
    handle.server.listen(0, '127.0.0.1', resolve);
  });
  const address = handle.server.address();
  if (!address || typeof address === 'string') throw new Error('No port assigned.');
  return { handle, base: `http://127.0.0.1:${address.port}` };
}

afterEach(async () => {
  while (open.length > 0) {
    const handle = open.pop();
    if (!handle) continue;
    handle.channel.closeAll();
    handle.server.closeAllConnections();
    await new Promise<void>((resolve) => handle.server.close(() => resolve()));
  }
});

const groqReply = (content: string) =>
  new Response(JSON.stringify({ choices: [{ message: { content } }] }), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  });

const post = (base: string, body: unknown, headers: Record<string, string> = {}) =>
  fetch(`${base}/api/nex`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: ORIGIN, ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

describe('POST /api/nex', () => {
  it('answers an allowed preflight with 204 and CORS', async () => {
    const { base } = await start();
    const response = await fetch(`${base}/api/nex`, {
      method: 'OPTIONS',
      headers: { Origin: ORIGIN, 'Access-Control-Request-Method': 'POST' },
    });
    expect(response.status).toBe(204);
    expect(response.headers.get('access-control-allow-origin')).toBe(ORIGIN);
    expect(response.headers.get('access-control-allow-methods')).toContain('POST');
  });

  it('rejects a disallowed origin', async () => {
    const { base } = await start();
    const response = await post(
      base,
      { messages: [{ role: 'visitor', text: 'Bonjour' }] },
      { Origin: 'https://evil.example' },
    );
    expect(response.status).toBe(403);
  });

  it('returns 503 when no upstream key is configured', async () => {
    const { base } = await start({ live: { apiKey: '' } });
    const response = await post(base, { messages: [{ role: 'visitor', text: 'Bonjour' }] });
    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({ error: 'live_disabled' });
  });

  it('returns 400 for invalid JSON and invalid payloads', async () => {
    const { base } = await start();
    const badJson = await post(base, '{nope');
    expect(badJson.status).toBe(400);
    expect(await badJson.json()).toMatchObject({ error: 'invalid_json' });

    for (const payload of [{}, { messages: [] }, { messages: [{ role: 'system', text: 'x' }] }]) {
      const response = await post(base, payload);
      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({ error: 'invalid_request' });
    }
  });

  it('returns the model reply for a normal question', async () => {
    let seen: unknown;
    const { base } = await start({
      live: {
        apiKey: 'test-groq-key',
        fetchImpl: (async (_url: string, init?: RequestInit) => {
          seen = JSON.parse(String(init?.body));
          return groqReply('Bonjour, je suis Nexi.');
        }) as typeof fetch,
      },
    });
    const response = await post(base, { messages: [{ role: 'visitor', text: 'Qui es-tu ?' }] });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ reply: 'Bonjour, je suis Nexi.' });
    const body = seen as { messages?: Array<{ role: string; content: string }> };
    expect(body.messages?.[0]?.role).toBe('system');
    expect(body.messages?.at(-1)).toEqual({ role: 'user', content: 'Qui es-tu ?' });
  });

  it('returns 502 when the upstream fails', async () => {
    const { base } = await start({
      live: {
        apiKey: 'test-groq-key',
        fetchImpl: (async () => new Response('nope', { status: 500 })) as typeof fetch,
      },
    });
    const response = await post(base, { messages: [{ role: 'visitor', text: 'Bonjour' }] });
    expect(response.status).toBe(502);
    expect(await response.json()).toMatchObject({ error: 'upstream' });
  });

  it('rate-limits live questions by client address', async () => {
    const { base } = await start({ liveRateLimit: { max: 2, windowMs: 60_000 } });
    const ask = () => post(base, { messages: [{ role: 'visitor', text: 'Bonjour' }] });
    expect((await ask()).status).not.toBe(429);
    expect((await ask()).status).not.toBe(429);
    const third = await ask();
    expect(third.status).toBe(429);
    expect(Number(third.headers.get('retry-after'))).toBeGreaterThan(0);
  });

  it('rejects a non-POST request', async () => {
    const { base } = await start();
    const response = await fetch(`${base}/api/nex`, { headers: { Origin: ORIGIN } });
    expect(response.status).toBe(405);
  });
});
