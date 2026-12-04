import { lazy, Suspense, useEffect, useRef } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { MuseumLobby } from '../components/museum/MuseumLobby';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useExperience } from '../stores/useExperience';
import { useMuseum } from '../stores/useMuseum';
import { useNexiTour } from '../stores/useNexiTour';
import { useTimeline } from '../stores/useTimeline';
import { clampYear, getEra, roomLabel } from '../scenes/eras';

export const ClimateInstrument = lazy(() => import('../components/climate/ClimateInstrument'));

export default function Museum() {
  const { year: yearParam } = useParams();
  const navigate = useNavigate();
  const year = useTimeline((s) => s.currentYear);
  const setYear = useTimeline((s) => s.setYear);
  const setEntered = useExperience((s) => s.setEntered);
  const markVisited = useMuseum((s) => s.markVisited);
  const first = useRef(true);
  const { search } = useLocation();
  const panel = new URLSearchParams(search).get('panneau');

  // a deep link with a year lands directly in the museum (useful for the jury).
  // While Nexi's tour is walking, the URL follows the timeline: never write it
  // back into the store, or the two effects fight and the year oscillates.
  useEffect(() => {
    setEntered(true);
    if (yearParam !== undefined && !useNexiTour.getState().active) {
      setYear(clampYear(Number(yearParam)));
    }
  }, [yearParam, setYear, setEntered]);

  // the URL follows the year with replace, so history is not flooded
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const t = window.setTimeout(() => {
      if (String(year) !== yearParam) navigate(`/musee/${year}${search}`, { replace: true });
    }, 150);
    return () => window.clearTimeout(t);
  }, [year, yearParam, navigate, search]);

  useEffect(() => markVisited(getEra(year)), [year, markVisited]);

  useDocumentTitle(`${roomLabel(year)} · ${year}`);
  const closePanel = () => navigate(`/musee/${year}`, { replace: true });
  return (
    <>
      <MuseumLobby />
      {panel === 'climat' && (
        <Suspense fallback={null}>
          <ClimateInstrument onClose={closePanel} />
        </Suspense>
      )}
    </>
  );
}
