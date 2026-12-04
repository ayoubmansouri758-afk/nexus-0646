// The six rooms of the museum (Part 10 §6). Artifacts are original objects drawn for the project:
// no real logo, no real product shot, no real person. The 3D scene and the 2D gallery read this file.

import { fr } from '../lib/typo';
import type { RoomId } from './timeline';

export type Material = 'brass' | 'glass' | 'paper' | 'crt' | 'hologram';
export type Prop = 'crt' | 'phone' | 'server' | 'drone' | 'hologram' | 'seed' | 'clock';

export interface Artifact {
  id: string;
  name: string;
  description: string;
  material: Material;
  prop: Prop;
}

export interface Room {
  id: RoomId;
  name: string;
  years: [number, number];
  promise: string;
  curatorial: string;
  artifacts: Artifact[];
  /** Guided-tour narration, read aloud only if the visitor turns speech on. */
  script: string;
  accessibility: string[];
  speculative: boolean;
}

function room(r: Room): Room {
  return {
    ...r,
    name: fr(r.name),
    promise: fr(r.promise),
    curatorial: fr(r.curatorial),
    script: fr(r.script),
    accessibility: r.accessibility.map(fr),
    artifacts: r.artifacts.map((a) => ({ ...a, name: fr(a.name), description: fr(a.description) })),
  };
}

