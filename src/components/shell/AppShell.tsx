import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useExperience } from '../../stores/useExperience';
import { useMuseum } from '../../stores/useMuseum';
import { DetourTransition } from '../museum/DetourTransition';
import { useSystemReducedMotion } from '../../hooks/useReducedMotion';
import { cn } from '../../lib/cn';
import { ArtifactDock } from './ArtifactDock';
import { ErrorBoundary } from './ErrorBoundary';
import { HUD, isMuseumPath } from './HUD';
import { LoadingScreen } from './LoadingScreen';
import { MuseumBackground } from './MuseumBackground';
import { OverlayRoot } from './Overlay';
import { SkipLink } from './SkipLink';
import { Timeline } from './Timeline';
import { ToastRegion } from './ToastRegion';
import { Arsenal } from '../casse/Arsenal';
import { CrackOverlay } from '../casse/CrackOverlay';
import { HammerStrike } from '../casse/HammerStrike';
import { Nexi } from '../nexi/Nexi';
import { NexiTour } from '../nexi/NexiTour';
import { useMcpBridge } from '../../nexi/useMcpBridge';
import '../../styles/shell.css';
import '../../styles/casse.css';
import '../../styles/nexi.css';
import '../../styles/green.css';

export function AppShell() {
  const { pathname } = useLocation();
  const inMuseum = isMuseumPath(pathname);
  const reducedMotion = useExperience((s) => s.reducedMotion);
  const setReducedMotion = useExperience((s) => s.setReducedMotion);
  const system = useSystemReducedMotion();
  const detour = useMuseum((s) => s.detour);
  useMcpBridge();

  // follow the OS setting unless the visitor chose otherwise in the help panel
  useEffect(() => setReducedMotion(system), [system, setReducedMotion]);
  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', reducedMotion);
  }, [reducedMotion]);

  // the museum keeps its year; content routes start at the top
  useEffect(() => {
    if (!inMuseum) window.scrollTo(0, 0);
  }, [pathname, inMuseum]);

  return (
    <div className={cn('shell', inMuseum ? 'shell--museum' : 'shell--content')}>
      <SkipLink />
      <MuseumBackground />
      <HUD />
      <main id="main" tabIndex={-1}>
        <ErrorBoundary>
          <Suspense fallback={<LoadingScreen />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      {inMuseum && <Timeline />}
      {inMuseum && <ArtifactDock />}
      {inMuseum && <Arsenal />}
      <CrackOverlay />
      <HammerStrike />
      {detour && <DetourTransition />}
      <OverlayRoot />
      <ToastRegion />
      {inMuseum && <Nexi />}
      {inMuseum && <NexiTour />}
    </div>
  );
}
