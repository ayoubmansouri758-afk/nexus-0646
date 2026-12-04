// The site control channel. One process holds the SSE connections opened by
// the public museum; the action tools broadcast to them. The channel is
// deliberately in-memory: it is a demo bridge, not a message queue.
//
// If no site is connected, an action returns `ok: false` instead of pretending
// the museum moved. The browser never sends commands on this channel.

import type { EraId, ExhibitId } from './types.js';

export type SiteEvent =
  | { type: 'ready' }
  | { type: 'set_era'; era: EraId; year: number }
  | { type: 'open_exhibit'; exhibit: ExhibitId };

export interface SiteClient {
  send(event: SiteEvent): void;
  close(): void;
}

export class SiteChannel {
  private readonly clients = new Set<SiteClient>();
  private last: SiteEvent | null = null;

  add(client: SiteClient): () => void {
    this.clients.add(client);
    return () => {
      this.clients.delete(client);
    };
  }

  get count(): number {
    return this.clients.size;
  }

  get lastEvent(): SiteEvent | null {
    return this.last;
  }

  /** Send to every connected site, dropping clients that throw. */
  broadcast(event: SiteEvent): number {
    this.last = event;
    let sent = 0;
    for (const client of [...this.clients]) {
      try {
        client.send(event);
        sent += 1;
      } catch {
        this.clients.delete(client);
      }
    }
    return sent;
  }

  closeAll(): void {
    for (const client of [...this.clients]) {
      try {
        client.close();
      } catch {
        /* a dead stream is already gone */
      }
    }
    this.clients.clear();
  }
}

/** The process-wide channel used by the HTTP entry and the action tools. */
export const siteChannel = new SiteChannel();
