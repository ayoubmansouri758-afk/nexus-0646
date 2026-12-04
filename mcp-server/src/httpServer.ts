// Bonus transport: Streamable HTTP on `POST /mcp`, plus a read-only SSE demo
// channel on `GET /events` for the public museum. Security is applied before
// any JSON-RPC work: bearer auth, origin allowlist, 64 KB body cap, and a
// 60 requests/minute/token limiter with `Retry-After`.
//
// The MCP transport is stateless: each POST gets a fresh server connected to a
// fresh transport, sharing only the data cache and the site channel. This keeps
// the service simple to run and avoids session bookkeeping.

import {
  createServer as createNodeServer,
  type IncomingMessage,
  type Server,
  type ServerResponse,
} from 'node:http';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import type { AuthInfo } from '@modelcontextprotocol/sdk/server/auth/types.js';
import { siteChannel, type SiteChannel, type SiteClient } from './channel.js';
import { loadMuseumData } from './data/loader.js';
import { logger, type Logger } from './logger.js';
import { askNex, parseNexRequest } from './nex.js';
import { createServer, TOOL_COUNT } from './server.js';
import {
  DEFAULT_ALLOWED_ORIGINS,
  DEFAULT_BODY_LIMIT,
  DEFAULT_RATE_MAX,
  DEFAULT_RATE_WINDOW_MS,
  RateLimiter,
  isOriginAllowed,
  parseBearer,
  tokenKey,
  tokenMatches,
} from './security.js';
import type { MuseumData } from './types.js';

export interface HttpServerOptions {
  /** Bearer token required on POST /mcp. Never logged. */
  token: string;
  allowedOrigins?: string[];
  bodyLimit?: number;
  rateLimit?: { max?: number; windowMs?: number };
  /** The live assistant has its own, tighter IP-keyed window. */
  liveRateLimit?: { max?: number; windowMs?: number };
  channel?: SiteChannel;
  data?: MuseumData;
  logger?: Logger;
  /** Optional live assistant. Disabled unless an API key is configured. */
  live?: {
    apiKey?: string;
    model?: string;
    endpoint?: string;
    fetchImpl?: typeof fetch;
  };
}

export interface HttpServerHandle {
  server: Server;
  channel: SiteChannel;
  limiter: RateLimiter;
  liveLimiter: RateLimiter;
}

type BodyResult =
  | { ok: true; value: unknown }
  | { ok: false; reason: 'too_large' | 'invalid_json' };

function originOf(req: IncomingMessage): string | undefined {
  const value = req.headers.origin;
  return typeof value === 'string' ? value : undefined;
}

/**
 * The live assistant is public and unauthenticated, so it is keyed by client
 * address. `x-forwarded-for` is ignored on purpose: trusting it would let a
 * caller rotate its own rate-limit key.
 */
function clientKey(req: IncomingMessage): string {
  return `ip:${req.socket.remoteAddress ?? 'unknown'}`;
}

function corsHeaders(origin: string | undefined, allowlist: string[]): Record<string, string> {
  if (!origin || !isOriginAllowed(origin, allowlist)) return {};
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type, Mcp-Session-Id, MCP-Protocol-Version',
    'Access-Control-Expose-Headers': 'Mcp-Session-Id',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function sendJson(
  res: ServerResponse,
  status: number,
  payload: unknown,
  headers: Record<string, string> = {},
): void {
  if (res.headersSent) {
    res.end();
    return;
  }
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': String(Buffer.byteLength(body)),
    ...headers,
  });
  res.end(body);
}

/**
 * Read a JSON body with a hard cap. An oversized body is drained (never
 * buffered) so the server can still answer 413 instead of resetting the socket.
 */
function readBody(req: IncomingMessage, limit: number): Promise<BodyResult> {
  return new Promise((resolve) => {
    const length = Number(req.headers['content-length'] ?? 0);
    const chunks: Buffer[] = [];
    let size = 0;
    let overflow = Number.isFinite(length) && length > limit;
    let settled = false;

    const settle = (result: BodyResult) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };

    req.on('data', (chunk: Buffer | string) => {
      const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      size += buffer.length;
      if (size > limit) {
        overflow = true;
        chunks.length = 0;
        return;
      }
      if (!overflow) chunks.push(buffer);
    });

    req.on('end', () => {
      if (overflow) {
        settle({ ok: false, reason: 'too_large' });
        return;
      }
      if (size === 0) {
        settle({ ok: true, value: undefined });
        return;
      }
      try {
        settle({ ok: true, value: JSON.parse(Buffer.concat(chunks).toString('utf8')) });
      } catch {
        settle({ ok: false, reason: 'invalid_json' });
      }
    });

    req.on('error', () => settle({ ok: false, reason: 'invalid_json' }));
  });
}

