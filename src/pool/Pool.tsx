import type { ReactNode } from 'react';
import type { Pool as PoolSpec } from '../games/types';
import { groupTransform, viewBox, type Orientation, type PoolPart } from './coords';

const GOAL_DEPTH = 0.55;
const ROPE = 0.26;
const REENTRY = { w: 2, d: 1.05 };

/** Coloured lane-rope sections along a side line: red, yellow, green, yellow, red. */
function sideRope(p: PoolSpec, y: number) {
  const L = p.length;
  const two = p.lines.find((l) => l.at === 2)?.at ?? 2;
  const six = p.lines.find((l) => l.colour === 'yellow')?.at ?? 6;
  const parts: Array<[number, number, string]> = [
    [0, two, 'var(--rope-red)'],
    [two, six, 'var(--rope-yellow)'],
    [six, L - six, 'var(--rope-green)'],
    [L - six, L - two, 'var(--rope-yellow)'],
    [L - two, L, 'var(--rope-red)'],
  ];
  return parts.map(([a, b, colour]) => (
    <g key={`${y}-${a}`}>
      <line x1={a} y1={y} x2={b} y2={y} stroke="var(--rope-base)" strokeWidth={ROPE} />
      <line x1={a} y1={y} x2={b} y2={y} stroke={colour} strokeWidth={ROPE} strokeDasharray="0.32 0.14" />
    </g>
  ));
}

/** The rope along a goal line: red across the goal area, white elsewhere. */
function goalRope(p: PoolSpec, x: number) {
  const mid = p.width / 2;
  const half = (p.goalAreaWidth ?? p.width) / 2;
  return (
    <g key={`goalrope-${x}`}>
      <line x1={x} y1={0} x2={x} y2={p.width} stroke="var(--rope-base)" strokeWidth={ROPE} />
      <line x1={x} y1={mid - half} x2={x} y2={mid + half} stroke="var(--rope-red)" strokeWidth={ROPE} strokeDasharray="0.32 0.14" />
    </g>
  );
}

function Cone({ x, y, colour }: { x: number; y: number; colour: string }) {
  const s = 0.42;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={s} fill="rgba(0,0,0,0.18)" />
      <circle r={s * 0.78} fill={colour} stroke="rgba(0,0,0,0.45)" strokeWidth={0.06} />
      <circle r={s * 0.28} fill="rgba(255,255,255,0.85)" />
    </g>
  );
}

function Markings({ p }: { p: PoolSpec }) {
  const L = p.length;
  const W = p.width;
  const mid = W / 2;
  const ends = [
    { x: 0, dir: 1 },
    { x: L, dir: -1 },
  ];
  const lineColour = (c: 'red' | 'yellow') => (c === 'red' ? 'var(--rope-red)' : 'var(--rope-yellow)');
  const areaHalf = (p.goalAreaWidth ?? W) / 2;

  return (
    <g className="pool-marks">
      {/* Offside area in front of each goal (2 m deep). */}
      {ends.map(({ x, dir }) => (
        <rect
          key={`area-${x}`}
          x={dir === 1 ? 0 : L - 2}
          y={mid - areaHalf}
          width={2}
          height={areaHalf * 2}
          fill="var(--goal-area)"
        />
      ))}

      {/* Imaginary lines across the water (in a real pool they're only marked on the sides). */}
      <g fill="none" strokeWidth={0.09} strokeDasharray="0.5 0.35" opacity={0.85}>
        {ends.flatMap(({ x, dir }) =>
          p.lines.map((l) => (
            <line
              key={`${x}-${l.at}`}
              x1={x + dir * l.at}
              y1={0}
              x2={x + dir * l.at}
              y2={W}
              stroke={lineColour(l.colour)}
            />
          )),
        )}
        <line x1={L / 2} y1={0} x2={L / 2} y2={W} stroke="var(--halfway)" />
      </g>

      {/* Edges: lane ropes at water polo, the pool wall and cones otherwise. */}
      {p.ropes ? (
        <>
          {sideRope(p, 0)}
          {sideRope(p, W)}
          {goalRope(p, 0)}
          {goalRope(p, L)}
        </>
      ) : (
        <>
          <rect x={0} y={0} width={L} height={W} fill="none" stroke="var(--pool-edge)" strokeWidth={0.16} />
          {[-0.5, W + 0.5].flatMap((y) => [
            ...ends.flatMap(({ x, dir }) =>
              p.lines.map((l) => <Cone key={`c${y}-${x}-${l.at}`} x={x + dir * l.at} y={y} colour={lineColour(l.colour)} />),
            ),
            <Cone key={`c${y}-half`} x={L / 2} y={y} colour="var(--cone-white)" />,
          ])}
        </>
      )}

      {/* Exclusion re-entry areas, behind each goal line on the bench side. */}
      {p.reentry
        ? ends.map(({ x, dir }) => (
            <rect
              key={`re-${x}`}
              x={dir === 1 ? -REENTRY.d : L}
              y={0}
              width={REENTRY.d}
              height={REENTRY.w}
              fill="var(--reentry-fill)"
              stroke="var(--rope-red)"
              strokeWidth={0.12}
            />
          ))
        : null}

      {/* Goals: net behind the line, white posts on it. */}
      {ends.map(({ x, dir }) => {
        const top = mid - p.goalWidth / 2;
        return (
          <g key={`goal-${x}`}>
            <rect
              x={dir === 1 ? -GOAL_DEPTH : L}
              y={top}
              width={GOAL_DEPTH}
              height={p.goalWidth}
              fill="url(#net)"
              stroke="var(--goal-post)"
              strokeWidth={0.06}
            />
            <rect x={x - 0.09} y={top - 0.09} width={0.18} height={0.18} fill="var(--goal-post)" />
            <rect x={x - 0.09} y={top + p.goalWidth - 0.09} width={0.18} height={0.18} fill="var(--goal-post)" />
          </g>
        );
      })}
    </g>
  );
}

