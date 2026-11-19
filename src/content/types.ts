import type { Annotation, Keyframe, PlayerDef } from '../engine/types';
import type { GameId } from '../games/types';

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

export type PlayGroup = 'attack' | 'defence' | 'counter';

/**
 * A play drawn on the full water polo pool (25 × 20 m). `toGame` fits it to
 * each game's pool and picks the right words.
 */
export interface PoolPlay {
  id: string;
  title: string;
  /** One or two short sentences for the list and the top of the page. */
  summary: Words;
  group: PlayGroup;
  /** Games this play is for (all of them when left out). */
  games?: GameId[];
  defaultFollow?: string;
  players: PlayerDef[];
  keyframes: Keyframe[];
  steps: PoolStep[];
  annotations?: Annotation[];
  /** Extra detail for coaches and parents. */
  coachNote?: Words;
  sources: string[];
  reviewed: boolean;
}
