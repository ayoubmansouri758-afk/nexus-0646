import { useState, type ComponentType, type MouseEvent, type SVGProps } from 'react';
import { useNavigate } from 'react-router-dom';
import { useExperience } from '../../stores/useExperience';
import { useToast } from '../../stores/useToast';
import { useTimeline } from '../../stores/useTimeline';
import { playHammerArm, playToolClick } from '../../lib/sfx';
import { useCasse } from '../casse/useCasse';
import { IconCloud, IconHammer, IconLeaf, IconObjects, IconShield } from './Icons';

interface Artifact {
  id: string;
  label: string;
  to: string;
  Icon?: ComponentType<SVGProps<SVGSVGElement>>;
}

const ARTIFACTS: Artifact[] = [
  { id: 'casse', label: 'Ouvrir le Casse-site', to: '/defi/casse-site', Icon: IconHammer },
  { id: 'climat', label: 'Ouvrir l’Observatoire du climat', to: 'climat', Icon: IconCloud },
  { id: 'cyber', label: 'Bouclier : Cyber Escape', to: '/defi/cyber-escape', Icon: IconShield },
  { id: 'green', label: 'Feuille : GreenSkill', to: '/defi/greenskill', Icon: IconLeaf },
];

/** The five objects of the museum. Each opens its room as an overlay route. */
export function ArtifactDock() {
  const navigate = useNavigate();
  const push = useToast((s) => s.push);
  const [open, setOpen] = useState(false);

  const year = useTimeline((s) => s.currentYear);
  const crack = useCasse((s) => s.crack);
  const armed = useCasse((s) => s.armed);
  const strike = useCasse((s) => s.strike);
  const audioEnabled = useExperience((s) => s.audioEnabled);
  const setAudioEnabled = useExperience((s) => s.setAudioEnabled);

  const openArtifact = (a: Artifact, e: MouseEvent<HTMLButtonElement>) => {
    if (a.id === 'casse') {
      // Part 05 §3: the first click puts the hammer in the visitor's hand;
      // the next click breaks the glass; after that, the same click opens the tools.
      // Keyboard activation has no pointer coordinates: break from the hammer itself.
      const rect = e.currentTarget.getBoundingClientRect();
      const keyboard = e.detail === 0 || (e.clientX === 0 && e.clientY === 0);
      const origin = keyboard
        ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
        : { x: e.clientX, y: e.clientY };
      const result = strike(origin);
      if (result === 'arm') {
        if (!audioEnabled) setAudioEnabled(true);
        playHammerArm();
        push(
          audioEnabled
            ? 'Marteau en main — cliquez sur la vitre pour frapper.'
            : 'Marteau en main. Le son s’active pour la vitre — cliquez pour frapper.',
        );
      } else if (result === 'crack') {
        push('La vitre cède. Frappez encore pour choisir un outil.');
      } else {
        if (audioEnabled) playToolClick();
        push('Choisissez un outil dans la barre pour briser la vitre.');
      }
      setOpen(false);
      return;
    }
    if (a.to === 'climat') navigate(`/musee/${year}?panneau=climat`);
    else {
      navigate(a.to);
      push('Bientôt : cette salle ouvre ses portes.');
    }
    setOpen(false);
  };

  // the heavy chunks load on first hover or focus, not with the page
  const preload = (a: Artifact) => {
    if (a.to === 'climat') void import('../climate/ClimateInstrument');
    if (a.id === 'casse') void import('../casse/CasseSite');
  };

  return (
    <nav className={open ? 'dock is-open' : 'dock'} aria-label="Objets du musée">
      <button
        type="button"
        className="dock__toggle"
        aria-expanded={open}
        aria-controls="dock-list"
        onClick={() => setOpen((v) => !v)}
      >
        <IconObjects />
        <span>Objets</span>
      </button>
      {crack ? (
        <p className="dock__hint" role="status">Frapper encore pour choisir un outil</p>
      ) : armed ? (
        <p className="dock__hint" role="status">Marteau en main : frappez la vitre</p>
      ) : null}
      <ul id="dock-list" className="dock__list">
        {ARTIFACTS.map((a) => {
          const label =
            a.id === 'casse' && crack
              ? 'Frapper encore — choisir un outil'
              : a.id === 'casse' && armed
                ? 'Marteau en main — frapper la vitre'
                : a.label;
          const tip = a.id === 'casse' ? (crack ? 'Choisir un outil' : armed ? 'Frapper la vitre' : 'Casse-site') : label.includes(' : ') ? label.split(' : ')[1]! : label;
          const crackClass = a.id === 'casse' ? (crack ? ' is-cracked' : armed ? ' is-armed' : '') : '';
          return (
            <li key={a.id}>
              <button
                type="button"
                className={`dock__item${crackClass}`}
                aria-label={label}
                onClick={(e) => openArtifact(a, e)}
                onPointerEnter={() => preload(a)}
                onFocus={() => preload(a)}
              >
                {a.Icon ? <a.Icon /> : null}
                <span className="dock__tip" aria-hidden="true">
                  {tip}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
