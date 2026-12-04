// A compact, deterministic museum context for the optional live LLM.
// The model is told to answer only from this text. The scripted assistant never
// calls it; the live toggle is off by default (Part 06 §4.2).

import { CHALLENGES } from '../data/challenges';
import { OZONE_MAX, SCENARIOS, SEA_LEVEL, TEMPERATURE } from '../data/climate';
import { ROOMS, ROOM_ORDER } from '../data/rooms';
import { TIMELINE } from '../data/timeline';
import { ERAS } from '../scenes/eras';
import { frDecimal } from '../lib/typo';

const MAX_CONTEXT = 12_000;

export function buildMuseumContext(): string {
  const lines: string[] = [
    'Musée NEXUS 0646 — les réussites de l’Humanité, 2006–2046. 20e Nuit de l’Info.',
    '',
    'Salles :',
  ];

  for (const id of ROOM_ORDER) {
    const room = ROOMS[id];
    lines.push(`- ${room.name} (${room.years[0]}–${room.years[1]}) : ${room.promise} ${room.curatorial}`);
  }

  lines.push('', 'Époques :');
  for (const era of Object.values(ERAS)) {
    lines.push(`- ${era.room} : ${era.from}–${era.to}.`);
  }

  lines.push('', 'Ligne du temps (échantillon) :');
  for (const entry of TIMELINE.slice(0, 30)) {
    lines.push(`- ${entry.year} · ${entry.title} [${entry.kind}] : ${entry.summary}`);
  }

  lines.push('', 'Climat :');
  lines.push(`- Températures observées NASA GISTEMP v4, écart à ${TEMPERATURE.baseline} :`);
  lines.push(
    `  ${TEMPERATURE.points.map((p) => `${p.year} : ${frDecimal(p.value, 2)} °C`).join(' ; ')}.`,
  );
  lines.push(`- Projections GIEC AR6 pour 2041–2060, écart à 1850–1900 :`);
  lines.push(
    `  ${SCENARIOS.map((s) => `${s.code} : ${frDecimal(s.best, 1)} °C [${frDecimal(s.low, 1)}–${frDecimal(s.high, 1)}]`).join(' ; ')}.`,
  );
  lines.push(`- Trou d’ozone, dernière aire maximale : ${frDecimal(OZONE_MAX.points.at(-1)?.value ?? 0, 1)} M km².`);
  lines.push(
    `- Niveau des mers : +${frDecimal(SEA_LEVEL.latest.value, 1)} mm depuis 1993 (${SEA_LEVEL.latest.date}), +${frDecimal(SEA_LEVEL.rate.value, 1)} mm/an.`,
  );

  lines.push('', 'Défis :');
  for (const challenge of Object.values(CHALLENGES)) {
    lines.push(`- ${challenge.title} (${challenge.partner}) : ${challenge.summary}`);
  }

  lines.push(
    '',
    'Règles : répondre uniquement à partir de ce contexte ; si la réponse n’y est pas, dire que vous ne savez pas.',
    'Ne jamais donner de conseil médical, juridique ou financier. Ne jamais demander de données personnelles.',
    'Distinguez toujours fait réel, projection et fiction prospective.',
  );

  return lines.join('\n').slice(0, MAX_CONTEXT);
}
