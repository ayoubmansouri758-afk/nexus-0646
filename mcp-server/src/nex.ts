// Optional live answers for Nexi — the one feature worth porting from the
// attached future-museum-2046 backend. It is off unless GROQ_API_KEY is set,
// it is read-only, and it reuses the same pure tool functions as the MCP
// server. No Express, no Supabase schema, no index page or stylesheet.
//
// The visitor's browser posts `{ messages, context }` to `POST /api/nex` and
// gets `{ reply }`. Any upstream failure returns an error and the site falls
// back to its scripted answer (see src/nexi/live.ts).

import type { SiteChannel } from './channel.js';
import { ToolError } from './errors.js';
import type { MuseumData } from './types.js';
import { explainChallenge, type ExplainChallengeInput } from './tools/explainChallenge.js';
import { getClimateMetric, type ClimateMetricInput } from './tools/getClimateMetric.js';
import { getRoom, type GetRoomInput } from './tools/getRoom.js';
import { searchTimeline, type SearchTimelineInput } from './tools/searchTimeline.js';

export const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
export const DEFAULT_GROQ_MODEL = 'llama-3.3-70b-versatile';

const MAX_MESSAGES = 8;
const MAX_MESSAGE_CHARS = 2000;
const MAX_TOTAL_CHARS = 12_000;
const MAX_CONTEXT_CHARS = 2000;
const MAX_TOOL_ROUNDS = 4;
const MAX_REPLY_CHARS = 800;

export interface NexTurn {
  role: 'visitor' | 'nexi';
  text: string;
}

export interface NexRequest {
  messages: NexTurn[];
  context?: string;
}

export interface NexOptions {
  data: MuseumData;
  channel: SiteChannel;
  apiKey: string;
  model?: string;
  endpoint?: string;
  fetchImpl?: typeof fetch;
}

export type NexResult =
  | { ok: true; reply: string }
  | { ok: false; code: 'upstream' | 'empty'; message: string };

/**
 * Validate the browser payload before any upstream call. Roles are limited to
 * the two the site sends, so a caller cannot smuggle a `system` message in.
 */
export function parseNexRequest(value: unknown): NexRequest | null {
  if (!value || typeof value !== 'object') return null;
  const record = value as { messages?: unknown; context?: unknown };
  if (!Array.isArray(record.messages) || record.messages.length === 0) return null;
  if (record.messages.length > MAX_MESSAGES) return null;

  const messages: NexTurn[] = [];
  let total = 0;
  for (const item of record.messages) {
    if (!item || typeof item !== 'object') return null;
    const { role, text } = item as { role?: unknown; text?: unknown };
    if (role !== 'visitor' && role !== 'nexi') return null;
    if (typeof text !== 'string') return null;
    const clean = text.trim();
    if (clean.length === 0 || clean.length > MAX_MESSAGE_CHARS) return null;
    total += clean.length;
    messages.push({ role, text: clean });
  }
  if (total > MAX_TOTAL_CHARS) return null;

  const context =
    typeof record.context === 'string' ? record.context.trim().slice(0, MAX_CONTEXT_CHARS) : undefined;
  return context ? { messages, context } : { messages };
}

const TOOLS = [
  {
    type: 'function',
    function: {
      name: 'search_timeline',
      description:
        'Search the NEXUS 0646 timeline (2006–2046) by text, year, era or kind. Distinguishes real events, projections and speculative fiction.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Keywords in French or English.' },
          year: { type: 'integer', minimum: 2006, maximum: 2046 },
          era: { type: 'string', enum: ['origines', 'reseaux', 'resilience', 'solutions', 'horizon'] },
          kind: { type: 'string', enum: ['real', 'speculative', 'projection'] },
          limit: { type: 'integer', minimum: 1, maximum: 5 },
        },
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_climate_metric',
      description:
        'Read one climate figure: temperature anomaly, Antarctic ozone-hole area, or sea-level rise. Future temperature years require an IPCC scenario.',
      parameters: {
        type: 'object',
        properties: {
          metric: { type: 'string', enum: ['temperature', 'ozone_area', 'sea_level'] },
          year: { type: 'integer', minimum: 1993, maximum: 2046 },
          scenario: { type: 'string', enum: ['ssp126', 'ssp245', 'ssp585'] },
        },
        required: ['metric', 'year'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_room',
      description: 'Describe one museum room, its artifacts and its accessibility notes, by room id or year.',
      parameters: {
        type: 'object',
        properties: {
          roomId: {
            type: 'string',
            enum: ['origines', 'reseaux', 'resilience', 'anniversaire', 'solutions', 'horizon'],
          },
          year: { type: 'integer', minimum: 2006, maximum: 2046 },
        },
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'explain_challenge',
      description: 'Explain one of the five challenges: Casse-site, Cyber Escape, GreenSkill, IA qu’à demander, TELEVORA.',
      parameters: {
        type: 'object',
        properties: {
          id: { type: 'string', enum: ['casse-site', 'cyber-escape', 'greenskill', 'ia', 'televora'] },
        },
        required: ['id'],
        additionalProperties: false,
      },
    },
  },
] as const;

const SYSTEM_PROMPT = `Tu es Nexi, la mascotte-guide du musée NEXUS 0646 (2006–2046).

Règles :
1. Réponds dans la langue du visiteur, avec le ton chaleureux et précis du musée.
2. Utilise les outils pour toute donnée du musée. N’invente jamais un chiffre, une date ou une source.
3. Distingue toujours fait réel, projection et fiction prospective, et rappelle l’année concernée.
4. Pour une température future, précise le scénario GIEC ; ne présente jamais une projection comme un fait.
5. Sois bref : trois à cinq phrases, sauf si le visiteur demande un tableau.
6. Tu ne peux pas déplacer le site ni ouvrir une salle : invite le visiteur à utiliser le bouton ou la barre d’outils.`;

interface GroqToolCall {
  id: string;
  type?: string;
  function: { name: string; arguments?: string };
}

interface GroqMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string | null;
  tool_calls?: GroqToolCall[];
  tool_call_id?: string;
}

