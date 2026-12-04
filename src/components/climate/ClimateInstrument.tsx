import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useExperience } from '../../stores/useExperience';
import { useTimeline } from '../../stores/useTimeline';
import {
  OZONE_MAX,
  OZONE_MEAN,
  OZONE_MIN,
  SCENARIOS,
  SEA_LEVEL,
  TEMPERATURE,
  valueAt,
  type Scenario,
} from '../../data/climate';
import { SOURCES } from '../../data/sources';
import { frDecimal } from '../../lib/typo';
import { IconClose } from '../shell/Icons';
import { DataTable, OzoneChart, SeaLevelChart, TABLES, TemperatureChart } from './ClimateCharts';
import { CLIMATE_DETAILS_ID, ClimateNow } from './ClimateNow';
import '../../styles/climate.css';

type Tab = 'temperature' | 'ozone' | 'ocean';
const TABS: Array<{ id: Tab; label: string }> = [
  { id: 'temperature', label: 'Température' },
  { id: 'ozone', label: 'Ozone' },
  { id: 'ocean', label: 'Océan' },
];
const MIN = 2006;
const MAX = 2046;

/** What the shared year cursor reads for each tab. Measured, projected, or honestly absent. */
function readout(tab: Tab, year: number, scenario: Scenario): string {
  if (tab === 'temperature') {
    const p = valueAt(TEMPERATURE, year);
    if (p) return `${year} : +${frDecimal(p.value)} °C par rapport à 1951–1980 (mesure NASA).`;
    if (year > 2026) {
      const s = SCENARIOS.find((x) => x.id === scenario)!;
      return `${year} : projection GIEC ${s.code} pour 2041–2060, +${frDecimal(s.low, 1)} à +${frDecimal(s.high, 1)} °C par rapport à 1850–1900. Pas une prévision annuelle.`;
    }
    return `${year} : pas de mesure dans l’échantillon d’années du musée.`;
  }
  if (tab === 'ozone') {
    const mean = valueAt(OZONE_MEAN, year);
    const max = valueAt(OZONE_MAX, year);
    const min = valueAt(OZONE_MIN, year);
    if (mean) {
      return `${year} : aire moyenne ${frDecimal(mean.value, 1)} M km², maximum du jour ${max ? frDecimal(max.value, 1) : '—'} M km²${min ? `, ozone minimal ${min.value} DU` : ''}.`;
    }
    return `${year} : projection, la couche d’ozone continue de se reconstituer (retour aux valeurs de 1980 vers 2040 hors des pôles, 2045 en Arctique, 2066 en Antarctique).`;
  }
  if (year <= 2026) return `Mesure la plus récente : +${frDecimal(SEA_LEVEL.latest.value, 1)} mm depuis 1993 (${SEA_LEVEL.latest.date}).`;
  return `${year} : au rythme actuel de ${frDecimal(SEA_LEVEL.rate.value, 1)} mm par an, au moins +${Math.round(SEA_LEVEL.latest.value + (year - 2026) * SEA_LEVEL.rate.value)} mm. Calcul du musée, pas une projection publiée.`;
}

/** The sea-level counter runs once per session, never with reduced motion. */
function useCountOnce(target: number, active: boolean, reduced: boolean): number {
  const [v, setV] = useState(() => (reduced || sessionStorage.getItem('nexus0646:sea-count') ? target : 0));
  useEffect(() => {
    if (!active || reduced || sessionStorage.getItem('nexus0646:sea-count')) {
      setV(target);
      return;
    }
    sessionStorage.setItem('nexus0646:sea-count', '1');
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 1200);
      setV(target * (1 - Math.pow(1 - t, 3)));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, reduced, target]);
  return v;
}

/**
 * The Observatoire du climat: an instrument drawer (right on desktop, bottom on mobile).
 * Three tabs, one shared data cursor that does not change the museum's era,
 * three scenarios, a 2006 / 2026 / 2046 comparison, and "Et nous ?".
 */
