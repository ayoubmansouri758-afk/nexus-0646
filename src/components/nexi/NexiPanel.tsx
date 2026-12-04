import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { cn } from '../../lib/cn';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import type { NexiAction } from '../../nexi/answers';
import { NEXI_SKINS } from '../../nexi/skins';
import { useAssistant } from '../../stores/useAssistant';
import { useMcp } from '../../stores/useMcp';
import { useNexiTour } from '../../stores/useNexiTour';
import { useTimeline } from '../../stores/useTimeline';
import { NexiIcon } from './NexiIcon';

const SUGGESTIONS = [
  'Que s’est-il passé en 2006 ?',
  'Guide-moi en 2017',
  'Le climat en 2046 ?',
  'Comment protéger mon ordinateur ?',
];

/**
 * Part 06 §4.3 — the Nexi panel. A real dialog: focus trap, Escape, focus return,
 * `aria-live` for new answers, a visible textarea label, a 500-character limit and
 * an honest fallback. Scripted by default; the external service and the MCP demo
 * channel are both opt-in.
 */
export function NexiPanel() {
  const open = useAssistant((s) => s.open);
  const skin = useAssistant((s) => s.skin);
  const messages = useAssistant((s) => s.messages);
  const typing = useAssistant((s) => s.typing);
  const live = useAssistant((s) => s.live);
  const setOpen = useAssistant((s) => s.setOpen);
  const setLive = useAssistant((s) => s.setLive);
  const send = useAssistant((s) => s.send);
  const reset = useAssistant((s) => s.reset);

  const mcpEnabled = useMcp((s) => s.enabled);
  const mcpConnected = useMcp((s) => s.connected);
  const setMcpEnabled = useMcp((s) => s.setEnabled);

  const currentYear = useTimeline((s) => s.currentYear);
  const startTour = useNexiTour((s) => s.start);
  const navigate = useNavigate();

  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const titleId = useId();
  const hintId = useId();
  const [draft, setDraft] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const previousSkin = useRef(skin);
  const skinData = NEXI_SKINS[skin];

  useFocusTrap(panelRef, open, () => setOpen(false));

  useEffect(() => {
    if (open && previousSkin.current !== skin) {
      setAnnouncement(`Nexi a changé d’apparence : mode ${NEXI_SKINS[skin].eraLabel}.`);
    }
    previousSkin.current = skin;
  }, [open, skin]);

  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages, typing]);

  const close = () => setOpen(false);

  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    if (!draft.trim() || typing) return;
    send(draft);
    setDraft('');
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submit();
    }
  };

  const runAction = (action: NexiAction) => {
    setOpen(false);
    switch (action.kind) {
      case 'year':
        startTour(action.year, currentYear);
        break;
      case 'room':
        navigate(`/salle/${action.roomId}`);
        break;
      case 'route':
        navigate(action.to);
        break;
      case 'panel':
        navigate(`/musee/${action.year ?? currentYear}?panneau=climat`);
        break;
    }
  };

  const handleReset = () => {
    setDraft('');
    reset();
  };

  if (!open) return null;

  const target = document.getElementById('overlay-root') ?? document.body;
  const hasAnswer = messages.some((message) => message.role === 'nexi');

  return createPortal(
    <div className="nexi-dialog">
      <button type="button" className="nexi-dialog__backdrop" aria-label="Fermer le panneau Nexi" onClick={close} />
      <div
        ref={panelRef}
        className={cn('nexi-panel', skinData.panelClass)}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={hintId}
        data-skin={skin}
      >
        <header className="nexi-panel__head">
          <span className="nexi-panel__avatar" aria-hidden="true">
            <NexiIcon era={skin} size={38} />
          </span>
          <div className="nexi-panel__id">
            <h2 id={titleId}>{skinData.name}</h2>
            <p>
              <span className="nexi-panel__era">{skinData.eraLabel}</span>
              <span className="nexi-panel__badge">{skinData.badge}</span>
            </p>
          </div>
          <div className="nexi-panel__controls">
            <button type="button" className="nexi-panel__control" onClick={close} aria-label="Réduire le panneau Nexi">
              Réduire
            </button>
            <button type="button" className="nexi-panel__control nexi-panel__control--close" onClick={close} aria-label="Fermer Nexi">
              Fermer
            </button>
          </div>
        </header>

        <p id={hintId} className="nexi-panel__status" role="status" aria-live="polite">
          {typing ? 'Nexi écrit…' : `${skinData.tagline}`}
        </p>
        <p className="visually-hidden" aria-live="polite">
          {announcement}
        </p>

        <ol ref={listRef} className="nexi-messages" aria-live="polite" aria-relevant="additions text">
          {messages.map((message) => (
            <li key={message.id} className={cn('nexi-msg', `nexi-msg--${message.role}`)}>
              <div className="nexi-msg__bubble">
                <p>{message.text}</p>
                {message.source ? (
                  <a className="nexi-msg__source" href={message.source.url} target="_blank" rel="noreferrer">
                    Source · {message.source.label}
                  </a>
                ) : null}
              </div>
              {message.role === 'nexi' && message.actions?.length ? (
                <div className="nexi-actions" aria-label="Actions proposées">
                  {message.actions.map((action) => (
                    <button key={action.label} type="button" className="nexi-chip" onClick={() => runAction(action)}>
                      {action.label}
                    </button>
                  ))}
                </div>
              ) : null}
            </li>
          ))}
          {typing ? (
            <li className="nexi-msg nexi-msg--nexi nexi-msg--typing" aria-hidden="true">
              <span className="nexi-typing">
                <i />
                <i />
                <i />
              </span>
            </li>
          ) : null}
        </ol>

        {hasAnswer && !typing ? (
          <div className="nexi-suggestions" aria-label="Questions suggérées">
            {SUGGESTIONS.map((question) => (
              <button
                key={question}
                type="button"
                className="nexi-chip nexi-chip--suggest"
                onClick={() => {
                  send(question);
                }}
              >
                {question}
              </button>
            ))}
          </div>
        ) : null}

        <form className="nexi-form" onSubmit={submit}>
          <label htmlFor={`${titleId}-input`}>Votre question</label>
          <div className="nexi-form__row">
            <textarea
              id={`${titleId}-input`}
              data-autofocus
              value={draft}
              maxLength={500}
              rows={2}
              placeholder="Ex. : que s’est-il passé en 2017 ?"
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={onKeyDown}
            />
            <button type="submit" className="nexi-send" disabled={!draft.trim() || typing}>
              Envoyer
            </button>
          </div>
          <div className="nexi-form__meta">
            {draft.length > 400 ? <span className="nexi-counter">{draft.length}/500</span> : <span />}
            <span className="nexi-form__hint">Entrée pour envoyer · Maj+Entrée pour un retour à la ligne</span>
          </div>
        </form>

        <footer className="nexi-panel__foot">
          <label className="nexi-toggle">
            <input type="checkbox" checked={live} onChange={(event) => setLive(event.target.checked)} />
            <span>Réponses enrichies (service externe)</span>
          </label>
          <p className="nexi-note">
            Désactivé par défaut. En cas d’échec ou de délai, Nexi répond avec son catalogue local.
          </p>

          <label className="nexi-toggle">
            <input type="checkbox" checked={mcpEnabled} onChange={(event) => setMcpEnabled(event.target.checked)} />
            <span>Connexion MCP (démo)</span>
          </label>
          <p className="nexi-note">
            {mcpConnected
              ? 'Connecté : les outils MCP peuvent changer l’époque ou ouvrir un objet.'
              : mcpEnabled
                ? 'En attente du serveur MCP local…'
                : 'Le musée fonctionne sans connexion MCP.'}
          </p>

          <button type="button" className="nexi-reset" onClick={handleReset}>
            Réinitialiser la conversation
          </button>
        </footer>
      </div>
    </div>,
    target,
  );
}
