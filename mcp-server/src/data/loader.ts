// Loads the museum data once. The JSON copy lives in `mcp-server/data/` and is
// refreshed by `npm run sync:data` from the site's canonical `data/museum.json`.
// Two candidates make the loader work from source, from `dist/`, and from a
// packaged install: `src/data/loader.ts` and `dist/data/loader.js` both resolve
// `../../data/museum.json` to `mcp-server/data/museum.json`.

import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type {
  EraId,
  EventKind,
  MuseumData,
  MuseumEvent,
  MuseumRoom,
  Nature,
  RoomId,
} from '../types.js';

const HERE = dirname(fileURLToPath(import.meta.url));

function candidates(): string[] {
  const list = [
    process.env.NEXUS_DATA_FILE,
    resolve(HERE, '../../data/museum.json'),
    resolve(HERE, '../../../data/museum.json'),
  ];
  return list.filter((path): path is string => typeof path === 'string' && path.length > 0);
}

let cached: MuseumData | null = null;

function readJson(path: string): MuseumData {
  const raw = readFileSync(path, 'utf8').replace(/^\uFEFF/, '');
  const parsed: unknown = JSON.parse(raw);
  if (!parsed || typeof parsed !== 'object') {
    throw new Error(`Museum data at ${path} is not an object.`);
  }
  const data = parsed as MuseumData;
  if (!Array.isArray(data.events) || !Array.isArray(data.rooms) || !data.climate) {
    throw new Error(`Museum data at ${path} is missing events, rooms or climate.`);
  }
  return data;
}

/** Load and cache the museum data. Throws with the tried paths when missing. */
export function loadMuseumData(): MuseumData {
  if (cached) return cached;
  const tried: string[] = [];
  for (const path of candidates()) {
    tried.push(path);
    if (existsSync(path)) {
      cached = readJson(path);
      return cached;
    }
  }
  throw new Error(
    `Museum data not found. Run "npm run sync:data" in mcp-server. Tried: ${tried.join(', ')}`,
  );
}

/** Test helper: drop the cache after replacing the data file. */
export function clearMuseumDataCache(): void {
  cached = null;
}

export const NATURE_TO_KIND: Record<Nature, EventKind> = {
  reel: 'real',
  projection: 'projection',
  prospective: 'speculative',
};

export const KIND_TO_NATURE: Record<EventKind, Nature> = {
  real: 'reel',
  projection: 'projection',
  speculative: 'prospective',
};

export function eventKind(event: MuseumEvent): EventKind {
  return NATURE_TO_KIND[event.nature] ?? 'real';
}

/** Lowercase, strip accents and punctuation, collapse spaces. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’‘`]/g, ' ')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** The era a year belongs to, from the museum's own era ranges. */
export function eraForYear(data: MuseumData, year: number): EraId {
  for (const era of data.eras) {
    if (year >= era.years[0] && year <= era.years[1]) return era.id;
  }
  return year < 2006 ? 'origines' : year > 2046 ? 'horizon' : 'resilience';
}

/** The room shown for a year. 2026 is the 20th-anniversary room. */
export function roomForYear(data: MuseumData, year: number): RoomId {
  return year === 2026 ? 'anniversaire' : eraForYear(data, year);
}

/** Find a room by id or by normalised name. */
export function findRoom(data: MuseumData, roomId: string): MuseumRoom | undefined {
  const wanted = normalize(roomId);
  return data.rooms.find((room) => room.id === roomId || normalize(room.name) === wanted);
}

export function eraStart(data: MuseumData, era: EraId): number {
  const record = data.eras.find((entry) => entry.id === era);
  return record ? record.years[0] : 2006;
}
