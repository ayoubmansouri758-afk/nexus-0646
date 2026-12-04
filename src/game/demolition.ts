// Part 05 §6 — the cursor-weapon demolition.
// The visitor's pointer becomes a tool; clicks and drags destroy the components
// of a fake museum website. This module is pure: no DOM, no React, no timers.
// The React layer supplies target ids, distances and the current timestamp.

import type { Difficulty, Weapon } from './types';

export type DemolitionLayer = 'screen' | 'board' | 'battery';
export type DemolitionStatus = 'playing' | 'paused' | 'won';

export type TargetKind =
  | 'banner'
  | 'logo'
  | 'nav'
  | 'heading'
  | 'text'
  | 'button'
  | 'media'
  | 'card'
  | 'footer';

export interface TargetSpec {
  id: string;
  /** French label read by the keyboard "plan de démolition". */
  label: string;
  kind: TargetKind;
  /** Which hardware layer this component reveals once broken. */
  layer: DemolitionLayer;
  /** Hit points before difficulty scaling. */
  hp: number;
  /** Base score before weapon, difficulty and combo multipliers. */
  score: number;
}

/**
 * The fake website, top to bottom. Ids are stable because the DOM layer uses
 * them as `data-casse-target`; the keyboard plan uses the labels.
 */
export const DEMOLITION_TARGETS: readonly TargetSpec[] = [
  { id: 'topbar', label: 'Bandeau « Nuit de l’Info »', kind: 'banner', layer: 'screen', hp: 1, score: 40 },
  { id: 'logo', label: 'Logo NEXUS 0646', kind: 'logo', layer: 'screen', hp: 2, score: 90 },
  { id: 'nav', label: 'Menu de navigation', kind: 'nav', layer: 'screen', hp: 2, score: 70 },
  { id: 'header-cta', label: 'Bouton Billetterie', kind: 'button', layer: 'screen', hp: 2, score: 80 },
  { id: 'hero-kicker', label: 'Surtitre du héros', kind: 'heading', layer: 'screen', hp: 1, score: 40 },
  { id: 'hero-title', label: 'Titre principal', kind: 'heading', layer: 'screen', hp: 4, score: 220 },
  { id: 'hero-copy', label: 'Paragraphe d’introduction', kind: 'text', layer: 'screen', hp: 1, score: 50 },
  { id: 'hero-art', label: 'Visuel du héros', kind: 'media', layer: 'screen', hp: 4, score: 180 },
  { id: 'hero-primary', label: 'Bouton « Entrer dans le musée »', kind: 'button', layer: 'board', hp: 2, score: 100 },
  { id: 'hero-secondary', label: 'Bouton « Voir le teaser »', kind: 'button', layer: 'board', hp: 2, score: 90 },
  { id: 'stat-1', label: 'Chiffre « 20 ans d’archives »', kind: 'card', layer: 'board', hp: 2, score: 60 },
  { id: 'stat-2', label: 'Chiffre « 4 ailes »', kind: 'card', layer: 'board', hp: 2, score: 60 },
  { id: 'stat-3', label: 'Chiffre « 1 horloge »', kind: 'card', layer: 'board', hp: 2, score: 60 },
  { id: 'exhibit-1', label: 'Carte « Salle des Origines »', kind: 'card', layer: 'board', hp: 3, score: 120 },
  { id: 'exhibit-2', label: 'Carte « Instrument climatique »', kind: 'card', layer: 'battery', hp: 3, score: 120 },
  { id: 'exhibit-3', label: 'Carte « Casse-site »', kind: 'card', layer: 'battery', hp: 3, score: 120 },
  { id: 'cookie', label: 'Bandeau cookies', kind: 'banner', layer: 'battery', hp: 1, score: 70 },
  { id: 'footer', label: 'Pied de page', kind: 'footer', layer: 'battery', hp: 2, score: 60 },
];

export const DEMOLITION_TARGET_COUNT = DEMOLITION_TARGETS.length;

export interface DifficultyTuning {
  label: string;
  blurb: string;
  /** Multiplier applied to each target's base hit points. */
  hpScale: number;
  /** Multiplier applied to each target's base score. */
  scoreScale: number;
  /** Multiplier applied to the weapon's splash radius. */
  radiusScale: number;
}

