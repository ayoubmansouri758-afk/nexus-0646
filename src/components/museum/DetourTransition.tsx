import { useEffect, useRef, useState } from 'react';
import { useExperience } from '../../stores/useExperience';
import { useMuseum } from '../../stores/useMuseum';

const FULL_MS = 3200;
const REDUCED_MS = 1200;
// the clock stops at 20:46
const MINUTE_AT = 276;
const HOUR_AT = 263;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** Progress of a sub-phase [a, b] inside the global progress t. */
const phase = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeIn = (x: number) => x * x * x;

/**
 * The Détour: the clock stops, its second hand runs backwards, the years unwind
 * 2026 → 2006, the face rushes at the camera and an iris opens onto the museum.
 * Driven by one requestAnimationFrame loop writing styles directly (no React render per frame).
 * Skippable with the button or Escape. Reduced motion: a 1.2 s crossfade.
 */
export function DetourTransition() {
  const end = useMuseum((s) => s.endDetour);
  const reduced = useExperience((s) => s.reducedMotion);
  const rootRef = useRef<HTMLDivElement>(null);
  const faceRef = useRef<SVGGElement>(null);
  const secondRef = useRef<SVGLineElement>(null);
  const minuteRef = useRef<SVGLineElement>(null);
  const yearRef = useRef<HTMLParagraphElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const finishRef = useRef<() => void>(() => {});
  const [announce, setAnnounce] = useState('Le temps se retourne.');

  useEffect(() => {
    skipRef.current?.focus();
    const root = rootRef.current!;
    const duration = reduced ? REDUCED_MS : FULL_MS;
    const start = performance.now();
    let raf = 0;
    let done = false;

    const finish = () => {
      if (done) return;
      done = true;
      cancelAnimationFrame(raf);
      end();
      requestAnimationFrame(() => document.getElementById('museum-title')?.focus());
    };

    const frame = (now: number) => {
      const t = clamp01((now - start) / duration);
      if (reduced) {
        root.style.opacity = String(t < 0.6 ? 1 : 1 - phase(t, 0.6, 1));
      } else {
        // 1. the clock stops (0 → 0.12), 2. the second hand runs backwards, faster and faster
        const spin = easeIn(phase(t, 0.12, 0.62));
        secondRef.current?.setAttribute('transform', `rotate(${-spin * 360 * 7} 200 200)`);
        minuteRef.current?.setAttribute('transform', `rotate(${MINUTE_AT - spin * 360} 200 200)`);
        // 3. the years run backwards, then the hall resolves on the present
        const back = phase(t, 0.12, 0.58);
        const year = t < 0.58 ? Math.round(2026 - 20 * easeInOut(back)) : t < 0.78 ? 2006 + Math.round(40 * phase(t, 0.6, 0.78)) : 2026;
        if (yearRef.current && yearRef.current.textContent !== String(year)) yearRef.current.textContent = String(year);
        // 4. the face rushes at the camera; 5. an iris opens in its centre
        const push = easeIn(phase(t, 0.55, 0.85));
        faceRef.current?.setAttribute('transform', `translate(200 200) scale(${1 + push * 7}) translate(-200 -200)`);
        if (copyRef.current) copyRef.current.style.opacity = String(1 - phase(t, 0.5, 0.6));
        root.style.setProperty('--iris', `${easeInOut(phase(t, 0.7, 0.95)) * 150}%`);
        // 6. one soft flash at the threshold (≤ 120 ms, never repeated)
        const f = phase(t, 0.76, 0.795);
        if (flashRef.current) flashRef.current.style.opacity = String(f > 0 && f < 1 ? 0.45 * Math.sin(f * Math.PI) : 0);
        root.style.opacity = String(1 - phase(t, 0.93, 1));
      }
      if (t >= 1) finish();
      else raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    const welcome = window.setTimeout(() => setAnnounce('Bienvenue dans le musée des réussites de l’Humanité.'), duration * 0.8);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        finish();
      }
    };
    window.addEventListener('keydown', onKey);
    finishRef.current = finish;
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(welcome);
      window.removeEventListener('keydown', onKey);
    };
  }, [end, reduced]);

  return (
    <div ref={rootRef} className="detour" data-reduced={reduced || undefined} role="dialog" aria-modal="true" aria-label="Le Détour">
      <div className="detour__dark" aria-hidden="true" />
      <svg className="detour__clock" viewBox="0 0 400 400" aria-hidden="true">
        <defs>
          <radialGradient id="detour-face" cx="50%" cy="42%" r="60%">
            <stop offset="0" stopColor="#141d33" />
            <stop offset="1" stopColor="#05070f" />
          </radialGradient>
          <radialGradient id="detour-core" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#ecfffb" />
            <stop offset="0.4" stopColor="#5fe3d6" stopOpacity="0.55" />
            <stop offset="1" stopColor="#5fe3d6" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g ref={faceRef}>
          <circle cx="200" cy="200" r="178" fill="url(#detour-face)" stroke="#c9a46a" strokeWidth="3" />
          <circle cx="200" cy="200" r="164" fill="none" stroke="#c9a46a" strokeOpacity="0.35" />
          {Array.from({ length: 60 }, (_, i) => (
            <line
              key={i}
              x1="200" y1={i % 5 === 0 ? 44 : 50} x2="200" y2="58"
              stroke="#ddbd8a" strokeOpacity={i % 5 === 0 ? 0.9 : 0.35} strokeWidth={i % 5 === 0 ? 3 : 1}
              transform={`rotate(${i * 6} 200 200)`}
            />
          ))}
          <line x1="200" y1="200" x2="200" y2="118" stroke="#ecd6b0" strokeWidth="7" strokeLinecap="round" transform={`rotate(${HOUR_AT} 200 200)`} />
          <line ref={minuteRef} x1="200" y1="200" x2="200" y2="82" stroke="#ecd6b0" strokeWidth="5" strokeLinecap="round" transform={`rotate(${MINUTE_AT} 200 200)`} />
          <line ref={secondRef} x1="200" y1="232" x2="200" y2="62" stroke="#5fe3d6" strokeWidth="2" strokeLinecap="round" />
          <circle cx="200" cy="200" r="26" fill="url(#detour-core)" />
          <circle cx="200" cy="200" r="6" fill="#c9a46a" />
        </g>
      </svg>
      <div ref={copyRef} className="detour__copy">
        <p className="detour__kicker">Le temps se retourne.</p>
        <p ref={yearRef} className="detour__year" aria-hidden="true">2026</p>
        <p className="detour__route" aria-hidden="true">2026 → 2006 → 2046</p>
      </div>
      <div ref={flashRef} className="detour__flash" aria-hidden="true" />
      <p className="visually-hidden" aria-live="polite">{announce}</p>
      <button ref={skipRef} type="button" className="btn-etched detour__skip" onClick={() => finishRef.current()}>
        Passer
      </button>
    </div>
  );
}
