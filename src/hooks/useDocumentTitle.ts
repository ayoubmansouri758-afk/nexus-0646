import { useEffect } from 'react';

const SUFFIX = 'NEXUS 0646';

export function useDocumentTitle(title: string | null): void {
  useEffect(() => {
    document.title = title ? `${title} · ${SUFFIX}` : `${SUFFIX} · Musée des réussites de l’Humanité`;
  }, [title]);
}
