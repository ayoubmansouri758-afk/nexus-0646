import { useEffect, useMemo, useRef, useState } from 'react';
import type { Era } from '../../scenes/eras';
import { getEra } from '../../scenes/eras';
import type { Difficulty, Weapon } from '../../game/types';
import { WEAPON_ORDER, WEAPONS, isWeaponUnlocked, weaponForYear } from '../../game/weapons';
import { Dialog } from '../shell/Dialog';
import { WeaponCard } from './WeaponCard';

interface Props {
  year: number;
  visitedEras: readonly Era[];
  onStart: (weapon: Weapon, difficulty: Difficulty) => void;
  onClose: () => void;
}

const DIFFICULTY_LABELS: Array<{ id: Difficulty; label: string; hint: string }> = [
  { id: 'easy', label: 'Facile', hint: 'Raquette large, balle lente, 5 vies' },
  { id: 'normal', label: 'Normal', hint: 'L’équilibre du musée, 3 vies' },
  { id: 'hard', label: 'Difficile', hint: 'Raquette étroite, balle rapide, 2 vies' },
];

/** The Arsenal: choose a tool, choose a difficulty, then break the pane (Part 05 §3, beat 3). */
export function Arsenal({ year, visitedEras, onStart, onClose }: Props) {
  const era = getEra(year);
  const recommended = weaponForYear(year);
  const unlocked = useMemo(
    () => WEAPON_ORDER.map((id) => WEAPONS[id]).filter((w) => isWeaponUnlocked(w, era, visitedEras)),
    [era, visitedEras],
  );
  const [selectedId, setSelectedId] = useState(() =>
    isWeaponUnlocked(recommended, era, visitedEras) ? recommended.id : unlocked[0]!.id,
  );
  const [difficulty, setDifficulty] = useState<Difficulty>('normal');
  const groupRef = useRef<HTMLDivElement>(null);

  // if the museum year changes while the arsenal is open, keep the selection valid
  useEffect(() => {
    if (!unlocked.some((w) => w.id === selectedId)) setSelectedId(unlocked[0]!.id);
  }, [unlocked, selectedId]);

  const selected = WEAPONS[selectedId];

  const move = (dir: 1 | -1) => {
    const index = unlocked.findIndex((w) => w.id === selectedId);
    const next = (index + dir + unlocked.length) % unlocked.length;
    setSelectedId(unlocked[next]!.id);
  };

  const start = () => {
    if (isWeaponUnlocked(selected, era, visitedEras)) onStart(selected, difficulty);
  };

  return (
    <Dialog title="Arsenal" kicker="Casse-site · Capgemini" onClose={onClose}>
      <p className="arsenal__intro">
        La vitre du musée est fragile. Chaque époque a son outil : choisissez le vôtre, puis brisez la vitre.
      </p>

      <div
        ref={groupRef}
        className="arsenal__grid"
        role="radiogroup"
        aria-label="Armes du Casse-site"
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
            e.preventDefault();
            move(1);
          } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
            e.preventDefault();
            move(-1);
          } else if (e.key === 'Enter' && e.target === groupRef.current) {
            e.preventDefault();
            start();
          }
        }}
      >
        {WEAPON_ORDER.map((id, index) => (
          <WeaponCard
            key={id}
            index={index}
            weapon={WEAPONS[id]}
            selected={id === selectedId}
            unlocked={isWeaponUnlocked(WEAPONS[id], era, visitedEras)}
            recommended={id === recommended.id}
            onSelect={() => setSelectedId(id)}
          />
        ))}
      </div>

      <fieldset className="arsenal__difficulty">
        <legend>Difficulté</legend>
        {DIFFICULTY_LABELS.map((d) => (
          <label key={d.id} className={difficulty === d.id ? 'difficulty is-on' : 'difficulty'}>
            <input
              type="radio"
              name="casse-difficulty"
              value={d.id}
              checked={difficulty === d.id}
              onChange={() => setDifficulty(d.id)}
            />
            <span className="difficulty__label">{d.label}</span>
            <span className="difficulty__hint">{d.hint}</span>
          </label>
        ))}
      </fieldset>

      <div className="arsenal__actions">
        <button type="button" className="btn-brass" onClick={start}>
          Briser la vitre
        </button>
        <button type="button" className="btn-etched" onClick={onClose}>
          Pas maintenant
        </button>
      </div>
      <p className="arsenal__note">
        Outil recommandé pour {recommended.year} : {recommended.name}. Les autres outils se débloquent en traversant leurs salles.
      </p>
    </Dialog>
  );
}
