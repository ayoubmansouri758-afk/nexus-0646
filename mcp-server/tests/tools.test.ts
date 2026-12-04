import { afterEach, describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { SiteChannel, type SiteEvent } from '../src/channel.js';
import { clearMuseumDataCache, loadMuseumData } from '../src/data/loader.js';
import { ToolError } from '../src/errors.js';
import { createServer } from '../src/server.js';
import { climateMetricSchema, getClimateMetric } from '../src/tools/getClimateMetric.js';
import { explainChallenge } from '../src/tools/explainChallenge.js';
import { getRoom, getRoomSchema } from '../src/tools/getRoom.js';
import { openExhibit, openExhibitSchema } from '../src/tools/openExhibit.js';
import { searchTimeline, searchTimelineSchema } from '../src/tools/searchTimeline.js';
import { setEra, setEraSchema } from '../src/tools/setEra.js';

const data = loadMuseumData();

function captureChannel(): { channel: SiteChannel; events: SiteEvent[] } {
  const channel = new SiteChannel();
  const events: SiteEvent[] = [];
  channel.add({ send: (event) => events.push(event), close: () => undefined });
  return { channel, events };
}

describe('data loading', () => {
  it('loads the same museum data as the site', () => {
    expect(data.events.length).toBeGreaterThan(50);
    expect(data.rooms.map((room) => room.id)).toContain('anniversaire');
    expect(data.climate.seaLevel.floor2046).toBe(203);
    expect(data.rules.length).toBeGreaterThan(0);
  });

  it('can drop and reload its cache', () => {
    clearMuseumDataCache();
    expect(loadMuseumData().events.length).toBe(data.events.length);
  });
});

describe('search_timeline', () => {
  it('validates its input', () => {
    expect(searchTimelineSchema.safeParse({ year: 2050 }).success).toBe(false);
    expect(searchTimelineSchema.safeParse({ year: 1999 }).success).toBe(false);
    expect(searchTimelineSchema.safeParse({ limit: 9 }).success).toBe(false);
    expect(searchTimelineSchema.safeParse({ limit: 0 }).success).toBe(false);
    expect(searchTimelineSchema.safeParse({ query: 'x'.repeat(121) }).success).toBe(false);
    expect(searchTimelineSchema.safeParse({ year: 2006 }).success).toBe(true);
  });

  it('filters by year and defaults to three results', () => {
    const output = searchTimeline(data, { year: 2006 });
    expect(output.results.length).toBeGreaterThan(0);
    expect(output.results.length).toBeLessThanOrEqual(3);
    for (const result of output.results) expect(result.year).toBe(2006);
  });

  it('caps results at five even when asked for more', () => {
    const output = searchTimeline(data, { limit: 5 });
    expect(output.results.length).toBe(5);
  });

  it('searches text without accents and maps kinds', () => {
    const output = searchTimeline(data, { query: 'accord de paris' });
    expect(output.results.length).toBeGreaterThan(0);
    expect(output.results[0]?.title.toLowerCase()).toContain('paris');
    expect(output.results[0]?.kind).toBe('real');
  });

  it('filters by era and kind', () => {
    const output = searchTimeline(data, { era: 'solutions', kind: 'projection', limit: 5 });
    expect(output.results.length).toBeGreaterThan(0);
    for (const result of output.results) expect(result.kind).toBe('projection');
  });

  it('returns an empty array rather than inventing a result', () => {
    expect(searchTimeline(data, { query: 'zzzz-introuvable-zzzz' }).results).toEqual([]);
    expect(searchTimeline(data, { year: 2046, era: 'origines' }).results).toEqual([]);
  });

  it('never returns a non-http source', () => {
    for (const result of searchTimeline(data, { limit: 5 }).results) {
      if (result.source) expect(result.source).toMatch(/^https:\/\//);
    }
  });
});

describe('get_climate_metric', () => {
  it('validates its input', () => {
    expect(climateMetricSchema.safeParse({ metric: 'temperature', year: 1992 }).success).toBe(false);
    expect(climateMetricSchema.safeParse({ metric: 'temperature', year: 2047 }).success).toBe(false);
    expect(climateMetricSchema.safeParse({ metric: 'wind', year: 2024 }).success).toBe(false);
    expect(climateMetricSchema.safeParse({ metric: 'temperature', year: 2024 }).success).toBe(true);
  });

  it('returns the 2024 observed temperature with its NASA baseline', () => {
    const output = getClimateMetric(data, { metric: 'temperature', year: 2024 });
    expect(output).toMatchObject({
      metric: 'temperature',
      year: 2024,
      value: 1.28,
      unit: '°C',
      kind: 'observed',
      baseline: 'moyenne 1951–1980',
    });
    expect(output.source).toContain('nasa.gov');
  });

  it('returns the nearest observation for a non-sampled year', () => {
    const output = getClimateMetric(data, { metric: 'temperature', year: 2017 });
    expect(output.year).toBe(2016);
    expect(output.kind).toBe('observed');
    expect(output.disclaimer).toContain('2017');
  });

  it('requires a scenario for a future temperature year', () => {
    expect(() => getClimateMetric(data, { metric: 'temperature', year: 2046 })).toThrowError(ToolError);
    try {
      getClimateMetric(data, { metric: 'temperature', year: 2046 });
    } catch (error) {
      expect((error as ToolError).code).toBe('scenario_required');
    }
  });

  it('labels a 2046 temperature as an IPCC projection with the right baseline', () => {
    const output = getClimateMetric(data, { metric: 'temperature', year: 2046, scenario: 'ssp245' });
    expect(output).toMatchObject({
      metric: 'temperature',
      year: 2046,
      value: 2,
      low: 1.6,
      high: 2.5,
      kind: 'projection',
      baseline: '1850–1900',
    });
    expect(output.disclaimer).toContain('2041–2060');
  });

  it('returns the observed 2026 ozone area and refuses a future one', () => {
    const output = getClimateMetric(data, { metric: 'ozone_area', year: 2026 });
    expect(output).toMatchObject({ value: 27.1, kind: 'observed' });
    expect(output.disclaimer).toContain('pas guéri');

    try {
      getClimateMetric(data, { metric: 'ozone_area', year: 2046 });
      throw new Error('should have thrown');
    } catch (error) {
      expect((error as ToolError).code).toBe('no_ozone_projection');
    }
  });

  it('returns the latest sea level and a labelled linear floor for 2046', () => {
    const observed = getClimateMetric(data, { metric: 'sea_level', year: 2026 });
    expect(observed).toMatchObject({ value: 115.1, kind: 'observed', year: 2026 });

    const future = getClimateMetric(data, { metric: 'sea_level', year: 2046 });
    expect(future).toMatchObject({ value: 203, kind: 'projection', year: 2046 });
    expect(future.disclaimer).toContain('Plancher');
  });
});

describe('get_room', () => {
  it('validates its input', () => {
    expect(getRoomSchema.safeParse({ year: 2050 }).success).toBe(false);
    expect(getRoomSchema.safeParse({ roomId: 'origines' }).success).toBe(true);
  });

  it('returns a room by id with artifacts and accessibility notes', () => {
    const room = getRoom(data, { roomId: 'origines' });
    expect(room.id).toBe('origines');
    expect(room.artifacts.length).toBeGreaterThan(0);
    expect(room.accessibility.length).toBeGreaterThan(0);
    for (const artifact of room.artifacts) expect(['real', 'speculative']).toContain(artifact.kind);
  });

  it('resolves a year to the room shown by the site', () => {
    expect(getRoom(data, { year: 2015 }).id).toBe('reseaux');
    expect(getRoom(data, { year: 2026 }).id).toBe('anniversaire');
    expect(getRoom(data, { year: 2046 }).id).toBe('horizon');
  });

  it('rejects an unknown room and a missing filter', () => {
    expect(() => getRoom(data, { roomId: 'inconnue' })).toThrowError(ToolError);
    expect(() => getRoom(data, {})).toThrowError(ToolError);
  });
});

describe('explain_challenge', () => {
  it('explains all five challenges with a brief, an implementation and a URL', () => {
    for (const id of ['casse-site', 'cyber-escape', 'greenskill', 'ia', 'televora'] as const) {
      const output = explainChallenge(data, { id });
      expect(output.id).toBe(id);
      expect(output.name.length).toBeGreaterThan(0);
      expect(output.organizer.length).toBeGreaterThan(0);
      expect(output.brief.length).toBeGreaterThan(20);
      expect(output.implementation.length).toBeGreaterThan(20);
      expect(output.tryIt.url).toMatch(/^\/#\/defi\//);
    }
  });

  it('rejects an unknown challenge', () => {
    expect(() => explainChallenge(data, { id: 'nope' as never })).toThrowError(ToolError);
  });
});

describe('action tools', () => {
  it('validates confirm and era', () => {
    expect(setEraSchema.safeParse({ era: 'origines' }).success).toBe(false);
    expect(setEraSchema.safeParse({ era: 'origines', confirm: false }).success).toBe(true);
    expect(setEraSchema.safeParse({ era: 'inconnue', confirm: true }).success).toBe(false);
    expect(openExhibitSchema.safeParse({ exhibit: 'climate' }).success).toBe(false);
  });

  it('set_era refuses to mutate without confirmation', () => {
    const { channel, events } = captureChannel();
    const output = setEra(data, channel, { era: 'origines', confirm: false });
    expect(output.ok).toBe(false);
    expect(output.message).toContain('Confirmation requise');
    expect(events).toEqual([]);
  });

  it('set_era reports honestly when no site is connected', () => {
    const channel = new SiteChannel();
    const output = setEra(data, channel, { era: 'solutions', confirm: true });
    expect(output.ok).toBe(false);
    expect(output.message).toContain('Aucun site connecté');
  });

  it('set_era broadcasts to the connected site', () => {
    const { channel, events } = captureChannel();
    const output = setEra(data, channel, { era: 'horizon', confirm: true });
    expect(output).toMatchObject({ ok: true, era: 'horizon', year: 2036 });
    expect(events).toEqual([{ type: 'set_era', era: 'horizon', year: 2036 }]);
  });

  it('open_exhibit refuses to mutate without confirmation', () => {
    const { channel, events } = captureChannel();
    const output = openExhibit(channel, { exhibit: 'climate', confirm: false });
    expect(output.ok).toBe(false);
    expect(events).toEqual([]);
  });

  it('open_exhibit reports honestly when no site is connected', () => {
    const channel = new SiteChannel();
    const output = openExhibit(channel, { exhibit: 'casse', confirm: true });
    expect(output.ok).toBe(false);
    expect(output.message).toContain('Aucun site connecté');
  });

  it('open_exhibit broadcasts to the connected site', () => {
    const { channel, events } = captureChannel();
    const output = openExhibit(channel, { exhibit: 'greenskill', confirm: true });
    expect(output.ok).toBe(true);
    expect(events).toEqual([{ type: 'open_exhibit', exhibit: 'greenskill' }]);
  });
});

describe('MCP registration', () => {
  afterEach(() => {
    // Each test closes its own transports.
  });

  it('lists six tools with read/action annotations and calls a read tool', async () => {
    const { channel } = captureChannel();
    const server = createServer({ data, channel });
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    await server.connect(serverTransport);
    const client = new Client({ name: 'nexus-test', version: '1.0.0' });
    await client.connect(clientTransport);

    try {
      const list = await client.listTools();
      expect(list.tools).toHaveLength(6);
      const names = list.tools.map((tool) => tool.name).sort();
      expect(names).toEqual([
        'explain_challenge',
        'get_climate_metric',
        'get_room',
        'open_exhibit',
        'search_timeline',
        'set_era',
      ]);

      const search = list.tools.find((tool) => tool.name === 'search_timeline');
      expect(search?.annotations?.readOnlyHint).toBe(true);
      const action = list.tools.find((tool) => tool.name === 'set_era');
      expect(action?.annotations?.readOnlyHint).toBe(false);
      expect(action?.description).toContain('ACTION');

      const result = await client.callTool({
        name: 'search_timeline',
        arguments: { year: 2006, limit: 2 },
      });
      expect(result.isError).toBeFalsy();
      const structured = result.structuredContent as { results: Array<{ year: number }> };
      expect(structured.results).toHaveLength(2);
      for (const entry of structured.results) expect(entry.year).toBe(2006);
    } finally {
      await client.close();
      await server.close();
    }
  });

  it('turns a schema or domain error into an actionable isError result', async () => {
    const { channel } = captureChannel();
    const server = createServer({ data, channel });
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    await server.connect(serverTransport);
    const client = new Client({ name: 'nexus-test', version: '1.0.0' });
    await client.connect(clientTransport);

    try {
      const result = await client.callTool({
        name: 'get_climate_metric',
        arguments: { metric: 'temperature', year: 2046 },
      });
      expect(result.isError).toBe(true);
      expect(result.structuredContent).toMatchObject({ error: 'scenario_required' });
    } finally {
      await client.close();
      await server.close();
    }
  });

  it('runs an action tool through the MCP layer with confirmation', async () => {
    const { channel, events } = captureChannel();
    const server = createServer({ data, channel });
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    await server.connect(serverTransport);
    const client = new Client({ name: 'nexus-test', version: '1.0.0' });
    await client.connect(clientTransport);

    try {
      const refused = await client.callTool({
        name: 'set_era',
        arguments: { era: 'origines', confirm: false },
      });
      expect(refused.structuredContent).toMatchObject({ ok: false });

      const accepted = await client.callTool({
        name: 'set_era',
        arguments: { era: 'origines', confirm: true },
      });
      expect(accepted.structuredContent).toMatchObject({ ok: true, era: 'origines', year: 2006 });
      expect(events).toEqual([{ type: 'set_era', era: 'origines', year: 2006 }]);
    } finally {
      await client.close();
      await server.close();
    }
  });
});
