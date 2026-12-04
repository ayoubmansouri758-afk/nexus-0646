// Part 06 §5.9 — the honest site ↔ MCP demo channel.
// The site listens to a read-only SSE stream. The MCP server accepts no command
// from the browser; only its authenticated tools can broadcast an event. If the
// stream drops, the toggle turns off and the museum keeps working.

import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ERAS, type Era } from '../scenes/eras';
import { useAssistant } from '../stores/useAssistant';
import { useMcp } from '../stores/useMcp';
import { useTimeline } from '../stores/useTimeline';
import { useToast } from '../stores/useToast';

const BASE = import.meta.env.VITE_MCP_URL ?? 'http://127.0.0.1:8787';

export type ExhibitId = 'climate' | 'casse' | 'cyber' | 'greenskill' | 'televora' | 'assistant';

const EXHIBITS: Record<ExhibitId, { label: string; to: string }> = {
  climate: { label: 'l’Observatoire du climat', to: 'climate' },
  casse: { label: 'le Casse-site', to: '/defi/casse-site' },
  cyber: { label: 'Cyber Escape', to: '/defi/cyber-escape' },
  greenskill: { label: 'GreenSkill', to: '/defi/greenskill' },
  televora: { label: 'TELEVORA', to: '/defi/televora' },
  assistant: { label: 'Nexi', to: 'assistant' },
};

interface SetEraEvent {
  type: 'set_era';
  era: Era;
}

interface OpenExhibitEvent {
  type: 'open_exhibit';
  exhibit: ExhibitId;
}

type SiteEvent = SetEraEvent | OpenExhibitEvent | { type: 'ready' };

function isEra(value: unknown): value is Era {
  return typeof value === 'string' && value in ERAS;
}

function isExhibit(value: unknown): value is ExhibitId {
  return typeof value === 'string' && value in EXHIBITS;
}

function parseEvent(raw: string): SiteEvent | null {
  try {
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== 'object') return null;
    const type = (data as { type?: unknown }).type;
    if (type === 'ready') return { type: 'ready' };
    if (type === 'set_era') {
      const era = (data as { era?: unknown }).era;
      return isEra(era) ? { type: 'set_era', era } : null;
    }
    if (type === 'open_exhibit') {
      const exhibit = (data as { exhibit?: unknown }).exhibit;
      return isExhibit(exhibit) ? { type: 'open_exhibit', exhibit } : null;
    }
    return null;
  } catch {
    return null;
  }
}

export function useMcpBridge(): void {
  const enabled = useMcp((s) => s.enabled);
  const setConnected = useMcp((s) => s.setConnected);
  const setEnabled = useMcp((s) => s.setEnabled);
  const setYear = useTimeline((s) => s.setYear);
  const setSkin = useAssistant((s) => s.setSkin);
  const setOpenAssistant = useAssistant((s) => s.setOpen);
  const navigate = useNavigate();
  const push = useToast((s) => s.push);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined' || typeof window.EventSource === 'undefined') return;

    const source = new EventSource(`${BASE}/events`);

    source.onopen = () => setConnected(true);

    source.onmessage = (message) => {
      const event = parseEvent(message.data);
      if (!event) return;

      if (event.type === 'ready') {
        setConnected(true);
        return;
      }

      if (event.type === 'set_era') {
        const era = event.era;
        setYear(ERAS[era].from);
        setSkin(era);
        navigate(`/musee/${ERAS[era].from}`);
        push(`Nexi a changé d’époque via MCP : ${ERAS[era].room}.`);
        return;
      }

      const exhibit = EXHIBITS[event.exhibit];
      if (event.exhibit === 'assistant') {
        setOpenAssistant(true);
        push('Nexi a ouvert son panneau via MCP.');
        return;
      }
      if (event.exhibit === 'climate') {
        navigate(`/musee/${useTimeline.getState().currentYear}?panneau=climat`);
      } else {
        navigate(exhibit.to);
      }
      push(`Nexi a ouvert ${exhibit.label} via MCP.`);
    };

    source.onerror = () => {
      setConnected(false);
      setEnabled(false);
      push('Connexion MCP interrompue. Le musée continue sans elle.');
    };

    return () => source.close();
  }, [enabled, navigate, push, setConnected, setEnabled, setOpenAssistant, setSkin, setYear]);
}
