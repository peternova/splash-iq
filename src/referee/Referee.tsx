import { useId } from 'react';
import { useLoopClock } from '../lib/useLoopClock';
import { usePrefersReducedMotion } from '../lib/useMedia';
import { HEAD, VIEW, figure, keyPose, poseAt, rotate, type Hand, type Limb, type Motion, type Vec } from './figure';

function at(l: Limb, d: number): Vec {
  return { x: l.end.x + l.d.x * d, y: l.end.y + l.d.y * d };
}

function finger(from: Vec, d: Vec, deg: number, len: number, w: number, key: string) {
  const r = rotate(d, deg);
  return (
    <line key={key} x1={from.x} y1={from.y} x2={from.x + r.x * len} y2={from.y + r.y * len} strokeWidth={w} />
  );
}

function HandShape({ limb, hand }: { limb: Limb; hand: Hand }) {
  const palm = at(limb, 2);
  const tip = at(limb, 4);
  switch (hand) {
    case 'round':
      return null;
    case 'fist':
      return <circle cx={palm.x} cy={palm.y} r={6} />;
    case 'flat': {
      const e = at(limb, 9);
      return <line x1={limb.end.x} y1={limb.end.y} x2={e.x} y2={e.y} strokeWidth={8} />;
    }
    case 'open':
      return (
        <g>
          <circle cx={palm.x} cy={palm.y} r={4.6} />
          {[-24, -8, 8, 24].map((a) => finger(tip, limb.d, a, 8, 2.8, String(a)))}
        </g>
      );
    case 'five':
      return (
        <g>
          <circle cx={palm.x} cy={palm.y} r={5} />
          {[-46, -23, 0, 23, 46].map((a) => finger(tip, limb.d, a, 10, 2.8, String(a)))}
        </g>
      );
    case 'point':
      return (
        <g>
          <circle cx={palm.x} cy={palm.y} r={5} />
          {finger(tip, limb.d, 0, 9, 3.2, 'p')}
        </g>
      );
    case 'two':
      return (
        <g>
          <circle cx={palm.x} cy={palm.y} r={5} />
          {[-11, 11].map((a) => finger(tip, limb.d, a, 10, 3.2, String(a)))}
        </g>
      );
    case 'thumb':
      return (
        <g>
          <circle cx={palm.x} cy={palm.y} r={6} />
          <line x1={palm.x} y1={palm.y - 3} x2={palm.x} y2={palm.y - 13} strokeWidth={4.2} />
        </g>
      );
  }
}

function Limbs({ l, w }: { l: Limb; w: number }) {
  return <polyline points={`${l.root.x},${l.root.y} ${l.joint.x},${l.joint.y} ${l.end.x},${l.end.y}`} strokeWidth={w} />;
}

/**
 * A referee making a signal. Moves in a loop when `animate` is set (and the
 * device doesn't ask for reduced motion); otherwise shows the signal held still.
 */
export function Referee({ motion, animate = false, label }: { motion: Motion; animate?: boolean; label?: string }) {
  const reduced = usePrefersReducedMotion();
  const moving = animate && !reduced;
  const ms = useLoopClock(moving);
  const f = figure(moving ? poseAt(motion, ms) : keyPose(motion));
  // A thin outline in the background colour, so arms in front of the body still show.
  const uid = useId().replace(/:/g, '');
  const outline = `ref-outline-${uid}`;
  const head = `ref-arrow-${uid}`;
  const mid = { x: (f.armL.end.x + f.armR.end.x) / 2, y: (f.armL.end.y + f.armR.end.y) / 2 + 2 };
  return (
    <svg
      className="referee"
      viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        <filter id={outline} filterUnits="userSpaceOnUse" x={0} y={0} width={VIEW.w} height={VIEW.h}>
          <feMorphology in="SourceAlpha" operator="dilate" radius={2.4} result="thick" />
          <feFlood className="referee__outline" result="colour" />
          <feComposite in="colour" in2="thick" operator="in" result="edge" />
          <feMerge>
            <feMergeNode in="edge" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <marker id={head} viewBox="0 0 10 10" refX={6} refY={5} markerWidth={4} markerHeight={4} orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" className="referee__arrowhead" />
        </marker>
      </defs>
      <line className="referee__ground" x1={18} y1={182} x2={142} y2={182} />
      {motion.hints?.map((h) => (
        <path
          key={h.d}
          className="referee__hint"
          d={h.d}
          markerEnd={`url(#${head})`}
          markerStart={h.both ? `url(#${head})` : undefined}
        />
      ))}
      <g className="referee__body" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Limbs l={f.legL} w={10} />
        <Limbs l={f.legR} w={10} />
        <path d="M64 61 L96 61 L90 117 L70 117 Z" fill="currentColor" strokeWidth={8} />
        <circle cx={HEAD.x} cy={HEAD.y} r={HEAD.r} fill="currentColor" stroke="none" />
        <g filter={`url(#${outline})`}>
          <Limbs l={f.armL} w={9} />
          <g fill="currentColor" stroke="currentColor">
            <HandShape limb={f.armL} hand={f.handL} />
          </g>
        </g>
        <g filter={`url(#${outline})`}>
          <Limbs l={f.armR} w={9} />
          <g fill="currentColor" stroke="currentColor">
            <HandShape limb={f.armR} hand={f.handR} />
          </g>
        </g>
      </g>
      {motion.whistle ? (
        <g className="referee__whistle">
          <rect x={65} y={47} width={10} height={6} rx={2} />
          <path d="M59 40 q-4 4 0 8 M54 37 q-6 7 0 14" fill="none" />
        </g>
      ) : null}
      {f.ball ? <circle className="referee__ball" cx={mid.x} cy={mid.y} r={9} /> : null}
    </svg>
  );
}
