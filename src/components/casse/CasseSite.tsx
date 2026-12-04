import { lazy, Suspense, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useExperience } from '../../stores/useExperience';
import { useTimeline } from '../../stores/useTimeline';
import type { Difficulty, Weapon, WeaponId } from '../../game/types';
import { WEAPONS, weaponForYear } from '../../game/weapons';
import { useCasse } from './useCasse';

// The game engine and canvas load only when the visitor breaks the pane.
const DemolitionGame = lazy(() =>
  import('./DemolitionGame').then((m) => ({ default: m.DemolitionGame })),
);

const WEAPON_IDS: WeaponId[] = ['stylet', 'ecran', 'marteau', 'drone', 'onde', 'rpg'];
const DIFFICULTIES: Difficulty[] = ['easy', 'normal', 'hard'];

function parseWeapon(value: string | null): WeaponId | null {
  return value && (WEAPON_IDS as string[]).includes(value) ? (value as WeaponId) : null;
}

function parseDifficulty(value: string | null): Difficulty | null {
  return value && (DIFFICULTIES as string[]).includes(value) ? (value as Difficulty) : null;
}

/**
 * The Casse-site route. The tool bar in the museum chooses the weapon and
 * difficulty, then this route mounts the game directly. A deep link with no
 * choices reopens the bar; `?demo=casse` starts mid-game for the jury pitch.
 */
export function CasseSite() {
  const navigate = useNavigate();
  const { search } = useLocation();
  const year = useTimeline((s) => s.currentYear);
  const reducedMotion = useExperience((s) => s.reducedMotion);
  const openArsenal = useCasse((s) => s.openArsenal);
  const closeArsenal = useCasse((s) => s.closeArsenal);
  const arsenalOpen = useCasse((s) => s.arsenalOpen);

  const params = new URLSearchParams(search);
  const demo = params.get('demo') === 'casse';
  const weaponParam = parseWeapon(params.get('weapon'));
  const difficultyParam = parseDifficulty(params.get('difficulty'));
  const play = params.get('play');

  const recommended = weaponForYear(demo ? 2026 : year);
  const chosen = weaponParam ? WEAPONS[weaponParam] : recommended;

  const [phase, setPhase] = useState<'arsenal' | 'game'>(
    demo || (weaponParam && difficultyParam) ? 'game' : 'arsenal',
  );
  const [weapon, setWeapon] = useState<Weapon>(chosen);
  const [difficulty, setDifficulty] = useState<Difficulty>(difficultyParam ?? 'normal');

  useDocumentTitle('Casse-site · Capgemini');

  // The bar writes its choices into the URL; changing tool or starting again
  // bumps `play`, so the game remounts even when the same tool is picked twice.
  useEffect(() => {
    if (demo) {
      setPhase('game');
      return;
    }
    if (weaponParam && difficultyParam) {
      closeArsenal();
      setWeapon(WEAPONS[weaponParam]);
      setDifficulty(difficultyParam);
      setPhase('game');
      return;
    }
    setPhase('arsenal');
    openArsenal();
  }, [demo, weaponParam, difficultyParam, play, closeArsenal, openArsenal]);

  const backToMuseum = () => {
    closeArsenal();
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (idx > 0) navigate(-1);
    else navigate(`/musee/${year}`);
  };

  if (phase === 'arsenal') {
    // The bar is mounted by the shell; this route only explains the empty state
    // if the visitor closes it without choosing a tool.
    if (arsenalOpen) return null;
    return (
      <div className="casse-loading casse-closed" role="status">
        <p>La barre d’outils est fermée.</p>
        <div className="casse-closed__actions">
          <button type="button" className="btn-brass" onClick={openArsenal}>
            Rouvrir les outils
          </button>
          <button type="button" className="btn-etched" onClick={backToMuseum}>
            Retour au musée
          </button>
        </div>
      </div>
    );
  }

  return (
    <Suspense fallback={<div className="casse-loading" role="status">Ouverture de la vitre…</div>}>
      <DemolitionGame
        key={`${weapon.id}-${difficulty}-${play ?? (demo ? 'demo' : 'direct')}`}
        weapon={weapon}
        difficulty={difficulty}
        demo={demo}
        reducedMotion={reducedMotion}
        onQuit={backToMuseum}
        onChangeWeapon={() => {
          setPhase('arsenal');
          openArsenal();
        }}
      />
    </Suspense>
  );
}
