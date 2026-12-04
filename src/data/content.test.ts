import { describe, expect, it } from 'vitest';
import { ENTRY_COUNT, TIMELINE } from './timeline';
import { EDITIONS, NUMBERS, ROOM_ORDER, ROOMS, resolveRoomId } from './rooms';
import { isSourceId } from './sources';
import { TOUR } from './tour';
import { fr } from '../lib/typo';
import { ARTIFACT_ART_IDS } from '../components/museum/ArtifactArt';

const FORBIDDEN = /révolutionnaire|disruptif|magique|incroyable/i;
const TRADEMARK_ART = /logo|clippy|siri|alexa|cortana/i;

describe('timeline', () => {
  it('has enough real and future entries', () => {
    expect(TIMELINE.filter((e) => e.kind === 'real').length).toBeGreaterThanOrEqual(40);
    expect(TIMELINE.filter((e) => e.year > 2026).length).toBeGreaterThanOrEqual(20);
  });

  it('keeps ids unique and years within 2006–2046', () => {
    expect(new Set(TIMELINE.map((e) => e.id)).size).toBe(TIMELINE.length);
    for (const e of TIMELINE) {
      expect(e.year).toBeGreaterThanOrEqual(2006);
      expect(e.year).toBeLessThanOrEqual(2046);
    }
  });

  it('sources every real event and every projection', () => {
    for (const e of TIMELINE.filter((x) => x.kind !== 'speculative')) {
      expect(!!e.source).toBe(true);
      expect(isSourceId(e.source!) || /^https:\/\//.test(e.source!)).toBe(true);
    }
    for (const e of TIMELINE.filter((x) => x.kind === 'projection')) expect(!!e.basis).toBe(true);
  });

  it('never presents the future as fact', () => {
    for (const e of TIMELINE.filter((x) => x.year > 2026)) expect(e.kind === 'real').toBe(false);
    for (const e of TIMELINE.filter((x) => x.kind === 'speculative')) {
      expect(!!e.problem && !!e.solution).toBe(true);
      expect(e.source).toBe(undefined);
    }
  });

  it('places every entry in an existing room', () => {
    for (const e of TIMELINE) expect(ROOM_ORDER).toContain(e.roomId);
    expect(TIMELINE.find((e) => e.year === 2026)!.roomId).toBe('anniversaire');
  });

  it('uses the precise museum voice', () => {
    for (const e of TIMELINE) expect(`${e.title} ${e.summary}`).not.toMatch(FORBIDDEN);
  });

  it('counts entries per year for the timeline dots', () => {
    expect(ENTRY_COUNT[2012]).toBe(4);
    expect(ENTRY_COUNT[2042]).toBe(undefined);
  });
});

describe('rooms', () => {
  it('gives each of the six rooms 3+ artifacts, a script and accessibility notes', () => {
    expect(ROOM_ORDER.length).toBe(6);
    for (const id of ROOM_ORDER) {
      const r = ROOMS[id];
      expect(r.artifacts.length).toBeGreaterThanOrEqual(3);
      expect(r.script.length).toBeGreaterThan(40);
      expect(r.accessibility.length).toBeGreaterThan(0);
      for (const a of r.artifacts) expect(`${a.name} ${a.description}`).not.toMatch(TRADEMARK_ART);
    }
  });

  it('has an original drawing for every artifact', () => {
    for (const id of ROOM_ORDER) for (const a of ROOMS[id].artifacts) expect(ARTIFACT_ART_IDS).toContain(a.id);
  });

  it('labels every future artifact as fiction or projection', () => {
    for (const id of ['solutions', 'horizon'] as const) {
      for (const a of ROOMS[id].artifacts) expect(a.description).toMatch(/Fiction prospective|Projection/);
    }
  });

  it('resolves room routes, including /salle/2026', () => {
    expect(resolveRoomId('2026')).toBe('anniversaire');
    expect(resolveRoomId('reseaux')).toBe('reseaux');
    expect(resolveRoomId('nulle-part')).toBeNull();
  });

  it('lists 20 editions from 2007 and only sourced numbers', () => {
    expect(EDITIONS.length).toBe(20);
    expect(EDITIONS[0]!.year).toBe(2007);
    expect(EDITIONS[19]!.year).toBe(2026);
    for (const n of NUMBERS) expect(isSourceId(n.source)).toBe(true);
  });
});

describe('tour', () => {
  it('has six stops in valid rooms and years', () => {
    expect(TOUR.length).toBe(6);
    for (const s of TOUR) {
      expect(s.roomId === 'atrium' || ROOM_ORDER.includes(s.roomId)).toBe(true);
      expect(s.year).toBeGreaterThanOrEqual(2006);
      expect(s.year).toBeLessThanOrEqual(2046);
    }
  });
});

describe('french typography', () => {
  it('adds no-break spaces before high punctuation', () => {
    expect(fr('Et si ? « Oui » : non !')).toBe('Et si ? « Oui » : non !');
  });
});
