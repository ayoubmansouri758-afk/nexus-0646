// The climate instrument's data (Part 04, Appendix A). Static, typed, sourced: no network call.
// Two baselines live here and are never mixed on one axis without a visible note:
// - observed temperatures: NASA GISTEMP v4, anomaly vs 1951–1980;
// - projections: IPCC AR6 WG1, 2041–2060 mean vs 1850–1900.

import type { SourceId } from './sources';

export type Scenario = 'ssp126' | 'ssp245' | 'ssp585';

export interface DataPoint {
  year: number;
  value: number;
  low?: number;
  high?: number;
  kind: 'observed' | 'projection';
  sourceId: SourceId;
}

export interface ClimateSeries {
  id: 'temperature' | 'ozone-area' | 'ozone-mean' | 'ozone-min' | 'sea-level';
  label: string;
  unit: string;
  decimals: number;
  baseline: string;
  points: DataPoint[];
  note: string;
}

const T = (year: number, value: number): DataPoint => ({ year, value, kind: 'observed', sourceId: 'gistemp' });

/** NASA GISTEMP v4, annual mean anomaly vs 1951–1980. A sample of years (Appendix A); 2024 and 2025 checked on NASA's indicator page in December 2026. */
export const TEMPERATURE: ClimateSeries = {
  id: 'temperature',
  label: 'Température mondiale',
  unit: '°C',
  decimals: 2,
  baseline: 'moyenne 1951–1980',
  note: 'Échantillon d’années. 2024 : année la plus chaude jamais mesurée.',
  points: [T(2006, 0.64), T(2010, 0.72), T(2015, 0.93), T(2016, 1.01), T(2020, 1.02), T(2023, 1.17), T(2024, 1.28), T(2025, 1.19)],
};

export interface ScenarioInfo {
  id: Scenario;
  code: string;
  name: string;
  best: number;
  low: number;
  high: number;
  dash: string;
  marker: 'circle' | 'square' | 'triangle';
}

/** IPCC AR6 WG1 SPM, Table SPM.1: 2041–2060 vs 1850–1900, best estimate and very likely range. */
export const SCENARIOS: ScenarioInfo[] = [
  { id: 'ssp126', code: 'SSP1-2.6', name: 'sobriété', best: 1.7, low: 1.3, high: 2.2, dash: '2 4', marker: 'circle' },
  { id: 'ssp245', code: 'SSP2-4.5', name: 'transition', best: 2.0, low: 1.6, high: 2.5, dash: '6 4', marker: 'square' },
  { id: 'ssp585', code: 'SSP5-8.5', name: 'statu quo', best: 2.4, low: 1.9, high: 3.0, dash: '10 3 2 3', marker: 'triangle' },
];

const O = (year: number, value: number): DataPoint => ({ year, value, kind: 'observed', sourceId: 'ozoneAnnual' });

/** NASA Ozone Watch, maximum daily Antarctic ozone hole area (million km²). 2026: NASA/NOAA 2026 report (18 September). */
export const OZONE_MAX: ClimateSeries = {
  id: 'ozone-area',
  label: 'Trou d’ozone, aire maximale du jour',
  unit: 'M km²',
  decimals: 1,
  baseline: 'aire sous 220 DU',
  note: 'Record absolu d’un seul jour : 29,9 M km² le 9 septembre 2000.',
  points: [
    O(2006, 29.6), O(2007, 25.2), O(2008, 27.0), O(2009, 24.4), O(2010, 22.6), O(2011, 26.1), O(2012, 21.1),
    O(2013, 24.0), O(2014, 24.1), O(2015, 28.2), O(2016, 22.8), O(2017, 19.6), O(2018, 24.8), O(2019, 16.4),
    O(2020, 24.8), O(2021, 24.8), O(2022, 26.5), O(2023, 26.0), O(2024, 22.4), O(2025, 22.9),
    { year: 2026, value: 27.1, kind: 'observed', sourceId: 'ozone2026' },
  ],
};

/** NASA Ozone Watch, mean area 7 September–13 October: the measure used to rank the years. 2006 is the record. */
export const OZONE_MEAN: ClimateSeries = {
  id: 'ozone-mean',
  label: 'Trou d’ozone, aire moyenne du 7 septembre au 13 octobre',
  unit: 'M km²',
  decimals: 1,
  baseline: 'aire sous 220 DU',
  note: '2006 : plus grande aire moyenne jamais observée. 2026 : 7e plus grande en 48 ans (≈ 25 M km²).',
  points: [
    O(2006, 26.6), O(2007, 22.0), O(2008, 25.2), O(2009, 22.0), O(2010, 19.4), O(2011, 24.7), O(2012, 17.8),
    O(2013, 21.0), O(2014, 20.9), O(2015, 25.6), O(2016, 20.7), O(2017, 17.4), O(2018, 22.9), O(2019, 9.3),
    O(2020, 23.5), O(2021, 23.3), O(2022, 23.2), O(2023, 23.1), O(2024, 19.6), O(2025, 18.7),
    { year: 2026, value: 25, kind: 'observed', sourceId: 'ozone2026' },
  ],
};

/** NASA Ozone Watch, minimum daily ozone (Dobson units). Lower is deeper. */
export const OZONE_MIN: ClimateSeries = {
  id: 'ozone-min',
  label: 'Ozone minimal du jour',
  unit: 'DU',
  decimals: 0,
  baseline: 'unités Dobson',
  note: '2006 : 84 DU le 8 octobre. Le plus bas jamais mesuré : 73 DU en 1994.',
  points: [
    O(2006, 84), O(2007, 108), O(2008, 101), O(2009, 97), O(2010, 119), O(2011, 95), O(2012, 124), O(2013, 116),
    O(2014, 114), O(2015, 101), O(2016, 111), O(2017, 131), O(2018, 102), O(2019, 142), O(2020, 94), O(2021, 92),
    O(2022, 97), O(2023, 99), O(2024, 107), O(2025, 127),
  ],
};

/** WMO/UNEP 2022: return of total ozone to 1980 values (projection). */
export const OZONE_RECOVERY = [
  { region: 'Hors des pôles', year: 2040 },
  { region: 'Arctique', year: 2045 },
  { region: 'Antarctique', year: 2066 },
] as const;

/** NASA satellite altimetry, global mean sea level since 1993 (mm). */
export const SEA_LEVEL = {
  latest: { value: 115.1, uncertainty: 4.0, date: 'novembre 2026', sourceId: 'seaLevelIndicator' as SourceId },
  /** Long-term rate since the early 1990s (NASA JPL, 2026). */
  rate: { value: 4.4, unit: 'mm/an', sourceId: 'seaLevel2025' as SourceId },
  /** The rate of rise has more than doubled in three decades. */
  acceleration: { factor: 2, sourceId: 'seaLevelRate' as SourceId },
  /** Museum arithmetic, not a published projection: latest value + 20 years at today's rate. The rise accelerates, so this is a floor. */
  floor2046: Math.round(115.1 + 20 * 4.4),
};

export const ALL_SERIES = [TEMPERATURE, OZONE_MAX, OZONE_MEAN, OZONE_MIN];

/** Value of a series in a year, or null when the year is not measured (honest gaps, no interpolation). */
export function valueAt(series: ClimateSeries, year: number): DataPoint | null {
  return series.points.find((p) => p.year === year) ?? null;
}

/** The AR6 values describe the 2041–2060 mean: the chart draws them as bands over 2041–2046 only. */
export const PROJECTION_PERIOD = { from: 2041, to: 2060 } as const;