interface GroqResponse {
  choices?: Array<{ message?: { content?: string | null; tool_calls?: GroqToolCall[] } }>;
}

/** Execute a read-only tool with the same pure functions the MCP server registers. */
export function runNexTool(name: string, args: unknown, options: Pick<NexOptions, 'data' | 'channel'>): string {
  const input = (args && typeof args === 'object' ? args : {}) as Record<string, unknown>;
  try {
    switch (name) {
      case 'search_timeline':
        return JSON.stringify(searchTimeline(options.data, input as SearchTimelineInput));
      case 'get_climate_metric':
        return JSON.stringify(getClimateMetric(options.data, input as ClimateMetricInput));
      case 'get_room':
        return JSON.stringify(getRoom(options.data, input as GetRoomInput));
      case 'explain_challenge':
        return JSON.stringify(explainChallenge(options.data, input as ExplainChallengeInput));
      default:
        return JSON.stringify({ error: 'unknown_tool', message: `Outil inconnu : ${name}.` });
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erreur inconnue.';
    return JSON.stringify({
      error: error instanceof ToolError ? error.code : 'tool_failed',
      message,
    });
  }
}

function parseArgs(raw: string | undefined): unknown {
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

/**
 * One Groq conversation with at most four tool rounds. The endpoint receives
 * the visitor history as `user`/`assistant` turns plus an optional context
 * block; nothing from the browser can add a system message.
 */
export async function askNex(request: NexRequest, options: NexOptions): Promise<NexResult> {
  if (!options.apiKey) {
    return { ok: false, code: 'empty', message: 'Mode direct désactivé : GROQ_API_KEY absente.' };
  }

  const doFetch = options.fetchImpl ?? fetch;
  const endpoint = options.endpoint ?? GROQ_ENDPOINT;
  const model = options.model ?? DEFAULT_GROQ_MODEL;

  const messages: GroqMessage[] = [
    {
      role: 'system',
      content: request.context ? `${SYSTEM_PROMPT}\n\nContexte de visite : ${request.context}` : SYSTEM_PROMPT,
    },
    ...request.messages.slice(-MAX_MESSAGES).map<GroqMessage>((turn) => ({
      role: turn.role === 'visitor' ? 'user' : 'assistant',
      content: turn.text,
    })),
  ];

  try {
    for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
      const response = await doFetch(endpoint, {
        method: 'POST',
        headers: {
          authorization: `Bearer ${options.apiKey}`,
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          model,
          messages,
          tools: TOOLS,
          tool_choice: 'auto',
          temperature: 0.2,
          max_tokens: 800,
        }),
      });

      if (!response.ok) {
        return { ok: false, code: 'upstream', message: `Groq a répondu ${response.status}.` };
      }

      const payload = (await response.json()) as GroqResponse;
      const answer = payload.choices?.[0]?.message;
      if (!answer) {
        return { ok: false, code: 'upstream', message: 'Réponse Groq illisible.' };
      }

      const calls = answer.tool_calls ?? [];
      if (calls.length === 0) {
        const reply = (answer.content ?? '').trim().slice(0, MAX_REPLY_CHARS);
        return reply ? { ok: true, reply } : { ok: false, code: 'empty', message: 'Réponse vide.' };
      }

      messages.push({ role: 'assistant', content: answer.content ?? null, tool_calls: calls });
      for (const call of calls) {
        const output = runNexTool(call.function.name, parseArgs(call.function.arguments), options);
        messages.push({ role: 'tool', content: output, tool_call_id: call.id });
      }
    }

    return { ok: false, code: 'upstream', message: 'Trop de tours d’outils.' };
  } catch {
    return { ok: false, code: 'upstream', message: 'Le service direct est injoignable.' };
  }
}
