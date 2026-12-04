import { create } from 'zustand';
import type { Era } from '../scenes/eras';

export interface Message {
  id: string;
  role: 'visitor' | 'nexi';
  /** plain text only: always rendered as text, never as HTML */
  text: string;
  at: number;
}

export interface AssistantState {
  open: boolean;
  skin: Era;
  messages: Message[];
  setOpen: (v: boolean) => void;
  setSkin: (e: Era) => void;
  send: (text: string) => void;
  reset: () => void;
}

let seq = 0;
const id = () => `m${Date.now().toString(36)}${(seq++).toString(36)}`;

export const useAssistant = create<AssistantState>((set, get) => ({
  open: false,
  skin: 'resilience',
  messages: [],
  setOpen: (v) => set({ open: v }),
  setSkin: (e) => set({ skin: e }),
  send: (text) => {
    const clean = text.trim().slice(0, 500);
    if (!clean) return;
    // Nexi's real answers arrive in Part 06; for now the archivist acknowledges.
    set({
      messages: [
        ...get().messages,
        { id: id(), role: 'visitor', text: clean, at: Date.now() },
        { id: id(), role: 'nexi', text: 'Nexi s’installe dans le musée. Revenez bientôt.', at: Date.now() },
      ],
    });
  },
  reset: () => set({ messages: [], open: false }),
}));
