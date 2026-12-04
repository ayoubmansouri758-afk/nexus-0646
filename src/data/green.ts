// Part 08 — GreenSkill Futures: a negative climate signal becomes a set of
// concrete levers. Figures come from the museum's climate catalogue; the levers
// are known courses of action, never invented scores or promised results.

import { OZONE_MAX, OZONE_RECOVERY, SCENARIOS, SEA_LEVEL, TEMPERATURE } from './climate';
import { frDecimal } from '../lib/typo';
import type { SourceId } from './sources';

export type GreenSignalId = 'temperature' | 'ozone' | 'sea';
export type ActionScope = 'quotidien' | 'collectif' | 'numerique';

export interface GreenSolution {
  id: string;
  title: string;
  text: string;
  scope: ActionScope;
}

export interface GreenSignal {
  id: GreenSignalId;
  label: string;
  teaser: string;
  value: string;
  unit: string;
  caption: string;
  reading: string;
  outcome: string;
  outlook: string;
  solutions: GreenSolution[];
  sourceIds: SourceId[];
}

export const SCOPE_LABEL: Record<ActionScope, string> = {
  quotidien: 'Quotidien',
  collectif: 'Collectif',
  numerique: 'Numérique',
};

const temperature = TEMPERATURE.points[TEMPERATURE.points.length - 1]!;
const ozone = OZONE_MAX.points[OZONE_MAX.points.length - 1]!;
const lowScenario = SCENARIOS.find((s) => s.id === 'ssp126')!;
const highScenario = SCENARIOS.find((s) => s.id === 'ssp585')!;
const recovery = OZONE_RECOVERY.map((r) => `${r.region.toLocaleLowerCase('fr-FR')} ${r.year}`).join(', ');

