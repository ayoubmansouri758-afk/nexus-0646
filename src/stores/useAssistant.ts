import { create } from 'zustand';
import { ERAS, type Era } from '../scenes/eras';
import { buildAnswer, type NexiAction, type NexiSource } from '../nexi/answers';
import { matchIntent } from '../nexi/intents';
import { askLive } from '../nexi/live';
import { useNexiTour } from './useNexiTour';
import { useTimeline } from './useTimeline';

export interface Message {
  id: string;
  role: 'visitor' | 'nexi';
  /** Plain text only: always rendered as text, never as HTML. */
  text: string;
  at: number;
  /** Action chips offered with an assistant answer. */
  actions?: NexiAction[];
  /** Data source cited by an assistant answer. */
  source?: NexiSource;
}

export interface AssistantState {
  open: boolean;
  skin: Era;
  messages: Message[];
  /** An answer is being prepared: the panel shows dots and a status sentence. */
  typing: boolean;
  /** Optional external service. Off by default (Part 06 §4.2). */
  live: boolean;
  setOpen: (v: boolean) => void;
  setSkin: (e: Era) => void;
  setLive: (v: boolean) => void;
  send: (text: string) => void;
  reset: () => void;
}

export const ANSWER_DELAY_MS = 360;
const STORAGE_KEY = 'nexus0646:nexi-messages';
const MAX_MESSAGES = 20;

let seq = 0;
const id = () => `m${Date.now().toString(36)}${(seq++).toString(36)}`;

function readStoredMessages(): Message[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((m): m is Message => {
        if (!m || typeof m !== 'object') return false;
        const candidate = m as Partial<Message>;
        return (
          (candidate.role === 'visitor' || candidate.role === 'nexi') &&
          typeof candidate.text === 'string' &&
          typeof candidate.id === 'string'
        );
      })
      .slice(-MAX_MESSAGES);
  } catch {
    return [];
  }
}

function writeStoredMessages(messages: Message[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-MAX_MESSAGES)));
  } catch {
    /* private mode or quota: the conversation still works in memory */
  }
}

export const useAssistant = create<AssistantState>((set, get) => ({
  open: false,
  skin: 'resilience',
  messages: readStoredMessages(),
  typing: false,
  live: false,
  setOpen: (v) => set({ open: v }),
  setSkin: (e) => set({ skin: e }),
  setLive: (v) => set({ live: v }),
  send: (text) => {
    const clean = text.trim().slice(0, 500);
    if (!clean || get().typing) return;

    const visitor: Message = { id: id(), role: 'visitor', text: clean, at: Date.now() };
    const history = [...get().messages, visitor].slice(-MAX_MESSAGES);
    const match = matchIntent(clean);
    set({ messages: history, typing: true });
    writeStoredMessages(history);

    const watchdog = window.setTimeout(() => {
      if (get().typing) set({ typing: false });
    }, 10_000);

    // "Emmène-moi en 2046": answer, then fold the panel and let the cartouche
    // walk the frise. Navigation never waits for the optional live model.
    const depart = (intentYear: number) => {
      window.setTimeout(() => {
        set({ open: false });
        useNexiTour.getState().start(intentYear, useTimeline.getState().currentYear);
      }, 700);
    };

    const deliver = (answer: ReturnType<typeof buildAnswer>) => {
      window.clearTimeout(watchdog);
      const message: Message = {
        id: id(),
        role: 'nexi',
        text: answer.text,
        at: Date.now(),
        actions: answer.actions,
        source: answer.source,
      };
      const next = [...get().messages, message].slice(-MAX_MESSAGES);
      set({ messages: next, typing: false });
      writeStoredMessages(next);
    };

    const scripted = (): ReturnType<typeof buildAnswer> => {
      try {
        return buildAnswer(match);
      } catch {
        return {
          text: 'Je n’ai pas pu préparer cette réponse. Reformulez, ou choisissez une piste ci-dessous.',
          actions: [],
        };
      }
    };
    const targetYear = match.year ?? (match.era ? ERAS[match.era].from : undefined);

    // A navigation command is answered from the catalogue and starts the tour
    // straight away. Live mode would add latency and could miss the movement.
    if (match.id === 'navigate' && targetYear !== undefined) {
      depart(targetYear);
      window.setTimeout(() => deliver(scripted()), ANSWER_DELAY_MS);
      return;
    }

    if (get().live) {
      void askLive(history.map((m) => ({ role: m.role, text: m.text })))
        .then((reply) => {
          deliver(reply ? { text: reply, actions: [] } : scripted());
        })
        .catch(() => deliver(scripted()));
      return;
    }

    window.setTimeout(() => deliver(scripted()), ANSWER_DELAY_MS);
  },
  reset: () => {
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.removeItem(STORAGE_KEY);
      } catch {
        /* ignore */
      }
    }
    set({ messages: [], typing: false, open: false });
  },
}));
