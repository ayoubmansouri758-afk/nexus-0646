// The MCP server factory. One `McpServer` is connected to one transport at a
// time, so the HTTP entry creates a fresh server per stateless request while
// sharing the data cache and the site channel.

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { siteChannel, type SiteChannel } from './channel.js';
import { loadMuseumData } from './data/loader.js';
import { registerTools } from './tools/index.js';
import type { MuseumData } from './types.js';

export const SERVER_NAME = 'nexus-0646';
export const SERVER_VERSION = '1.0.0';
export const TOOL_COUNT = 6;

export interface CreateServerOptions {
  channel?: SiteChannel;
  data?: MuseumData;
}

export function createServer(options: CreateServerOptions = {}): McpServer {
  const data = options.data ?? loadMuseumData();
  const channel = options.channel ?? siteChannel;

  const server = new McpServer(
    { name: SERVER_NAME, version: SERVER_VERSION },
    {
      instructions:
        'Serveur MCP du musée NEXUS 0646. Répondez uniquement à partir des outils et des données du musée. ' +
        'Distinguez fait réel, projection et fiction prospective, et citez la source. ' +
        'Les outils set_era et open_exhibit sont des actions : elles exigent confirm: true et échouent honnêtement si aucun site n’est connecté.',
    },
  );

  registerTools(server, { data, channel });
  return server;
}
