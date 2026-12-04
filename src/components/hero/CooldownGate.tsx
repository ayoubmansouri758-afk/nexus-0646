import { useEffect, useId, useState } from 'react';
import { HERO } from '../../data/transmission';
import { announcementFor } from '../../lib/videoGate';
import { formatCountdown } from '../../lib/format';
import type { VideoGate } from '../../hooks/useVideoGate';
import { IconArrow, IconLeaf, IconReplay } from '../shell/Icons';

interface Props {
  gate: VideoGate;
  onEnter: () => void;
  onTranscript: () => void;
}

/** After the film: HD replay locked for 30 s, 360p replay available right away, entry always open. */
export function CooldownGate({ gate, onEnter, onTranscript }: Props) {
  const whyId = useId();
  const inCooldown = gate.state === 'cooldown';
  const [announce, setAnnounce] = useState('');

  // announce at 30, 20, 10, 5 and 0 seconds only
  const milestone = inCooldown ? announcementFor(gate.remainingMs) : null;
  useEffect(() => {
    if (milestone === null) return;
    setAnnounce(milestone === 0 ? 'Relecture haute définition disponible.' : `Relecture haute définition dans ${milestone} secondes.`);
  }, [milestone]);
  useEffect(() => {
    if (gate.state === 'unlocked') setAnnounce('Relecture haute définition disponible.');
  }, [gate.state]);

  return (
    <div className="gate">
      <p className="gate__status">{HERO.ended}</p>
      {inCooldown ? (
        <p className="gate__countdown">
          {HERO.cooldown} <span className="gate__time">{formatCountdown(gate.remainingMs)}</span>
        </p>
      ) : (
        <p className="gate__countdown">La relecture haute définition est disponible.</p>
      )}
      <p id={whyId} className="gate__why">{HERO.cooldownWhy}</p>

      <div className="gate__replays">
        <button type="button" className="btn-etched gate__frugal" onClick={gate.playFrugal} disabled={!gate.canReplayFrugal}>
          <IconLeaf />
          <span>{HERO.frugal}</span>
          <span className="gate__tag">{HERO.frugalTag}</span>
        </button>
        <button
          type="button"
          className="btn-etched"
          aria-disabled={!gate.canReplayFull}
          aria-describedby={!gate.canReplayFull ? whyId : undefined}
          onClick={() => gate.canReplayFull && gate.playFull()}
        >
          <IconReplay />
          <span>{HERO.full}</span>
        </button>
      </div>

      <div className="gate__actions">
        <button type="button" className="btn-brass" onClick={onEnter}>
          {HERO.enter}
          <IconArrow />
        </button>
        <button type="button" className="link-draw" onClick={onTranscript}>
          {HERO.transcript}
        </button>
      </div>

      <p className="visually-hidden" role="status" aria-live="polite">{announce}</p>
    </div>
  );
}
