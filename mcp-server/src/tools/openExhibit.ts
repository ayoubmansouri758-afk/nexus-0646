// Tool 6 — open_exhibit (ACTION). Opens one overlay on the connected site.
// Same confirmation and honesty rules as set_era: no site, no success.

import * as z from 'zod/v4';
import type { SiteChannel } from '../channel.js';
import type { ExhibitId } from '../types.js';

export const openExhibitSchema = z.object({
  exhibit: z.enum(['climate', 'casse', 'cyber', 'greenskill', 'televora', 'assistant']),
  confirm: z.boolean(),
});

export type OpenExhibitInput = z.input<typeof openExhibitSchema>;

export interface OpenExhibitOutput {
  ok: boolean;
  exhibit: string;
  message: string;
}

const EXHIBIT_LABEL: Record<ExhibitId, string> = {
  climate: 'l’Observatoire du climat',
  casse: 'le Casse-site',
  cyber: 'Cyber Escape',
  greenskill: 'GreenSkill',
  televora: 'TELEVORA',
  assistant: 'Nexi',
};

/** Pure action used by the MCP tool and the tests. */
export function openExhibit(channel: SiteChannel, input: OpenExhibitInput): OpenExhibitOutput {
  const exhibit = input.exhibit;
  if (!(exhibit in EXHIBIT_LABEL)) {
    return { ok: false, exhibit: String(exhibit), message: `Exposition inconnue : ${String(exhibit)}.` };
  }

  if (!input.confirm) {
    return {
      ok: false,
      exhibit,
      message: `Confirmation requise : relancez open_exhibit avec confirm: true pour ouvrir ${EXHIBIT_LABEL[exhibit]}. Aucune modification n’a été faite.`,
    };
  }

  if (channel.count === 0) {
    return {
      ok: false,
      exhibit,
      message: 'Aucun site connecté. Ouvrez le musée et activez la connexion MCP.',
    };
  }

  const sent = channel.broadcast({ type: 'open_exhibit', exhibit });
  if (sent === 0) {
    return {
      ok: false,
      exhibit,
      message: 'Aucun site connecté. Ouvrez le musée et activez la connexion MCP.',
    };
  }

  return {
    ok: true,
    exhibit,
    message: `${EXHIBIT_LABEL[exhibit]} ouvert sur ${sent} site${sent > 1 ? 's' : ''}.`,
  };
}