export const ROOMS: Record<RoomId, Room> = {
  origines: room({
    id: 'origines',
    name: 'Salle des Origines',
    years: [2006, 2012],
    promise: 'Le monde devient tactile, social, connecté.',
    curatorial: 'En six ans, le téléphone devient un écran, la vidéo une archive, et la physique trouve la particule qu\'elle cherchait depuis 1964.',
    artifacts: [
      { id: 'telephone-2006', name: 'Téléphone à clapet, 2006', description: 'Appeler, écrire, tenir dans une poche. Il ne fait presque rien, mais il change tout.', material: 'glass', prop: 'phone' },
      { id: 'smartphone-2007', name: 'Premier smartphone tactile, 2007', description: 'Une maquette sans marque : un écran, un bouton, plus de clavier. Le téléphone devient un écran.', material: 'glass', prop: 'phone' },
      { id: 'billet-140', name: 'Billet de 140 signes', description: 'Une bande de papier, cent quarante cases. Le message court devient un média.', material: 'paper', prop: 'clock' },
      { id: 'moniteur', name: 'Moniteur à tube', description: 'Un écran lourd et bombé, au phosphore vert. Le web de 2006 tient dedans.', material: 'crt', prop: 'crt' },
      { id: 'badge-nuit-2007', name: 'Badge de la première Nuit, 2007', description: 'Une création du musée : 202 étudiants, une nuit, des défis.', material: 'brass', prop: 'clock' },
    ],
    script: '« En 2006, le web tient dans un écran. On regarde des vidéos de quelques minutes. Et l\'année suivante, des étudiants décident de coder ensemble toute une nuit. Regardez ce téléphone : il ne fait presque rien. Mais il change tout. »',
    accessibility: ['Chaque objet a une étiquette texte et une description.', 'La salle est entièrement consultable en galerie 2D.'],
    speculative: false,
  }),
  reseaux: room({
    id: 'reseaux',
    name: 'Salle des Réseaux',
    years: [2013, 2019],
    promise: 'Tout se connecte. Tout se mesure. Tout se discute.',
    curatorial: 'Les données circulent, les accords se signent, les ondes gravitationnelles se font entendre. Et l\'Europe écrit que vos données vous appartiennent.',
    artifacts: [
      { id: 'baie-serveurs', name: 'Baie de serveurs', description: 'Des voyants qui clignotent derrière une grille : le cloud a une adresse, et il consomme.', material: 'brass', prop: 'server' },
      { id: 'modele-crispr', name: 'Modèle CRISPR', description: 'Une double hélice de laiton et une paire de ciseaux de verre. Découper l\'ADN avec précision.', material: 'glass', prop: 'seed' },
      { id: 'miroir-ligo', name: 'Miroir d\'interféromètre', description: 'Un disque de silice suspendu. En 2015, il a bougé d\'une fraction de la taille d\'un proton.', material: 'glass', prop: 'hologram' },
      { id: 'plateau-go', name: 'Plateau de go, 2016', description: 'Dix-neuf lignes sur dix-neuf. Une machine y gagne 4 parties à 1.', material: 'paper', prop: 'clock' },
      { id: 'cle-rgpd', name: 'Clé de laiton, 2018', description: 'Une clé gravée « vos données ». Le RGPD s\'applique dans toute l\'Union.', material: 'brass', prop: 'clock' },
    ],
    script: '« Les années 2010 sont une explosion. Les objets se connectent, les données circulent, les pays signent à Paris. On apprend que la liberté en ligne a un prix. Regardez ce câble : c\'est par lui que passent nos vies. »',
    accessibility: ['Pas de clignotement dans les vitrines animées.', 'Les animations s\'arrêtent si vous réduisez les mouvements.'],
    speculative: false,
  }),
  resilience: room({
    id: 'resilience',
    name: 'Salle de la Résilience',
    years: [2020, 2025],
    promise: 'Le monde s\'arrête. Le monde apprend.',
    curatorial: 'Une pandémie, des vaccins conçus en moins d\'un an, des télescopes qui voient plus loin que jamais, et des records de chaleur qui rappellent l\'urgence.',
    artifacts: [
      { id: 'flacon-arnm', name: 'Flacon scellé, 2020', description: 'Une réplique étiquetée « ARNm ». Trente ans de recherche, un an pour changer d\'échelle.', material: 'glass', prop: 'seed' },
      { id: 'masque', name: 'Masque en tissu', description: 'L\'objet le plus banal de 2020, devenu pièce de musée.', material: 'paper', prop: 'seed' },
      { id: 'fenetre-visio', name: 'Fenêtre d\'appel vidéo', description: 'Une mosaïque de cases vides, sans visage. Le bureau, l\'école et la famille dans un écran.', material: 'crt', prop: 'phone' },
      { id: 'thermometre-2024', name: 'Thermomètre de 2024', description: 'Gravé +1,28 °C : l\'année la plus chaude jamais mesurée par la NASA.', material: 'glass', prop: 'clock' },
    ],
    script: '« 2020 : le monde se confine. Les écoles ferment, les écrans s\'ouvrent. On apprend à travailler à distance, à douter, à vérifier. Puis les canicules arrivent, et l\'on comprend que la résilience n\'est pas un mot. C\'est une pratique. »',
    accessibility: ['Salle calme : pas d\'image choquante.', 'Avertissement : il est question de la pandémie.'],
    speculative: false,
  }),
  anniversaire: room({
    id: 'anniversaire',
    name: 'Salle du 20e anniversaire',
    years: [2026, 2026],
    promise: 'Vingt ans de nuits, une communauté.',
    curatorial: 'En 2007, 202 étudiants passaient leur première Nuit de l\'Info. En 2026, la 20e édition. Ce musée est notre carte postale : ce que nous avons réussi, ce que nous avons raté, ce que nous espérons.',
    artifacts: [
      { id: 'mur-editions', name: 'Le mur des 20 éditions', description: 'De 2007 à 2026, une plaque par édition.', material: 'brass', prop: 'clock' },
      { id: 'medaille-20', name: 'Médaille « 20 ans »', description: 'Une création du musée, frappée pour la 20e édition.', material: 'brass', prop: 'clock' },
      { id: 'affiche-2026', name: 'Affiche de la 20e Nuit', description: 'Une création du musée, sans emblème officiel : une horloge arrêtée à 20:46.', material: 'paper', prop: 'clock' },
      { id: 'station-meteo', name: 'Station météo de laiton', description: 'L\'Observatoire du climat : température, ozone, niveau des mers.', material: 'brass', prop: 'hologram' },
      { id: 'tribune', name: 'La tribune', description: 'Un pupitre pour laisser un message à la génération suivante.', material: 'paper', prop: 'clock' },
    ],
    script: '« Vingt éditions. Des milliers d\'étudiants. Des nuits entières à chercher pourquoi le build ne passe pas. Ce musée est le vôtre. Les cinq défis de cette année sont exposés ici. »',
    accessibility: ['Les cinq défis sont accessibles au clavier depuis cette salle.', 'Aucune donnée personnelle n\'est demandée.'],
    speculative: false,
  }),
  solutions: room({
    id: 'solutions',
    name: 'Salle des Solutions',
    years: [2027, 2035],
    promise: 'Le futur n\'est pas une fatalité. C\'est un chantier.',
    curatorial: 'Ici, le musée ne prédit pas. Il propose. Chaque plaque a deux faces : le constat, puis une réponse possible, avec son coût.',
    artifacts: [
      { id: 'reacteur-maquette', name: 'Petit réacteur à fusion', description: 'Fiction prospective : un tore de laiton, une maquette de recherche.', material: 'brass', prop: 'hologram' },
      { id: 'grainotheque', name: 'Grainothèque', description: 'Fiction prospective : des tiroirs de graines locales, prêtées et rendues.', material: 'paper', prop: 'seed' },
      { id: 'telephone-reparable', name: 'Téléphone réparable', description: 'Fiction prospective : six vis, des modules, une note de réparabilité de 10 sur 10.', material: 'glass', prop: 'phone' },
      { id: 'colonne-carbone', name: 'Colonne de capture du carbone', description: 'Fiction prospective : une colonne de verre qui retient le CO₂, avec son compteur vérifié.', material: 'glass', prop: 'server' },
      { id: 'batterie-sodium', name: 'Batterie sodium-ion', description: 'Fiction prospective : moins de lithium, plus de recyclage.', material: 'brass', prop: 'seed' },
    ],
    script: '« Ici, le musée ne prédit pas. Il propose. Chaque problème a une solution, et chaque solution a un coût. Regardez cette batterie : moins de lithium, plus de recyclage. Le futur est une somme de choix. »',
    accessibility: ['Les plaques à deux faces sont lisibles en 2D comme en 3D.', 'Chaque entrée porte le badge Fiction prospective.'],
    speculative: true,
  }),
  horizon: room({
    id: 'horizon',
    name: 'Salle Horizon',
    years: [2036, 2046],
    promise: 'Et si nous réussissions ?',
    curatorial: 'Quelques projections scientifiques, beaucoup de fiction prospective. Rien n\'est garanti, rien n\'est impossible.',
    artifacts: [
      { id: 'conservateur-holo', name: 'Conservateur holographique', description: 'Fiction prospective : un guide de lumière qui répond aux visiteurs, et dit quand il ne sait pas.', material: 'hologram', prop: 'hologram' },
      { id: 'serre-lunaire', name: 'Serre lunaire', description: 'Fiction prospective : une cloche de verre, de la lumière, des pousses sous la Lune.', material: 'glass', prop: 'seed' },
      { id: 'recif', name: 'Récif reconstruit', description: 'Fiction prospective : des coraux replantés, une mer qui respire.', material: 'glass', prop: 'seed' },
      { id: 'badge-nuit-2046', name: 'Badge de la 40e Nuit, 2046', description: 'Fiction prospective : un badge imaginé par le musée pour une édition qui n\'a pas encore eu lieu.', material: 'brass', prop: 'clock' },
      { id: 'globe-ozone', name: 'Globe de l\'ozone', description: 'Projection WMO/UNEP 2022 : retour aux valeurs de 1980 vers 2040, 2045 et 2066 selon les régions.', material: 'hologram', prop: 'hologram' },
    ],
    script: '« 2046. Le musée a quarante ans. Le code est plus léger, certaines villes plus fraîches. Rien de tout cela n\'est garanti. Mais rien de tout cela n\'est impossible. »',
    accessibility: ['Le globe a une alternative textuelle.', 'Chaque objet de la salle est étiqueté Fiction prospective ou Projection.'],
    speculative: true,
  }),
};

