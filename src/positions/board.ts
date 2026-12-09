import type { BallSide, Formation, FormationSpot, Oval } from '../content/types';
import type { Vec } from '../engine/types';
import { mapVec, mapX, mapY } from '../games/mapping';
import type { Pool } from '../games/types';

/*
 * Where everyone is in a formation picture, on a game's pool. `u` runs from 0
 * (we have the ball) to 1 (they have it); in between, everyone is on their way.
 */

export const BALL_SIDES: BallSide[] = ['attack', 'defend'];

/** How far the other team's player is from ours, in cap radii. */
export const MARK_GAP = 2.3;

function lerp(a: number, b: number, u: number): number {
  return a + (b - a) * u;
}

function lerpVec(a: Vec, b: Vec, u: number): Vec {
  return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u) };
}

function unit(v: Vec): Vec {
  const l = Math.hypot(v.x, v.y) || 1;
  return { x: v.x / l, y: v.y / l };
}

/**
 * The other team's player next to ours. When we attack, their defender is
 * goal side of us (between us and their goal). When we defend, we're goal
 * side of their attacker, so they're a little further from our goal.
 */
export function theirPlayer(spot: FormationSpot, side: BallSide, pool: Pool): Vec {
  const given = spot.them?.[side];
  if (given) return mapVec(given, pool);
  const me = mapVec(spot[side], pool);
  const mid = pool.width / 2;
  const dir = side === 'attack' ? unit({ x: pool.length - me.x, y: mid - me.y }) : unit({ x: me.x, y: me.y - mid });
  const d = MARK_GAP * pool.capRadius;
  return { x: me.x + dir.x * d, y: me.y + dir.y * d };
}

/** The ball held up beside a player, on the side away from their marker. */
function beside(p: Vec, team: 'us' | 'them', pool: Pool): Vec {
  const off = pool.capRadius + 0.25;
  return team === 'us' ? { x: p.x + 0.2, y: p.y - off } : { x: p.x - 0.2, y: p.y + off };
}

export interface BoardFrame {
  /** Our players, by spot ID. */
  ours: Record<string, Vec>;
  /** The other team's field players, by the spot ID of the player they're next to. */
  theirs: Record<string, Vec>;
  theirGoalie: Vec;
  ball: Vec;
}

/** Everyone's position at `u` (0 = we have the ball, 1 = they have it), in this pool. */
export function boardAt(f: Formation, pool: Pool, u: number): BoardFrame {
  const ours: Record<string, Vec> = {};
  const theirs: Record<string, Vec> = {};
  for (const s of f.spots) {
    ours[s.id] = lerpVec(mapVec(s.attack, pool), mapVec(s.defend, pool), u);
    if (!s.goalie) theirs[s.id] = lerpVec(theirPlayer(s, 'attack', pool), theirPlayer(s, 'defend', pool), u);
  }
  const holder = f.spots.find((s) => s.id === f.ball.attack)!;
  const marked = f.spots.find((s) => s.id === f.ball.defend)!;
  const ballAttack = beside(mapVec(holder.attack, pool), 'us', pool);
  const ballDefend = beside(theirPlayer(marked, 'defend', pool), 'them', pool);
  return {
    ours,
    theirs,
    theirGoalie: lerpVec(mapVec(f.theirGoalie.attack, pool), mapVec(f.theirGoalie.defend, pool), u),
    ball: lerpVec(ballAttack, ballDefend, u),
  };
}

export function lerpOval(a: Oval, b: Oval, u: number): Oval {
  return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), rx: lerp(a.rx, b.rx, u), ry: lerp(a.ry, b.ry, u) };
}

/**
 * An oval drawn on the reference pool, fitted to this pool. It covers the
 * same stretch of water (its ends are fitted like everything else), but stays
 * a smooth oval where the pool's middle and ends stretch differently.
 */
export function fitOval(o: Oval, pool: Pool): Oval {
  const x0 = mapX(o.x - o.rx, pool);
  const x1 = mapX(o.x + o.rx, pool);
  const y0 = mapY(o.y - o.ry, pool);
  const y1 = mapY(o.y + o.ry, pool);
  return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, rx: (x1 - x0) / 2, ry: (y1 - y0) / 2 };
}

/** An oval as a polygon on this pool. */
export function ovalPoints(o: Oval, pool: Pool, n = 36): Vec[] {
  const f = fitOval(o, pool);
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return { x: f.x + f.rx * Math.cos(a), y: f.y + f.ry * Math.sin(a) };
  });
}

/** A spot's zone at `u`, on this pool. */
export function zoneAt(s: FormationSpot, pool: Pool, u: number): Vec[] {
  return ovalPoints(lerpOval(s.zone.attack, s.zone.defend, u), pool);
}

/** Smooth start and finish, for the swap between attack and defence. */
export function easeInOut(k: number): number {
  return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
}
