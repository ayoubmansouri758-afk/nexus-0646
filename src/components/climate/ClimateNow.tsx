import { roomLabel } from '../../scenes/eras';
import {
  OZONE_MEAN,
  SCENARIOS,
  SEA_LEVEL,
  TEMPERATURE,
  type ClimateSeries,
  type DataPoint,
  type Scenario,
} from '../../data/climate';
import { frDecimal } from '../../lib/typo';

type Mood = 'hot' | 'mild' | 'future';

export const CLIMATE_DETAILS_ID = 'climate-details';

interface Props {
  year: number;
  scenario: Scenario;
  expanded: boolean;
  onToggle: () => void;
  onYear: (year: number) => void;
}

/** Last measured point at or before the year: the card never invents a value. */
function nearest(series: ClimateSeries, year: number): DataPoint | null {
  let found: DataPoint | null = null;
  for (const point of series.points) {
    if (point.year <= year) found = point;
  }
  return found;
}

function Pin() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="weather-card__pin">
      <path
        d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="12" cy="10" r="2.6" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function Chevron({ up }: { up: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={up ? 'weather-card__chevron is-up' : 'weather-card__chevron'}>
      <path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Soft weather glyph in the language of the reference cards. */
function ClimateGlyph({ mood }: { mood: Mood }) {
  if (mood === 'future') {
    return (
      <svg viewBox="0 0 130 96" className="weather-card__glyph" aria-hidden="true">
        <path
          d="M78 20a30 30 0 1 0 22 48 26 26 0 1 1-22-48Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        <g fill="currentColor">
          <path d="m30 16 3.2 8.4 8.4 3.2-8.4 3.2L30 39.2l-3.2-8.4-8.4-3.2 8.4-3.2Z" />
          <path d="m48 46 2.2 5.8 5.8 2.2-5.8 2.2L48 62l-2.2-5.8-5.8-2.2 5.8-2.2Z" />
          <path d="m20 52 1.8 4.6 4.6 1.8-4.6 1.8L20 64.8l-1.8-4.6-4.6-1.8 4.6-1.8Z" />
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 130 96" className="weather-card__glyph" aria-hidden="true">
      <circle cx="82" cy="36" r="24" fill="#ffcf5c" />
      <circle cx="82" cy="36" r="29" fill="none" stroke="#f2b53c" strokeWidth="4" />
      {mood === 'hot' ? (
        <g fill="#fff">
          <circle cx="69" cy="55" r="13" />
          <circle cx="88" cy="58" r="10" />
          <circle cx="102" cy="59" r="7" />
          <rect x="67" y="66" width="36" height="8" rx="4" />
        </g>
      ) : (
        <g fill="#fff">
          <circle cx="59" cy="55" r="11" />
          <circle cx="76" cy="50" r="14" />
          <circle cx="94" cy="56" r="9" />
          <rect x="54" y="60" width="45" height="9" rx="4.5" />
        </g>
      )}
    </svg>
  );
}

/**
 * The first screen of the Observatoire: two glass cards that read the museum's
 * current year, in the visual language of a weather widget. The full instrument
 * unfolds below on demand.
 */
export function ClimateNow({ year, scenario, expanded, onToggle, onYear }: Props) {
  const future = year > 2026;
  const info = SCENARIOS.find((s) => s.id === scenario)!;
  const temp = future ? null : nearest(TEMPERATURE, year);
  const ozone = future ? null : nearest(OZONE_MEAN, year);
  const value = future ? info.best : (temp?.value ?? 0);
  const mood: Mood = future ? 'future' : value >= 1.15 ? 'hot' : 'mild';
  const sea = year <= 2026 ? SEA_LEVEL.latest.value : SEA_LEVEL.latest.value + (year - 2026) * SEA_LEVEL.rate.value;

  return (
    <section className="climate-now" aria-label={`Conditions climatiques en ${year}`}>
      <div className="climate-now__grid">
        <article className="weather-card weather-card--hero">
          <div className="weather-card__top">
            <span className="weather-card__place">
              <Pin />
              Terre · {roomLabel(year)}
            </span>
            <span className="weather-card__year">{year}</span>
          </div>
          <ClimateGlyph mood={mood} />
          <p className="weather-card__temp">
            {value >= 0 ? '+' : ''}
            {frDecimal(value, 2)}
            <span>°C</span>
          </p>
          <p className="weather-card__caption">
            {future
              ? `Projection ${info.code} pour 2041–2060, +${frDecimal(info.low, 1)} à +${frDecimal(info.high, 1)} °C.`
              : (temp?.year ?? year) === year
                ? `Écart à la moyenne 1951–1980 · mesure NASA ${year}.`
                : `Dernière mesure disponible : ${temp?.year ?? year} · écart à 1951–1980.`}
          </p>
          <div className="weather-card__meta">
            <span>{future ? 'Projection GIEC' : 'Mesure NASA'}</span>
            <span>{future ? 'référence 1850–1900' : TEMPERATURE.baseline}</span>
          </div>
        </article>

        <article className="weather-card weather-card--stats">
          <p className="weather-card__kicker">{future ? 'Le climat qui vient' : 'Relevé de l’année'}</p>
          <ul className="weather-rows">
            <li className="weather-row">
              <span>Ozone · aire moyenne</span>
              <strong>{ozone ? `${frDecimal(ozone.value, 1)} M km²` : 'rétablissement'}</strong>
            </li>
            <li className="weather-row">
              <span>Mer depuis 1993</span>
              <strong>+{Math.round(sea)} mm</strong>
            </li>
            <li className="weather-row">
              <span>{future ? 'Scénario' : 'Température'}</span>
              <strong>{future ? info.code : `${frDecimal(temp?.value ?? 0, 2)} °C`}</strong>
            </li>
          </ul>

          <div className="weather-card__years" role="group" aria-label="Années de comparaison">
            {[2006, 2026, 2046].map((y) => (
              <button
                key={y}
                type="button"
                className={y === year ? 'is-on' : undefined}
                aria-pressed={y === year}
                onClick={() => onYear(y)}
              >
                {y}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="weather-card__expand"
            aria-expanded={expanded}
            aria-controls={CLIMATE_DETAILS_ID}
            onClick={onToggle}
          >
            {expanded ? 'Réduire l’observatoire' : 'Déployer l’observatoire'}
            <Chevron up={expanded} />
          </button>
        </article>
      </div>
    </section>
  );
}
