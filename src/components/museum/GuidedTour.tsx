import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { TOUR } from '../../data/tour';
import { ROOMS } from '../../data/rooms';
import { useExperience } from '../../stores/useExperience';
import { useMuseum } from '../../stores/useMuseum';
import { useTimeline } from '../../stores/useTimeline';

function speak(text: string) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/[«»]/g, ''));
  u.lang = 'fr-FR';
  window.speechSynthesis.speak(u);
}

/**
 * The guided tour: six stops, a caption plaque, play/pause, previous/next, exit.
 * Never starts by itself. Auto-advances every 6 s; with reduced motion it waits for "Suivant".
 * Speech synthesis is off unless the visitor turns it on. Focus is never moved by the tour.
 */
export function GuidedTour() {
  const { active, index, paused } = useMuseum((s) => s.tour);
  const { stopTour, goToStop, setTourPaused } = useMuseum();
  const setYear = useTimeline((s) => s.setYear);
  const reduced = useExperience((s) => s.reducedMotion);
  const [voice, setVoice] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const stop = TOUR[index]!;
  const last = index === TOUR.length - 1;
  const autoAdvance = !reduced && !paused;

  // each stop moves the timeline (and so the camera)
  useEffect(() => {
    if (active) setYear(stop.year);
  }, [active, stop.year, setYear]);

  useEffect(() => {
    if (!active || !voice) return;
    const room = stop.roomId === 'atrium' ? null : ROOMS[stop.roomId];
    speak(room ? `${stop.caption} ${room.script}` : stop.caption);
  }, [active, voice, stop]);

  useEffect(() => {
    if (!active || !autoAdvance) return;
    const t = window.setTimeout(() => (last ? setTourPaused(true) : goToStop(index + 1)), stop.duration * 1000);
    return () => window.clearTimeout(t);
  }, [active, autoAdvance, index, last, stop.duration, goToStop, setTourPaused]);

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  if (!active) return null;

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight' && !last) goToStop(index + 1);
    else if (e.key === 'ArrowLeft' && index > 0) goToStop(index - 1);
    else if (e.key === 'Escape') stopTour();
    else return;
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <section ref={ref} className="tour glass-brass" aria-label="Visite guidée" onKeyDown={onKeyDown}>
      <div className="tour__progress" aria-hidden="true">
        {TOUR.map((s, i) => (
          <span key={s.id} className={i <= index ? 'is-done' : undefined} />
        ))}
      </div>
      <p className="tour__step">
        Étape {index + 1} sur {TOUR.length} · {stop.year}
      </p>
      <h2 className="tour__title">{stop.title}</h2>
      <p className="tour__caption" aria-live="polite">{stop.caption}</p>
      <div className="tour__controls">
        <button type="button" className="btn-etched" onClick={() => goToStop(index - 1)} disabled={index === 0}>
          Précédent
        </button>
        {!reduced && (
          <button type="button" className="btn-etched" aria-pressed={paused} onClick={() => setTourPaused(!paused)}>
            {paused ? 'Reprendre' : 'Pause'}
          </button>
        )}
        {last ? (
          <button type="button" className="btn-brass" onClick={stopTour}>Terminer la visite</button>
        ) : (
          <button type="button" className="btn-brass" onClick={() => goToStop(index + 1)}>Suivant</button>
        )}
        <button type="button" className="link-draw" onClick={stopTour}>Quitter</button>
      </div>
      <label className="switch tour__voice">
        <input type="checkbox" checked={voice} onChange={(e) => { setVoice(e.target.checked); if (!e.target.checked) window.speechSynthesis?.cancel(); }} />
        <span className="switch__ui" aria-hidden="true" />
        <span>Lire à voix haute</span>
      </label>
    </section>
  );
}
