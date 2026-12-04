// The guided tour (Part 10 §7, six stops). Never autoplays; speech is off unless the visitor turns it on.
import { fr } from '../lib/typo';
import type { RoomId } from './timeline';

export interface TourStop {
  id: string;
  roomId: RoomId | 'atrium';
  year: number;
  title: string;
  caption: string;
  /** Dwell in seconds before auto-advance (8 s with reduced motion). */
  duration: number;
}

const stop = (s: TourStop): TourStop => ({ ...s, title: fr(s.title), caption: fr(s.caption) });

export const TOUR: TourStop[] = [
  stop({ id: 'atrium', roomId: 'atrium', year: 2026, title: 'L\'atrium', caption: 'Bienvenue dans le musée des réussites de l\'Humanité. Quarante ans, six salles, une ligne du temps.', duration: 6 }),
  stop({ id: 'origines', roomId: 'origines', year: 2007, title: 'Le tournant tactile', caption: 'Le téléphone devient un écran. Et une première Nuit de l\'Info réunit 202 étudiants.', duration: 6 }),
  stop({ id: 'reseaux', roomId: 'reseaux', year: 2015, title: 'Le monde connecté', caption: 'Ondes gravitationnelles, Accord de Paris, objectifs communs : 2015 est une année charnière.', duration: 6 }),
  stop({ id: 'resilience', roomId: 'resilience', year: 2020, title: 'La rupture', caption: 'Le monde se confine. Les vaccins à ARN messager arrivent en moins d\'un an.', duration: 6 }),
  stop({ id: 'anniversaire', roomId: 'anniversaire', year: 2026, title: 'La communauté', caption: 'Vingt éditions de la Nuit de l\'Info. Les cinq défis de l\'année sont exposés ici.', duration: 6 }),
  stop({ id: 'horizon', roomId: 'horizon', year: 2046, title: 'L\'invitation', caption: 'Fiction prospective : un futur possible, pas une prédiction. Le reste dépend de ce que nous construisons.', duration: 6 }),
];
