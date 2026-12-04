import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { buildTour, yearComment } from '../../nexi/tour';
import { useExperience } from '../../stores/useExperience';
import { useNexiTour } from '../../stores/useNexiTour';
import { useTimeline } from '../../stores/useTimeline';

const MOVE_MS = 320;
const ARRIVAL_MS = 1200;
const COMMENT_LINGER_MS = 7000;

/**
 * Runs Nexi's auto-tour. Mounted only inside the museum shell.
 * The museum URL is allowed to follow the year; this effect deliberately does
 * not depend on the pathname, or each URL rewrite would restart the walk.
 */
export function NexiTour() {
  const active = useNexiTour((s) => s.active);
  const from = useNexiTour((s) => s.from);
  const target = useNexiTour((s) => s.target);
  const update = useNexiTour((s) => s.update);
  const end = useNexiTour((s) => s.end);
  const clearComment = useNexiTour((s) => s.clearComment);

  const setYear = useTimeline((s) => s.setYear);
  const reducedMotion = useExperience((s) => s.reducedMotion);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const pathnameRef = useRef(pathname);
  // `useNavigate` gets a new identity after every navigation. Keeping it in a
  // ref stops the URL rewrite from restarting the walk on every step.
  const navigateRef = useRef(navigate);

  useEffect(() => {
    navigateRef.current = navigate;
  }, [navigate]);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    if (!active) return;

    if (!pathnameRef.current.startsWith('/musee')) {
      navigateRef.current(`/musee/${from}`, { replace: true });
    }

    let cancelled = false;
    const timers: number[] = [];

    const finish = () => {
      navigateRef.current(`/musee/${target}`, { replace: true });
      end();
      timers.push(window.setTimeout(clearComment, COMMENT_LINGER_MS));
    };

    if (reducedMotion) {
      setYear(target);
      update(target, yearComment(target));
      timers.push(window.setTimeout(() => { if (!cancelled) finish(); }, ARRIVAL_MS));
      return () => {
        cancelled = true;
        timers.forEach((t) => window.clearTimeout(t));
      };
    }

    const steps = buildTour(from, target);
    let index = 0;

    const tick = () => {
      if (cancelled) return;
      const step = steps[index++];
      if (!step) {
        finish();
        return;
      }
      setYear(step.year);
      update(step.year, step.comment);
      timers.push(window.setTimeout(tick, step.kind === 'arrival' ? ARRIVAL_MS : MOVE_MS));
    };

    timers.push(window.setTimeout(tick, 500));

    return () => {
      cancelled = true;
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [active, from, target, reducedMotion, setYear, update, end, clearComment]);

  return null;
}
