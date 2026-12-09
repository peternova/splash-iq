/**
 * A referee pictogram, posed by joint angles, so every signal is our own
 * simple drawing rather than a copy of a rule book picture.
 *
 * Angles are in degrees, measured from hanging straight down:
 *   0 = down, 90 = straight out to the side, 180 = straight up,
 *   negative = across the front of the body.
 * Each limb has two angles: the upper part (shoulder or hip) and the lower
 * part (elbow or knee), both measured the same way (not relative).
 *
 * "L" and "R" are the left and right of the picture (the referee faces you).
 */

export type Hand = 'round' | 'fist' | 'open' | 'flat' | 'point' | 'two' | 'five' | 'thumb';

export interface Pose {
  armL: [number, number];
  armR: [number, number];
  legL?: [number, number];
  legR?: [number, number];
  handL?: Hand;
  handR?: Hand;
  /** A ball held between the hands. */
  ball?: boolean;
  /** How long to hold this pose, in ms. */
  hold?: number;
  /** How long the move from this pose to the next takes, in ms. */
  move?: number;
}

/** An arrow showing which way something moves (SVG path in picture coordinates). */
export interface Hint {
  d: string;
  /** Arrowheads at both ends (moving back and forth). */
  both?: boolean;
}

export interface Motion {
  /** Played in order, then back to the first. */
  poses: Pose[];
  /** A whistle at the mouth. */
  whistle?: boolean;
  /** Arrows showing the movement, so a still picture still makes sense. */
  hints?: Hint[];
}

export interface Vec {
  x: number;
  y: number;
}

export const VIEW = { w: 160, h: 190 };
export const HEAD = { x: 80, y: 44, r: 12 };
const SHOULDER = { L: { x: 67, y: 66 }, R: { x: 93, y: 66 } };
const HIP = { L: { x: 73, y: 114 }, R: { x: 87, y: 114 } };
const UPPER_ARM = 25;
const FOREARM = 23;
const THIGH = 27;
const SHIN = 27;
/** How far a hand reaches past the wrist (finger length plus stroke). */
export const HAND_REACH = 14;

const REST_LEGS: [number, number] = [7, 4];
export const REST: Pose = { armL: [8, 5], armR: [8, 5] };

function dir(side: 'L' | 'R', deg: number): Vec {
  const a = (deg * Math.PI) / 180;
  return { x: (side === 'L' ? -1 : 1) * Math.sin(a), y: Math.cos(a) };
}

function along(p: Vec, d: Vec, len: number): Vec {
  return { x: p.x + d.x * len, y: p.y + d.y * len };
}

export interface Limb {
  root: Vec;
  joint: Vec;
  end: Vec;
  /** Direction of the lower part (towards the hand or foot). */
  d: Vec;
}

export interface Figure {
  armL: Limb;
  armR: Limb;
  legL: Limb;
  legR: Limb;
  handL: Hand;
  handR: Hand;
  ball: boolean;
}

function limb(side: 'L' | 'R', root: Vec, [a, b]: [number, number], l1: number, l2: number): Limb {
  const joint = along(root, dir(side, a), l1);
  const d = dir(side, b);
  return { root, joint, end: along(joint, d, l2), d };
}

/** Where every joint is for a pose. */
export function figure(p: Pose): Figure {
  return {
    armL: limb('L', SHOULDER.L, p.armL, UPPER_ARM, FOREARM),
    armR: limb('R', SHOULDER.R, p.armR, UPPER_ARM, FOREARM),
    legL: limb('L', HIP.L, p.legL ?? REST_LEGS, THIGH, SHIN),
    legR: limb('R', HIP.R, p.legR ?? REST_LEGS, THIGH, SHIN),
    handL: p.handL ?? 'round',
    handR: p.handR ?? 'round',
    ball: Boolean(p.ball),
  };
}

const DEFAULT_HOLD = 600;
const DEFAULT_MOVE = 550;

function easeInOut(u: number): number {
  const c = Math.min(1, Math.max(0, u));
  return c * c * (3 - 2 * c);
}

/** Turn the short way round (so a hand circling keeps going the same way). */
function lerpAngle(a: number, b: number, u: number): number {
  const diff = ((((b - a) % 360) + 540) % 360) - 180;
  return a + diff * u;
}

function lerpPair(a: [number, number], b: [number, number], u: number): [number, number] {
  return [lerpAngle(a[0], b[0], u), lerpAngle(a[1], b[1], u)];
}

/** Length of one loop of the motion, in ms. */
export function cycleLength(m: Motion): number {
  return m.poses.reduce((s, p) => s + (p.hold ?? DEFAULT_HOLD) + (p.move ?? DEFAULT_MOVE), 0);
}

/** The pose at a moment in the loop. */
export function poseAt(m: Motion, ms: number): Pose {
  const total = cycleLength(m);
  let t = ((ms % total) + total) % total;
  for (let i = 0; i < m.poses.length; i++) {
    const p = m.poses[i];
    const hold = p.hold ?? DEFAULT_HOLD;
    const move = p.move ?? DEFAULT_MOVE;
    if (t < hold) return p;
    t -= hold;
    if (t < move) {
      const q = m.poses[(i + 1) % m.poses.length];
      const u = easeInOut(t / move);
      const late = u >= 0.5;
      return {
        armL: lerpPair(p.armL, q.armL, u),
        armR: lerpPair(p.armR, q.armR, u),
        legL: lerpPair(p.legL ?? REST_LEGS, q.legL ?? REST_LEGS, u),
        legR: lerpPair(p.legR ?? REST_LEGS, q.legR ?? REST_LEGS, u),
        handL: late ? q.handL : p.handL,
        handR: late ? q.handR : p.handR,
        ball: late ? q.ball : p.ball,
      };
    }
    t -= move;
  }
  return m.poses[0];
}

/**
 * The pose that shows the signal best when it can't move (thumbnails, or
 * reduced motion): the last pose that isn't just standing at rest.
 */
export function keyPose(m: Motion): Pose {
  const same = (a: [number, number], b: [number, number]) => a[0] === b[0] && a[1] === b[1];
  const atRest = (p: Pose) => same(p.armL, REST.armL) && same(p.armR, REST.armR) && !p.legL && !p.legR;
  const busy = m.poses.filter((p) => !atRest(p));
  return busy[busy.length - 1] ?? m.poses[0];
}

export function rotate(d: Vec, deg: number): Vec {
  const a = (deg * Math.PI) / 180;
  return { x: d.x * Math.cos(a) - d.y * Math.sin(a), y: d.x * Math.sin(a) + d.y * Math.cos(a) };
}
