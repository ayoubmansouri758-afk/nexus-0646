// Part 06 §4.1 — scripted answers built from the museum's own data.
// Every factual answer names its source. A question the catalogue cannot answer
// falls back to an explicit "I do not know", never to an invented fact.

import { CHALLENGES, type ChallengeId } from '../data/challenges';
import {
  OZONE_MAX,
  SCENARIOS,
  SEA_LEVEL,
  TEMPERATURE,
  valueAt,
  type DataPoint,
} from '../data/climate';
import { ROOMS } from '../data/rooms';
import { isSourceId, resolveSource, type SourceId } from '../data/sources';
import {
  KIND_LABEL,
  entriesForRoom,
  entriesForYear,
  roomForYear,
  type RoomId,
  type TimelineEntry,
} from '../data/timeline';
import { ERAS, getEra, roomLabel, type Era } from '../scenes/eras';
import { fr, frDecimal } from '../lib/typo';
import type { IntentMatch } from './intents';

export type NexiAction =
  | { kind: 'year'; label: string; year: number }
  | { kind: 'room'; label: string; roomId: RoomId }
  | { kind: 'route'; label: string; to: string }
  | { kind: 'panel'; label: string; panel: 'climat'; year?: number };

export interface NexiSource {
  label: string;
  url: string;
}

export interface Answer {
  text: string;
  actions: NexiAction[];
  source?: NexiSource;
  /** Registry id when the answer cites a catalogued source (tested in answers.test.ts). */
  sourceId?: SourceId;
}

const ERA_SHORT: Record<Era, string> = {
  origines: 'Origines',
  reseaux: 'Réseaux',
  resilience: 'Résilience',
  solutions: 'Solutions',
  horizon: 'Horizon',
};

