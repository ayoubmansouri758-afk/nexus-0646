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
    rateLimit: { max: 10, windowMs: 60_000 },
    bodyLimit: 1024,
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

describe('health and CORS', () => {
  it('answers GET /health with the tool count', async () => {
    const { base } = await start();
    const response = await fetch(`${base}/health`);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, tools: 6 });
  });

  it('echoes an allowed origin and never uses a wildcard', async () => {
    const { base } = await start();
    const response = await fetch(`${base}/health`, { headers: { Origin: ORIGIN } });
    expect(response.headers.get('access-control-allow-origin')).toBe(ORIGIN);
    expect(response.headers.get('access-control-allow-origin')).not.toBe('*');
  });

  it('answers an allowed preflight with 204 and the CORS headers', async () => {
    const { base } = await start();
    const response = await fetch(`${base}/mcp`, {
      method: 'OPTIONS',
      headers: { Origin: ORIGIN, 'Access-Control-Request-Method': 'POST' },
    });
    expect(response.status).toBe(204);
    expect(response.headers.get('access-control-allow-origin')).toBe(ORIGIN);
    expect(response.headers.get('access-control-allow-methods')).toContain('POST');
  });

  it('rejects a disallowed origin on /mcp and /events', async () => {
    const { base } = await start();
    for (const path of ['/mcp', '/events']) {
      const response = await fetch(`${base}${path}`, {
        method: path === '/mcp' ? 'OPTIONS' : 'GET',
        headers: { Origin: 'https://evil.example' },
      });
      expect(response.status).toBe(403);
    }
  });
});

describe('auth and request limits', () => {
  it('rejects a missing or invalid bearer token on POST /mcp', async () => {
    const { base } = await start();
    const missing = await fetch(`${base}/mcp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{}',
    });
    expect(missing.status).toBe(401);
    expect(missing.headers.get('www-authenticate')).toBe('Bearer');

    const invalid = await fetch(`${base}/mcp`, {
      method: 'POST',
      headers: { Authorization: 'Bearer wrong', 'Content-Type': 'application/json' },
      body: '{}',
    });
    expect(invalid.status).toBe(401);
  });

  it('returns 413 for a body larger than the cap', async () => {
    const { base } = await start({ bodyLimit: 128 });
    const response = await fetch(`${base}/mcp`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping', params: { padding: 'x'.repeat(400) } }),
    });
    expect(response.status).toBe(413);
    expect(await response.json()).toMatchObject({ error: 'body_too_large' });
  });

  it('returns 429 with Retry-After after the per-token limit', async () => {
    const { base, handle } = await start({ rateLimit: { max: 2, windowMs: 60_000 } });

    const send = () =>
      fetch(`${base}/mcp`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping', params: {} }),
      });

    const first = await send();
    const second = await send();
    const third = await send();
    expect(first.status).not.toBe(429);
    expect(second.status).not.toBe(429);
    expect(third.status).toBe(429);
    expect(Number(third.headers.get('retry-after'))).toBeGreaterThan(0);
    expect(handle.limiter.consume('another-key').allowed).toBe(true);
  });
});

describe('Streamable HTTP and the site channel', () => {
  it('serves tools/list over POST /mcp', async () => {
    const { base } = await start();
    const response = await fetch(`${base}/mcp`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        'Content-Type': 'application/json',
        Accept: 'application/json, text/event-stream',
      },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} }),
    });
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('application/json');
    const payload = (await response.json()) as { result?: { tools?: Array<{ name: string }> } };
    expect(payload.result?.tools).toHaveLength(6);
  });

  it('opens a read-only SSE stream that starts with ready', async () => {
    const { base } = await start();
    const controller = new AbortController();
    const response = await fetch(`${base}/events`, {
      headers: { Origin: ORIGIN },
      signal: controller.signal,
    });
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('text/event-stream');
    expect(response.headers.get('access-control-allow-origin')).toBe(ORIGIN);

    const reader = response.body?.getReader();
    if (!reader) throw new Error('No SSE body.');
    const { value } = await reader.read();
    const text = new TextDecoder().decode(value);
    expect(text).toContain('event: message');
    expect(text).toContain('"type":"ready"');

    controller.abort();
    await reader.cancel().catch(() => undefined);
  });

  it('rejects a non-GET /events request', async () => {
    const { base } = await start();
    const response = await fetch(`${base}/events`, {
      method: 'POST',
      headers: { Origin: ORIGIN },
    });
    expect(response.status).toBe(405);
  });
});
