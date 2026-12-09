export type GameId = 'flippa' | 'mini' | 'polo';

/** A line across the pool, measured from each goal line. */
export interface PoolLine {
  at: number;
  /** Colour of the marker on the side of the pool (and of the dashed guide we draw across). */
  colour: 'red' | 'yellow';
  name: string;
}

/**
 * The playing area in metres. x runs along the length (0 = the goal we
 * defend, `length` = the goal we attack); y runs across, 0 = our left.
 */
export interface Pool {
  length: number;
  width: number;
  goalWidth: number;
  /** Lines at each end (halfway is always drawn). */
  lines: PoolLine[];
  /** Coloured lane ropes along the sides, as at a water polo game. Otherwise cones on the edge. */
  ropes: boolean;
  /** Shallow enough to stand on the bottom. */
  shallow: boolean;
  /**
   * Width of the offside area in front of each goal (2 m deep). Leave out
   * when it's the whole width (the "2 m zone" in Flippa Ball).
   */
  goalAreaWidth?: number;
  /** Exclusion re-entry area behind each goal line, on the bench side. */
  reentry: boolean;
  /** Radius of a cap token, in metres (bigger than life so the numbers read). */
  capRadius: number;
}

export interface Game {
  id: GameId;
  name: string;
  /** A shorter name for small screens, e.g. "Flippa". */
  short: string;
  /** Who plays it, e.g. "Years 4–6". */
  who: string;
  /** One short line for the picker. */
  blurb: string;
  pool: Pool;
  /** Pool and rule numbers checked against the club's own rules. */
  confirmed: boolean;
  /** Sources for the pool and rule numbers (IDs in content/sources.ts). */
  sources: string[];
}
