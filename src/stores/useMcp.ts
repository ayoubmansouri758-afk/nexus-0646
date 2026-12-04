import { create } from 'zustand';

export interface McpState {
  /** The visitor opted into the demo control channel. Never persisted. */
  enabled: boolean;
  /** The SSE stream to the local MCP server is open. */
  connected: boolean;
  setEnabled: (v: boolean) => void;
  setConnected: (v: boolean) => void;
}

export const useMcp = create<McpState>((set) => ({
  enabled: false,
  connected: false,
  setEnabled: (v) => set(v ? { enabled: true } : { enabled: false, connected: false }),
  setConnected: (v) => set({ connected: v }),
}));
