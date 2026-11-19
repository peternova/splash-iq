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

/** Visible rectangle in SVG screen coordinates. */
export function viewRect(o: Orientation, f: Field): { x: number; y: number; w: number; h: number } {
  return o === 'landscape'
    ? { x: -MARGIN, y: -MARGIN, w: f.length + 2 * MARGIN, h: f.width + 2 * MARGIN }
    : { x: -MARGIN, y: -MARGIN, w: f.width + 2 * MARGIN, h: f.length + 2 * MARGIN };
}

export function viewBox(o: Orientation, f: Field): string {
  const r = viewRect(o, f);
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