/** Resolve a timeline `source` (registry id or direct URL) into a display link. */
function sourceFrom(ref: string | undefined): Pick<Answer, 'source' | 'sourceId'> {
  if (!ref) return {};
  if (!isSourceId(ref) && !/^https?:\/\//i.test(ref)) return {};
  try {
    const resolved = resolveSource(ref);
    return { source: resolved, sourceId: isSourceId(ref) ? ref : undefined };
  } catch {
    return {};
  }
}

function climateAction(year?: number): NexiAction {
  return { kind: 'panel', label: 'Ouvrir le climat', panel: 'climat', year };
}

function yearAction(year: number): NexiAction {
  return { kind: 'year', label: `Aller en ${year}`, year };
}

function roomAction(roomId: RoomId, label: string): NexiAction {
  return { kind: 'room', label, roomId };
}

function nearestPoint(points: DataPoint[], year: number): DataPoint | undefined {
  let best: DataPoint | undefined;
  let distance = Number.POSITIVE_INFINITY;
  for (const point of points) {
    const d = Math.abs(point.year - year);
    if (d < distance) {
      best = point;
      distance = d;
    }
  }
  return best;
}

/** Closest documented years around an empty one, for a useful next step. */
function documentedNeighbours(year: number, max = 2): number[] {
  const found: number[] = [];
  for (let distance = 1; distance <= 8 && found.length < max; distance += 1) {
    for (const candidate of [year - distance, year + distance]) {
      if (candidate < 2006 || candidate > 2046) continue;
      if (entriesForYear(candidate).length > 0 && !found.includes(candidate)) found.push(candidate);
      if (found.length >= max) break;
    }
  }
  return found.sort((a, b) => a - b);
}

function formatEntry(entry: TimelineEntry): string {
  const kind = KIND_LABEL[entry.kind].toLocaleLowerCase('fr-FR');
  return `« ${entry.title} » — ${entry.summary} (${kind})`;
}

function answerGreet(): Answer {
  return {
    text:
      'Bonjour. Je suis Nexi, l’archiviste du musée. Je connais les six salles, la ligne du temps de 2006 à 2046, le climat et les cinq défis. Que cherchez-vous ?',
    actions: [
      { kind: 'route', label: 'Voir l’atrium', to: '/musee/2026' },
      { kind: 'route', label: 'Voir le plan du musée', to: '/musee' },
    ],
  };
}

function answerIdentity(): Answer {
  return {
    text:
      'Je suis Nexi, l’archiviste du musée NEXUS 0646. Je réponds avec les données du musée : la ligne du temps 2006–2046, le climat, les six salles et les cinq défis. Sans connexion, je réponds avec mon catalogue local ; le mode direct est une option que vous pouvez activer.',
    actions: [
      { kind: 'route', label: 'Voir le plan du musée', to: '/musee' },
      { kind: 'route', label: 'Découvrir le défi IA', to: '/defi/ia' },
    ],
  };
}

function answerHelp(): Answer {
  return {
    text:
      'Je peux vous raconter une année, décrire une salle, citer une mesure du climat ou expliquer un des cinq défis. Essayez « Que s’est-il passé en 2017 ? », « Le climat en 2046 ? » ou « Comment protéger mon ordinateur ? ». Je peux aussi vous emmener à une année : « Guide-moi en 2017 » ou « Emmène-moi en 2046 ».',
    actions: [
      { kind: 'year', label: 'Aller en 2026', year: 2026 },
      climateAction(),
      { kind: 'route', label: 'Voir les cinq défis', to: '/musee/2026' },
    ],
  };
}

function answerThanks(): Answer {
  return {
    text: 'Avec plaisir. La ligne du temps reste ouverte si vous voulez continuer ; je peux aussi vous conduire à une année précise.',
    actions: [
      { kind: 'route', label: 'Continuer la visite', to: '/musee/2026' },
      { kind: 'route', label: 'Voir les cinq défis', to: '/musee/2026' },
    ],
  };
}

function answerBye(): Answer {
  return {
    text: 'Bonne visite, et à bientôt dans le musée. Je reste ici si une question vous revient.',
    actions: [{ kind: 'route', label: 'Revenir à l’atrium', to: '/musee/2026' }],
  };
}

function answerAbout(): Answer {
  const room = ROOMS.anniversaire;
  return {
    text: `Le musée NEXUS 0646 fête les 20 ans de la Nuit de l’Info. ${room.curatorial} Six salles, une ligne du temps de 2006 à 2046, et cinq défis à essayer.`,
    actions: [
      { kind: 'route', label: 'Voir l’atrium', to: '/musee/2026' },
      { kind: 'route', label: 'Ouvrir la ligne du temps', to: '/musee' },
    ],
  };
}

function answerYear(year: number): Answer {
  const entries = entriesForYear(year);
  const room = roomForYear(year);
  const actions: NexiAction[] = [yearAction(year), roomAction(room, `Voir ${ROOMS[room].name}`)];

  if (entries.length === 0) {
    const neighbours = documentedNeighbours(year);
    const nearby =
      neighbours.length > 0
        ? ` Les années documentées les plus proches sont ${neighbours
            .map((y) => `${y} (${roomLabel(y)})`)
            .join(' et ')}.`
        : '';
    return {
      text: `Je n’ai pas d’entrée datée pour ${year} dans mon catalogue.${nearby} La ligne du temps va de 2006 à 2046 ; demandez-moi une année voisine, ou une salle.`,
      actions: [
        ...neighbours.map((y) => yearAction(y)),
        roomAction(room, `Voir ${ROOMS[room].name}`),
      ],
    };
  }

  const shown = entries.slice(0, 2);
  const count = entries.length === 1 ? 'une entrée' : `${entries.length} entrées`;
  const sourced = shown.find((entry) => entry.source);
  return {
    text: `En ${year}, j’ai ${count}. ${shown.map(formatEntry).join(' ')}`,
    actions,
    ...sourceFrom(sourced?.source),
  };
}

function answerEra(era: Era): Answer {
  const room = ROOMS[era];
  const entries = entriesForRoom(era);
  return {
    text: `Les années ${ERAS[era].from}–${ERAS[era].to} forment la ${room.name}. ${room.promise} ${room.curatorial} J’y compte ${entries.length} entrées datées.`,
    actions: [
      yearAction(ERAS[era].from),
      roomAction(era, `Visiter la salle ${ERA_SHORT[era]}`),
    ],
  };
}

function answerClimate(year?: number): Answer {
  const asked = year ?? 2024;

  if (asked > 2025) {
    const scenarios = SCENARIOS.map(
      (s) =>
        `${s.code} (${s.name}) : ${frDecimal(s.best, 1)} °C [${frDecimal(s.low, 1)}–${frDecimal(s.high, 1)}]`,
    ).join(' ; ');
    return {
      text: `Je n’ai pas d’observation pour ${asked}. Le GIEC AR6 projette, pour la moyenne 2041–2060 et par rapport à 1850–1900 : ${scenarios}. Ce ne sont pas des valeurs annuelles, et la référence diffère des observations NASA.`,
      actions: [climateAction(asked)],
      ...sourceFrom('ipccAr6'),
    };
  }

  const exact = valueAt(TEMPERATURE, asked);
  const point = exact ?? nearestPoint(TEMPERATURE.points, asked);
  if (!point) {
    return {
      text: 'Je n’ai pas de mesure de température dans mon catalogue pour cette année.',
      actions: [climateAction()],
    };
  }

  const prefix = point.value >= 0 ? '+' : '';
  const value = `${prefix}${frDecimal(point.value, 2)} °C`;
  const text = exact
    ? `En ${point.year}, la température mondiale était de ${value} par rapport à la moyenne 1951–1980 (NASA GISTEMP v4).`
    : `Je n’ai pas de mesure exacte pour ${asked}. La plus proche est ${point.year} : ${value} par rapport à la moyenne 1951–1980 (NASA GISTEMP v4).`;

  return {
    text,
    actions: [climateAction(asked)],
    ...sourceFrom(point.sourceId),
  };
}

function answerOzone(year?: number): Answer {
  const exact = year ? valueAt(OZONE_MAX, year) : undefined;
  const point = exact ?? OZONE_MAX.points.at(-1);
  if (!point) {
    return {
      text: 'Je n’ai pas de mesure du trou d’ozone dans mon catalogue.',
      actions: [climateAction()],
    };
  }

  const label = exact ? `En ${point.year}` : `La dernière mesure disponible, en ${point.year},`;
  return {
    text: `${label} l’aire maximale du trou d’ozone a atteint ${frDecimal(point.value, 1)} M km² (${OZONE_MAX.baseline}). ${OZONE_MAX.note} Le trou se referme, mais il n’est pas guéri.`,
    actions: [climateAction(point.year)],
    ...sourceFrom(point.sourceId),
  };
}

function answerSea(): Answer {
  const { latest, rate, floor2046 } = SEA_LEVEL;
  return {
    text: `En ${latest.date}, le niveau moyen des mers était à +${frDecimal(latest.value, 1)} mm depuis 1993 (±${frDecimal(latest.uncertainty, 1)}). Il monte de ${frDecimal(rate.value, 1)} mm/an. À ce rythme, le musée calcule un plancher de +${floor2046} mm en 2046 : la hausse accélère, donc c’est un minimum.`,
    actions: [climateAction(2046)],
    ...sourceFrom(latest.sourceId),
  };
}

function answerChallenge(id: ChallengeId | undefined): Answer {
  if (!id) {
    return {
      text: 'Le musée expose cinq défis : Casse-site, Cyber Escape, GreenSkill, IA qu’à demander et TELEVORA. Chacun a sa salle et sa plaque. Lequel voulez-vous essayer ?',
      actions: [
        { kind: 'route', label: 'Ouvrir le Casse-site', to: '/defi/casse-site' },
        { kind: 'route', label: 'Ouvrir Cyber Escape', to: '/defi/cyber-escape' },
        { kind: 'route', label: 'Voir les cinq défis', to: '/musee/2026' },
      ],
    };
  }

  const challenge = CHALLENGES[id];
  return {
    text: `${challenge.title}, proposé par ${challenge.partner}. ${challenge.summary}`,
    actions: [{ kind: 'route', label: `Ouvrir ${challenge.title}`, to: `/defi/${challenge.id}` }],
  };
}

function answerGreenskill(): Answer {
  const challenge = CHALLENGES.greenskill;
  return {
    text: `GreenSkill, proposé par ${challenge.partner}, est le laboratoire de sobriété du musée. Il lit la température, l’ozone et le niveau de la mer, puis propose des pistes concrètes pour chaque mauvaise trajectoire. Côté code, il repère aussi ce qui consomme pour rien.`,
    actions: [
      { kind: 'route', label: 'Ouvrir GreenSkill', to: '/defi/greenskill' },
      climateAction(),
    ],
  };
}

function answerCyber(): Answer {
  const challenge = CHALLENGES['cyber-escape'];
  return {
    text: `Je ne donne pas de conseils de sécurité personnalisés. En revanche, le musée a un Cyber Escape proposé par ${challenge.partner} : des énigmes pour reconnaître une attaque et choisir les bons réflexes.`,
    actions: [{ kind: 'route', label: 'Ouvrir Cyber Escape', to: '/defi/cyber-escape' }],
  };
}

function answerTelevora(): Answer {
  const challenge = CHALLENGES.televora;
  return {
    text: `${challenge.title} est la capsule vidéo du musée, proposée par ${challenge.partner}. ${challenge.summary}`,
    actions: [{ kind: 'route', label: 'Voir TELEVORA', to: '/defi/televora' }],
  };
}

function answerIa(): Answer {
  const challenge = CHALLENGES.ia;
  return {
    text: `${challenge.title}, proposé par ${challenge.partner}, c’est le serveur MCP du musée : six outils en lecture qui exposent la ligne du temps, le climat, les salles et les défis à un client compatible. ${challenge.summary} Le site fonctionne sans lui, et le mode direct de Nexi reste une option.`,
    actions: [
      { kind: 'route', label: 'Découvrir le défi IA', to: '/defi/ia' },
      { kind: 'route', label: 'Voir le plan du musée', to: '/musee' },
    ],
  };
}

function answerNavigate(match: IntentMatch): Answer {
  if (match.year !== undefined) {
    const empty = entriesForYear(match.year).length === 0;
    const note = empty
      ? ' Le catalogue n’a pas d’entrée datée pour cette année : la frise s’y arrête sans rien inventer.'
      : '';
    return {
      text: `Je vous emmène en ${match.year}, ${roomLabel(match.year)}.${note} Utilisez la frise pour explorer les années voisines.`,
      actions: [yearAction(match.year), roomAction(roomForYear(match.year), 'Voir la salle')],
    };
  }
  if (match.era) {
    return {
      text: `Je vous emmène dans la ${ERAS[match.era].room}, de ${ERAS[match.era].from} à ${ERAS[match.era].to}.`,
      actions: [yearAction(ERAS[match.era].from), roomAction(match.era, 'Visiter la salle')],
    };
  }
  return answerUnknown();
}

function answerUnknown(): Answer {
  return {
    text: 'Je n’ai pas encore cette entrée dans mon catalogue. Je peux vous parler des salles, de la ligne du temps, du climat, ou des cinq défis. Reformulez, ou choisissez une piste ci-dessous.',
    actions: [
      { kind: 'route', label: 'Voir le plan du musée', to: '/musee' },
      climateAction(),
      { kind: 'route', label: 'Voir les cinq défis', to: '/musee/2026' },
    ],
  };
}

/** Build the scripted answer for a matched intent. Pure and deterministic. */
export function buildAnswer(match: IntentMatch): Answer {
  let answer: Answer;
  switch (match.id) {
    case 'greet':
      answer = answerGreet();
      break;
    case 'identity':
      answer = answerIdentity();
      break;
    case 'help':
      answer = answerHelp();
      break;
    case 'thanks':
      answer = answerThanks();
      break;
    case 'bye':
      answer = answerBye();
      break;
    case 'about':
      answer = answerAbout();
      break;
    case 'year':
      answer = answerYear(match.year ?? 2026);
      break;
    case 'era':
      answer = answerEra(match.era ?? getEra(match.year ?? 2026));
      break;
    case 'climate':
      answer = answerClimate(match.year);
      break;
    case 'ozone':
      answer = answerOzone(match.year);
      break;
    case 'sea':
      answer = answerSea();
      break;
    case 'challenge':
      answer = answerChallenge(match.challenge);
      break;
    case 'greenskill':
      answer = answerGreenskill();
      break;
    case 'cyber':
      answer = answerCyber();
      break;
    case 'televora':
      answer = answerTelevora();
      break;
    case 'ia':
      answer = answerIa();
      break;
    case 'navigate':
      answer = answerNavigate(match);
      break;
    case 'unknown':
    default:
      answer = answerUnknown();
      break;
  }
  return { ...answer, text: fr(answer.text) };
}