export const DEMOLITION_DIFFICULTY: Record<Difficulty, DifficultyTuning> = {
  easy: {
    label: 'Facile',
    blurb: 'Composants fragiles, explosion généreuse',
    hpScale: 0.7,
    scoreScale: 1,
    radiusScale: 1.15,
  },
  normal: {
    label: 'Normal',
    blurb: 'L’équilibre du commissaire',
    hpScale: 1,
    scoreScale: 1.25,
    radiusScale: 1,
  },
  hard: {
    label: 'Difficile',
    blurb: 'Composants renforcés, rayon réduit',
    hpScale: 1.45,
    scoreScale: 1.6,
    radiusScale: 0.9,
  },
};

/** How long a combo survives without a destruction. */
export const COMBO_WINDOW = 3000;
const COMBO_CAP = 3;

export interface DemolitionTarget extends TargetSpec {
  maxHp: number;
  hp: number;
  destroyed: boolean;
  /** 0 = intact, 1 = rubble. Drives the crack overlay in the DOM. */
  damage: number;
  /** Set by fire weapons; the DOM draws flames until burnUntil. */
  burning: boolean;
  burnUntil: number;
}

/** One impact on the glass behind the fake page. */
export interface BackgroundImpact {
  x: number;
  y: number;
  /** 0..2, how hard the shot hit the screen. */
  power: number;
  at: number;
}

/** How long a component keeps burning after a fire hit. */
export const BURN_DURATION = 5200;

/** The glass is considered broken once enough of the screen has been hit. */
export const BACKGROUND_BREAK = 0.68;

export interface DemolitionState {
  status: DemolitionStatus;
  weapon: Weapon;
  difficulty: Difficulty;
  targets: DemolitionTarget[];
  score: number;
  combo: number;
  maxCombo: number;
  /** Shots fired (including misses), used for the end plaque accuracy. */
  shots: number;
  /** Shots that touched at least one target. */
  hits: number;
  startedAt: number;
  lastShotAt: number;
  comboAt: number;
  endedAt: number | null;
  /** Splash radius in CSS pixels after difficulty scaling. */
  radius: number;
  /** 0..1: how much of the screen glass behind the page has been hit. */
  backgroundDamage: number;
  /** Recent impacts, used to draw the cracks on the glass. */
  backgroundHits: BackgroundImpact[];
  /** True once the glass has given way and the hardware is fully visible. */
  backgroundBroken: boolean;
}

export interface NearbyTarget {
  id: string;
  /** Distance in CSS pixels between the strike point and the target box. */
  distance: number;
}

export interface StrikeOutcome {
  /** The target aimed at, or null when the shot hit empty space. */
  targetId: string | null;
  /** True when the strike touched the aimed target. */
  hit: boolean;
  destroyed: string[];
  damaged: string[];
  /** Targets touched by the splash radius (not the aimed one). */
  splash: string[];
  /** Targets that started (or continued) burning after this strike. */
  burning: string[];
  points: number;
  combo: number;
  won: boolean;
}

export function emptyOutcome(targetId: string | null = null): StrikeOutcome {
  return {
    targetId,
    hit: false,
    destroyed: [],
    damaged: [],
    splash: [],
    burning: [],
    points: 0,
    combo: 0,
    won: false,
  };
}

function scaledHp(spec: TargetSpec, difficulty: Difficulty): number {
  const scale = DEMOLITION_DIFFICULTY[difficulty].hpScale;
  return Math.max(1, Math.round(spec.hp * scale));
}

export function comboMultiplier(combo: number): number {
  return Math.min(COMBO_CAP, 1 + 0.15 * Math.max(0, combo - 1));
}

function refreshCombo(state: DemolitionState, now: number): void {
  if (state.combo > 0 && now - state.comboAt > COMBO_WINDOW) {
    state.combo = 0;
  }
}

/** Weapons with a projectile resolve their damage when the rocket lands. */
export function isProjectile(weapon: Weapon): boolean {
  return weapon.demolition.mode === 'rocket';
}

/**
 * Create the arena. `demo` pre-destroys a few components so the jury pitch
 * starts in the middle of the demolition instead of on a pristine page.
 */
