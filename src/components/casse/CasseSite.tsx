import { lazy, Suspense, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useExperience } from '../../stores/useExperience';
import { useMuseum } from '../../stores/useMuseum';
import { useTimeline } from '../../stores/useTimeline';
import type { Difficulty, Weapon } from '../../game/types';
import { weaponForYear } from '../../game/weapons';
import { Arsenal } from './Arsenal';
import { useCasse } from './useCasse';

// The game engine and canvas load only when the visitor breaks the pane.
const DemolitionGame = lazy(() =>
  import('./DemolitionGame').then((m) => ({ default: m.DemolitionGame })),
);

/**
 * The Casse-site route: the arsenal, then the game, always over the museum.
 * `?demo=casse` starts directly mid-game for the 5-minute jury pitch.
 */
export function CasseSite() {
  const navigate = useNavigate();
  const { search } = useLocation();
  const year = useTimeline((s) => s.currentYear);
  const visitedEras = useMuseum((s) => s.visitedEras);
  const reducedMotion = useExperience((s) => s.reducedMotion);
  const closeArsenal = useCasse((s) => s.closeArsenal);

  const demo = new URLSearchParams(search).get('demo') === 'casse';
  const demoYear = 2026;
  const recommended = weaponForYear(demo ? demoYear : year);

  const [phase, setPhase] = useState<'arsenal' | 'game'>(demo ? 'game' : 'arsenal');
  const [weapon, setWeapon] = useState<Weapon>(recommended);
  const [difficulty, setDifficulty] = useState<Difficulty>('normal');

  useDocumentTitle('Casse-site · Capgemini');

  const backToMuseum = () => {
    closeArsenal();
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (idx > 0) navigate(-1);
    else navigate(`/musee/${year}`);
  };

  if (phase === 'arsenal') {
    return (
      <Arsenal
        year={year}
        visitedEras={visitedEras}
        onStart={(nextWeapon, nextDifficulty) => {
          setWeapon(nextWeapon);
          setDifficulty(nextDifficulty);
          setPhase('game');
        }}
        onClose={backToMuseum}
      />
    );
  }

  return (
    <Suspense fallback={<div className="casse-loading" role="status">Ouverture de la vitre…</div>}>
      <DemolitionGame
        weapon={weapon}
        difficulty={difficulty}
        demo={demo}
        reducedMotion={reducedMotion}
        onQuit={backToMuseum}
        onChangeWeapon={() => setPhase('arsenal')}
      />
    </Suspense>
  );
}
