import type { Annotation, BallState, Keyframe, Play, Vec } from '../engine/types';
import type { PoolAnimation, PoolAnnotation, PoolPlay, Words } from '../content/types';
import { REFERENCE_POOL } from './games';
import type { Game, GameId, Pool } from './types';

/** Distances this close to a goal line stay exactly the same on every pool. */
export const KEEP_NEAR_GOAL = 6;

/**
 * Along the pool: the 6 m at each end keep their real distances (so the 2 m
 * and 5 m lines mean the same thing everywhere) and the middle stretches or
 * shrinks to fit.
 */
export function mapX(x: number, to: Pool, from: Pool = REFERENCE_POOL): number {
  const k = KEEP_NEAR_GOAL;
  if (x <= k || to.length === from.length) return x;
  if (x >= from.length - k) return x - from.length + to.length;
  return k + ((x - k) * (to.length - 2 * k)) / (from.length - 2 * k);
}

/** Across the pool: scaled about the middle. */
export function mapY(y: number, to: Pool, from: Pool = REFERENCE_POOL): number {
  if (to.width === from.width) return y;
  return to.width / 2 + ((y - from.width / 2) * to.width) / from.width;
}

export function mapVec(v: Vec, to: Pool): Vec {
  return { x: mapX(v.x, to), y: mapY(v.y, to) };
}

export function words(w: Words, game: GameId): string;
export function words(w: Words | undefined, game: GameId): string | undefined;
export function words(w: Words | undefined, game: GameId): string | undefined {
  const s = w === undefined || typeof w === 'string' ? w : (w[game] ?? w.all);
  // Keep "2 m" together, so it never breaks across two lines.
  return s?.replace(/(\d) m\b/g, '$1\u00a0m');
}

function mapBall(b: BallState, to: Pool): BallState {
  return 'at' in b ? { at: mapVec(b.at, to) } : b;
}

function mapKeyframe(k: Keyframe, to: Pool): Keyframe {
  return {
    t: k.t,
    pos: Object.fromEntries(Object.entries(k.pos).map(([id, v]) => [id, mapVec(v, to)])),
    ...(k.ball ? { ball: mapBall(k.ball, to) } : {}),
  };
}

function mapAnnotation(withGames: PoolAnnotation, to: Pool): Annotation {
  const { games: _games, ...a } = withGames;
  if (a.kind === 'zone') {
    return {
      ...a,
      points: a.points.map((p) => mapVec(p, to)),
      ...(a.labelAt ? { labelAt: mapVec(a.labelAt, to) } : {}),
    };
  }
  return { ...a, from: mapVec(a.from, to), to: mapVec(a.to, to) };
}

/** True when something (a play, clip, rule, place) is for this game. */
export function inGame(x: { games?: GameId[] }, game: GameId): boolean {
  return !x.games || x.games.includes(game);
}

export function playsInGame(p: PoolPlay, game: GameId): boolean {
  return inGame(p, game);
}

/** The play (or clip) on this game's pool, with this game's words. */
export function toGame(p: PoolAnimation & Partial<Pick<PoolPlay, 'summary' | 'group' | 'sources' | 'reviewed'>>, game: Game): Play {
  const pool = game.pool;
  return {
    id: p.id,
    title: p.title,
    summary: words(p.summary, game.id) ?? '',
    category: p.group ?? 'rule',
    defaultFollow: p.defaultFollow,
    players: p.players,
    keyframes: p.keyframes.map((k) => mapKeyframe(k, pool)),
    steps: p.steps.map((s) => ({
      t0: s.t0,
      t1: s.t1,
      title: words(s.title, game.id),
      caption: words(s.caption, game.id),
      ...(s.think ? { think: words(s.think, game.id) } : {}),
    })),
    annotations: p.annotations?.filter((a) => inGame(a, game.id)).map((a) => mapAnnotation(a, pool)),
    sources: p.sources ?? [],
    reviewed: p.reviewed ?? false,
  };
}
