import { useState } from 'react';
import { useExperience } from '../../stores/useExperience';
import { useLowPower } from '../../hooks/useLowPower';
import { useMuseum } from '../../stores/useMuseum';
import { Dialog } from './Dialog';

const QUALITY_LABEL = { high: 'Élevée', medium: 'Moyenne', low: 'Économe', '2d': 'Galerie 2D' } as const;

/** Help, accessibility and settings. "Réinitialiser" lives here and in the menu, never in the HUD. */
export function HelpPanel({ onClose }: { onClose: () => void }) {
  const { reducedMotion, setReducedMotion, lowPower, setLowPower, audioEnabled, setAudioEnabled, reset } = useExperience();
  const { quality: deviceQuality } = useLowPower();
  const mode = useMuseum((s) => s.mode);
  const degraded = useMuseum((s) => s.degraded);
  const quality = mode === '2d' || degraded === '2d' ? '2d' : degraded === 'medium' && deviceQuality === 'high' ? 'medium' : deviceQuality;
  const [confirming, setConfirming] = useState(false);

  return (
    <Dialog title="Aide et accessibilité" kicker="Réglages" onClose={onClose} variant="sheet">
      <div className="help">
        <section aria-labelledby="help-nav">
          <h3 id="help-nav" className="help__h">Se déplacer</h3>
          <ul className="help__keys">
            <li><kbd>Tab</kbd> parcourt les commandes, <kbd>Entrée</kbd> les active.</li>
            <li><kbd>↑</kbd> <kbd>↓</kbd> ou <kbd>←</kbd> <kbd>→</kbd> sur la frise changent d’année.</li>
            <li><kbd>Début</kbd> et <kbd>Fin</kbd> mènent à 2006 et à 2046, <kbd>Page préc.</kbd> et <kbd>Page suiv.</kbd> sautent de cinq ans.</li>
            <li><kbd>Entrée</kbd> sur la frise mène aux plaques de l’année.</li>
            <li>Pendant la visite guidée : <kbd>←</kbd> <kbd>→</kbd> pour changer d’étape, <kbd>Échap</kbd> pour quitter.</li>
            <li><kbd>Échap</kbd> ferme la salle ou le panneau ouvert.</li>
          </ul>
        </section>

        <section aria-labelledby="help-prefs" className="help__prefs">
          <h3 id="help-prefs" className="help__h">Préférences</h3>
          <label className="switch">
            <input type="checkbox" checked={reducedMotion} onChange={(e) => setReducedMotion(e.target.checked, true)} />
            <span className="switch__ui" aria-hidden="true" />
            <span>Réduire les animations</span>
          </label>
          <label className="switch">
            <input type="checkbox" checked={lowPower} onChange={(e) => setLowPower(e.target.checked)} />
            <span className="switch__ui" aria-hidden="true" />
            <span>Mode économe (moins d’effets, moins d’énergie)</span>
          </label>
          <label className="switch">
            <input type="checkbox" checked={audioEnabled} onChange={(e) => setAudioEnabled(e.target.checked)} />
            <span className="switch__ui" aria-hidden="true" />
            <span>Son du musée</span>
          </label>
          <p className="help__note">Qualité d’affichage actuelle : {QUALITY_LABEL[quality]}.</p>
        </section>

        <section aria-labelledby="help-reset">
          <h3 id="help-reset" className="help__h">Recommencer</h3>
          <p className="help__note">Efface vos préférences et votre progression sur cet appareil. Rien d’autre n’est conservé.</p>
          {confirming ? (
            <div className="help__confirm" role="group" aria-label="Confirmer la réinitialisation">
              <button type="button" className="btn-brass" onClick={reset}>Oui, tout réinitialiser</button>
              <button type="button" className="link-draw" onClick={() => setConfirming(false)}>Annuler</button>
            </div>
          ) : (
            <button type="button" className="btn-etched" onClick={() => setConfirming(true)}>Réinitialiser l’expérience</button>
          )}
        </section>
      </div>
    </Dialog>
  );
}
