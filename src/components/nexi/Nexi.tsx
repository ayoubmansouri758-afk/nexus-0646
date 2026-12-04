import { useEffect, useState } from 'react';
import { getEra } from '../../scenes/eras';
import { storage } from '../../lib/storage';
import { useAssistant } from '../../stores/useAssistant';
import { useNexiTour } from '../../stores/useNexiTour';
import { useTimeline } from '../../stores/useTimeline';
import { NexiIcon } from './NexiIcon';
import { NexiPanel } from './NexiPanel';

const HINT_KEY = 'nexi-hint-dismissed';

/**
 * Part 06 §3.3 — the floating Nexi cartouche, above the artifact dock.
 * On mobile the cartouche is hidden; the "Objets" menu carries the same entry.
 */
export function Nexi() {
  const open = useAssistant((s) => s.open);
  const setOpen = useAssistant((s) => s.setOpen);
  const skin = useAssistant((s) => s.skin);
  const setSkin = useAssistant((s) => s.setSkin);
  const year = useTimeline((s) => s.currentYear);
  const tourActive = useNexiTour((s) => s.active);
  const tourComment = useNexiTour((s) => s.comment);
  const tourYear = useNexiTour((s) => s.year);
  const endTour = useNexiTour((s) => s.end);
  const clearTourComment = useNexiTour((s) => s.clearComment);
  const [hint, setHint] = useState(() => !storage.get<boolean>(HINT_KEY, false));

  // The mascot follows the museum's era as the visitor scrolls.
  useEffect(() => {
    setSkin(getEra(year));
  }, [year, setSkin]);

  const dismissHint = () => {
    setHint(false);
    storage.set(HINT_KEY, true);
  };

  const openPanel = () => {
    dismissHint();
    if (tourActive) {
      endTour();
      clearTourComment();
    }
    setOpen(true);
  };

  return (
    <>
      {hint && !open && !tourComment ? (
        <div className="nexi-hint" role="status">
          <p>Une question ? Je connais le musée par cœur.</p>
          <button type="button" className="nexi-hint__close" onClick={dismissHint} aria-label="Masquer l’astuce de Nexi">
            ×
          </button>
        </div>
      ) : null}

      <div
        className={[
          'nexi-cartouche',
          `nexi-cartouche--${skin}`,
          tourActive ? 'nexi-cartouche--touring' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {tourComment ? (
          <div className="nexi-tour-bubble" role="status" aria-live="polite" aria-atomic="true">
            <span className="nexi-tour-bubble__tag" aria-hidden="true">
              {tourActive ? `Guidage · ${tourYear}` : `Nexi · ${tourYear}`}
            </span>
            <p>{tourComment}</p>
          </div>
        ) : null}
        <button
          type="button"
          className="nexi-cartouche__button"
          aria-label="Ouvrir Nexi, l’archiviste"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={openPanel}
        >
          <NexiIcon era={skin} size={56} />
        </button>
        <span className="nexi-cartouche__label" aria-hidden="true">
          Nexi · archiviste
        </span>
      </div>

      <NexiPanel />
    </>
  );
}
