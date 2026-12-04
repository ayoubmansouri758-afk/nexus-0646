// Registers the six tools with the official MCP SDK.
//
// Descriptions say *when* to use a tool and whether it changes the site, not
// only what it does. Reads are annotated `readOnlyHint`; actions are explicit
// about confirmation. All inputs are Zod raw shapes so the SDK exposes them in
// the tool list and rejects unknown or out-of-range values before the handler.

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { asToolError } from '../errors.js';
import type { SiteChannel } from '../channel.js';
import type { MuseumData } from '../types.js';
import { climateMetricSchema, getClimateMetric } from './getClimateMetric.js';
import { explainChallenge, explainChallengeSchema } from './explainChallenge.js';
import { getRoom, getRoomSchema } from './getRoom.js';
import { openExhibit, openExhibitSchema } from './openExhibit.js';
import { errorResult, okResult } from './result.js';
import { searchTimeline, searchTimelineSchema } from './searchTimeline.js';
import { setEra, setEraSchema } from './setEra.js';

export interface ToolContext {
  data: MuseumData;
  channel: SiteChannel;
}

const READ = { readOnlyHint: true, openWorldHint: false } as const;
const ACTION = { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false } as const;

export function registerTools(server: McpServer, ctx: ToolContext): void {
  server.registerTool(
    'search_timeline',
    {
      title: 'Rechercher dans la ligne du temps',
      description:
        'Search the NEXUS 0646 timeline (2006–2046) by text, year, era or kind. ' +
        'Use this when the visitor asks what happened in a year, wants an example from an era, ' +
        'or asks which events are real, projected or speculative. Returns at most 5 entries, never the whole dataset.',
      inputSchema: searchTimelineSchema.shape,
      annotations: READ,
    },
    async (args) => {
      try {
        return okResult(searchTimeline(ctx.data, args));
      } catch (error) {
        return errorResult(asToolError(error));
      }
    },
  );

  server.registerTool(
    'get_climate_metric',
    {
      title: 'Lire une mesure du climat',
      description:
        'Get one climate metric for a year: global temperature anomaly, Antarctic ozone-hole area, or sea-level rise. ' +
        'Use this when the visitor asks about a specific climate figure. Observed years return observations; future temperature years ' +
        'return a labelled IPCC projection and require a scenario. Never mix the NASA and IPCC baselines.',
      inputSchema: climateMetricSchema.shape,
      annotations: READ,
    },
    async (args) => {
      try {
        return okResult(getClimateMetric(ctx.data, args));
      } catch (error) {
        return errorResult(asToolError(error));
      }
    },
  );

  server.registerTool(
    'get_room',
    {
      title: 'Décrire une salle du musée',
      description:
        'Get the description, era, artifacts and accessibility notes of a museum room by id or by year. ' +
        'Use this when the visitor asks what is in a room or which room belongs to a year. ' +
        'Valid ids: origines, reseaux, resilience, anniversaire, solutions, horizon.',
      inputSchema: getRoomSchema.shape,
      annotations: READ,
    },
    async (args) => {
      try {
        return okResult(getRoom(ctx.data, args));
      } catch (error) {
        return errorResult(asToolError(error));
      }
    },
  );

  server.registerTool(
    'explain_challenge',
    {
      title: 'Expliquer un des cinq défis',
      description:
        'Explain one of the five secondary challenges (Casse-site, Cyber Escape, GreenSkill, IA qu’à demander, TELEVORA): ' +
        'the official brief, what the team built, and how to try it. Use this when the visitor asks about a challenge.',
      inputSchema: explainChallengeSchema.shape,
      annotations: READ,
    },
    async (args) => {
      try {
        return okResult(explainChallenge(ctx.data, args));
      } catch (error) {
        return errorResult(asToolError(error));
      }
    },
  );

  server.registerTool(
    'set_era',
    {
      title: 'Changer l’époque du musée (action)',
      description:
        'ACTION — changes the connected museum site. Moves the visitor to the start year of an era. ' +
        'Requires confirm: true. If no site is connected, returns ok: false with a reason; it never pretends to have worked.',
      inputSchema: setEraSchema.shape,
      annotations: ACTION,
    },
    async (args) => {
      try {
        return okResult(setEra(ctx.data, ctx.channel, args));
      } catch (error) {
        return errorResult(asToolError(error));
      }
    },
  );

  server.registerTool(
    'open_exhibit',
    {
      title: 'Ouvrir une exposition (action)',
      description:
        'ACTION — opens an exhibit overlay on the connected museum site: climate, casse, cyber, greenskill, televora or assistant. ' +
        'Requires confirm: true. If no site is connected, returns ok: false with a reason.',
      inputSchema: openExhibitSchema.shape,
      annotations: ACTION,
    },
    async (args) => {
      try {
        return okResult(openExhibit(ctx.channel, args));
      } catch (error) {
        return errorResult(asToolError(error));
      }
    },
  );
}
