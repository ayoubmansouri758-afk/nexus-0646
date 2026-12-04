import { useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HERO, TRANSCRIPT } from '../../data/transmission';
import { useVideoGate } from '../../hooks/useVideoGate';
import { YEAR_MIN } from '../../scenes/eras';
import { useExperience } from '../../stores/useExperience';
import { useMuseum } from '../../stores/useMuseum';
import { useTimeline } from '../../stores/useTimeline';
import { IconArrow } from '../shell/Icons';
import { CooldownGate } from './CooldownGate';
import { TransmissionPlayer } from './TransmissionPlayer';
import '../../styles/hero.css';

function prefersSaveData(): boolean {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return !!c?.saveData;
}

export function Hero() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const transcriptRef = useRef<HTMLDetailsElement>(null);
  const gate = useVideoGate(videoRef);
  const navigate = useNavigate();
  const setEntered = useExperience((s) => s.setEntered);
  const startDetour = useMuseum((s) => s.startDetour);
  const setYear = useTimeline((s) => s.setYear);
  const saveData = prefersSaveData();
  const afterFilm = gate.state === 'cooldown' || gate.state === 'unlocked';
  const watching = gate.state === 'playing' || gate.state === 'paused';

  // the Détour: the clock transition plays over the museum, which opens in 2006
  const enter = () => {
    videoRef.current?.pause();
    setEntered(true);
    setYear(YEAR_MIN);
    startDetour();
    navigate('/musee');
  };
  const openTranscript = () => {
    const d = transcriptRef.current;
    if (!d) return;
    d.open = true;
    d.querySelector('summary')?.focus();
    d.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const start = () => {
    gate.playFull();
    videoRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <section className="hero" data-state={gate.state} aria-labelledby="hero-title">
      <div className="hero__dust" aria-hidden="true" />
      <div className="hero__stage">
        <TransmissionPlayer videoRef={videoRef} gate={gate} saveData={saveData} />
        <p className="hero__televora">
          <Link to="/defi/televora" className="link-draw">{HERO.televora}</Link>
        </p>
      </div>

      <div className="hero__copy">
        <p className="label">{HERO.eyebrow}</p>
        <h1 id="hero-title" className="hero__title">{HERO.title}</h1>
        <span className="hero__rule" aria-hidden="true" />
        <p className="hero__kicker">{HERO.kicker}</p>
        <p className="hero__subtitle">{HERO.subtitle}</p>
        <blockquote className="hero__quote">{HERO.quote}</blockquote>

        {afterFilm ? (
          <CooldownGate gate={gate} onEnter={enter} onTranscript={openTranscript} />
        ) : gate.state === 'error' ? (
          <div className="hero__actions">
            <button type="button" className="btn-brass" onClick={enter}>
              {HERO.continueWithout}
              <IconArrow />
            </button>
            <button type="button" className="link-draw" onClick={openTranscript}>{HERO.transcript}</button>
            <button type="button" className="link-draw" onClick={gate.retry}>{HERO.retry}</button>
          </div>
        ) : (
          <div className="hero__actions">
            {watching ? (
              <button type="button" className="btn-brass" onClick={enter}>
                {HERO.skip}
                <IconArrow />
              </button>
            ) : (
              <button type="button" className="btn-brass" onClick={start}>
                {HERO.primary}
              </button>
            )}
            <button type="button" className="link-draw" onClick={enter}>{HERO.secondary}</button>
          </div>
        )}

        <p className="hero__meta">
          {HERO.meta.join(' · ')} ·{' '}
          <button type="button" className="link-draw hero__meta-link" onClick={openTranscript}>Transcription</button>
        </p>
        {saveData && <p className="hero__note">{HERO.saveData}</p>}
      </div>

      <details ref={transcriptRef} id="transcription" className="transcript glass-brass">
        <summary>Transcription de la transmission (30 secondes)</summary>
        <ol>
          {TRANSCRIPT.map((l) => (
            <li key={l.at}>
              <time>{l.at}</time>
              <span>{l.text}</span>
            </li>
          ))}
        </ol>
      </details>
    </section>
  );
}