export const GREEN_SIGNALS: GreenSignal[] = [
  {
    id: 'temperature',
    label: 'Température',
    teaser: 'La chaleur s’installe',
    value: `+${frDecimal(temperature.value, 2)}`,
    unit: '°C',
    caption: `${temperature.year} · écart à la ${TEMPERATURE.baseline}`,
    reading: `En ${temperature.year}, la température mondiale était de +${frDecimal(temperature.value, 2)} °C par rapport à la moyenne 1951–1980 (NASA GISTEMP v4).`,
    outcome:
      'Plus la moyenne monte, plus les canicules, les sécheresses et les pluies extrêmes sortent des marges que les villes, les sols et les corps savent absorber.',
    outlook: `Pour 2041–2060, le GIEC projette ${frDecimal(lowScenario.best, 1)} °C (${lowScenario.code}) à ${frDecimal(highScenario.best, 1)} °C (${highScenario.code}) par rapport à 1850–1900. L’écart entre ces trajectoires se joue maintenant, pas en 2046.`,
    solutions: [
      {
        id: 'temperature-fossil',
        title: 'Couper les énergies fossiles',
        text: 'Électrifier les transports et le chauffage, arrêter les centrales les plus émettrices, rénover les bâtiments au lieu de les chauffer mal.',
        scope: 'collectif',
      },
      {
        id: 'temperature-habits',
        title: 'Changer les habitudes qui pèsent',
        text: 'Le train plutôt que l’avion sur les trajets courts, le vélo pour les courses, moins de viande et moins de gaspillage.',
        scope: 'quotidien',
      },
      {
        id: 'temperature-city',
        title: 'Rafraîchir les villes',
        text: 'Planter, désimperméabiliser les sols, ouvrir des îlots de fraîcheur et vérifier qui peut réellement s’y abriter.',
        scope: 'collectif',
      },
      {
        id: 'temperature-digital',
        title: 'Alléger le numérique',
        text: 'Une page moins lourde, c’est un serveur qui chauffe moins : mesurer avant d’ajouter, supprimer les scripts morts, héberger au plus près.',
        scope: 'numerique',
      },
    ],
    sourceIds: ['gistemp', 'ipccAr6'],
  },
  {
    id: 'ozone',
    label: 'Couche d’ozone',
    teaser: 'La cicatrice se referme',
    value: frDecimal(ozone.value, 1),
    unit: 'M km²',
    caption: `${ozone.year} · aire maximale du trou`,
    reading: `En ${ozone.year}, l’aire maximale du trou d’ozone antarctique a atteint ${frDecimal(ozone.value, 1)} M km² (NASA Ozone Watch).`,
    outcome:
      'Un trou plus large laisse passer davantage d’ultraviolets : la peau, les yeux, les cultures et le plancton marin encaissent l’excédent.',
    outlook: `La couche est en voie de guérison, pas guérie. Le Protocole de Montréal a retiré les gaz destructeurs, mais ils restent des décennies dans l’atmosphère. Le retour aux valeurs de 1980 est projeté vers ${recovery}.`,
    solutions: [
      {
        id: 'ozone-protocol',
        title: 'Tenir le Protocole de Montréal',
        text: 'Ne pas rouvrir la porte aux CFC et aux HCFC, et faire respecter l’amendement de Kigali sur les HFC.',
        scope: 'collectif',
      },
      {
        id: 'ozone-refrigerant',
        title: 'Récupérer les gaz frigorigènes',
        text: 'Un frigo ou un climatiseur se répare par un professionnel qui récupère le fluide. Une fuite laissée ouverte détruit de l’ozone et réchauffe le climat.',
        scope: 'quotidien',
      },
      {
        id: 'ozone-substitutes',
        title: 'Choisir des substituts sobres',
        text: 'Préférer les solutions sans HFC dans le froid commercial et la climatisation, et former les installateurs à ces fluides.',
        scope: 'collectif',
      },
      {
        id: 'ozone-exposure',
        title: 'Protéger les personnes exposées',
        text: 'L’UV ne se voit pas : l’ombre et les vêtements couvrants restent les premiers réflexes pendant que la couche se répare.',
        scope: 'quotidien',
      },
    ],
    sourceIds: ['ozone2026', 'ozoneWatch', 'wmoOzone2022'],
  },
  {
    id: 'sea',
    label: 'Niveau de la mer',
    teaser: 'L’eau gagne du terrain',
    value: `+${frDecimal(SEA_LEVEL.latest.value, 1)}`,
    unit: 'mm',
    caption: `${SEA_LEVEL.latest.date} · depuis 1993`,
    reading: `En ${SEA_LEVEL.latest.date}, le niveau moyen des mers était à +${frDecimal(SEA_LEVEL.latest.value, 1)} mm depuis 1993, et il monte de ${frDecimal(SEA_LEVEL.rate.value, 1)} mm/an (NASA).`,
    outcome:
      'Chaque centimètre gagné se paie en plages, en nappes d’eau douce et en quartiers côtiers. Les tempêtes poussent l’eau plus loin dans les terres.',
    outlook: `Le rythme a doublé en trente ans. Au rythme actuel, le musée calcule un plancher de +${SEA_LEVEL.floor2046} mm en 2046 : un minimum, pas une prévision.`,
    solutions: [
      {
        id: 'sea-emissions',
        title: 'Réduire les émissions',
        text: 'La hausse vient du réchauffement. La seule action qui agit sur la cause, c’est de couper les gaz à effet de serre.',
        scope: 'collectif',
      },
      {
        id: 'sea-space',
        title: 'Laisser la place à l’eau',
        text: 'Reculer les constructions, restaurer les dunes, les mangroves et les zones humides qui amortissent les vagues.',
        scope: 'collectif',
      },
      {
        id: 'sea-cities',
        title: 'Préparer les villes côtières',
        text: 'Relever les réseaux, séparer les eaux pluviales, organiser l’évacuation des quartiers exposés avant la prochaine tempête.',
        scope: 'collectif',
      },
      {
        id: 'sea-water',
        title: 'Économiser l’eau douce',
        text: 'Quand la mer monte, les nappes côtières se salent. Réparer les fuites garde une réserve utilisable plus longtemps.',
        scope: 'quotidien',
      },
    ],
    sourceIds: ['seaLevelIndicator', 'seaLevel2025', 'seaLevelRate'],
  },
];

export interface NumericAction {
  id: string;
  title: string;
  text: string;
}

/** The code-side of GreenSkill: measure, remove, host close, keep devices alive. */
export const NUMERIC_ACTIONS: NumericAction[] = [
  {
    id: 'numeric-measure',
    title: 'Mesurer',
    text: 'Poids de la page, nombre de requêtes, temps de calcul : on n’optimise bien que ce que l’on a mesuré.',
  },
  {
    id: 'numeric-remove',
    title: 'Supprimer',
    text: 'Scripts morts, images surdimensionnées, appels en double. Le meilleur octet est celui qu’on n’envoie pas.',
  },
  {
    id: 'numeric-host',
    title: 'Héberger et prolonger',
    text: 'Un hébergement proche des visiteurs, des appareils réparés plus longtemps, des dépendances mises à jour sans recharger tout le web.',
  },
];
