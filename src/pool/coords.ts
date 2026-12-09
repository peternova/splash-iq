import type { Vec } from '../engine/types';

/** The size of the playing area, in metres. */
export interface Field {
  length: number;
  width: number;
}

/**
 * landscape: our attack goes left → right (laptop).
 * portrait:  our attack goes bottom → top (phone).
 */
export type Orientation = 'landscape' | 'portrait';

/** Pool deck shown around the water: room for the goals and the re-entry areas. */
export const MARGIN = 1.6;

/** How much of the pool to show: all of it, or just the half we attack. */
export type PoolPart = 'all' | 'attack';

/** How far past halfway the "attack" view starts, in metres. */
const PAST_HALFWAY = 0.6;

/** Visible rectangle in SVG screen coordinates. */
export function viewRect(o: Orientation, f: Field, part: PoolPart = 'all'): { x: number; y: number; w: number; h: number } {
  const along = part === 'attack' ? f.length / 2 + PAST_HALFWAY + MARGIN : f.length + 2 * MARGIN;
  const start = part === 'attack' ? f.length / 2 - PAST_HALFWAY : -MARGIN;
  return o === 'landscape'
    ? { x: start, y: -MARGIN, w: along, h: f.width + 2 * MARGIN }
    : { x: -MARGIN, y: -MARGIN, w: f.width + 2 * MARGIN, h: along };
}

export function viewBox(o: Orientation, f: Field, part: PoolPart = 'all'): string {
  const r = viewRect(o, f, part);
  return `${r.x} ${r.y} ${r.w} ${r.h}`;
}

/** Pool coordinates → SVG screen coordinates. */
export function project(p: Vec, o: Orientation, f: Field): Vec {
  return o === 'landscape' ? { x: p.x, y: p.y } : { x: p.y, y: f.length - p.x };
}

/** SVG screen coordinates → pool coordinates. */
export function unproject(s: Vec, o: Orientation, f: Field): Vec {
  return o === 'landscape' ? { x: s.x, y: s.y } : { x: f.length - s.y, y: s.x };
}

/** SVG transform that maps pool coordinates into screen coordinates. */
export function groupTransform(o: Orientation, f: Field): string | undefined {
  return o === 'landscape' ? undefined : `matrix(0,-1,1,0,0,${f.length})`;
}

export function clampToField(p: Vec, f: Field, slack = 0.5): Vec {
  return {
    x: Math.max(-slack, Math.min(f.length + slack, p.x)),
    y: Math.max(-slack, Math.min(f.width + slack, p.y)),
  };
}
