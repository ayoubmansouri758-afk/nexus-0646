// Exports the museum's TypeScript data (src/data) to:
//   - supabase/seed.sql   : INSERT batches (≤ 100 rows each) for the foundation schema;
//   - data/museum.json    : the same content as one JSON file for Nexi, the MCP server and any LLM.
// Usage: npm run data:export   (runs with tsx; no network, no database connection)
// The TS files stay the source of truth for the site, which works offline without Supabase.

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SOURCES, isSourceId } from '../src/data/sources';
import { TIMELINE } from '../src/data/timeline';
import { ROOMS, ROOM_ORDER, EDITIONS, NUMBERS } from '../src/data/rooms';
import { ERA_CONFIG } from '../src/scenes/eras';
import { OZONE_MAX, OZONE_MEAN, OZONE_MIN, OZONE_RECOVERY, SCENARIOS, SEA_LEVEL, TEMPERATURE } from '../src/data/climate';
import { CHALLENGES } from '../src/data/challenges';
import { TOUR } from '../src/data/tour';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// ---------- SQL helpers ----------
const q = (v: unknown): string => {
  if (v === null || v === undefined) return 'null';
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : 'null';
  if (typeof v === 'boolean') return v ? 'true' : 'false';
  if (Array.isArray(v)) return v.length ? `array[${v.map(q).join(', ')}]::text[]` : `'{}'::text[]`;
  if (typeof v === 'object') return `${q(JSON.stringify(v))}::jsonb`;
  return `'${String(v).replace(/'/g, "''")}'`;
};

function inserts(table: string, cols: string[], rows: unknown[][]): string {
  const out: string[] = [];
  for (let i = 0; i < rows.length; i += 100) {
    const chunk = rows.slice(i, i + 100);
    out.push(
      `insert into public.${table} (${cols.join(', ')}) values\n` +
        chunk.map((r) => `  (${r.map(q).join(', ')})`).join(',\n') +
        `\non conflict do nothing;`,
    );
  }
  return out.join('\n\n');
}

const NATURE = { real: 'reel', projection: 'projection', speculative: 'prospective' } as const;
const TAG_FR: Record<string, string> = { tech: 'technologie', climate: 'climat', society: 'société', science: 'science', culture: 'culture', nuit: 'nuit de l’info' };

// ---------- rows ----------
const sources = Object.entries(SOURCES).map(([id, s]) => [id, s.label, s.url, s.accessed]);

const eres = Object.values(ERA_CONFIG).map((e) => [e.id, e.label, e.years[0], e.years[1], e.mood, e.palette, e.paletteLight]);

const salles = ROOM_ORDER.map((id, i) => {
  const r = ROOMS[id];
  return [r.id, r.name, r.years[0], r.years[1], r.promise, r.curatorial, r.script, r.accessibility, r.speculative, i + 1];
});

const objets = ROOM_ORDER.flatMap((id) => ROOMS[id].artifacts.map((a, i) => [a.id, id, a.name, a.description, a.material, i + 1]));

const donnees = TIMELINE.map((e) => {
  const sourceId = e.source && isSourceId(e.source) ? e.source : null;
  const sourceUrl = e.source && !isSourceId(e.source) ? e.source : null;
  const date = e.month ? `${e.year}-${String(e.month).padStart(2, '0')}-01` : null;
  return [
    e.id, e.title, e.summary, TAG_FR[e.tags[0]!] ?? e.tags[0], date, e.year,
    NATURE[e.kind], e.month ?? null, e.era, e.roomId, e.tags, sourceId, sourceUrl,
    e.basis ?? null, e.scenario ?? null, e.range?.[0] ?? null, e.range?.[1] ?? null,
    e.problem ?? null, e.solution ?? null, e.figure ?? null, 'musee',
  ];
});

const mesures = [TEMPERATURE, OZONE_MAX, OZONE_MEAN, OZONE_MIN].flatMap((s) =>
  s.points.map((p) => [s.id, p.year, p.value, s.unit, s.baseline, p.kind === 'observed' ? 'observe' : 'projection', p.sourceId]),
);
mesures.push(['sea-level', 2026, SEA_LEVEL.latest.value, 'mm', 'depuis 1993 (altimétrie satellite)', 'observe', SEA_LEVEL.latest.sourceId]);

const scenarios = SCENARIOS.map((s) => [s.id, s.code, s.name, s.best, s.low, s.high, 'ipccAr6']);

