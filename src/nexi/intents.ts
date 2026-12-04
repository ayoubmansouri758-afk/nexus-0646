// Part 06 §4.1 — deterministic, offline intent matching.
// The visitor's question is normalised (lowercase, accents stripped, punctuation
// removed), scored against a small keyword catalogue, then enriched with the year,
// era and challenge named in the sentence. No network, no model.

import type { ChallengeId } from '../data/challenges';
import type { Era } from '../scenes/eras';

export type IntentId =
  | 'greet'
  | 'identity'
  | 'help'
  | 'thanks'
  | 'bye'
  | 'about'
  | 'year'
  | 'era'
  | 'climate'
  | 'ozone'
  | 'sea'
  | 'challenge'
  | 'greenskill'
  | 'cyber'
  | 'televora'
  | 'ia'
  | 'navigate'
  | 'unknown';

export interface IntentMatch {
  id: IntentId;
  /** 0..1, kept low on purpose: this is retrieval, not a probability. */
  confidence: number;
  year?: number;
  era?: Era;
  challenge?: ChallengeId;
}

interface Rule {
  id: IntentId;
  weight: number;
  phrases: string[];
}

/**
 * Motion verbs that turn a mentioned year or era into an actual guided move.
 * Kept separate from the scoring catalogue so a plain "Que s'est-il passé en
 * 2017 ?" stays a question while "guide-moi en 2017" starts the tour.
 */
const NAVIGATION_HINTS = [
  'guide',
  'guider',
  'guides',
  'guidez',
  'guide moi',
  'guide me',
  'guide me to',
  'dirige',
  'diriger',
  'dirigez',
  'dirige moi',
  'emmene',
  'emmener',
  'emmenez',
  'emmene moi',
  'amene',
  'amener',
  'amenez',
  'amene moi',
  'prends moi',
  'prend moi',
  'montre',
  'montrer',
  'montre moi',
  'montrez moi',
  'show me',
  'conduis',
  'conduire',
  'conduis moi',
  'va en',
  'va a',
  'va vers',
  'vas en',
  'vas a',
  'aller en',
  'aller a',
  'aller vers',
  'navigue',
  'naviguer',
  'navigate',
  'navigate to',
  'direction',
  'teleporte',
  'teleporter',
  'deplace moi',
  'deplace toi',
  'deplacer',
  'take me',
  'take me to',
  'bring me',
  'bring me to',
  'lead me',
  'go to',
  'go to year',
  'go to the year',
];