async function handleMcpPost(
  req: IncomingMessage,
  res: ServerResponse,
  body: unknown,
  context: { data: MuseumData; channel: SiteChannel; log: Logger; authKey: string },
): Promise<void> {
  const server = createServer({ data: context.data, channel: context.channel });
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });

  res.on('close', () => {
    void transport.close();
    void server.close();
  });

  try {
    await server.connect(transport);
    // The AuthInfo value given to tools is the hashed token, never the secret.
    const authed = req as IncomingMessage & { auth?: AuthInfo };
    authed.auth = { token: context.authKey, clientId: 'bearer', scopes: [] };
    await transport.handleRequest(authed, res, body);
  } catch (error) {
    context.log.error('mcp-request-failed', {
      error: error instanceof Error ? error.message : 'unknown',
    });
    if (!res.headersSent) {
      sendJson(res, 500, {
        jsonrpc: '2.0',
        error: { code: -32603, message: 'Internal server error' },
        id: null,
      });
    } else {
      res.end();
    }
  }
}

export function createHttpServer(options: HttpServerOptions): HttpServerHandle {
  if (!options.token) {
    throw new Error('MCP_TOKEN is required. Generate one with: openssl rand -hex 32');
  }

  const data = options.data ?? loadMuseumData();
  const channel = options.channel ?? siteChannel;
  const log = options.logger ?? logger;
  const allowlist = options.allowedOrigins ?? [...DEFAULT_ALLOWED_ORIGINS];
  const bodyLimit = options.bodyLimit ?? DEFAULT_BODY_LIMIT;
  const limiter = new RateLimiter(
    options.rateLimit?.max ?? DEFAULT_RATE_MAX,
    options.rateLimit?.windowMs ?? DEFAULT_RATE_WINDOW_MS,
  );
  // Live answers are costlier than reads, so they get their own tighter window.
  const liveLimiter = new RateLimiter(
    options.liveRateLimit?.max ?? 12,
    options.liveRateLimit?.windowMs ?? DEFAULT_RATE_WINDOW_MS,
  );
  const live = {
    data,
    channel,
    apiKey: options.live?.apiKey ?? process.env.GROQ_API_KEY ?? '',
    model: options.live?.model ?? process.env.GROQ_MODEL,
    endpoint: options.live?.endpoint,
    fetchImpl: options.live?.fetchImpl,
  };

  const server = createNodeServer((req, res) => {
    void route(req, res);
  });

  async function route(req: IncomingMessage, res: ServerResponse): Promise<void> {
    const origin = originOf(req);
    const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);
    const path = url.pathname;
    const cors = corsHeaders(origin, allowlist);

    if (path === '/health' && req.method === 'GET') {
      sendJson(res, 200, { ok: true, tools: TOOL_COUNT }, cors);
      return;
    }

    if (path === '/mcp' || path === '/events' || path === '/api/nex') {
      if (origin && !isOriginAllowed(origin, allowlist)) {
        sendJson(res, 403, {
          error: 'origin_not_allowed',
          message: 'Origine non autorisée.',
        });
        return;
      }
    }

    if (path === '/mcp') {
      if (req.method === 'OPTIONS') {
        res.writeHead(204, cors);
        res.end();
        return;
      }

      if (req.method !== 'POST') {
        sendJson(res, 405, { error: 'method_not_allowed', message: 'Utilisez POST /mcp.' }, { ...cors, Allow: 'POST, OPTIONS' });
        return;
      }

      const provided = parseBearer(req.headers.authorization);
      if (!tokenMatches(provided, options.token)) {
        sendJson(
          res,
          401,
          { error: 'unauthorized', message: 'Jeton Bearer manquant ou invalide.' },
          { ...cors, 'WWW-Authenticate': 'Bearer' },
        );
        return;
      }

      const key = tokenKey(provided as string);
      const decision = limiter.consume(key);
      if (!decision.allowed) {
        sendJson(
          res,
          429,
          { error: 'rate_limited', message: 'Trop de requêtes. Réessayez plus tard.' },
          { ...cors, 'Retry-After': String(decision.retryAfterSeconds) },
        );
        return;
      }

      const body = await readBody(req, bodyLimit);
      if (!body.ok) {
        if (body.reason === 'too_large') {
          sendJson(
            res,
            413,
            { error: 'body_too_large', message: `Le corps dépasse ${bodyLimit} octets.` },
            cors,
          );
          return;
        }
        sendJson(res, 400, { error: 'invalid_json', message: 'Corps JSON invalide.' }, cors);
        return;
      }

      await handleMcpPost(req, res, body.value, { data, channel, log, authKey: key });
      return;
    }

    // Public, unauthenticated live assistant. It is read-only, validates every
    // turn, and returns 503 when no upstream key is configured: the site then
    // keeps its scripted answer instead of showing an error.
    if (path === '/api/nex') {
      if (req.method === 'OPTIONS') {
        res.writeHead(204, cors);
        res.end();
        return;
      }

      if (req.method !== 'POST') {
        sendJson(
          res,
          405,
          { error: 'method_not_allowed', message: 'Utilisez POST /api/nex.' },
          { ...cors, Allow: 'POST, OPTIONS' },
        );
        return;
      }

      if (!live.apiKey) {
        sendJson(
          res,
          503,
          {
            error: 'live_disabled',
            message: 'Le mode direct est désactivé : GROQ_API_KEY absente.',
          },
          cors,
        );
        return;
      }

      const decision = liveLimiter.consume(clientKey(req));
      if (!decision.allowed) {
        sendJson(
          res,
          429,
          { error: 'rate_limited', message: 'Trop de questions. Réessayez dans un instant.' },
          { ...cors, 'Retry-After': String(decision.retryAfterSeconds) },
        );
        return;
      }

      const body = await readBody(req, bodyLimit);
      if (!body.ok) {
        if (body.reason === 'too_large') {
          sendJson(
            res,
            413,
            { error: 'body_too_large', message: `Le corps dépasse ${bodyLimit} octets.` },
            cors,
          );
          return;
        }
        sendJson(res, 400, { error: 'invalid_json', message: 'Corps JSON invalide.' }, cors);
        return;
      }

      const request = parseNexRequest(body.value);
      if (!request) {
        sendJson(
          res,
          400,
          { error: 'invalid_request', message: 'Format attendu : { messages: [{ role, text }] }.' },
          cors,
        );
        return;
      }

      const answer = await askNex(request, live);
      if (answer.ok) {
        sendJson(res, 200, { reply: answer.reply }, cors);
      } else {
        log.warn('nex-live-failed', { code: answer.code });
        sendJson(res, 502, { error: answer.code, message: answer.message }, cors);
      }
      return;
    }

    if (path === '/events') {
      if (req.method !== 'GET') {
        sendJson(res, 405, { error: 'method_not_allowed', message: 'Utilisez GET /events.' }, { ...cors, Allow: 'GET' });
        return;
      }

      res.writeHead(200, {
        ...cors,
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
        'X-Accel-Buffering': 'no',
      });
      res.write(': nexus-0646 — canal de démonstration en lecture seule\n\n');
      res.write(`event: message\ndata: ${JSON.stringify({ type: 'ready' })}\n\n`);

      const client: SiteClient = {
        send(event) {
          res.write(`event: message\ndata: ${JSON.stringify(event)}\n\n`);
        },
        close() {
          res.end();
        },
      };
      const remove = channel.add(client);
      const ping = setInterval(() => {
        try {
          res.write(': ping\n\n');
        } catch {
          /* the close handler removes the client */
        }
      }, 25_000);

      req.on('close', () => {
        clearInterval(ping);
        remove();
      });
      return;
    }

    sendJson(res, 404, {
      error: 'not_found',
      message: 'Route inconnue. Essayez /health, /events, POST /mcp ou POST /api/nex.',
    });
  }

  return { server, channel, limiter, liveLimiter };
}