// ---------- seed.sql ----------
const seed = [
  '-- Généré par scripts/export-data.ts depuis src/data. Ne pas modifier à la main : relancer npm run data:export.',
  `-- ${TIMELINE.length} données datées, ${objets.length} objets, ${salles.length} salles, ${mesures.length} mesures.`,
  '',
  inserts('sources', ['id', 'libelle', 'url', 'consulte'], sources),
  inserts('eres', ['id', 'libelle', 'annee_debut', 'annee_fin', 'ambiance', 'palette', 'palette_jour'], eres),
  inserts('salles', ['id', 'nom', 'annee_debut', 'annee_fin', 'promesse', 'texte', 'script_visite', 'accessibilite', 'prospective', 'ordre'], salles),
  inserts('objets', ['id', 'salle_id', 'nom', 'description', 'matiere', 'ordre'], objets),
  inserts(
    'donnees',
    ['slug', 'titre', 'description', 'categorie', 'date_donnee', 'annee', 'nature', 'mois', 'ere_id', 'salle_id', 'tags', 'source_id', 'source_url', 'fondement', 'scenario', 'borne_basse', 'borne_haute', 'probleme', 'solution', 'figure', 'origine'],
    donnees,
  ),
  inserts('mesures_climat', ['serie', 'annee', 'valeur', 'unite', 'reference', 'nature', 'source_id'], mesures),
  inserts('scenarios_climat', ['id', 'code', 'nom', 'meilleure', 'basse', 'haute', 'source_id'], scenarios),
  '',
  '-- Vérification : nombre de données par année',
  'select * from public.donnees_par_annee;',
  '',
].join('\n\n');

// ---------- museum.json (for the AI) ----------
const museum = {
  version: 1,
  generated: new Date().toISOString().slice(0, 10),
  rules: [
    'Réponds uniquement à partir de ce fichier. Si la réponse n’y est pas, dis que tu ne sais pas.',
    'Un élément "reel" est un fait sourcé : cite sa source. Une "projection" dépend d’un scénario : donne son fondement. Une "prospective" est une fiction du musée : dis-le.',
    'Températures observées : écart à la moyenne 1951–1980 (NASA). Projections : écart à 1850–1900 (GIEC). Ne mélange jamais les deux.',
    'Le trou d’ozone est en voie de guérison, pas guéri.',
    'Pas de données personnelles, pas de conseil médical, juridique ou financier.',
  ],
  sources: SOURCES,
  eras: Object.values(ERA_CONFIG).map(({ id, label, years, mood }) => ({ id, label, years, mood })),
  rooms: ROOM_ORDER.map((id) => {
    const r = ROOMS[id];
    return { id: r.id, name: r.name, years: r.years, promise: r.promise, text: r.curatorial, speculative: r.speculative, artifacts: r.artifacts.map(({ id: aid, name, description }) => ({ id: aid, name, description })), accessibility: r.accessibility };
  }),
  events: TIMELINE.map((e) => ({
    id: e.id, year: e.year, month: e.month, title: e.title, summary: e.summary, nature: NATURE[e.kind], room: e.roomId, era: e.era, tags: e.tags,
    source: e.source ? (isSourceId(e.source) ? SOURCES[e.source].url : e.source) : undefined,
    basis: e.basis, problem: e.problem, solution: e.solution, figure: e.figure,
  })),
  climate: {
    temperature: { baseline: TEMPERATURE.baseline, unit: TEMPERATURE.unit, points: TEMPERATURE.points.map(({ year, value }) => ({ year, value })), source: SOURCES.gistemp.url },
    projections: { period: '2041–2060', baseline: '1850–1900', scenarios: SCENARIOS.map(({ id, code, name, best, low, high }) => ({ id, code, name, best, low, high })), source: SOURCES.ipccAr6.url },
    ozone: {
      maxArea: OZONE_MAX.points.map(({ year, value }) => ({ year, value })),
      meanArea: OZONE_MEAN.points.map(({ year, value }) => ({ year, value })),
      minOzone: OZONE_MIN.points.map(({ year, value }) => ({ year, value })),
      recovery: OZONE_RECOVERY,
      source: SOURCES.ozoneAnnual.url,
    },
    seaLevel: { ...SEA_LEVEL, source: SOURCES.seaLevelIndicator.url },
  },
  anniversary: { editions: EDITIONS, numbers: NUMBERS },
  challenges: Object.values(CHALLENGES),
  tour: TOUR,
};

mkdirSync(resolve(root, 'data'), { recursive: true });
writeFileSync(resolve(root, 'supabase/seed.sql'), seed);
writeFileSync(resolve(root, 'data/museum.json'), JSON.stringify(museum, null, 2) + '\n');
console.log(`seed.sql: ${donnees.length} données, ${objets.length} objets, ${mesures.length} mesures · museum.json écrit`);
