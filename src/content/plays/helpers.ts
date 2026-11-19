import type { PlayerDef, Vec } from '../../engine/types';
import { REFERENCE_POOL } from '../../games/games';

/** Plays are drawn on the full water polo pool: 25 m long, 20 m wide. */
export const L = REFERENCE_POOL.length;
export const W = REFERENCE_POOL.width;
export const MID = W / 2;

/** A point just inside the goal we attack (for a goal). */
export function inTheirGoal(dy = 0): Vec {
  return { x: L + 0.35, y: MID + dy };
}

/** A white cap (our team). Cap 1 is the goalie. */
export function white(cap: number, role?: string): PlayerDef {
  return { id: `w${cap}`, team: 'us', label: String(cap), ...(role ? { role } : {}), ...(cap === 1 ? { goalie: true } : {}) };
}

/** A blue cap (the other team). Cap 1 is the goalie. */
export function blue(cap: number, role?: string): PlayerDef {
  return { id: `b${cap}`, team: 'them', label: String(cap), ...(role ? { role } : {}), ...(cap === 1 ? { goalie: true } : {}) };
}

/** Both full teams: goalie (1) and field players 2–7, with 7 at centre forward. */
export const BOTH_TEAMS: PlayerDef[] = [
  white(1, 'Goalie'),
  white(2),
  white(3),
  white(4),
  white(5),
  white(6),
  white(7, 'Centre forward'),
  blue(1, 'Goalie'),
  blue(2),
  blue(3),
  blue(4),
  blue(5),
  blue(6),
  blue(7, 'Centre forward'),
];

export function rect(x0: number, y0: number, x1: number, y1: number): Vec[] {
  return [
    { x: x0, y: y0 },
    { x: x1, y: y0 },
    { x: x1, y: y1 },
    { x: x0, y: y1 },
  ];
}

/** Polygon approximating a circle. */
export function ring(c: Vec, r: number, n = 20): Vec[] {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return { x: c.x + r * Math.cos(a), y: c.y + r * Math.sin(a) };
  });
}
