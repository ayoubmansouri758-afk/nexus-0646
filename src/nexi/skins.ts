// Part 06 §3.2 — five original skins for Nexi, one per museum era.
// Nothing here imitates a real assistant. The cues are generic decade cues:
// phosphor and beige for 2006, flat blue for the 2010s, dark glass for 2026,
// warm paper for the frugal 2030s, translucent rings for 2046.

import { normalize } from './intents';
import type { Era } from '../scenes/eras';

export type NexiMotion = 'typewriter' | 'slide' | 'spring' | 'fade' | 'float';
export type NexiFont = 'mono' | 'sans' | 'display';

export interface NexiSkin {
  era: Era;
  /** Short product line used in the panel header. */
  name: string;
  version: string;
  eraLabel: string;
  badge: string;
  /** First sentence Nexi says in this era (Part 06 §3.2). */
  greeting: string;
  tagline: string;
  palette: {
    frame: string;
    lens: string;
    glow: string;
    surface: string;
    ink: string;
    accent: string;
  };
  font: NexiFont;
  motion: NexiMotion;
  /** Applied to the panel and the icon so CSS can switch the whole skin. */
  panelClass: string;
  /** Documentation string, also checked for trademark words by the tests. */
  description: string;
}

export const SKIN_ORDER: Era[] = ['origines', 'reseaux', 'resilience', 'solutions', 'horizon'];

export const NEXI_SKINS: Record<Era, NexiSkin> = {
  origines: {
    era: 'origines',
    name: 'Nexi 1.0',
    version: '1.0',
    eraLabel: 'Origines',
    badge: 'en ligne',
    greeting: 'Bonjour. Je suis Nexi, version 1.0. Je connais 2006 entrées.',
    tagline: 'Un cartouche de laiton, un verre vert, une mémoire qui commence.',
    palette: {
      frame: '#c9a46a',
      lens: '#89f08a',
      glow: '#3f8f4a',
      surface: '#1a140c',
      ink: '#e9f7d8',
      accent: '#89f08a',
    },
    font: 'mono',
    motion: 'typewriter',
    panelClass: 'nexi-panel--origines',
    description: 'Pixel-art brass cartouche, 16×16, green phosphor lens, CRT scanlines and beige plastic.',
  },
  reseaux: {
    era: 'reseaux',
    name: 'Nexi 2.0',
    version: '2.0',
    eraLabel: 'Réseaux',
    badge: 'connecté',
    greeting: 'Nexi 2.0. Plus rapide. Toujours aussi curieux.',
    tagline: 'Des cartes nettes, un point de statut, et le monde qui se met en réseau.',
    palette: {
      frame: '#7fa9ef',
      lens: '#bfe0ff',
      glow: '#3a6bd1',
      surface: '#0b1424',
      ink: '#e8f1ff',
      accent: '#6fb6ff',
    },
    font: 'sans',
    motion: 'slide',
    panelClass: 'nexi-panel--reseaux',
    description: 'Flat rounded cartouche, blue gradient, tiny status dot, clean cards and thin lines.',
  },
  resilience: {
    era: 'resilience',
    name: 'Nexi 3.0',
    version: '3.0',
    eraLabel: 'Résilience',
    badge: 'en ligne',
    greeting: 'Nexi. Je suis resté allumé pendant la tempête.',
    tagline: 'Verre sombre, anneau cyan, et la mémoire de ceux qui ont tenu.',
    palette: {
      frame: '#5fe3d6',
      lens: '#bff7f1',
      glow: '#2bb8ad',
      surface: '#0d1424',
      ink: '#f1fbfa',
      accent: '#5fe3d6',
    },
    font: 'sans',
    motion: 'spring',
    panelClass: 'nexi-panel--resilience',
    description: 'Glass cartouche, cyan ring, soft shadow, dark glass panel with rounded chat bubbles.',
  },
  solutions: {
    era: 'solutions',
    name: 'Nexi 4.0',
    version: '4.0',
    eraLabel: 'Solutions',
    badge: 'mode frugal',
    greeting: 'Nexi. Mode frugal activé. Je consomme moins, je sais autant.',
    tagline: 'Laiton solaire, lentille gravée d’une feuille, et pas un pixel de trop.',
    palette: {
      frame: '#c9a46a',
      lens: '#b9e3a8',
      glow: '#5fae6e',
      surface: '#141f17',
      ink: '#f7f4e7',
      accent: '#9ccf8a',
    },
    font: 'sans',
    motion: 'fade',
    panelClass: 'nexi-panel--solutions',
    description: 'Solar-brass cartouche, leaf-etched lens, warm paper and a low-energy badge.',
  },
  horizon: {
    era: 'horizon',
    name: 'Nexi',
    version: '5.0',
    eraLabel: 'Horizon',
    badge: 'hologramme',
    greeting: 'Nexi. Je ne suis plus tout à fait un objet. Mais je me souviens de 2006.',
    tagline: 'Des anneaux translucides, une voix, et quarante ans de mémoire.',
    palette: {
      frame: '#9af2e9',
      lens: '#e8fffd',
      glow: '#5fe3d6',
      surface: '#0a1420',
      ink: '#f2ffff',
      accent: '#9af2e9',
    },
    font: 'display',
    motion: 'float',
    panelClass: 'nexi-panel--horizon',
    description: 'Holographic cartouche, floating rings, no heavy container, translucent spatial panel.',
  },
};

export function skinForEra(era: Era): NexiSkin {
  return NEXI_SKINS[era];
}

/** Names that must never appear in Nexi's copy or design notes (Part 06 §3.2). */
export const FORBIDDEN_TERMS = [
  'clippy',
  'chatgpt',
  'openai',
  'siri',
  'cortana',
  'copilot',
  'google assistant',
  'alexa',
  'hey nexi',
  'paperclip',
  'trombone',
];

/** True when the text contains a forbidden assistant name, as a whole phrase. */
export function containsForbiddenTerm(text: string): boolean {
  const normalized = normalize(text);
  return FORBIDDEN_TERMS.some((term) => new RegExp(`(^| )${term}( |$)`).test(normalized));
}
