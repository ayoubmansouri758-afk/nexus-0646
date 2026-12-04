// Part 06 — Nexi's guided hop across the timeline.
// When the visitor asks to be taken to a year, the panel folds away, the
// cartouche travels along the bottom of the screen and the frise advances by
// itself. The tour is built from the museum's own data, so every comment cites
// something the catalogue already contains.

import { entriesForYear } from '../data/timeline';
import { fr } from '../lib/typo';
import { ERA_CONFIG, ERAS, getEra, roomLabel, type Era } from '../scenes/eras';

export type TourStepKind = 'move' | 'era' | 'event' | 'arrival';

export interface TourStep {
  year: number;
  kind: TourStepKind;
  /** Shown in the cartouche bubble; omitted for silent intermediate years. */
  comment?: string;
}

const MAX_STEPS = 16;

export function tourIntro(from: number, to: number): string {
  if (from === to) return fr(`Nous y sommes déjà : ${to}, ${roomLabel(to)}.`);
  const direction = to > from ? 'Je remonte' : 'Je redescends';
  return fr(`${direction} la ligne du temps de ${from} à ${to}. La frise avance toute seule.`);
}

export function eraComment(era: Era): string {
  const info = ERAS[era];
  return fr(
    `${info.room} · ${info.from}–${info.to}. ${ERA_CONFIG[era].mood}.`,
  );
}

export function yearComment(year: number): string {
  const entries = entriesForYear(year);
  const room = roomLabel(year);
  if (entries.length === 0) {
    return fr(`${year} · ${room}. Le catalogue garde cette année vide plutôt que d’inventer.`);
  }
  const first = entries[0]!;
  return fr(`${year} · ${room}. « ${first.title} » — ${first.summary}`);
}

/**
 * Deterministic, bounded steps from one year to another.
 * Long trips take larger strides so the tour never becomes a slideshow;
 * era changes and one midpoint event get a spoken comment.
 */
export function buildTour(from: number, to: number): TourStep[] {
  if (from === to) {
    return [{ year: to, kind: 'arrival', comment: yearComment(to) }];
  }

  const direction = to > from ? 1 : -1;
  const distance = Math.abs(to - from);
  const stride = Math.max(1, Math.ceil(distance / MAX_STEPS));
  const midpoint = Math.round(distance / 2);
  const steps: TourStep[] = [];
  let previousEra = getEra(from);
  let travelled = 0;

  for (let year = from + direction * stride; ; year += direction * stride) {
    const bounded = direction > 0 ? Math.min(year, to) : Math.max(year, to);
    travelled = Math.abs(bounded - from);
    const era = getEra(bounded);

    if (bounded === to) {
      steps.push({ year: bounded, kind: 'arrival', comment: yearComment(bounded) });
      break;
    }

    if (era !== previousEra) {
      previousEra = era;
      steps.push({ year: bounded, kind: 'era', comment: eraComment(era) });
      continue;
    }

    if (travelled >= midpoint && entriesForYear(bounded).length > 0 && !steps.some((s) => s.kind === 'event')) {
      steps.push({ year: bounded, kind: 'event', comment: yearComment(bounded) });
      continue;
    }

    steps.push({ year: bounded, kind: 'move' });
  }

  return steps;
}
