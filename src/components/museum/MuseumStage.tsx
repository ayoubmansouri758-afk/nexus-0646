import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { useLowPower } from '../../hooks/useLowPower';
import { useWebGL } from '../../hooks/useWebGL';
import { useExperience } from '../../stores/useExperience';
import { useMuseum } from '../../stores/useMuseum';
import { useToast } from '../../stores/useToast';
import { Gallery2D } from './Gallery2D';

const MuseumScene = lazy(() => import('./MuseumScene'));

/** If the 3D chunk or the GPU fails, the visitor lands in the 2D gallery instead of an error page. */
class SceneBoundary extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? <Gallery2D /> : this.props.children;
  }
}

/** Pauses the render loop when the tab is hidden, an overlay is open or the Détour plays. */
function useSceneActive(): boolean {
  const { pathname, search } = useLocation();
  const detour = useMuseum((s) => s.detour);
  const [visible, setVisible] = useState(() => document.visibilityState === 'visible');
  useEffect(() => {
    const on = () => setVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, []);
  return visible && !detour && pathname.startsWith('/musee') && !search.includes('panneau=');
}

/**
 * The museum's backdrop: the 3D corridor when the device can carry it, the 2D gallery otherwise.
 * The 3D canvas is decorative; the content is in the YearPanel next to it.
 */
export function MuseumStage() {
  const webgl = useWebGL();
  const { quality } = useLowPower();
  const reducedMotion = useExperience((s) => s.reducedMotion);
  const mode = useMuseum((s) => s.mode);
  const degraded = useMuseum((s) => s.degraded);
  const setDegraded = useMuseum((s) => s.setDegraded);
  const push = useToast((s) => s.push);
  const active = useSceneActive();

  const use2d = !webgl || quality === '2d' || mode === '2d' || degraded === '2d';
  const q = quality === '2d' ? 'low' : degraded === 'medium' && quality === 'high' ? 'medium' : quality;

  useEffect(() => {
    if (degraded === 'medium') push('Qualité réduite pour garder le musée fluide.');
    if (degraded === '2d') push('Passage en galerie 2D : l’appareil peine à afficher la 3D.');
  }, [degraded, push]);

  return (
    <div
      className="museum-stage"
      role="img"
      aria-label={use2d ? 'Galerie 2D du musée. Utilisez la frise pour changer d’année.' : 'Musée 3D. Utilisez la frise pour changer d’année.'}
      data-mode={use2d ? '2d' : '3d'}
    >
      {use2d ? (
        <Gallery2D />
      ) : (
        <SceneBoundary onFail={() => setDegraded('2d')}>
          <Suspense fallback={<Gallery2D />}>
            <MuseumScene quality={q} reducedMotion={reducedMotion} active={active} />
          </Suspense>
        </SceneBoundary>
      )}
    </div>
  );
}

/** HUD-level switch between the 3D corridor and the 2D gallery (always available, Part 03 §8). */
export function StageModeSwitch() {
  const webgl = useWebGL();
  const mode = useMuseum((s) => s.mode);
  const degraded = useMuseum((s) => s.degraded);
  const setMode = useMuseum((s) => s.setMode);
  const is2d = mode === '2d' || degraded === '2d';
  if (!webgl) return null;
  return (
    <button type="button" className="stage-switch" aria-pressed={is2d} onClick={() => setMode(is2d ? '3d' : '2d')}>
      {is2d ? 'Passer en 3D' : 'Galerie 2D'}
    </button>
  );
}
