import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { Pool as PoolSpec } from '../games/types';
import { useAutoOrientation, usePrefersReducedMotion } from '../lib/useMedia';
import { project, viewRect, type PoolPart } from '../pool/coords';
import { Pool } from '../pool/Pool';
import { AnnotationLayer, ArrowDefs, ZoneLabels } from './Annotations';
import { duration as playDuration, frameAt, resolveKeyframes, stepIndexAt } from './interpolate';
import { PlayerToken } from './PlayerToken';
import { playerName } from './PlayViewer';
import type { Play } from './types';
import { usePlayback } from './usePlayback';

/** Pause at the end before playing again, in ms. */
const LOOP_GAP = 1800;

/** True while the element is on screen (true when the browser can't tell). */
function useOnScreen(ref: React.RefObject<Element | null>): boolean {
  const [on, setOn] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver !== 'function') return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return on;
}

/**
 * A short clip for a rules card: plays by itself and loops while it's on
 * screen. With reduced motion it waits for the Play button and doesn't loop.
 */
export function ClipViewer({ play, pool, part = 'all' }: { play: Play; pool: PoolSpec; part?: PoolPart }) {
  const kfs = useMemo(() => resolveKeyframes(play.players, play.keyframes), [play]);
  const dur = useMemo(() => playDuration(play), [play]);
  const reduced = usePrefersReducedMotion();
  const pb = usePlayback(dur, play.steps, 0.75, false);
  const box = useRef<HTMLDivElement>(null);
  const onScreen = useOnScreen(box);
  // Looping stops for good once someone presses Pause.
  const [looping, setLooping] = useState(!reduced);

  const { playing, t, play: start, pause, restart } = pb;
  const atEnd = t >= dur - 1e-6;

  useEffect(() => {
    if (!looping) return;
    if (!onScreen) {
      pause();
      return;
    }
    if (playing) return;
    if (!atEnd) {
      start();
      return;
    }
    const id = window.setTimeout(restart, LOOP_GAP);
    return () => window.clearTimeout(id);
  }, [looping, onScreen, playing, atEnd, start, pause, restart]);

  const frame = frameAt(play.players, kfs, t);
  const stepIdx = stepIndexAt(play.steps, t);
  const step = play.steps[stepIdx];
  // The whole pool stands upright on a phone (like the moves), so the caps stay big enough to read.
  const auto = useAutoOrientation();
  const orientation = part === 'all' ? auto : 'landscape';
  const view = viewRect(orientation, pool, part);
  const aspect = view.w / view.h;

  return (
    <figure ref={box} className="clip" aria-label={`Clip: ${play.title}`}>
      <div className="clip__direction muted small" aria-hidden="true">
        {orientation === 'portrait' ? 'We attack ↑' : 'We attack →'}
      </div>
      <div className="clip__stage viewer__stage" style={{ '--aspect': aspect.toFixed(4) } as CSSProperties}>
        <Pool
          pool={pool}
          orientation={orientation}
          part={part}
          ariaLabel={`${play.title}. ${step?.title ?? ''}: ${step?.caption ?? ''}`}
          underlay={
            <>
              <ArrowDefs />
              <AnnotationLayer annotations={play.annotations ?? []} t={t} />
            </>
          }
        >
          <ZoneLabels annotations={play.annotations ?? []} t={t} orientation={orientation} field={pool} />
          {play.players.map((p) => (
            <PlayerToken
              key={p.id}
              at={project(frame.players[p.id], orientation, pool)}
              team={p.team}
              label={p.label}
              r={pool.capRadius}
              goalie={p.goalie}
              highlighted={p.id === play.defaultFollow}
              hasBall={frame.carrier === p.id}
              title={playerName(p)}
            />
          ))}
          {(() => {
            const b = project(frame.ball, orientation, pool);
            return <circle className="ball" cx={b.x} cy={b.y} r={0.3} />;
          })()}
        </Pool>
      </div>
      <figcaption className="clip__caption" aria-live="polite">
        <div className="clip__bar">
          <ol className="clip__dots" aria-label={`Step ${stepIdx + 1} of ${play.steps.length}`}>
            {play.steps.map((s, i) => (
              <li key={i} className={i === stepIdx ? 'clip__dot clip__dot--on' : 'clip__dot'}>
                <button
                  type="button"
                  aria-label={`Step ${i + 1}: ${s.title}`}
                  onClick={() => {
                    setLooping(false);
                    pb.seek(s.t0);
                    pb.play();
                  }}
                />
              </li>
            ))}
          </ol>
          <button
            type="button"
            className="btn btn--small"
            onClick={() => {
              if (playing) {
                setLooping(false);
                pause();
              } else {
                start();
              }
            }}
          >
            {playing ? '❚❚ Pause' : atEnd ? '↻ Again' : '▶ Play'}
          </button>
        </div>
        <strong className="clip__title">{step?.title}</strong> <span>{step?.caption}</span>
        {step?.think && !playing ? <span className="think clip__think">Think: {step.think}</span> : null}
      </figcaption>
    </figure>
  );
}
