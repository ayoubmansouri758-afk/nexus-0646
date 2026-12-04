// Copy for the hero and the transcript of the 30-second transmission.
// French typography: narrow no-break space (U+202F) before ; ! ? and inside « »,
// no-break space (U+00A0) before :.

export const HERO = {
  kicker: 'Musée des réussites de l’Humanité · 2006 — 2046',
  eyebrow: 'Transmission · 2046',
  title: 'Le musée vous attend.',
  subtitle: '30 secondes. Un lien entre 2006 et 2046. Ensuite, le Détour.',
  quote: '« Vous n’avez pas rêvé 2046. Vous l’avez visité. »',
  primary: 'Démarrer le Détour',
  secondary: 'Explorer sans vidéo',
  meta: ['Vidéo 00:30', 'Sous-titres disponibles'],
  skip: 'Passer la transmission',
  ended: 'Transmission terminée.',
  cooldown: 'Le musée se stabilise. Relecture haute définition dans',
  cooldownWhy:
    'Pour économiser de l’énergie, la relecture HD est temporairement verrouillée. La version 360p reste disponible.',
  frugal: 'Revoir en qualité réduite (360p)',
  frugalTag: 'Mode frugal',
  full: 'Revoir en haute définition',
  enter: 'Entrer dans le musée',
  transcript: 'Lire la transcription',
  error: 'La transmission n’a pas pu être chargée.',
  continueWithout: 'Continuer sans vidéo',
  retry: 'Réessayer',
  saveData: 'Économiseur de données activé : la vidéo ne se charge qu’à votre demande.',
  televora: 'Ce film est aussi notre candidature au défi TELEVORA — 30 secondes pour convaincre.',
  playLabel: 'Lire la transmission de 2046',
} as const;

/** Same lines as public/media/nexus-0646-teaser.vtt and nexus-0646-transcript.md. */
export const TRANSCRIPT: Array<{ at: string; text: string }> = [
  { at: '00:00', text: 'Transmission 2046. Signal 0646. Le couloir du musée est encore dans le noir.' },
  { at: '00:03', text: 'Ici l’archive de 2046. Si vous recevez ce message, c’est que vous êtes revenu.' },
  { at: '00:08', text: 'Une aiguille de laiton remonte le temps. 2006 : vingt ans de mémoire commencent.' },
  { at: '00:14', text: '2026 : le présent, la 20e édition. Vos souvenirs de l’avenir s’effacent déjà.' },
  { at: '00:20', text: '2046 : vingt ans d’horizon. Construisez le musée avant qu’ils ne disparaissent.' },
  { at: '00:26', text: 'NEXUS 0646, Musée des réussites de l’Humanité. Démarrez le Détour.' },
];