export function createDemolition(
  weapon: Weapon,
  difficulty: Difficulty,
  now = Date.now(),
  demo = false,
): DemolitionState {
  const targets: DemolitionTarget[] = DEMOLITION_TARGETS.map((spec) => {
    const maxHp = scaledHp(spec, difficulty);
    return {
      ...spec,
      maxHp,
      hp: maxHp,
      destroyed: false,
      damage: 0,
      burning: false,
      burnUntil: 0,
    };
  });

  const state: DemolitionState = {
    status: 'playing',
    weapon,
    difficulty,
    targets,
    score: 0,
    combo: 0,
    maxCombo: 0,
    shots: 0,
    hits: 0,
    startedAt: now,
    // Ready to fire immediately.
    lastShotAt: now - weapon.demolition.cooldown - 1,
    comboAt: now,
    endedAt: null,
    radius: Math.round(weapon.demolition.radius * DEMOLITION_DIFFICULTY[difficulty].radiusScale),
    backgroundDamage: 0,
    backgroundHits: [],
    backgroundBroken: false,
  };

  if (demo) preloadDemo(state);
  return state;
}

function preloadDemo(state: DemolitionState): void {
  const demoIds = ['topbar', 'logo', 'nav', 'hero-kicker', 'hero-copy', 'stat-1'];
  for (const id of demoIds) {
    const target = state.targets.find((t) => t.id === id);
    if (!target) continue;
    target.destroyed = true;
    target.hp = 0;
    target.damage = 1;
  }
  state.combo = 3;
  state.maxCombo = 3;
  state.score = 640;
  state.shots = 14;
  state.hits = 6;
}

export function findTarget(state: DemolitionState, id: string): DemolitionTarget | undefined {
  return state.targets.find((target) => target.id === id);
}

export function canFire(state: DemolitionState, now = Date.now()): boolean {
  return (
    state.status === 'playing' &&
    now - state.lastShotAt >= state.weapon.demolition.cooldown
  );
}

/** Remaining cooldown as 0..1 (0 = ready), used by the cursor ring. */
export function cooldownRatio(state: DemolitionState, now = Date.now()): number {
  const cooldown = state.weapon.demolition.cooldown;
  if (cooldown <= 0) return 0;
  return Math.min(1, Math.max(0, 1 - (now - state.lastShotAt) / cooldown));
}

/**
 * Consume the cooldown and count the shot. Kept separate from `strike` so the
 * rocket can spend the cooldown on launch and deal damage on arrival.
 */
export function markShot(state: DemolitionState, now = Date.now()): boolean {
  if (!canFire(state, now)) return false;
  refreshCombo(state, now);
  state.lastShotAt = now;
  state.shots += 1;
  return true;
}

function ignite(target: DemolitionTarget, now: number, outcome: StrikeOutcome): void {
  target.burning = true;
  target.burnUntil = Math.max(target.burnUntil, now + BURN_DURATION);
  if (!outcome.burning.includes(target.id)) outcome.burning.push(target.id);
}

function applyDamage(
  target: DemolitionTarget,
  damage: number,
  splash: boolean,
  outcome: StrikeOutcome,
  fire: boolean,
  now: number,
): void {
  if (target.destroyed) return;
  target.hp = Math.max(0, target.hp - damage);
  target.damage = target.maxHp > 0 ? 1 - target.hp / target.maxHp : 1;
  if (fire) ignite(target, now, outcome);
  if (splash) outcome.splash.push(target.id);
  if (target.hp <= 0) {
    target.destroyed = true;
    target.damage = 1;
    outcome.destroyed.push(target.id);
  } else {
    outcome.damaged.push(target.id);
  }
}

/**
 * Apply a hit to the aimed target and, when the tool has a radius, to nearby
 * components. `nearby` is measured by the DOM layer from the strike point.
 */