export default function ClimateInstrument({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const ids = useId().replace(/:/g, '');
  const reduced = useExperience((s) => s.reducedMotion);
  const timelineYear = useTimeline((s) => s.currentYear);
  const [tab, setTab] = useState<Tab>('temperature');
  const [year, setYear] = useState(() => Math.min(MAX, Math.max(MIN, timelineYear)));
  const [scenario, setScenario] = useState<Scenario>('ssp245');
  const [expanded, setExpanded] = useState(false);
  const [live, setLive] = useState('');
  const sea = useCountOnce(SEA_LEVEL.latest.value, tab === 'ocean', reduced);
  useFocusTrap(ref, true, onClose);

  // The observatory follows the museum's timeline: the current year is the reading.
  useEffect(() => {
    setYear(Math.min(MAX, Math.max(MIN, timelineYear)));
  }, [timelineYear]);

  useEffect(() => titleRef.current?.focus(), []);
  // announce the readout, throttled
  useEffect(() => {
    const t = window.setTimeout(() => setLive(readout(tab, year, scenario)), 400);
    return () => window.clearTimeout(t);
  }, [tab, year, scenario]);

  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = TABS.findIndex((t) => t.id === tab);
    const next = e.key === 'ArrowRight' ? (i + 1) % TABS.length : e.key === 'ArrowLeft' ? (i + TABS.length - 1) % TABS.length : e.key === 'Home' ? 0 : e.key === 'End' ? TABS.length - 1 : -1;
    if (next < 0) return;
    e.preventDefault();
    setTab(TABS[next]!.id);
    document.getElementById(`${ids}-tab-${TABS[next]!.id}`)?.focus();
  };

  const onCursorKey = (e: KeyboardEvent<HTMLInputElement>) => {
    const step: Record<string, number> = { PageUp: 5, PageDown: -5 };
    if (e.key in step) {
      e.preventDefault();
      setYear((y) => Math.min(MAX, Math.max(MIN, y + step[e.key]!)));
    }
  };

  return createPortal(
    <div className="climate">
      <div className="climate__backdrop" onClick={onClose} aria-hidden="true" />
      <div ref={ref} className="climate__panel" role="dialog" aria-modal="true" aria-labelledby={`${ids}-title`} data-reduced={reduced || undefined}>
        <header className="climate__head">
          <div>
            <h2 id={`${ids}-title`} ref={titleRef} tabIndex={-1} className="climate__title">Observatoire du climat</h2>
            <p className="climate__subtitle">Ce que nous avons mesuré, ce que nous pourrions devenir.</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Fermer l’Observatoire du climat">
            <IconClose />
          </button>
        </header>

        <ClimateNow
          year={year}
          scenario={scenario}
          expanded={expanded}
          onToggle={() => setExpanded((v) => !v)}
          onYear={setYear}
        />

        {expanded && (
          <div id={CLIMATE_DETAILS_ID} className="climate__details">
        <div className="climate__tabs" role="tablist" aria-label="Mesures" onKeyDown={onTabKey}>
          {TABS.map((t) => (
            <button
              key={t.id}
              id={`${ids}-tab-${t.id}`}
              role="tab"
              type="button"
              aria-selected={tab === t.id}
              aria-controls={`${ids}-panel`}
              tabIndex={tab === t.id ? 0 : -1}
              className="climate__tab"
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <section id={`${ids}-panel`} role="tabpanel" aria-labelledby={`${ids}-tab-${tab}`} className="climate__body">
          {tab === 'temperature' && (
            <>
              <div className="climate__intro">
                <h3 className="climate__h">Température mondiale</h3>
                <p>Écart à la moyenne 1951–1980. 2006 : +0,64 °C. 2024 : +1,28 °C, année la plus chaude jamais mesurée. 2025 : +1,19 °C.</p>
                <p>À droite de la ligne dorée, les projections du GIEC pour 2041–2060, sur une autre référence (1850–1900). Elles ne sont pas des prévisions : elles dépendent de nos choix.</p>
              </div>
              <div className="climate__scenarios" role="radiogroup" aria-label="Scénario du GIEC">
                {SCENARIOS.map((s) => (
                  <label key={s.id} className={scenario === s.id ? 'scenario is-on' : 'scenario'}>
                    <input type="radio" name={`${ids}-scen`} value={s.id} checked={scenario === s.id} onChange={() => setScenario(s.id)} />
                    <svg viewBox="0 0 34 10" aria-hidden="true"><line x1="0" y1="5" x2="34" y2="5" strokeDasharray={s.dash} /></svg>
                    <span>{s.code} · {s.name}</span>
                  </label>
                ))}
              </div>
              <TemperatureChart year={year} scenario={scenario} />
              <DataTable caption="Température : mesures et projections" rows={TABLES.temperature()} />
              <p className="climate__caption">Les projections ne sont pas des prévisions. Elles dépendent des choix collectifs.</p>
            </>
          )}
          {tab === 'ozone' && (
            <>
              <div className="climate__intro">
                <h3 className="climate__h">Le trou dans la couche d’ozone</h3>
                <p>2006 : la plus grande aire moyenne jamais observée (26,6 millions de km²). 2026 : un vortex polaire puissant en fait le 7e plus grand en 48 ans, avec un pic de 27,1 millions de km² le 18 septembre.</p>
                <p>Le trou est en voie de guérison : retour aux valeurs de 1980 vers 2040 hors des pôles, 2045 au-dessus de l’Arctique, 2066 au-dessus de l’Antarctique. C’est l’effet d’un accord mondial, le Protocole de Montréal.</p>
              </div>
              <OzoneChart year={year} />
              <p className="climate__legend"><span className="legend__bar" /> aire moyenne du 7 septembre au 13 octobre · <span className="legend__dot" /> maximum d’un jour · <span className="legend__clock" /> retour aux valeurs de 1980 (projection)</p>
              <DataTable caption="Trou d’ozone, 2006–2026" rows={TABLES.ozone()} />
            </>
          )}
          {tab === 'ocean' && (
            <>
              <div className="climate__intro">
                <h3 className="climate__h">Le niveau de la mer</h3>
                <p className="climate__big">
                  <span>+{Math.round(sea)} mm</span> <small>depuis 1993</small>
                  <span className="chip">+{frDecimal(SEA_LEVEL.rate.value, 1)} mm/an</span>
                </p>
                <p>Mesure satellite de novembre 2026 : {frDecimal(SEA_LEVEL.latest.value, 1)} mm, à ± {frDecimal(SEA_LEVEL.latest.uncertainty, 0)} mm. Le rythme de hausse a plus que doublé en trente ans. Le niveau local varie selon les côtes.</p>
              </div>
              <SeaLevelChart year={Math.max(1993, year)} />
              <DataTable caption="Niveau de la mer depuis 1993" rows={TABLES.sea()} />
            </>
          )}
        </section>

        <div className="climate__cursor">
          <label htmlFor={`${ids}-year`} className="climate__cursor-label">
            Année des données : <strong>{year}</strong>
          </label>
          <input
            id={`${ids}-year`}
            type="range"
            min={MIN}
            max={MAX}
            step={1}
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            onKeyDown={onCursorKey}
            aria-valuetext={readout(tab, year, scenario)}
          />
          <p className="climate__cursor-note">Curseur de données : il ne change pas l’époque du musée.</p>
          <p className="climate__readout">{readout(tab, year, scenario)}</p>
          <p className="visually-hidden" aria-live="polite">{live}</p>
        </div>

        <table className="climate__strip">
          <caption className="visually-hidden">Comparaison 2006, 2026, 2046</caption>
          <thead>
            <tr><th scope="col">Année</th><th scope="col">Température</th><th scope="col">Trou d’ozone</th><th scope="col">Mer depuis 1993</th></tr>
          </thead>
          <tbody>
            <tr className={year === 2006 ? 'is-on' : undefined}><th scope="row">2006</th><td>+0,64 °C</td><td>26,6 M km² (moyenne, record)</td><td>non mesuré ici</td></tr>
            <tr className={year === 2026 ? 'is-on' : undefined}><th scope="row">2026</th><td>+1,19 °C (2025)</td><td>≈ 25 M km² (7e en 48 ans)</td><td>+115 mm</td></tr>
            <tr className={year === 2046 ? 'is-on' : undefined}>
              <th scope="row">2046 <span className="tag tag--projection">Projection</span></th>
              <td>+1,7 à +2,4 °C selon le scénario (2041–2060, vs 1850–1900)</td>
              <td>Antarctique : vers 2066</td>
              <td>≥ +{SEA_LEVEL.floor2046} mm (calcul du musée)</td>
            </tr>
          </tbody>
        </table>

        <footer className="climate__foot">
          <h3 className="climate__h">Et nous ?</h3>
          <p>Un site web aussi consomme. Mesurer, réduire, partager : c’est le travail de GreenSkill.</p>
          <Link to="/defi/greenskill" className="link-draw">Ouvrir le laboratoire GreenSkill</Link>
          <p className="climate__sources">
            Sources : <a href={SOURCES.gistemp.url} target="_blank" rel="noopener noreferrer">NASA GISTEMP</a>,{' '}
            <a href={SOURCES.ozoneAnnual.url} target="_blank" rel="noopener noreferrer">NASA Ozone Watch</a>,{' '}
            <a href={SOURCES.ozone2026.url} target="_blank" rel="noopener noreferrer">NASA/NOAA 2026</a>,{' '}
            <a href={SOURCES.wmoOzone2022.url} target="_blank" rel="noopener noreferrer">WMO/UNEP 2022</a>,{' '}
            <a href={SOURCES.ipccAr6.url} target="_blank" rel="noopener noreferrer">GIEC AR6</a>,{' '}
            <a href={SOURCES.seaLevelIndicator.url} target="_blank" rel="noopener noreferrer">NASA niveau de la mer</a>. Dernière consultation : décembre 2026.
          </p>
        </footer>
          </div>
        )}
      </div>
    </div>,
    document.getElementById('overlay-root') ?? document.body,
  );
}
