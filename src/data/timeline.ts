// The museum timeline, 2006 → 2046 (Part 10, sources in Appendix A).
// - real: happened, dated by the event itself, always sourced.
// - projection: a published scientific or legal trajectory, sourced, with its basis.
// - speculative: "Fiction prospective", one plausible path, always a problem paired with a solution.
// Copy is written plainly and passed through fr() for French typography.

import { getEra, type Era } from '../scenes/eras';
import { fr } from '../lib/typo';
import type { SourceId } from './sources';

export type EntryKind = 'real' | 'speculative' | 'projection';
export type Tag = 'tech' | 'climate' | 'society' | 'science' | 'culture' | 'nuit';
export type RoomId = 'origines' | 'reseaux' | 'resilience' | 'anniversaire' | 'solutions' | 'horizon';

/** A measured or projected figure, drawn as a small instrument on the plaque. */
export type Figure =
  | { type: 'temperature'; value: number; baseline: string }
  | { type: 'temperature-range'; low: number; best: number; high: number; baseline: string }
  | { type: 'rank'; rank: number; of: number; label: string }
  | { type: 'ratio'; factor: number; from: string; to: string }
  | { type: 'target'; percent: number; reference: string; year: number }
  | { type: 'recovery'; year: number; region: string };

export interface TimelineEntry {
  id: string;
  year: number;
  month?: number;
  title: string;
  summary: string;
  kind: EntryKind;
  era: Era;
  roomId: RoomId;
  /** Registry id (see sources.ts) or direct https URL. Required for real and projection. */
  source?: SourceId | string;
  /** Projections: what the trajectory rests on (scenario, assessment, legal target). */
  basis?: string;
  scenario?: 'ssp126' | 'ssp245' | 'ssp585';
  range?: [number, number];
  /** Speculative entries: the two faces of the plaque. */
  problem?: string;
  solution?: string;
  figure?: Figure;
  tags: Tag[];
}

/** 2026 is the anniversary room; every other year lives in its era's room. */
export function roomForYear(year: number): RoomId {
  return year === 2026 ? 'anniversaire' : getEra(year);
}

type Base = Omit<TimelineEntry, 'era' | 'roomId' | 'kind'>;

function entry(kind: EntryKind, e: Base): TimelineEntry {
  return {
    ...e,
    kind,
    title: fr(e.title),
    summary: fr(e.summary),
    problem: e.problem && fr(e.problem),
    solution: e.solution && fr(e.solution),
    era: getEra(e.year),
    roomId: roomForYear(e.year),
  };
}
const real = (e: Base) => entry('real', e);
const projection = (e: Base) => entry('projection', e);
/** Speculative entries carry problem → solution; the summary is the solution in one line. */
const fiction = (e: Omit<Base, 'source'> & { problem: string; solution: string }) => entry('speculative', e);

