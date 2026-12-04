export type ChallengeId = 'casse-site' | 'cyber-escape' | 'greenskill' | 'ia' | 'televora';

export interface Challenge {
  id: ChallengeId;
  title: string;
  partner: string;
  summary: string;
}

// The five secondary challenges of the 20th edition (see the project brief).
export const CHALLENGES: Record<ChallengeId, Challenge> = {
  'casse-site': {
    id: 'casse-site',
    title: 'Casse-site',
    partner: 'Capgemini',
    summary: 'Un casse-briques réinventé, intégré au musée.',
  },
  'cyber-escape': {
    id: 'cyber-escape',
    title: 'Cyber Escape',
    partner: 'Aman Technologies',
    summary: 'Un escape game de cybersécurité en deux ou trois énigmes.',
  },
  greenskill: {
    id: 'greenskill',
    title: 'GreenSkill',
    partner: 'Salvia Développement',
    summary: 'Un laboratoire qui transforme les signaux du climat en pistes d’action, du code au quotidien.',
  },
  ia: {
    id: 'ia',
    title: 'IA qu’à demander',
    partner: 'Cyberg',
    summary: 'Un serveur MCP relié au site, avec au moins trois outils utiles.',
  },
  televora: {
    id: 'televora',
    title: 'TELEVORA — 30 secondes pour convaincre',
    partner: 'TELEVORA',
    summary: 'Un film d’animation original de 30 secondes.',
  },
};

export function isChallengeId(v: string | undefined): v is ChallengeId {
  return !!v && v in CHALLENGES;
}
