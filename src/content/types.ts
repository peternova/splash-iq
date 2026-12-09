import type { Annotation, Keyframe, PlayerDef, Vec } from '../engine/types';
import type { GameId, Pool } from '../games/types';

/**
 * Words that can change with the game, e.g. "swim" in deep water but "walk
 * or swim" in Flippa Ball. `all` is used when there's no special version.
 */
export type Words = string | ({ all: string } & Partial<Record<GameId, string>>);

export interface PoolStep {
  t0: number;
  t1: number;
  title: Words;
  caption: Words;
  think?: Words;
}

/** An annotation that can be left out of some games (e.g. the goal area is a different shape). */
export type PoolAnnotation = Annotation & { games?: GameId[] };

/**
 * An animation drawn on the full water polo pool (25 × 20 m). `toGame` fits
 * it to each game's pool and picks the right words.
 */
export interface PoolAnimation {
  id: string;
  title: string;
  /** Games this is for (all of them when left out). */
  games?: GameId[];
  defaultFollow?: string;
  players: PlayerDef[];
  keyframes: Keyframe[];
  steps: PoolStep[];
  annotations?: PoolAnnotation[];
}

export type PlayGroup = 'attack' | 'defence' | 'counter';

/** A move in the Moves library. */
export interface PoolPlay extends PoolAnimation {
  /** One or two short sentences for the list and the top of the page. */
  summary: Words;
  group: PlayGroup;
  /** Extra detail for coaches and parents. */
  coachNote?: Words;
  sources: string[];
  reviewed: boolean;
}

/**
 * A short looping clip on a rules card. `view: 'attack'` shows only the half
 * we attack, so the clip is bigger on a phone.
 */
export interface RuleClip extends PoolAnimation {
  view?: 'all' | 'attack';
}

/* ---------- Rules cards ---------- */

export type RuleGroup = 'play' | 'restarts' | 'fouls';

export interface RuleCard {
  id: string;
  title: Words;
  group: RuleGroup;
  /** Games this rule is for (all of them when left out). */
  games?: GameId[];
  /** One to three short sentences, at about an 8-year-old's reading level. */
  rule: Words;
  /** Short bullet points under the rule. */
  points?: Words[];
  /** What happens if you break it. */
  ifNot?: Words;
  tip?: Words;
  /** Clips to show: the first one that plays in the game is used. */
  clips?: string[];
  /** Referee signals (IDs in content/signals.ts); ones not used in the game are skipped. */
  signals?: string[];
  /** Places in the pool explorer (IDs in content/pool-features.ts); ones not in the game are skipped. */
  places?: string[];
  /** Extra detail for coaches and parents, with rule numbers. */
  coachNote?: Words;
  sources: string[];
  reviewed: boolean;
}

/* ---------- Pool explorer ---------- */

export type PoolLayer = 'lines' | 'areas' | 'around';

/** Shapes in pool coordinates (metres). */
export type PoolShape =
  | { kind: 'line'; x1: number; y1: number; x2: number; y2: number }
  | { kind: 'rect'; x: number; y: number; w: number; h: number };

export interface PoolFeature {
  id: string;
  name: Words;
  layer: PoolLayer;
  games?: GameId[];
  /**
   * line: a line you tap (highlighted as a thick stroke).
   * area: a part of the water (highlighted as a fill).
   * mark: something not drawn on the pool itself (benches, the table), always shown.
   */
  draw: 'line' | 'area' | 'mark';
  shapes: (pool: Pool) => PoolShape[];
  /** Other names, e.g. "kick-out area". */
  aka?: string[];
  /** One or two short sentences. */
  what: Words;
  /** What happens here, as short bullet points. */
  rules: Words[];
  /** Rules cards to read next. */
  ruleCards?: string[];
  /** The nearest thing in a game that hasn't got this one (e.g. goal area → 2 m zone). */
  alt?: string;
}

/* ---------- Positions ---------- */

export type FormationId = 'f222' | 'f33' | 'polo';

/** An oval part of the pool, in metres on the reference pool (25 × 20). */
export interface Oval {
  x: number;
  y: number;
  rx: number;
  ry: number;
}

/** Our attack (we have the ball) or our defence (they have it). */
export type BallSide = 'attack' | 'defend';

/**
 * One player's place in a formation, drawn on the reference pool and fitted
 * to each game's pool like the moves are.
 */
export interface FormationSpot {
  id: string;
  /** What's written on the cap in the picture, e.g. "A", "CF" or "2". */
  label: string;
  goalie?: boolean;
  attack: Vec;
  defend: Vec;
  /** The part of the pool this player looks after. */
  zone: Record<BallSide, Oval>;
  /**
   * The player from the other team next to this one. Left out, they're worked
   * out: goal side of us when we attack, and just in front of us (we're goal
   * side) when we defend.
   */
  them?: Partial<Record<BallSide, Vec>>;
}

export interface Formation {
  id: FormationId;
  /** Short name, e.g. "2-2-2". */
  name: string;
  /** The name on the formation switch, e.g. "2-2-2 (starting out)". */
  label: string;
  games: GameId[];
  blurb: string;
  spots: FormationSpot[];
  theirGoalie: Record<BallSide, Vec>;
  /** Who has the ball: one of our spots in attack; in defence, the player that spot guards. */
  ball: Record<BallSide, string>;
  /** Position IDs in the order they're listed. */
  positions: string[];
  /** A short note under the picture (e.g. that numbers are spots, not cap numbers). */
  note?: string;
  sources: string[];
}

export interface Position {
  id: string;
  formations: FormationId[];
  name: Words;
  aka?: string[];
  /** Spot IDs this position plays (the same IDs in every formation it's in). */
  spots: string[];
  /** Plays any spot (utility): no zones of its own. */
  anySpot?: boolean;
  /** One or two short sentences: who you are. */
  oneLiner: Words;
  /** Where you go, for each side of the ball. */
  where: Record<BallSide, Words>;
  /** Three short jobs for each side of the ball. */
  jobs: Record<BallSide, Words[]>;
  tip: Words;
  watchOut: Words;
  /** Moves to watch (IDs in content/plays). */
  plays?: string[];
  /** Rules cards to read (IDs in content/rules.ts); ones not in the game are skipped. */
  rules?: string[];
  coachNote: Words;
  sources: string[];
  reviewed: boolean;
}
