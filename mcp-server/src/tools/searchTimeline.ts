// Tool 1 — search_timeline (read).
// Narrow filters, at most five results, and an honest empty array when nothing
// matches. French nature values are mapped to the public MCP vocabulary.

import * as z from 'zod/v4';
import { eventKind, normalize } from '../data/loader.js';
import type { EventKind, MuseumData, MuseumEvent } from '../types.js';

export const searchTimelineSchema = z.object({
  query: z.string().min(1).max(120).optional(),
  year: z.number().int().min(2006).max(2046).optional(),
  era: z.enum(['origines', 'reseaux', 'resilience', 'solutions', 'horizon']).optional(),
  kind: z.enum(['real', 'speculative', 'projection']).optional(),
  limit: z.number().int().min(1).max(5).default(3),
});

export type SearchTimelineInput = z.input<typeof searchTimelineSchema>;

export interface TimelineResult {
  year: number;
  title: string;
  summary: string;
  kind: EventKind;
  source?: string;
}

export interface SearchTimelineOutput {
  results: TimelineResult[];
}

function haystack(event: MuseumEvent): string {
  return normalize(
    [event.title, event.summary, event.basis ?? '', event.problem ?? '', event.solution ?? '', (event.tags ?? []).join(' '), String(event.year)].join(
      ' ',
    ),
  );
}

function score(event: MuseumEvent, tokens: string[]): number {
  if (tokens.length === 0) return 0;
  const text = haystack(event);
  let total = 0;
  for (const token of tokens) {
    if (!text.includes(token)) return -1;
    total += text.split(token).length - 1;
  }
  return total;
}

/** Pure search used by the MCP tool and the tests. */
export function searchTimeline(data: MuseumData, input: SearchTimelineInput): SearchTimelineOutput {
  const limit = input.limit ?? 3;
  const tokens = normalize(input.query ?? '')
    .split(' ')
    .filter(Boolean);

  const filtered = data.events.filter((event) => {
    if (input.year !== undefined && event.year !== input.year) return false;
    if (input.era !== undefined && event.era !== input.era) return false;
    if (input.kind !== undefined && eventKind(event) !== input.kind) return false;
    return score(event, tokens) >= 0;
  });

  const scored = filtered
    .map((event) => ({ event, score: score(event, tokens) }))
    .sort((a, b) => b.score - a.score || a.event.year - b.event.year || a.event.title.localeCompare(b.event.title, 'fr'));

  const results = scored.slice(0, limit).map(({ event }) => {
    const result: TimelineResult = {
      year: event.year,
      title: event.title,
      summary: event.summary,
      kind: eventKind(event),
    };
    if (event.source && /^https?:\/\//i.test(event.source)) result.source = event.source;
    return result;
  });

  return { results };
}
