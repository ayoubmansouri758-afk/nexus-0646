// The shapes of the museum data exported by `npm run data:export`.
// The MCP server reads a JSON copy; it never imports the site's TypeScript
// modules, so the package stays independently installable and testable.

export type EraId = 'origines' | 'reseaux' | 'resilience' | 'solutions' | 'horizon';
export type RoomId = EraId | 'anniversaire';
export type Nature = 'reel' | 'projection' | 'prospective';
export type EventKind = 'real' | 'projection' | 'speculative';
export type ScenarioId = 'ssp126' | 'ssp245' | 'ssp585';
export type ChallengeId = 'casse-site' | 'cyber-escape' | 'greenskill' | 'ia' | 'televora';
export type ExhibitId = 'climate' | 'casse' | 'cyber' | 'greenskill' | 'televora' | 'assistant';

export interface Point {
  year: number;
  value: number;
}

export interface MuseumEvent {
  id: string;
  year: number;
  month?: number;
  title: string;
  summary: string;
  nature: Nature;
  room: RoomId;
  era: EraId;
  tags?: string[];
  source?: string;
  basis?: string;
  scenario?: ScenarioId;
  range?: [number, number];
  problem?: string;
  solution?: string;
}

export interface MuseumArtifact {
  id: string;
  name: string;
  description: string;
}

export interface MuseumRoom {
  id: RoomId;
  name: string;
  years: [number, number];
  promise: string;
  text: string;
  speculative: boolean;
  artifacts: MuseumArtifact[];
  accessibility: string[];
}

export interface EraRecord {
  id: EraId;
  label: string;
  years: [number, number];
  mood: string;
}

export interface Scenario {
  id: ScenarioId;
  code: string;
  name: string;
  best: number;
  low: number;
  high: number;
}

export interface ClimateData {
  temperature: {
    baseline: string;
    unit: string;
    points: Point[];
    source: string;
  };
  projections: {
    period: string;
    baseline: string;
    scenarios: Scenario[];
    source: string;
  };
  ozone: {
    maxArea: Point[];
    meanArea: Point[];
    minOzone: Point[];
    recovery: Array<{ region: string; year: number }>;
    source: string;
  };
  seaLevel: {
    latest: { value: number; uncertainty: number; date: string; sourceId: string };
    rate: { value: number; unit: string; sourceId: string };
    acceleration: { factor: number; sourceId: string };
    floor2046: number;
    source: string;
  };
}

export interface MuseumChallenge {
  id: ChallengeId;
  title: string;
  partner: string;
  summary: string;
}

export interface MuseumSource {
  label: string;
  url: string;
  accessed: string;
}

export interface MuseumData {
  version: number;
  generated: string;
  rules: string[];
  sources: Record<string, MuseumSource>;
  eras: EraRecord[];
  rooms: MuseumRoom[];
  events: MuseumEvent[];
  climate: ClimateData;
  anniversary: Record<string, unknown>;
  challenges: MuseumChallenge[];
  tour: Array<{ id: string; roomId: RoomId; year: number; title: string; caption: string; duration: number }>;
}

export const ERA_IDS: EraId[] = ['origines', 'reseaux', 'resilience', 'solutions', 'horizon'];
export const CHALLENGE_IDS: ChallengeId[] = [
  'casse-site',
  'cyber-escape',
  'greenskill',
  'ia',
  'televora',
];
export const EXHIBIT_IDS: ExhibitId[] = [
  'climate',
  'casse',
  'cyber',
  'greenskill',
  'televora',
  'assistant',
];
