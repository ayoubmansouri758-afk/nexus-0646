// Tool 3 — get_room (read). One room, its artifacts and its accessibility
// notes. The visitor can ask by id or by year; 2026 resolves to the
// 20th-anniversary room, exactly as the site does.

import * as z from 'zod/v4';
import { ToolError } from '../errors.js';
import { findRoom as findRoomRecord, roomForYear } from '../data/loader.js';
import type { MuseumData, MuseumRoom } from '../types.js';

export const getRoomSchema = z.object({
  roomId: z.string().min(1).max(48).optional(),
  year: z.number().int().min(2006).max(2046).optional(),
});

export type GetRoomInput = z.input<typeof getRoomSchema>;

export interface RoomOutput {
  id: string;
  name: string;
  era: string;
  years: [number, number];
  description: string;
  artifacts: Array<{ name: string; description: string; kind: string }>;
  accessibility: string[];
}

function resolveRoom(data: MuseumData, input: GetRoomInput): MuseumRoom {
  if (input.roomId === undefined && input.year === undefined) {
    throw new ToolError('missing_room', 'Fournissez roomId ou year.');
  }
  if (input.roomId !== undefined) {
    const room = findRoomRecord(data, input.roomId);
    if (!room) {
      throw new ToolError(
        'unknown_room',
        `Salle inconnue : ${input.roomId}. Essayez origines, reseaux, resilience, anniversaire, solutions ou horizon.`,
      );
    }
    return room;
  }
  const year = input.year as number;
  const roomId = roomForYear(data, year);
  const room = data.rooms.find((entry) => entry.id === roomId);
  if (!room) {
    throw new ToolError('unknown_room', `Aucune salle n’est associée à l’année ${year}.`);
  }
  return room;
}

/** Pure room lookup used by the MCP tool and the tests. */
export function getRoom(data: MuseumData, input: GetRoomInput): RoomOutput {
  const room = resolveRoom(data, input);
  const kind = room.speculative ? 'speculative' : 'real';
  return {
    id: room.id,
    name: room.name,
    era: room.id === 'anniversaire' ? 'resilience' : room.id,
    years: [room.years[0], room.years[1]],
    description: room.text,
    artifacts: room.artifacts.map((artifact) => ({
      name: artifact.name,
      description: artifact.description,
      kind,
    })),
    accessibility: [...room.accessibility],
  };
}