export function strike(
  state: DemolitionState,
  targetId: string | null,
  nearby: readonly NearbyTarget[] = [],
  now = Date.now(),
): StrikeOutcome {
  const outcome = emptyOutcome(targetId);
  if (state.status !== 'playing') return outcome;
  refreshCombo(state, now);
  outcome.combo = state.combo;
  if (!targetId) return outcome;

  const target = findTarget(state, targetId);
  if (!target || target.destroyed) return outcome;

  const profile = state.weapon.demolition;
  outcome.hit = true;
  state.hits += 1;

  applyDamage(target, profile.damage, false, outcome, Boolean(state.weapon.fire), now);

  if (state.radius > 0 && profile.splash > 0) {
    const within = nearby
      .filter((n) => n.id !== targetId && n.distance <= state.radius)
      .sort((a, b) => a.distance - b.distance);
    for (const n of within) {
      const other = findTarget(state, n.id);
      if (!other || other.destroyed) continue;
      const falloff = 1 - n.distance / state.radius;
      const damage = profile.splash * Math.max(0, falloff);
      if (damage <= 0) continue;
      applyDamage(other, damage, true, outcome, Boolean(state.weapon.fire), now);
    }
  }

  for (const id of outcome.destroyed) {
    const broken = findTarget(state, id);
    if (!broken) continue;
    state.combo += 1;
    state.comboAt = now;
    state.maxCombo = Math.max(state.maxCombo, state.combo);
    const points = Math.round(
      broken.score *
        DEMOLITION_DIFFICULTY[state.difficulty].scoreScale *
        state.weapon.multiplier *
        comboMultiplier(state.combo),
    );
    state.score += points;
    outcome.points += points;
  }

  outcome.combo = state.combo;
  outcome.won = state.targets.every((t) => t.destroyed);
  if (outcome.won) {
    state.status = 'won';
    state.endedAt = now;
  }
  return outcome;
}

/**
 * Chip the glass behind the fake page. Every shot leaves a mark; after enough
 * impacts the glass gives way and the hardware underneath is fully visible.
 */
export function hitBackground(
  state: DemolitionState,
  x: number,
  y: number,
  power = 1,
  now = Date.now(),
): void {
  state.backgroundHits.push({ x, y, power, at: now });
  if (state.backgroundHits.length > 40) {
    state.backgroundHits.splice(0, state.backgroundHits.length - 40);
  }
  state.backgroundDamage = Math.min(1, state.backgroundDamage + 0.055 * power);
  if (state.backgroundDamage >= BACKGROUND_BREAK) state.backgroundBroken = true;
}

/** Drop fires that have burned out. Returns true when at least one changed. */
export function refreshBurning(state: DemolitionState, now = Date.now()): boolean {
  let changed = false;
  for (const target of state.targets) {
    if (target.burning && now >= target.burnUntil) {
      target.burning = false;
      changed = true;
    }
  }
  return changed;
}

export function togglePause(state: DemolitionState): void {
  if (state.status === 'playing') state.status = 'paused';
  else if (state.status === 'paused') state.status = 'playing';
}

export function destroyedCount(state: DemolitionState): number {
  return state.targets.reduce((count, target) => count + (target.destroyed ? 1 : 0), 0);
}

export function progress(state: DemolitionState): number {
  return state.targets.length ? destroyedCount(state) / state.targets.length : 0;
}

export function layerProgress(state: DemolitionState): Record<DemolitionLayer, number> {
  const result: Record<DemolitionLayer, number> = { screen: 0, board: 0, battery: 0 };
  for (const layer of ['screen', 'board', 'battery'] as const) {
    const list = state.targets.filter((target) => target.layer === layer);
    result[layer] = list.length
      ? list.reduce((count, target) => count + (target.destroyed ? 1 : 0), 0) / list.length
      : 0;
  }
  return result;
}

/** Lines of the hardware plaque unlocked by the demolition. */
export function dataLines(state: DemolitionState): number {
  const ratio = progress(state);
  if (ratio >= 1) return 3;
  if (ratio >= 0.66) return 2;
  if (ratio >= 0.33) return 1;
  return 0;
}

export function durationMs(state: DemolitionState, now = Date.now()): number {
  return Math.max(0, (state.endedAt ?? now) - state.startedAt);
}

export function rank(state: DemolitionState): string {
  if (state.maxCombo >= 8) return 'Maître du Détour';
  if (state.maxCombo >= 4) return 'Restaurateur';
  return 'Apprenti conservateur';
}
