import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { generateCrack, generateShards } from '../../game/crack';
import { playGlassShatter } from '../../lib/sfx';
import { useExperience } from '../../stores/useExperience';
import { useCasse } from './useCasse';

/**
 * The first hammer blow: a full-screen glass break, not a permanent overlay.
 * The store keeps the "armed" state for the second click, while this component
 * plays once around the moment of the break and then removes itself.
 */
export function CrackOverlay() {
  const crack = useCasse((s) => s.crack);
  const arsenalOpen = useCasse((s) => s.arsenalOpen);
  const reducedMotion = useExperience((s) => s.reducedMotion);
  const audioEnabled = useExperience((s) => s.audioEnabled);
  const soundedAt = useRef(0);
  const [visible, setVisible] = useState(false);
  const [viewport, setViewport] = useState(() =>
    typeof window === 'undefined' ? { w: 1440, h: 900 } : { w: window.innerWidth, h: window.innerHeight },
  );

  useEffect(() => {
    // Only a fresh break plays. A crack restored from an older session stays
    // armed for the tool bar but never leaves the museum looking broken.
    if (!crack?.at || arsenalOpen) {
      setVisible(false);
      return;
    }
    const age = Date.now() - crack.at;
    if (age > 2400 || age < -1000) {
      setVisible(false);
      return;
    }
    setVisible(true);
    const timer = window.setTimeout(() => setVisible(false), reducedMotion ? 820 : 1500);
    return () => window.clearTimeout(timer);
  }, [crack, crack?.at, crack?.seed, arsenalOpen, reducedMotion]);

  useEffect(() => {
    if (!visible) return;
    const onResize = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [visible]);

  // A fresh break gets its crash sound once, even if React runs the effect twice.
  useEffect(() => {
    if (!crack?.at || arsenalOpen) return;
    if (soundedAt.current === crack.at) return;
    const age = Date.now() - crack.at;
    if (age < 0 || age > 700) return;
    soundedAt.current = crack.at;
    if (audioEnabled) playGlassShatter();
  }, [crack?.at, crack?.seed, arsenalOpen, audioEnabled]);

  if (!crack?.at || !visible) return null;

  const paths = generateCrack(crack.origin, crack.seed, 14);
  const shards = reducedMotion ? [] : generateShards(crack.origin, crack.seed, viewport.w, viewport.h);
  const { x, y } = crack.origin;

  return createPortal(
    <div
      className={reducedMotion ? 'crack-overlay is-reduced' : 'crack-overlay'}
      style={{
        ['--crack-x' as string]: `${x}px`,
        ['--crack-y' as string]: `${y}px`,
      }}
      aria-hidden="true"
    >
      <span className="crack-overlay__flash" />
      <svg className="crack-overlay__svg" width="100%" height="100%">
        <defs>
          <filter id="crack-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.4" />
          </filter>
        </defs>
        {shards.length > 0 ? (
          <g className="crack-overlay__shards">
            {shards.map((shard, i) => (
              <path
                key={`s${i}`}
                d={shard.d}
                style={{
                  ['--shard-dx' as string]: `${shard.dx.toFixed(1)}px`,
                  ['--shard-dy' as string]: `${shard.dy.toFixed(1)}px`,
                  ['--shard-rot' as string]: `${shard.rot.toFixed(1)}deg`,
                  ['--shard-delay' as string]: `${shard.delay.toFixed(3)}s`,
                  ['--shard-opacity' as string]: shard.opacity.toFixed(3),
                }}
              />
            ))}
          </g>
        ) : null}
        <g className="crack-overlay__glow" filter="url(#crack-glow)">
          {paths.map((d, i) => (
            <path key={`g${i}`} d={d} />
          ))}
        </g>
        <g className="crack-overlay__lines">
          {paths.map((d, i) => (
            <path key={`l${i}`} d={d} style={{ animationDelay: `${reducedMotion ? 0 : i * 14}ms` }} />
          ))}
        </g>
        <circle className="crack-overlay__impact" cx={x} cy={y} r="30" />
      </svg>
    </div>,
    document.body,
  );
}
