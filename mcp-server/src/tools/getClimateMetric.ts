// Tool 2 — get_climate_metric (read).
// Observed years return an observation; future temperature years return an
// explicitly labelled IPCC projection and require a scenario. Missing sampled
// years return the nearest observation with a disclaimer, never a fake value.
// Ozone has no projection in the museum data: asking for a future year is an
// actionable error, not an invented curve.

import * as z from 'zod/v4';
import { ToolError } from '../errors.js';
import type { ClimateData, MuseumData, Point, ScenarioId } from '../types.js';

export const climateMetricSchema = z.object({
  metric: z.enum(['temperature', 'ozone_area', 'sea_level']),
  year: z.number().int().min(1993).max(2046),
  scenario: z.enum(['ssp126', 'ssp245', 'ssp585']).optional(),
});

export type ClimateMetricInput = z.input<typeof climateMetricSchema>;

export interface ClimateMetricOutput {
  metric: string;
  year: number;
  value: number;
  unit: string;
  kind: 'observed' | 'projection';
  low?: number;
  high?: number;
  baseline: string;
  source: string;
  disclaimer?: string;
}

function nearest(points: Point[], year: number): Point | undefined {
  let best: Point | undefined;
  let distance = Number.POSITIVE_INFINITY;
  for (const point of points) {
    const d = Math.abs(point.year - year);
    if (d < distance) {
      best = point;
      distance = d;
    }
  }
  return best;
}

function exact(points: Point[], year: number): Point | undefined {
  return points.find((point) => point.year === year);
}

function temperature(data: MuseumData, year: number, scenario: ScenarioId | undefined): ClimateMetricOutput {
  const climate: ClimateData = data.climate;
  const observed = exact(climate.temperature.points, year);

  if (year <= 2025) {
    if (observed) {
      return {
        metric: 'temperature',
        year,
        value: observed.value,
        unit: climate.temperature.unit,
        kind: 'observed',
        baseline: climate.temperature.baseline,
        source: climate.temperature.source,
      };
    }
    const fallback = nearest(climate.temperature.points, year);
    if (!fallback) {
      throw new ToolError('no_temperature_data', 'Aucune mesure de température dans le catalogue.');
    }
    return {
      metric: 'temperature',
      year: fallback.year,
      value: fallback.value,
      unit: climate.temperature.unit,
      kind: 'observed',
      baseline: climate.temperature.baseline,
      source: climate.temperature.source,
      disclaimer: `Pas de mesure annuelle pour ${year} ; la plus proche est ${fallback.year}.`,
    };
  }

  if (!scenario) {
    throw new ToolError(
      'scenario_required',
      'Pour une année future, précisez un scénario : ssp126, ssp245 ou ssp585.',
    );
  }
  const chosen = climate.projections.scenarios.find((entry) => entry.id === scenario);
  if (!chosen) {
    throw new ToolError('unknown_scenario', `Scénario inconnu : ${scenario}.`);
  }
  return {
    metric: 'temperature',
    year,
    value: chosen.best,
    unit: climate.temperature.unit,
    kind: 'projection',
    low: chosen.low,
    high: chosen.high,
    baseline: climate.projections.baseline,
    source: climate.projections.source,
    disclaimer: `Projection GIEC AR6 pour ${climate.projections.period} (${chosen.code}, ${chosen.name}), pas une valeur annuelle pour ${year}. Référence 1850–1900, différente des observations NASA.`,
  };
}

function ozone(data: MuseumData, year: number): ClimateMetricOutput {
  const climate = data.climate;
  const points = climate.ozone.maxArea;
  const observed = exact(points, year);
  if (!observed) {
    const first = points[0]?.year;
    const last = points.at(-1)?.year;
    throw new ToolError(
      'no_ozone_projection',
      `Le musée ne dispose que des observations ${first ?? 2006}–${last ?? 2026} de l’aire maximale du trou d’ozone. Aucune projection n’est exposée pour ${year}.`,
    );
  }
  return {
    metric: 'ozone_area',
    year,
    value: observed.value,
    unit: 'millions de km²',
    kind: 'observed',
    baseline: 'aire maximale annuelle du trou d’ozone antarctique (NASA Ozone Watch)',
    source: climate.ozone.source,
    disclaimer: 'Le trou d’ozone se referme, mais il n’est pas guéri.',
  };
}

function seaLevel(data: MuseumData, year: number): ClimateMetricOutput {
  const sea = data.climate.seaLevel;
  if (year <= 2026) {
    const output: ClimateMetricOutput = {
      metric: 'sea_level',
      year: 2026,
      value: sea.latest.value,
      unit: 'mm depuis 1993',
      kind: 'observed',
      baseline: 'niveau moyen des mers, altimétrie satellite (référence 1993)',
      source: sea.source,
    };
    if (year !== 2026) {
      output.disclaimer = `La dernière mesure disponible est ${sea.latest.date} (${sea.latest.value} mm) ; le musée n’expose pas de série annuelle complète.`;
    }
    return output;
  }

  const years = year - 2026;
  const floor = year === 2046 ? sea.floor2046 : Math.round(sea.latest.value + sea.rate.value * years);
  const accelerated = floor + Math.round(sea.rate.value * years);
  return {
    metric: 'sea_level',
    year,
    value: floor,
    unit: 'mm depuis 1993',
    kind: 'projection',
    low: floor,
    high: accelerated,
    baseline: 'niveau moyen des mers, altimétrie satellite (référence 1993)',
    source: sea.source,
    disclaimer: `Plancher linéaire du musée : +${sea.latest.value} mm en ${sea.latest.date}, +${sea.rate.value} mm/an. La hausse accélère, donc la valeur réelle pourrait être plus haute ; la fourchette haute suppose un doublement du rythme.`,
  };
}

/** Pure metric lookup used by the MCP tool and the tests. */
export function getClimateMetric(data: MuseumData, input: ClimateMetricInput): ClimateMetricOutput {
  switch (input.metric) {
    case 'temperature':
      return temperature(data, input.year, input.scenario);
    case 'ozone_area':
      return ozone(data, input.year);
    case 'sea_level':
      return seaLevel(data, input.year);
    default:
      throw new ToolError('unknown_metric', `Métrique inconnue : ${String(input.metric)}.`);
  }
}
