import { create } from 'zustand';

export interface Toast {
  id: number;
  text: string;
}

interface ToastState {
  toasts: Toast[];
  push: (text: string) => void;
  dismiss: (id: number) => void;
}

let next = 1;

export const useToast = create<ToastState>((set, get) => ({
  toasts: [],
  push: (text) => {
    const toast = { id: next++, text };
    set({ toasts: [...get().toasts.slice(-2), toast] });
    window.setTimeout(() => get().dismiss(toast.id), 4000);
  },
  dismiss: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
}));