export const ROOM_ORDER: RoomId[] = ['origines', 'reseaux', 'resilience', 'anniversaire', 'solutions', 'horizon'];

/** "/salle/2026" is the anniversary room, as in the navigation map. */
export function resolveRoomId(param: string | undefined): RoomId | null {
  if (!param) return null;
  if (param === '2026') return 'anniversaire';
  return (ROOM_ORDER as string[]).includes(param) ? (param as RoomId) : null;
}

/** The 20 editions, 2007 → 2026. Only facts we can source are written as facts. */
export interface Edition {
  number: number;
  year: number;
  note: string;
  sourced: boolean;
}

export const EDITIONS: Edition[] = Array.from({ length: 20 }, (_, i) => {
  const year = 2007 + i;
  const number = i + 1;
  const facts: Record<number, string> = {
    2007: '202 étudiants pour la première nuit.',
    2019: 'Plus de 4 000 participants, 110 écoles, 50 défis.',
    2026: 'La 20e édition. Ce musée.',
  };
  return {
    number,
    year,
    note: fr(facts[year] ?? 'Une nuit, des défis, des équipes.'),
    sourced: year in facts,
  };
});

/** The numbers wall: official figures only, each with its year and source. */
export const NUMBERS = [
  { value: '202', label: 'étudiants à la première édition', year: 2007, source: 'nuitHistory' },
  { value: '4 000+', label: 'participants à la 13e édition', year: 2019, source: 'nuitHistory' },
  { value: '110', label: 'écoles en 2019', year: 2019, source: 'nuitHistory' },
  { value: '20', label: 'éditions, de 2007 à 2026', year: 2026, source: 'nuit' },
] as const;
