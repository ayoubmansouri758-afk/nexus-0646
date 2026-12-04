import { useEffect, useState } from 'react';
import { useExperience } from '../stores/useExperience';

/** The operating-system preference, live. */
export function useSystemReducedMotion(): boolean {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

/** What the interface should do: the OS preference, unless the visitor chose in the help panel. */
export function useReducedMotion(): boolean {
  return useExperience((s) => s.reducedMotion);
}
