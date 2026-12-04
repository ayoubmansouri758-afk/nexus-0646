// Per-challenge notes for `explain_challenge`. The exported museum data carries
// the title, partner and summary; the brief and implementation are the museum's
// own words living next to the tool that exposes them.

import type { ChallengeId } from '../types.js';

export interface ChallengeNote {
  brief: string;
  implementation: string;
  tryIt: { label: string; url: string };
}

export const CHALLENGE_NOTES: Record<ChallengeId, ChallengeNote> = {
  'casse-site': {
    brief:
      'Brisez les vitres du musée avec un casse-briques intégré à la ligne du temps : chaque brique cassée révèle un objet et un pan de l’histoire.',
    implementation:
      'Un moteur de casse-briques typé, deux plans de jeu, un arsenal qui suit l’époque et une révélation matérielle à la fin.',
    tryIt: { label: 'Lancer le Casse-site', url: '/#/defi/casse-site' },
  },
  'cyber-escape': {
    brief:
      'Résolvez deux ou trois énigmes de cybersécurité pour reconnaître une attaque et choisir les bons réflexes.',
    implementation:
      'Un escape game jouable au clavier, en deux ou trois énigmes, avec un débrief qui explique chaque réflexe.',
    tryIt: { label: 'Entrer dans Cyber Escape', url: '/#/defi/cyber-escape' },
  },
  greenskill: {
    brief:
      'Repérez le code trop gourmand et proposez une version plus sobre, sans perdre la fonction.',
    implementation:
      'Un exercice de lecture de code et une fiche de sobriété, sans envoyer le code ailleurs.',
    tryIt: { label: 'Ouvrir GreenSkill', url: '/#/defi/greenskill' },
  },
  ia: {
    brief:
      'Reliez le musée à un serveur MCP avec au moins trois outils utiles ; le public doit pouvoir l’essayer.',
    implementation:
      'Nexi, l’archiviste, répond hors ligne à partir du catalogue ; le serveur MCP expose six outils, dont deux actions confirmées.',
    tryIt: { label: 'Parler à Nexi', url: '/#/defi/ia' },
  },
  televora: {
    brief: 'Réalisez un film d’animation original de 30 secondes pour convaincre.',
    implementation:
      'Une capsule de 30 secondes, lisible sans son, avec sous-titres et description.',
    tryIt: { label: 'Voir TELEVORA', url: '/#/defi/televora' },
  },
};
