import { useState, type ComponentType, type SVGProps } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../../stores/useToast';
import { useTimeline } from '../../stores/useTimeline';
import { IconCloud, IconHammer, IconLeaf, IconObjects, IconShield, IconSpark } from './Icons';

interface Artifact {
  id: string;
  label: string;
  to: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
}

const ARTIFACTS: Artifact[] = [
  { id: 'casse', label: 'Marteau : Casse-site', to: '/defi/casse-site', Icon: IconHammer },
  { id: 'climat', label: 'Ouvrir l’Observatoire du climat', to: 'climat', Icon: IconCloud },
  { id: 'cyber', label: 'Bouclier : Cyber Escape', to: '/defi/cyber-escape', Icon: IconShield },
  { id: 'green', label: 'Feuille : GreenSkill', to: '/defi/greenskill', Icon: IconLeaf },
  { id: 'nexi', label: 'Étincelle : Nexi, l’archiviste', to: '/defi/ia', Icon: IconSpark },
];

/** The five objects of the museum. Each opens its room as an overlay route. */
export function ArtifactDock() {
  const navigate = useNavigate();
  const push = useToast((s) => s.push);
  const [open, setOpen] = useState(false);

  const year = useTimeline((s) => s.currentYear);
  const openArtifact = (a: Artifact) => {
    if (a.to === 'climat') navigate(`/musee/${year}?panneau=climat`);
    else {
      navigate(a.to);
      push(`Bientôt : ${a.label.split(' : ')[1]} ouvre ses portes.`);
    }
    setOpen(false);
  };
  // the instrument's chunk loads on first hover or focus, not with the page
  const preload = (a: Artifact) => {
    if (a.to === 'climat') void import('../climate/ClimateInstrument');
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
      <ul id="dock-list" className="dock__list">
        {ARTIFACTS.map((a) => (
          <li key={a.id}>
            <button type="button" className="dock__item" aria-label={a.label} onClick={() => openArtifact(a)} onPointerEnter={() => preload(a)} onFocus={() => preload(a)}>
              <a.Icon />
              <span className="dock__tip" aria-hidden="true">{a.label.includes(' : ') ? a.label.split(' : ')[1] : a.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