/** Pool floor: the dark stripes along the bottom help judge distance. */
function Floor({ p }: { p: PoolSpec }) {
  const n = Math.round(p.width / 2.5);
  const gap = p.width / n;
  return (
    <g stroke="var(--floor-line)" strokeWidth={0.22}>
      {Array.from({ length: n - 1 }, (_, i) => (
        <line key={i} x1={1.5} y1={(i + 1) * gap} x2={p.length - 1.5} y2={(i + 1) * gap} />
      ))}
    </g>
  );
}

export interface PoolProps {
  pool: PoolSpec;
  orientation: Orientation;
  /** Extra layers drawn in pool coordinates (zones etc.), under the players. */
  underlay?: ReactNode;
  /** Layers drawn in screen coordinates (players, ball, labels). */
  children?: ReactNode;
  ariaLabel?: string;
  /** Show the whole pool, or just the half we attack. */
  part?: PoolPart;
  /** Extra class on the <svg>. */
  className?: string;
}

export function Pool({ pool, orientation, underlay, children, ariaLabel, part = 'all', className }: PoolProps) {
  const L = pool.length;
  const W = pool.width;
  return (
    <svg
      className={`pool pool--${orientation}${className ? ` ${className}` : ''}`}
      viewBox={viewBox(orientation, pool, part)}
      role="img"
      aria-label={ariaLabel ?? 'Pool'}
    >
      <defs>
        <pattern id="net" width={0.3} height={0.3} patternUnits="userSpaceOnUse">
          <rect width={0.3} height={0.3} fill="var(--goal-net-bg)" />
          <path d="M 0 0 L 0.3 0.3 M 0.3 0 L 0 0.3" stroke="var(--goal-net)" strokeWidth={0.04} />
        </pattern>
      </defs>
      <rect x={-50} y={-50} width={200} height={200} fill="var(--deck)" />
      <g transform={groupTransform(orientation, pool)}>
        {/* Water: past the ropes at water polo (the re-entry areas are in the water); to the pool wall otherwise. */}
        <rect
          x={-(pool.ropes ? REENTRY.d + 0.25 : GOAL_DEPTH + 0.1)}
          y={pool.ropes ? -0.6 : 0}
          width={L + 2 * (pool.ropes ? REENTRY.d + 0.25 : GOAL_DEPTH + 0.1)}
          height={W + (pool.ropes ? 1.2 : 0)}
          rx={0.2}
          fill={pool.shallow ? 'var(--water-shallow)' : 'var(--water-deep)'}
        />
        <Floor p={pool} />
        <Markings p={pool} />
        {underlay}
      </g>
      {children}
    </svg>
  );
}

/** "We attack" arrow drawn over the edge of the pool (runs up the side in portrait). */
export function AttackDirection() {
  return (
    <div className="viewer__direction" aria-hidden="true">
      {/* Portrait turns this text on its side with CSS, so the arrow points up. */}
      We attack →
    </div>
  );
}
