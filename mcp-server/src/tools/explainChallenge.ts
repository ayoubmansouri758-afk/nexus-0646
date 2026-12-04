// Tool 4 — explain_challenge (read). Returns the official brief, what the team
// built, and a URL the visitor can open. Only the five known ids are accepted.

import * as z from 'zod/v4';
import { ToolError } from '../errors.js';
import type { MuseumData } from '../types.js';
import { CHALLENGE_NOTES } from './challengeNotes.js';

export const explainChallengeSchema = z.object({
  id: z.enum(['casse-site', 'cyber-escape', 'greenskill', 'ia', 'televora']),
});

export type ExplainChallengeInput = z.input<typeof explainChallengeSchema>;

export interface ChallengeOutput {
  id: string;
  name: string;
  organizer: string;
  brief: string;
  implementation: string;
  tryIt: { label: string; url: string };
}

/** Pure challenge explanation used by the MCP tool and the tests. */
export function explainChallenge(data: MuseumData, input: ExplainChallengeInput): ChallengeOutput {
  const challenge = data.challenges.find((entry) => entry.id === input.id);
  const note = CHALLENGE_NOTES[input.id];
  if (!challenge || !note) {
    throw new ToolError('unknown_challenge', `Défi inconnu : ${String(input.id)}.`);
  }
  return {
    id: challenge.id,
    name: challenge.title,
    organizer: challenge.partner,
    brief: `${challenge.summary} ${note.brief}`,
    implementation: note.implementation,
    tryIt: { ...note.tryIt },
  };
}
