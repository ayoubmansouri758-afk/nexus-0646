// stdio entry: `node dist/index.js`.
// This is the transport Claude Desktop and Claude Code use for local, read-only
// sessions. Action tools report that no site is connected, because the public
// museum's SSE channel lives in the separate HTTP process.

import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { logger } from './logger.js';
import { createServer, TOOL_COUNT } from './server.js';

async function main(): Promise<void> {
  const server = createServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  // stdout belongs to the protocol; the ready line goes to stderr.
  logger.info('mcp-stdio-ready', { tools: TOOL_COUNT });
}

main().catch((error: unknown) => {
  logger.error('mcp-stdio-failed', { error: error instanceof Error ? error.message : 'unknown' });
  process.exit(1);
});