export const TIMELINE: TimelineEntry[] = [
  // ---------- Salle des Origines, 2006–2012 ----------
  real({ id: 'pluton-2006', year: 2006, month: 8, title: 'Pluton change de catégorie', summary: 'L\'Union astronomique internationale définit ce qu\'est une planète. Pluton devient une planète naine.', source: 'https://www.iau.org/news/pressreleases/detail/iau0603/', tags: ['science'] }),
  real({ id: 'youtube-2006', year: 2006, month: 10, title: 'La vidéo en ligne devient une archive', summary: 'Google rachète YouTube. Des millions de vidéos amateurs deviennent une mémoire collective.', source: 'https://googlepress.blogspot.com/2006/10/google-to-acquire-youtube-for-165_09.html', tags: ['tech', 'culture'] }),
  real({ id: 'iphone-2007', year: 2007, month: 1, title: 'Le téléphone devient un écran', summary: 'Apple présente l\'iPhone : un écran tactile qui sert de téléphone, de navigateur et d\'appareil photo.', source: 'https://www.apple.com/newsroom/2007/01/09Apple-Reinvents-the-Phone-with-iPhone/', tags: ['tech'] }),
  real({ id: 'nobel-giec-2007', year: 2007, month: 10, title: 'La science du climat reçoit le prix Nobel', summary: 'Le prix Nobel de la paix est attribué au GIEC et à Al Gore pour leur travail sur le changement climatique.', source: 'https://www.nobelprize.org/prizes/peace/2007/summary/', tags: ['climate', 'society'] }),
  real({ id: 'nuit-2007', year: 2007, month: 12, title: 'Première Nuit de l\'Info', summary: 'Des enseignants de Mulhouse et de Sophia Antipolis lancent une nuit de défis. 202 étudiants y participent.', source: 'nuitHistory', tags: ['nuit'] }),
  real({ id: 'bitcoin-2008', year: 2008, month: 10, title: 'Une monnaie sans banque centrale', summary: 'Un article signé Satoshi Nakamoto décrit Bitcoin, un registre partagé protégé par la cryptographie.', source: 'https://bitcoin.org/bitcoin.pdf', tags: ['tech'] }),
  real({ id: 'lhc-2008', year: 2008, month: 9, title: 'Le Grand collisionneur s\'allume', summary: 'Le premier faisceau fait le tour des 27 kilomètres du LHC, au CERN.', source: 'https://home.cern/news/press-release/cern/first-beam-lhc-accelerating-science', tags: ['science'] }),
  real({ id: 'kepler-2009', year: 2009, month: 3, title: 'Kepler cherche d\'autres Terres', summary: 'La NASA lance un télescope chargé de compter les planètes autour d\'autres étoiles. Il en trouvera des milliers.', source: 'https://science.nasa.gov/mission/kepler/', tags: ['science'] }),
  real({ id: 'ipad-2010', year: 2010, month: 1, title: 'La tablette entre dans les foyers', summary: 'Une nouvelle surface pour lire, dessiner et apprendre, entre le téléphone et l\'ordinateur.', source: 'https://www.apple.com/newsroom/2010/01/27Apple-Launches-iPad/', tags: ['tech'] }),
  real({ id: 'deepwater-2010', year: 2010, month: 4, title: 'Deepwater Horizon', summary: 'L\'explosion d\'une plateforme pétrolière provoque une marée noire dans le golfe du Mexique.', source: 'https://response.restoration.noaa.gov/oil-and-chemical-spills/significant-incidents/deepwater-horizon-oil-spill', tags: ['climate'] }),
  real({ id: 'fukushima-2011', year: 2011, month: 3, title: 'Fukushima', summary: 'Un séisme et un tsunami provoquent un accident nucléaire majeur au Japon. La sûreté est repensée partout.', source: 'https://www.iaea.org/topics/response/fukushima-daiichi-nuclear-accident', tags: ['science', 'society'] }),
  real({ id: 'crispr-2012', year: 2012, month: 6, title: 'Des ciseaux pour l\'ADN', summary: 'Emmanuelle Charpentier et Jennifer Doudna publient la méthode CRISPR-Cas9. Elle leur vaudra le prix Nobel en 2020.', source: 'https://www.nobelprize.org/prizes/chemistry/2020/summary/', tags: ['science'] }),
  real({ id: 'higgs-2012', year: 2012, month: 7, title: 'Le boson de Higgs est observé', summary: 'Le CERN confirme une particule prédite depuis 1964.', source: 'https://home.cern/science/physics/higgs-boson', tags: ['science'] }),
  real({ id: 'curiosity-2012', year: 2012, month: 8, title: 'Un laboratoire roule sur Mars', summary: 'Le rover Curiosity se pose dans le cratère Gale et commence à analyser les roches martiennes.', source: 'https://science.nasa.gov/mission/msl-curiosity/', tags: ['science'] }),
  real({ id: 'sandy-2012', year: 2012, month: 10, title: 'L\'ouragan Sandy', summary: 'La tempête inonde une partie de New York. Le climat extrême entre dans la ville.', source: 'https://www.nhc.noaa.gov/data/tcr/AL182012_Sandy.pdf', tags: ['climate'] }),

  // ---------- Salle des Réseaux, 2013–2019 ----------
  real({ id: 'planck-2013', year: 2013, month: 3, title: 'La plus vieille lumière', summary: 'Le satellite Planck publie la carte la plus précise du rayonnement émis 380 000 ans après le Big Bang.', source: 'https://www.esa.int/Science_Exploration/Space_Science/Planck', tags: ['science'] }),
  real({ id: 'philae-2014', year: 2014, month: 11, title: 'Philae se pose sur une comète', summary: 'L\'Agence spatiale européenne pose un robot sur une comète, à plus de 500 millions de kilomètres.', source: 'https://www.esa.int/Science_Exploration/Space_Science/Rosetta', tags: ['science'] }),
  real({ id: 'ebola-2014', year: 2014, title: 'Face à Ebola', summary: 'L\'épidémie d\'Afrique de l\'Ouest mobilise soignants et chercheurs. Un vaccin efficace sera testé pendant la crise.', source: 'https://www.who.int/health-topics/ebola', tags: ['society', 'science'] }),
  real({ id: 'odd-2015', year: 2015, month: 9, title: 'Dix-sept objectifs communs', summary: 'Les Nations unies adoptent les Objectifs de développement durable pour 2030.', source: 'https://sdgs.un.org/goals', tags: ['society'] }),
  real({ id: 'ligo-2015', year: 2015, month: 9, title: 'L\'espace-temps vibre', summary: 'LIGO détecte pour la première fois des ondes gravitationnelles, cent ans après leur prédiction par Einstein.', source: 'https://www.ligo.caltech.edu/news/ligo20160211', tags: ['science'] }),
  real({ id: 'pluton-2015', year: 2015, month: 7, title: 'Pluton en gros plan', summary: 'La sonde New Horizons survole Pluton et révèle des glaciers et des montagnes.', source: 'https://science.nasa.gov/mission/new-horizons/', tags: ['science'] }),
  real({ id: 'paris-2015', year: 2015, month: 12, title: 'L\'Accord de Paris', summary: '195 délégations s\'accordent pour contenir le réchauffement bien en dessous de 2 °C.', source: 'paris', tags: ['climate'] }),
  real({ id: 'alphago-2016', year: 2016, month: 3, title: 'Une machine apprend le go', summary: 'AlphaGo bat Lee Sedol 4 parties à 1. L\'apprentissage profond franchit un cap symbolique.', source: 'https://deepmind.google/research/breakthroughs/alphago/', tags: ['tech'] }),
  real({ id: 'kigali-2016', year: 2016, month: 10, title: 'Le Protocole de Montréal s\'étend', summary: 'L\'amendement de Kigali ajoute les HFC, des gaz qui réchauffent le climat, à la liste des substances à réduire.', source: 'https://ozone.unep.org/', tags: ['climate'] }),
  real({ id: 'paris-vigueur-2016', year: 2016, month: 11, title: 'L\'Accord de Paris entre en vigueur', summary: 'Le seuil de ratifications est atteint en moins d\'un an.', source: 'paris', tags: ['climate'] }),
  real({ id: 'cassini-2017', year: 2017, month: 9, title: 'Le grand final de Cassini', summary: 'Après treize ans autour de Saturne, la sonde plonge dans la planète et transmet jusqu\'au bout.', source: 'https://science.nasa.gov/mission/cassini/', tags: ['science'] }),
  real({ id: 'rgpd-2018', year: 2018, month: 5, title: 'Vos données vous appartiennent', summary: 'Le règlement général sur la protection des données s\'applique dans toute l\'Union européenne.', source: 'https://eur-lex.europa.eu/eli/reg/2016/679/oj', tags: ['society', 'tech'] }),
  real({ id: 'giec-15-2018', year: 2018, month: 10, title: '1,5 °C ou 2 °C', summary: 'Le GIEC montre ce que change un demi-degré : chaleur, récifs, glaces, rendements agricoles.', source: 'ipccSr15', tags: ['climate'] }),
  real({ id: 'trou-noir-2019', year: 2019, month: 4, title: 'La première image d\'un trou noir', summary: 'Huit radiotélescopes reliés en un seul montrent l\'ombre du trou noir de la galaxie M87.', source: 'https://eventhorizontelescope.org/press-release-april-10-2019-astronomers-capture-first-image-black-hole', tags: ['science'] }),
  real({ id: 'notre-dame-2019', year: 2019, month: 4, title: 'Notre-Dame brûle', summary: 'La flèche s\'effondre. Des artisans du monde entier se préparent à reconstruire.', source: 'https://www.notredamedeparis.fr/', tags: ['culture'] }),
  real({ id: 'covid-2019', year: 2019, month: 12, title: 'Un nouveau virus', summary: 'Des cas de pneumonie inexpliquée sont signalés à Wuhan. Le monde ne le sait pas encore.', source: 'https://www.who.int/news/item/27-04-2020-who-timeline---covid-19', tags: ['science', 'society'] }),

  // ---------- Salle de la Résilience, 2020–2025 ----------
  real({ id: 'pandemie-2020', year: 2020, month: 3, title: 'Le monde se confine', summary: 'L\'OMS qualifie la COVID-19 de pandémie. Les écoles ferment, les écrans s\'ouvrent.', source: 'https://www.who.int/news/item/27-04-2020-who-timeline---covid-19', tags: ['society', 'science'] }),
  real({ id: 'arnm-2020', year: 2020, month: 12, title: 'Les vaccins à ARN messager', summary: 'Une technologie étudiée depuis trente ans devient un outil mondial en moins d\'un an.', source: 'https://www.ema.europa.eu/en/news/ema-recommends-first-covid-19-vaccine-authorisation-eu', tags: ['science'] }),
  real({ id: 'perseverance-2021', year: 2021, month: 2, title: 'Perseverance et Ingenuity', summary: 'Un rover cherche des traces de vie ancienne sur Mars. Un petit hélicoptère y fait le premier vol motorisé sur un autre monde.', source: 'https://science.nasa.gov/mission/mars-2020-perseverance/', tags: ['science'] }),
  real({ id: 'webb-2021', year: 2021, month: 12, title: 'Le télescope James Webb décolle', summary: 'Un miroir de 6,5 mètres part se déplier à 1,5 million de kilomètres de la Terre.', source: 'https://science.nasa.gov/mission/webb/', tags: ['science'] }),
  real({ id: 'webb-images-2022', year: 2022, month: 7, title: 'Les premières images de Webb', summary: 'Des galaxies parmi les plus lointaines jamais observées, et des nébuleuses en infrarouge.', source: 'https://science.nasa.gov/mission/webb/', tags: ['science'] }),
  real({ id: 'dart-2022', year: 2022, month: 9, title: 'Dévier un astéroïde', summary: 'La sonde DART percute un astéroïde et modifie son orbite. La défense planétaire devient concrète.', source: 'https://science.nasa.gov/mission/dart/', tags: ['science'] }),
  real({ id: 'ia-generative-2022', year: 2022, month: 11, title: 'L\'IA générative pour tous', summary: 'ChatGPT est ouvert au public. En quelques semaines, des millions de personnes discutent avec un modèle de langage.', source: 'https://openai.com/index/chatgpt/', tags: ['tech', 'society'] }),
  real({ id: 'fusion-2022', year: 2022, month: 12, title: 'Une étincelle de fusion', summary: 'Le laboratoire Lawrence Livermore obtient plus d\'énergie de fusion que les lasers n\'en apportent à la cible.', source: 'https://lasers.llnl.gov/', tags: ['science'] }),
  real({ id: 'chandrayaan-2023', year: 2023, month: 8, title: 'L\'Inde près du pôle Sud lunaire', summary: 'Chandrayaan-3 réussit le premier atterrissage près du pôle Sud de la Lune.', source: 'https://www.isro.gov.in/Chandrayaan3_Details.html', tags: ['science'] }),
  real({ id: 'cop28-2023', year: 2023, month: 12, title: 'La transition hors des énergies fossiles', summary: 'Pour la première fois, un accord de COP appelle à s\'éloigner des combustibles fossiles.', source: 'https://unfccc.int/cop28', tags: ['climate'] }),
  real({ id: 'ai-act-accord-2023', year: 2023, month: 12, title: 'Un cadre pour l\'IA', summary: 'Le Parlement et le Conseil européens s\'accordent sur le règlement sur l\'intelligence artificielle.', source: 'https://artificialintelligenceact.eu/', tags: ['tech', 'society'] }),
  real({ id: 'record-2024', figure: { type: 'temperature', value: 1.28, baseline: '1951–1980' },  year: 2024, title: 'L\'année la plus chaude jamais mesurée', summary: '+1,28 °C par rapport à la moyenne 1951–1980, selon la NASA.', source: 'gistemp', tags: ['climate'] }),
  real({ id: 'mer-2024', figure: { type: 'ratio', factor: 2, from: '1993', to: '2024' },  year: 2024, title: 'La mer monte deux fois plus vite', summary: 'En trente ans d\'altimétrie satellite, le rythme de hausse du niveau des océans a doublé.', source: 'seaLevelRate', tags: ['climate'] }),
  real({ id: 'ai-act-2024', year: 2024, month: 8, title: 'Le règlement européen sur l\'IA entre en vigueur', summary: 'Ses obligations s\'appliquent par étapes, selon le niveau de risque des systèmes.', source: 'https://eur-lex.europa.eu/eli/reg/2024/1689/oj', tags: ['tech', 'society'] }),
  real({ id: 'jo-paris-2024', year: 2024, month: 7, title: 'Les Jeux de Paris', summary: 'Paris accueille les Jeux olympiques puis paralympiques, cent ans après 1924.', source: 'https://olympics.com/fr/paris-2024', tags: ['culture', 'society'] }),
  real({ id: 'europa-2024', year: 2024, month: 10, title: 'Cap sur Europe', summary: 'La sonde Europa Clipper part étudier l\'océan caché sous la glace d\'une lune de Jupiter.', source: 'https://science.nasa.gov/mission/europa-clipper/', tags: ['science'] }),
  real({ id: 'notre-dame-2024', year: 2024, month: 12, title: 'Notre-Dame rouvre', summary: 'Cinq ans après l\'incendie, la cathédrale rouvre ses portes.', source: 'https://www.notredamedeparis.fr/', tags: ['culture'] }),
  real({ id: 'chaleur-2025', figure: { type: 'temperature', value: 1.19, baseline: '1951–1980' },  year: 2025, title: '+1,19 °C', summary: 'Moins que 2024, mais à égalité avec 2023 parmi les années les plus chaudes mesurées par la NASA.', source: 'gistemp', tags: ['climate'] }),
  real({ id: 'ozone-2025', figure: { type: 'rank', rank: 5, of: 34, label: 'plus petit depuis 1992' },  year: 2025, title: 'Un petit trou d\'ozone', summary: 'Le trou antarctique de 2025 est le 5e plus petit depuis 1992. Le Protocole de Montréal porte ses fruits.', source: 'ozone2025', tags: ['climate'] }),
  real({ id: 'nuit-2025', year: 2025, month: 12, title: '19e Nuit de l\'Info', summary: 'Une nuit de plus pour coder ensemble jusqu\'au matin.', source: 'nuit', tags: ['nuit'] }),

  // ---------- Salle du 20e anniversaire, 2026 ----------
  real({ id: 'jo-hiver-2026', year: 2026, month: 2, title: 'Les Jeux d\'hiver de Milan-Cortina', summary: 'Les Alpes italiennes accueillent les Jeux olympiques et paralympiques d\'hiver.', source: 'https://olympics.com/fr/milano-cortina-2026', tags: ['culture'] }),
  real({ id: 'mondial-2026', year: 2026, month: 6, title: 'Une Coupe du monde à trois pays', summary: 'Le Canada, les États-Unis et le Mexique accueillent ensemble la Coupe du monde de football, avec 48 équipes.', source: 'https://www.fifa.com/', tags: ['culture'] }),
  real({ id: 'ozone-2026', figure: { type: 'rank', rank: 7, of: 48, label: 'plus grand en 48 ans' },  year: 2026, month: 9, title: 'Un grand trou, une guérison en cours', summary: 'Un vortex polaire puissant fait du trou de 2026 le 7e plus grand en 48 ans. La guérison à long terme reste engagée.', source: 'ozone2026', tags: ['climate'] }),
  real({ id: 'nuit-2026', year: 2026, month: 12, title: '20e Nuit de l\'Info', summary: 'Vingt éditions de code, de partage et de nuits blanches.', source: 'nuit', tags: ['nuit'] }),

  // ---------- Salle des Solutions, 2027–2035 ----------
  fiction({ id: 'code-frugal-2027', year: 2027, title: 'Le code frugal devient une habitude', problem: 'Les centres de données consomment une part croissante de l\'électricité.', solution: 'Des audits comme GreenSkill rendent la consommation visible. Les équipes suppriment les requêtes inutiles.', summary: 'Mesurer le poids du code avant de le livrer.', tags: ['tech', 'climate'] }),
  fiction({ id: 'reparation-2027', year: 2027, title: 'Réparer plutôt que remplacer', problem: 'Les appareils jetables s\'accumulent.', solution: 'Les indices de réparabilité deviennent contraignants. Pièces et notices sont publiques.', summary: 'Un droit à la réparation étendu à l\'électronique.', tags: ['tech', 'society'] }),
  fiction({ id: 'sodium-2028', year: 2028, title: 'Des batteries sans lithium', problem: 'Le lithium est rare et son extraction coûte cher en eau.', solution: 'Les batteries sodium-ion, moins denses mais abondantes, équipent le stockage fixe.', summary: 'Le sel remplace une partie du lithium.', tags: ['tech', 'climate'] }),
  fiction({ id: 'ia-proximite-2028', year: 2028, title: 'L\'IA de proximité', problem: 'Chaque requête envoyée au cloud consomme de l\'énergie et des données.', solution: 'Des modèles compressés tournent directement sur l\'appareil, hors ligne.', summary: 'Moins de serveurs, plus de vie privée.', tags: ['tech'] }),
  fiction({ id: 'reseaux-mailles-2029', year: 2029, title: 'Les réseaux de quartier', problem: 'Les coupures d\'électricité et de réseau se multiplient.', solution: 'Des réseaux maillés locaux, partagés entre voisins, tiennent quand le reste tombe.', summary: 'La résilience se construit à l\'échelle de la rue.', tags: ['tech', 'society'] }),
  fiction({ id: 'ecrans-modulaires-2029', year: 2029, title: 'La fin des écrans jetables', problem: 'Les déchets électroniques augmentent chaque année.', solution: 'Des écrans modulaires se démontent, se réparent et se louent.', summary: 'Un écran conçu pour être ouvert.', tags: ['tech'] }),
  projection({ id: 'ue-55-2030', figure: { type: 'target', percent: 55, reference: '1990', year: 2030 },  year: 2030, title: 'Objectif européen : −55 %', summary: 'La loi européenne sur le climat fixe une baisse nette d\'au moins 55 % des émissions par rapport à 1990.', source: 'euClimateLaw', basis: 'Objectif légal de l\'Union européenne. Une cible, pas un résultat.', tags: ['climate'] }),
  fiction({ id: 'villes-canopees-2030', year: 2030, title: 'Les villes-canopées', problem: 'Les vagues de chaleur rendent les villes invivables l\'été.', solution: 'Arbres, ombrières et sols perméables rafraîchissent les rues de plusieurs degrés.', summary: 'Planter de l\'ombre.', tags: ['climate', 'society'] }),
  fiction({ id: 'musee-positif-2031', year: 2031, title: 'Le musée qui produit son énergie', problem: 'Les bâtiments publics consomment beaucoup pour chauffer et éclairer.', solution: 'Toits solaires, isolation et récupération de chaleur : le musée produit plus qu\'il ne consomme.', summary: 'Un bâtiment à énergie positive.', tags: ['climate'] }),
  fiction({ id: 'photonique-2032', year: 2032, title: 'Calculer avec la lumière', problem: 'Les puces classiques chauffent et plafonnent.', solution: 'Des coprocesseurs photoniques prennent en charge une partie des calculs d\'IA.', summary: 'Des photons à la place d\'une partie des électrons.', tags: ['tech', 'science'] }),
  fiction({ id: 'carbone-2033', year: 2033, title: 'Des puits de carbone vérifiés', problem: 'Le CO₂ s\'accumule plus vite que les émissions ne baissent.', solution: 'Forêts, sols et capteurs industriels sont mesurés et contrôlés de façon indépendante.', summary: 'Retirer du carbone, et le prouver.', tags: ['climate', 'science'] }),
  fiction({ id: 'orbite-2034', year: 2034, title: 'Le ménage en orbite', problem: 'Les débris menacent les satellites utiles.', solution: 'Des missions de capture et de réparation prolongent la vie des satellites.', summary: 'Réparer l\'espace aussi.', tags: ['science', 'tech'] }),
  fiction({ id: 'reemploi-2035', year: 2035, title: 'L\'électronique en circuit court', problem: 'La plupart des métaux des appareils ne sont jamais récupérés.', solution: 'Des ateliers de réemploi et de recyclage local récupèrent cuivre, or et cobalt.', summary: 'Les métaux restent en circulation.', tags: ['tech', 'climate'] }),

  // ---------- Salle Horizon, 2036–2046 ----------
  fiction({ id: 'chaleur-fatale-2036', year: 2036, title: 'Les serveurs chauffent les villes', problem: 'Les centres de données rejettent leur chaleur dans l\'air.', solution: 'Leur chaleur alimente les réseaux de chauffage urbain.', summary: 'La chaleur perdue devient utile.', tags: ['tech', 'climate'] }),
  fiction({ id: 'eau-2037', year: 2037, title: 'L\'eau douce partagée', problem: 'Les sécheresses s\'allongent.', solution: 'Réutilisation des eaux usées, cultures sobres et réseaux qui détectent les fuites.', summary: 'Chaque litre compte, et se compte.', tags: ['climate', 'society'] }),
  fiction({ id: 'materiaux-2038', year: 2038, title: 'Des emballages qui retournent au sol', problem: 'Le plastique persiste pendant des siècles.', solution: 'Des matériaux compostables remplacent la plupart des emballages à usage unique.', summary: 'Un emballage qui disparaît.', tags: ['science', 'climate'] }),
  fiction({ id: 'fusion-2039', year: 2039, title: 'Une fusion reliée au réseau', problem: 'L\'électricité reste en partie carbonée.', solution: 'Un réacteur expérimental injecte pour la première fois de l\'électricité de fusion dans un réseau.', summary: 'Une expérience, pas encore une centrale.', tags: ['science'] }),
  projection({ id: 'ozone-monde-2040', figure: { type: 'recovery', year: 2040, region: 'Hors des pôles' },  year: 2040, title: 'L\'ozone retrouve son niveau de 1980', summary: 'Hors des pôles, la couche d\'ozone reviendrait aux valeurs de 1980 vers 2040.', source: 'wmoOzone2022', basis: 'Évaluation WMO/UNEP 2022, si le Protocole de Montréal est respecté.', tags: ['climate'] }),
  projection({ id: 'rechauffement-2041', figure: { type: 'temperature-range', low: 1.6, best: 2.0, high: 2.5, baseline: '1850–1900' },  year: 2041, title: 'Le réchauffement de 2041–2060', summary: 'Dans un scénario intermédiaire, +2,0 °C en moyenne sur 2041–2060 par rapport à 1850–1900, entre +1,6 et +2,5 °C.', source: 'ipccAr6', basis: 'GIEC AR6, scénario SSP2-4.5. Autre référence que les mesures NASA (1951–1980).', scenario: 'ssp245', range: [1.6, 2.5], tags: ['climate'] }),
  fiction({ id: 'ia-frugale-2041', year: 2041, title: 'Une IA petite et auditable', problem: 'Quelques modèles géants concentrent le calcul et l\'énergie.', solution: 'Des modèles spécialisés, sobres et ouverts à l\'audit, tournent localement.', summary: 'Plus petit, plus vérifiable.', tags: ['tech', 'society'] }),
  fiction({ id: 'medecine-2043', year: 2043, title: 'Des soins sur mesure', problem: 'Les traitements standard conviennent mal à beaucoup de patients.', solution: 'Des thérapies ajustées, avec des données de santé chiffrées et contrôlées par les patients.', summary: 'Soigner la personne, protéger ses données.', tags: ['science', 'society'] }),
  fiction({ id: 'oceans-2044', year: 2044, title: 'Des récifs reconstruits', problem: 'La surpêche et la chaleur blanchissent les récifs.', solution: 'Aires marines protégées et coraux replantés reconstituent des zones entières.', summary: 'La mer se repeuple là où on la laisse respirer.', tags: ['climate', 'science'] }),
  projection({ id: 'ozone-arctique-2045', figure: { type: 'recovery', year: 2045, region: 'Arctique' },  year: 2045, title: 'L\'Arctique retrouve son ozone', summary: 'Au-dessus de l\'Arctique, retour aux valeurs de 1980 vers 2045. L\'Antarctique suivrait vers 2066.', source: 'wmoOzone2022', basis: 'Évaluation WMO/UNEP 2022, si le Protocole de Montréal est respecté.', tags: ['climate'] }),
  fiction({ id: 'nexus-2046', year: 2046, title: 'NEXUS 0646', problem: 'Les souvenirs de vingt ans de réussites s\'effacent.', solution: 'Le musée fête ses quarante ans et une nouvelle génération prend la relève.', summary: 'Le musée est à vous.', tags: ['nuit', 'culture'] }),
];

export function entriesForYear(year: number): TimelineEntry[] {
  return TIMELINE.filter((e) => e.year === year);
}

export function entriesForRoom(roomId: RoomId): TimelineEntry[] {
  return TIMELINE.filter((e) => e.roomId === roomId);
}

/** Number of entries per year, for the timeline dots (1–3). */
export const ENTRY_COUNT: Record<number, number> = TIMELINE.reduce<Record<number, number>>((acc, e) => {
  acc[e.year] = (acc[e.year] ?? 0) + 1;
  return acc;
}, {});

export const KIND_LABEL: Record<EntryKind, string> = {
  real: 'Fait réel',
  projection: 'Projection',
  speculative: 'Fiction prospective',
};
