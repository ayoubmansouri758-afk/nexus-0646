import { Link } from 'react-router-dom';
import { useTimeline } from '../../stores/useTimeline';
import { useMuseum } from '../../stores/useMuseum';
import { ERA_CONFIG, getEra, roomLabel } from '../../scenes/eras';
import { entriesForYear, roomForYear, TIMELINE, type TimelineEntry } from '../../data/timeline';
import { ROOMS } from '../../data/rooms';
import { EntryPlaque } from './EntryPlaque';
import { ArtifactArt } from './ArtifactArt';
import { useArtInk } from '../../hooks/useEraPalette';

const TAG_ORDER = ['nuit', 'climate', 'science', 'society', 'tech', 'culture'] as const;
/** The panel shows three plaques at most: the Nuit first, then climate and science. */
function prioritise(list: TimelineEntry[]): TimelineEntry[] {
  const rank = (e: TimelineEntry) => Math.min(...e.tags.map((t) => TAG_ORDER.indexOf(t)));
  return [...list].sort((a, b) => rank(a) - rank(b) || (a.month ?? 0) - (b.month ?? 0));
}

/** The closest years that have entries, for empty years (e.g. 2042). */
function nearestYears(year: number): number[] {
  const years = [...new Set(TIMELINE.map((e) => e.year))];
  return years.sort((a, b) => Math.abs(a - year) - Math.abs(b - year) || a - b).slice(0, 2).sort((a, b) => a - b);
}

/**
 * The year panel: the museum's content for the selected year, always in the DOM
 * (the 3D corridor is decorative). Up to three plaques, the room, and the guided tour.
 */
export function YearPanel() {
  const year = useTimeline((s) => s.currentYear);
  const setYear = useTimeline((s) => s.setYear);
  const startTour = useMuseum((s) => s.startTour);
  const tourActive = useMuseum((s) => s.tour.active);
  const era = ERA_CONFIG[getEra(year)];
  const roomId = roomForYear(year);
  const room = ROOMS[roomId];
  const all = prioritise(entriesForYear(year));
  const entries = all.slice(0, 3);
  const ink = useArtInk(roomId === 'anniversaire' ? null : era.id);
  const more = all.length - entries.length;

  return (
    <section className="year-panel" aria-labelledby="museum-title" data-era={era.id}>
      <header className="year-panel__head">
        <p className="year-panel__era">
          <span className="year-panel__year">{year}</span>
          <span>{era.label} · {era.mood}</span>
        </p>
        <ArtifactArt id={room.artifacts[0]!.id} className="year-panel__emblem" style={ink} />
        <h2 id="museum-title" className="year-panel__title" tabIndex={-1}>
          {roomLabel(year)}
        </h2>
        <p className="year-panel__promise">{room.promise}</p>
      </header>

      <div className="year-panel__entries" aria-live="polite">
        {entries.length > 0 ? (
          entries.map((e) => <EntryPlaque key={e.id} entry={e} />)
        ) : (
          <div className="year-panel__empty">
            <p>Le catalogue n’a pas d’entrée pour {year}. Un musée garde un vide plutôt qu’un faux.</p>
            <p className="year-panel__near">
              {nearestYears(year).map((y) => (
                <button key={y} type="button" className="btn-etched" onClick={() => setYear(y)}>
                  Aller en {y}
                </button>
              ))}
            </p>
          </div>
        )}
        {more > 0 && (
          <p className="year-panel__more">
            {more === 1 ? 'Une autre entrée' : `${more} autres entrées`} de {year} dans la salle.
          </p>
        )}
      </div>

      <footer className="year-panel__actions">
        <Link to={`/salle/${roomId === 'anniversaire' ? '2026' : roomId}`} className="btn-brass">
          Visiter cette salle
        </Link>
        {!tourActive && (
          <button type="button" className="link-draw" onClick={startTour}>
            Visite guidée
          </button>
        )}
      </footer>
    </section>
  );
}
