// Tool 5 — set_era (ACTION). Changes the connected site's era. An action tool
// must be explicit: it requires `confirm: true`, only accepts a known era, and
// reports `ok: false` with a reason when no museum is listening.

import * as z from 'zod/v4';
import type { SiteChannel } from '../channel.js';
import { ToolError } from '../errors.js';
import { eraStart } from '../data/loader.js';
import type { EraId, MuseumData } from '../types.js';

export const setEraSchema = z.object({
  era: z.enum(['origines', 'reseaux', 'resilience', 'solutions', 'horizon']),
  confirm: z.boolean(),
});

export type SetEraInput = z.input<typeof setEraSchema>;

export interface SetEraOutput {
  ok: boolean;
  era: string;
  year: number;
  message: string;
}

const ERA_LABEL: Record<EraId, string> = {
  origines: 'Origines',
  reseaux: 'Réseaux',
  resilience: 'Résilience',
  solutions: 'Solutions',
  horizon: 'Horizon',
};

/** Pure action used by the MCP tool and the tests. */
export function setEra(data: MuseumData, channel: SiteChannel, input: SetEraInput): SetEraOutput {
  const era = input.era;
  if (!(era in ERA_LABEL)) {
    throw new ToolError('unknown_era', `Époque inconnue : ${String(era)}.`);
  }
  const year = eraStart(data, era);

  if (!input.confirm) {
    return {
      ok: false,
      era,
      year,
      message: `Confirmation requise : relancez set_era avec confirm: true pour passer à l’époque ${ERA_LABEL[era]} (${year}). Aucune modification n’a été faite.`,
    };
  }

  if (channel.count === 0) {
    return {
      ok: false,
      era,
      year,
      message: 'Aucun site connecté. Ouvrez le musée et activez la connexion MCP.',
    };
  }

  const sent = channel.broadcast({ type: 'set_era', era, year });
  if (sent === 0) {
    return {
      ok: false,
      era,
      year,
      message: 'Aucun site connecté. Ouvrez le musée et activez la connexion MCP.',
    };
  }

  return {
    ok: true,
    era,
    year,
    message: `Époque changée sur ${sent} site${sent > 1 ? 's' : ''} : ${ERA_LABEL[era]} (${year}).`,
  };
}
