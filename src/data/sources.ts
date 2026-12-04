// Every source the museum cites, in one registry (Appendix A).
// Timeline entries reference these ids or carry a direct URL.
// "accessed" is the month the figure or page was last checked.

export interface Source {
  label: string;
  url: string;
  accessed: string;
}

export const SOURCES = {
  gistemp: {
    label: 'NASA GISS — GISTEMP v4, indicateur de température globale',
    url: 'https://science.nasa.gov/earth/explore/earth-indicators/global-temperature/',
    accessed: '2026-12',
  },
  gistempData: {
    label: 'NASA GISS — GISTEMP v4 (données)',
    url: 'https://data.giss.nasa.gov/gistemp/',
    accessed: '2026-12',
  },
  ipccAr6: {
    label: 'GIEC AR6, Groupe I, Résumé pour les décideurs (2021)',
    url: 'https://www.ipcc.ch/report/ar6/wg1/',
    accessed: '2026-12',
  },
  ipccSr15: {
    label: 'GIEC, rapport spécial Réchauffement de 1,5 °C (2018)',
    url: 'https://www.ipcc.ch/sr15/',
    accessed: '2026-12',
  },
  ozone2026: {
    label: 'NASA et NOAA — Le trou d’ozone antarctique en 2026',
    url: 'https://science.nasa.gov/earth/2026-ozone-hole/',
    accessed: '2026-12',
  },
  ozone2025: {
    label: 'NASA et NOAA — Le trou d’ozone 2025, 5e plus petit depuis 1992',
    url: 'https://science.nasa.gov/solar-system/nasa-noaa-rank-2025-ozone-hole-as-5th-smallest-since-1992',
    accessed: '2026-12',
  },
  ozoneWatch: {
    label: 'NASA Ozone Watch',
    url: 'https://ozonewatch.gsfc.nasa.gov/',
    accessed: '2026-12',
  },
  wmoOzone2022: {
    label: 'WMO/UNEP — Scientific Assessment of Ozone Depletion: 2022',
    url: 'https://csl.noaa.gov/assessments/ozone/2022/',
    accessed: '2026-12',
  },
  ozoneAnnual: {
    label: 'NASA Ozone Watch — Annual Records (aire maximale, ozone minimal, moyenne 7 sept.–13 oct.)',
    url: 'https://ozonewatch.gsfc.nasa.gov/statistics/annual_data.html',
    accessed: '2026-12',
  },
  seaLevelIndicator: {
    label: 'NASA — Indicateur Niveau de la mer (dernière mesure : novembre 2026)',
    url: 'https://science.nasa.gov/earth/explore/earth-indicators/sea-leve',
    accessed: '2026-12',
  },
  seaLevel2025: {
    label: 'NASA JPL — La Niña a limité la hausse du niveau de la mer en 2025',
    url: 'https://www.jpl.nasa.gov/news/nasa-analysis-shows-la-nina-limited-sea-level-rise-in-2025/',
    accessed: '2026-12',
  },
  seaLevel: {
    label: 'NASA — Niveau moyen des océans depuis 1993 (altimétrie satellite)',
    url: 'https://sealevel.nasa.gov/understanding-sea-level/key-indicators/global-mean-sea-level/',
    accessed: '2026-12',
  },
  seaLevelRate: {
    label: 'NASA Earthdata — Le rythme de hausse du niveau marin a doublé en trente ans',
    url: 'https://www.earthdata.nasa.gov/learn/data-in-action/rate-global-sea-level-rise-doubled-during-past-three-decades',
    accessed: '2026-12',
  },
  paris: {
    label: 'CCNUCC — L’Accord de Paris',
    url: 'https://unfccc.int/process-and-meetings/the-paris-agreement',
    accessed: '2026-12',
  },
  euClimateLaw: {
    label: 'Commission européenne — Loi européenne sur le climat',
    url: 'https://climate.ec.europa.eu/eu-action/european-climate-law_fr',
    accessed: '2026-12',
  },
  nuit: {
    label: 'La Nuit de l’Info (site officiel)',
    url: 'https://www.nuitdelinfo.com',
    accessed: '2026-12',
  },
  nuitHistory: {
    label: 'Société informatique de France, 1024 n° 15 (2020) — La Nuit de l’info',
    url: 'https://www.societe-informatique-de-france.fr/wp-content/uploads/2020/04/1024_15_2020_107.pdf',
    accessed: '2026-12',
  },
} as const satisfies Record<string, Source>;

export type SourceId = keyof typeof SOURCES;

export function isSourceId(v: string): v is SourceId {
  return v in SOURCES;
}

/** A source reference is either a registry id or a direct https URL. */
export function resolveSource(ref: string): { label: string; url: string } {
  if (isSourceId(ref)) return SOURCES[ref];
  return { label: new URL(ref).hostname.replace(/^www\./, ''), url: ref };
}