/** Lowercase, remove accents and punctuation, collapse spaces. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’‘`]/g, ' ')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const RULES: Rule[] = [
  {
    id: 'identity',
    weight: 3.6,
    phrases: [
      'qui es tu',
      'qui est tu',
      'tu es qui',
      'c est qui nexi',
      'ton nom',
      'comment tu t appelles',
      'comment t appelles tu',
      'presente toi',
      'who are you',
      'what are you',
    ],
  },
  {
    id: 'greet',
    weight: 3,
    phrases: ['bonjour', 'bonsoir', 'salut', 'coucou', 'hello', 'hey'],
  },
  {
    id: 'help',
    weight: 3,
    phrases: [
      'aide',
      'aider',
      'help',
      'que peux tu faire',
      'qu est ce que tu peux faire',
      'tu peux faire quoi',
      'que sais tu faire',
      'qu est ce que tu sais faire',
      'comment utiliser',
      'mode d emploi',
    ],
  },
  {
    id: 'thanks',
    weight: 3,
    phrases: ['merci', 'thanks', 'thank you', 'super', 'genial', 'parfait'],
  },
  {
    id: 'bye',
    weight: 3,
    phrases: ['au revoir', 'a bientot', 'a plus', 'bye', 'bonne nuit', 'bonne visite'],
  },
  {
    id: 'about',
    weight: 2.4,
    phrases: [
      'c est quoi ce musee',
      'ce musee',
      'le musee',
      'presente le musee',
      'comment ca marche',
      'comment fonctionne le musee',
      'comment marche le musee',
      'plan du musee',
      'atrium',
      'que peut on voir',
    ],
  },
  {
    id: 'sea',
    weight: 3.2,
    phrases: ['niveau de la mer', 'montee des eaux', 'montee du niveau', 'la mer', 'ocean', 'eaux'],
  },
  {
    id: 'ozone',
    weight: 3.2,
    phrases: ['ozone', 'trou dans l ozone', 'trou d ozone', 'antarctique', 'dobson'],
  },
  {
    id: 'climate',
    weight: 2.8,
    phrases: ['climat', 'temperature', 'degres', 'degre', 'rechauffement', 'co2', 'carbone', 'chaud', 'canicule'],
  },
  {
    id: 'greenskill',
    weight: 3.4,
    phrases: ['greenskill', 'green skill', 'code frugal', 'code gourmand', 'sobriete numerique', 'empreinte du code'],
  },
  {
    id: 'cyber',
    weight: 3.2,
    phrases: [
      'cyber',
      'cybersecurite',
      'securite',
      'proteger',
      'protege',
      'mot de passe',
      'phishing',
      'hameconnage',
      'virus',
      'escape game',
    ],
  },
  {
    id: 'televora',
    weight: 3.4,
    phrases: ['televora', 'video', 'teaser', 'film'],
  },
  {
    id: 'ia',
    weight: 3.2,
    phrases: [
      'ia qua demander',
      'ia qu a demander',
      'ia',
      'mcp',
      'model context protocol',
      'intelligence artificielle',
      'assistant intelligent',
      'serveur mcp',
    ],
  },
  {
    id: 'challenge',
    weight: 2.2,
    phrases: ['defi', 'defis', 'casse', 'casse-site', 'briques', 'competition', 'capgemini'],
  },
  {
    id: 'era',
    weight: 2.6,
    phrases: [
      'annees 2000',
      'annees 2010',
      'annees 2020',
      'annees 30',
      'annees 40',
      'decennie',
      'epoque',
      'origines',
      'reseaux',
      'resilience',
      'solutions',
      'horizon',
    ],
  },
  {
    id: 'navigate',
    weight: 2.6,
    phrases: NAVIGATION_HINTS,
  },
  {
    id: 'year',
    weight: 1.6,
    phrases: ['que s est il passe', 'qu est ce qui s est passe', 'en 20', 'annee 20', 'evenement', 'il s est passe'],
  },
];

const ERA_PHRASES: Array<{ era: Era; phrases: string[] }> = [
  { era: 'origines', phrases: ['origines', 'annees 2000', 'annee 2000', 'debuts'] },
  { era: 'reseaux', phrases: ['reseaux', 'annees 2010', 'annee 2010'] },
  { era: 'resilience', phrases: ['resilience', 'annees 2020', 'annee 2020', 'pandemie', 'tempete'] },
  { era: 'solutions', phrases: ['solutions', 'annees 2030', 'annee 2030'] },
  { era: 'horizon', phrases: ['horizon', 'annees 2040', 'annee 2040', 'futur lointain'] },
];

const CHALLENGE_PHRASES: Array<{ id: ChallengeId; phrases: string[] }> = [
  { id: 'casse-site', phrases: ['casse site', 'casse-site', 'casse', 'briques', 'capgemini'] },
  {
    id: 'cyber-escape',
    phrases: ['cyber', 'cyber escape', 'escape game', 'securite', 'proteger', 'mot de passe', 'phishing'],
  },
  { id: 'greenskill', phrases: ['greenskill', 'green skill', 'code frugal', 'sobriete numerique'] },
  { id: 'ia', phrases: ['ia qua demander', 'ia qu a demander', 'mcp', 'nexi', 'assistant', 'intelligence artificielle'] },
  { id: 'televora', phrases: ['televora', 'video', 'teaser'] },
];

/** Escape a literal phrase for a RegExp. */
function escapePhrase(phrase: string): string {
  return phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Whole-word/phrase presence after normalisation. */
export function hasPhrase(text: string, phrase: string): boolean {
  const p = normalize(phrase);
  if (!p) return false;
  return new RegExp(`(^| )${escapePhrase(p)}( |$)`).test(text);
}

/** Does the sentence contain a motion verb ("guide", "take me", "emmène")? */
export function wantsNavigation(input: string): boolean {
  const text = normalize(input);
  return NAVIGATION_HINTS.some((phrase) => hasPhrase(text, phrase));
}

/** First year in the museum range mentioned in the text. */
export function extractYear(text: string): number | undefined {
  const matches = normalize(text).match(/\b(20\d{2})\b/g);
  if (!matches) return undefined;
  for (const raw of matches) {
    const year = Number(raw);
    if (year >= 2006 && year <= 2046) return year;
  }
  return undefined;
}

export function extractEra(text: string): Era | undefined {
  const normalized = normalize(text);
  for (const entry of ERA_PHRASES) {
    if (entry.phrases.some((phrase) => hasPhrase(normalized, phrase))) return entry.era;
  }
  return undefined;
}

export function extractChallenge(text: string): ChallengeId | undefined {
  const normalized = normalize(text);
  for (const entry of CHALLENGE_PHRASES) {
    if (entry.phrases.some((phrase) => hasPhrase(normalized, phrase))) return entry.id;
  }
  return undefined;
}

function scoreRules(text: string): Array<{ id: IntentId; score: number }> {
  return RULES.map((rule) => {
    let score = 0;
    for (const phrase of rule.phrases) {
      if (hasPhrase(text, phrase)) score += rule.weight;
    }
    return { id: rule.id, score };
  }).sort((a, b) => b.score - a.score);
}

/**
 * Match a visitor message. Deterministic for a given input.
 * Unknown questions fall through to `unknown`, never to an invented answer.
 */
export function matchIntent(input: string): IntentMatch {
  const text = normalize(input);
  if (!text) return { id: 'unknown', confidence: 0 };

  const year = extractYear(text);
  const era = extractEra(text);
  const challenge = extractChallenge(text);
  const navigation = wantsNavigation(text);

  // A bare year ("2017", "en 2017") is a request to go there; a question with
  // a verb ("que s'est-il passé en 2017") stays informational.
  if (year !== undefined && /^(l |en |annee |year )?20\d{2}$/.test(text)) {
    return { id: 'navigate', confidence: 0.9, year, era, challenge };
  }

  const [best] = scoreRules(text);

  // "Guide-moi en 2017", "take me to 2032": honour the movement even if the
  // year rule scores higher. A named topic (climat, défi…) keeps its answer.
  if (year !== undefined && navigation && (!best || best.score <= 0 || best.id === 'navigate' || best.id === 'year')) {
    return { id: 'navigate', confidence: 0.9, year, era, challenge };
  }
  if (
    year === undefined &&
    era !== undefined &&
    navigation &&
    (!best || best.score <= 0 || best.id === 'navigate' || best.id === 'era')
  ) {
    return { id: 'navigate', confidence: 0.8, era, challenge };
  }

  if (!best || best.score <= 0) {
    if (year !== undefined) return { id: 'year', confidence: 0.6, year, era, challenge };
    if (era !== undefined) return { id: 'era', confidence: 0.55, era, challenge };
    return { id: 'unknown', confidence: 0 };
  }

  let id = best.id;

  // A generic challenge question about a named challenge becomes that challenge.
  // Casse-site and the MCP challenge keep the generic intent: the answer builder
  // reads `match.challenge` and can offer the right destination.
  if (id === 'challenge' && challenge) {
    if (challenge === 'cyber-escape') id = 'cyber';
    else if (challenge === 'greenskill') id = 'greenskill';
    else if (challenge === 'televora') id = 'televora';
  }

  // "Emmène-moi…" without a destination is not a navigation intent.
  if (id === 'navigate' && year === undefined && era === undefined) id = 'unknown';

  // "Parle-moi du climat" with no year is still a climate question; the answer
  // builder picks the most recent observation.
  const confidence = Math.min(1, best.score / 4);

  return { id, confidence, year, era, challenge };
}
