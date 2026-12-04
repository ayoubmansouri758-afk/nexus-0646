// HTTP entry: `npm run start:http -- --token=<token>`.
// The token is read from the flag, `MCP_TOKEN`, and never printed. The process
// logs only the endpoint and the tool count.

import { createHttpServer } from './httpServer.js';
import { logger } from './logger.js';
import { parseAllowedOrigins } from './security.js';

function readArg(name: string): string | undefined {
  const prefix = `--${name}=`;
  const inline = process.argv.find((argument) => argument.startsWith(prefix));
  if (inline) return inline.slice(prefix.length);
  const index = process.argv.indexOf(`--${name}`);
  if (index >= 0) return process.argv[index + 1];
  return undefined;
}

const token = readArg('token') ?? process.env.MCP_TOKEN ?? '';
if (token.length < 16) {
  logger.error('mcp-http-token-missing', {
    hint: 'Generate a token with "openssl rand -hex 32", then set MCP_TOKEN or pass --token.',
  });
  process.exit(1);
}

const rawPort = readArg('port') ?? process.env.MCP_PORT ?? process.env.PORT ?? '8787';
const port = Number(rawPort);
if (!Number.isInteger(port) || port < 0 || port > 65535) {
  logger.error('mcp-http-bad-port', { port: rawPort });
  process.exit(1);
}

const host = readArg('host') ?? process.env.HOST ?? '127.0.0.1';
const allowedOrigins = parseAllowedOrigins(
  readArg('origins') ?? process.env.MCP_ALLOWED_ORIGINS,
);

const handle = createHttpServer({ token, allowedOrigins });

handle.server.on('error', (error) => {
  logger.error('mcp-http-error', { error: error.message });
  process.exit(1);
});

handle.server.listen(port, host, () => {
  process.stdout.write(`NEXUS 0646 MCP HTTP ready: http://${host}:${port}/mcp\n`);
  process.stdout.write(`Health: http://${host}:${port}/health · Site channel: http://${host}:${port}/events\n`);
  logger.info('mcp-http-ready', {
    host,
    port,
    tools: 6,
    origins: allowedOrigins.length,
  });
});

let stopping = false;
function shutdown(): void {
  if (stopping) return;
  stopping = true;
  handle.channel.closeAll();
  handle.server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 3000).unref();
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
