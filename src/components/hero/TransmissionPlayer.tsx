import { useState, type RefObject } from 'react';
import { HERO } from '../../data/transmission';
import { formatTimecode } from '../../lib/format';
import { MEDIA, type VideoGate } from '../../hooks/useVideoGate';
import { IconPlay } from '../shell/Icons';

interface Props {
  videoRef: RefObject<HTMLVideoElement | null>;
  gate: VideoGate;
  saveData: boolean;
}

/** The projection in the dark room: native video, French captions, archive overlay. */
export function TransmissionPlayer({ videoRef, gate, saveData }: Props) {
  const [time, setTime] = useState(0);
  const showPlay = gate.state === 'idle' || gate.state === 'paused' || (gate.state === 'unlocked' && gate.canReplayFull);

  return (
    <div className="projection" data-state={gate.state}>
      <div className="projection__frame">
        <video
          ref={videoRef}
          className="projection__video"
          controls={gate.state !== 'cooldown'}
          playsInline
          preload={saveData ? 'none' : 'metadata'}
          poster={MEDIA.poster}
          src={MEDIA.full}
          aria-label="Transmission de 2046, 30 secondes"
          onPlay={gate.onPlay}
          onPause={gate.onPause}
          onEnded={gate.onEnded}
          onError={gate.onError}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        >
          <track kind="captions" src={MEDIA.captions} srcLang="fr" label="Français" />
        </video>

        <p className="projection__archive" aria-hidden="true">
          <span className="projection__rec" />
          <span>Archive 2046 · Signal 0646</span>
          <span className="projection__tc">{formatTimecode(time)}</span>
          {gate.quality === 'frugal' && <span className="projection__q">360p</span>}
        </p>

        {showPlay && (
          <button
            type="button"
            className="projection__play"
            aria-label={HERO.playLabel}
            onClick={() => (gate.state === 'paused' ? videoRef.current?.play() : gate.playFull())}
          >
            <IconPlay />
          </button>
        )}

        {gate.state === 'error' && (
          <div className="projection__error" role="alert">
            <p>{HERO.error}</p>
          </div>
        )}
      </div>
    </div>
  );
}
