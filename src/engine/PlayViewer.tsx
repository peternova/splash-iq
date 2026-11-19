import { useEffect, useMemo, useRef, useState } from 'react';
import type { Pool as PoolSpec } from '../games/types';
import { useSetting } from '../lib/settings';
import { canSpeak, speak, stopSpeaking } from '../lib/speech';
import { useAutoOrientation, useMediaQuery, usePrefersReducedMotion } from '../lib/useMedia';
import { AttackDirection, Pool } from '../pool/Pool';
import { project, type Orientation } from '../pool/coords';
import { AnnotationLayer, ArrowDefs, ZoneLabels } from './Annotations';
import { duration as playDuration, frameAt, resolveKeyframes, stepIndexAt, trail } from './interpolate';
import { PlayerToken } from './PlayerToken';
import { usePlayback } from './usePlayback';
import { stageProps } from './view';
import type { Play, PlayerDef } from './types';

const SPEEDS = [0.25, 0.5, 0.75, 1];

/** "White 7, centre forward" */
export function playerName(p: PlayerDef): string {
  const cap = `${p.team === 'us' ? 'White' : 'Blue'} ${p.label}`;
  return p.role ? `${cap}, ${p.role.toLowerCase()}` : cap;
}

const READ_KEY = 'splash.readAloud';

/**
 * `firstIsStart`: the first step is just the starting picture (tactics board
 * plays), so it's called "Start" and the steps after it are numbered from 1.
 */
export function PlayViewer({ play, pool, firstIsStart = false }: { play: Play; pool: PoolSpec; firstIsStart?: boolean }) {
  const kfs = useMemo(() => resolveKeyframes(play.players, play.keyframes), [play]);
  const dur = useMemo(() => playDuration(play), [play]);
  const reducedMotion = usePrefersReducedMotion();
  const pb = usePlayback(dur, play.steps, reducedMotion ? 0.5 : 0.75);

  const auto = useAutoOrientation();
  const [override, setOverride] = useState<Orientation | null>(null);
  const orientation = override ?? auto;

  const stage = stageProps(orientation, pool);

  // Stacked layout (phones, tablets): bring the pool fully into view when a
  // control is pressed, so you never scroll between the pool and the buttons.
  const stacked = useMediaQuery('(max-width: 979px)');
  const stageRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const revealPool = () => {
    const el = stageRef.current;
    if (!stacked || !el) return;
    const r = el.getBoundingClientRect();
    const covered = controlsRef.current?.offsetHeight ?? 0;
    if (r.top >= 0 && r.bottom <= window.innerHeight - covered) return;
    window.scrollBy({ top: r.top - 8, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const [follow, setFollow] = useState<string>(play.defaultFollow ?? '');
  useEffect(() => setFollow(play.defaultFollow ?? ''), [play]);

  const frame = frameAt(play.players, kfs, pb.t);
  const stepIdx = stepIndexAt(play.steps, pb.t);
  const step = play.steps[stepIdx];
  const thinkStep = pb.pausedAtStep !== null ? play.steps[pb.pausedAtStep] : null;
  const followTrail = follow ? trail(play.players, kfs, follow, pb.t) : [];
  const atEnd = pb.t >= dur - 1e-6;
  const stepName = (i: number) =>
    firstIsStart
      ? i === 0
        ? 'Start'
        : `Step ${i} of ${play.steps.length - 1}`
      : `Step ${i + 1} of ${play.steps.length}`;

  // Keyboard: space = play/pause, ← → = steps.
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.target instanceof HTMLSelectElement || e.target instanceof HTMLInputElement) return;
    if (e.key === ' ') {
      e.preventDefault();
      pb.toggle();
    } else if (e.key === 'ArrowRight') {
      pb.nextStep();
    } else if (e.key === 'ArrowLeft') {
      pb.prevStep();
    }
  };

  const playLabel = pb.playing ? 'Pause' : atEnd ? 'Replay' : pb.t > 0 ? 'Continue' : 'Play';

  // Read aloud: each step is read out as it starts playing.
  const speech = canSpeak();
  const [readSetting, setRead] = useSetting(READ_KEY);
  const readAloud = speech && readSetting === 'on';
  const spoken = useRef<number | null>(null);
  const stepText = step ? `${step.title}. ${step.caption}` : '';
  useEffect(() => {
    if (!readAloud || !pb.playing || spoken.current === stepIdx) return;
    spoken.current = stepIdx;
    speak(stepText);
  }, [readAloud, pb.playing, stepIdx, stepText]);
  useEffect(() => {
    if (!pb.playing && pb.t === 0) spoken.current = null;
  }, [pb.playing, pb.t]);
  useEffect(() => () => stopSpeaking(), []);

  return (
    <div className="viewer" tabIndex={0} onKeyDown={onKeyDown} aria-label={`Animation: ${play.title}`}>
      <div ref={stageRef} className={stage.className} style={stage.style}>
        <Pool
          pool={pool}
          orientation={orientation}
          ariaLabel={`${play.title}. ${stepName(stepIdx)}: ${step?.title ?? ''}`}
          underlay={
            <>
              <ArrowDefs />
              <AnnotationLayer annotations={play.annotations ?? []} t={pb.t} />
            </>
          }
        >
          <ZoneLabels annotations={play.annotations ?? []} t={pb.t} orientation={orientation} field={pool} />
          {followTrail.length > 1 ? (
            <polyline
              className="trail"
              points={followTrail
                .map((p) => project(p, orientation, pool))
                .map((p) => `${p.x},${p.y}`)
                .join(' ')}
            />
          ) : null}
          {play.players.map((p) => (
            <PlayerToken
              key={p.id}
              at={project(frame.players[p.id], orientation, pool)}
              team={p.team}
              label={p.label}
              r={pool.capRadius}
              goalie={p.goalie}
              highlighted={p.id === follow}
              dimmed={Boolean(follow) && p.id !== follow && p.team === 'us'}
              hasBall={frame.carrier === p.id}
              title={playerName(p)}
            />
          ))}
          {(() => {
            const b = project(frame.ball, orientation, pool);
            return <circle className="ball" cx={b.x} cy={b.y} r={0.3} />;
          })()}
        </Pool>
        <AttackDirection />
      </div>

      <div className="caption" aria-live="polite">
        <div className="caption__meta">{stepName(stepIdx)}</div>
        <h3 className="caption__title">{step?.title}</h3>
        <p className="caption__text">{step?.caption}</p>
        {speech ? (
          <button
            type="button"
            className="btn btn--small caption__read"
            onClick={() => speak(thinkStep?.think && !pb.playing ? `${stepText} ${thinkStep.think}` : stepText)}
          >
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 9h4l5-4v14l-5-4H4z" />
              <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" fill="none" />
            </svg>
            Read it to me
          </button>
        ) : null}
        {thinkStep?.think && !pb.playing ? (
          <div className="think">
            <strong>Think:</strong> {thinkStep.think}
          </div>
        ) : null}
      </div>

      <div ref={controlsRef} className="controls" role="group" aria-label="Playback controls">
        <button
          type="button"
          className="btn"
          onClick={() => {
            pb.prevStep();
            revealPool();
          }}
          aria-label="Back a step"
          title="Back a step (←)"
        >
          ◀◀
        </button>
        <button
          type="button"
          className="btn btn--primary"
          onClick={() => {
            if (!pb.playing) revealPool();
            pb.toggle();
          }}
          title="Play / pause (space)"
        >
          {pb.playing ? '❚❚' : '▶'} {playLabel}
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            pb.nextStep();
            revealPool();
          }}
          aria-label="Skip to end of step"
          title="Skip to end of step (→)"
        >
          ▶▶
        </button>
        <input
          className="scrubber"
          type="range"
          min={0}
          max={dur}
          step={0.05}
          value={pb.t}
          onChange={(e) => {
            pb.pause();
            pb.seek(Number(e.target.value));
          }}
          aria-label="Scrub through the play"
        />
      </div>

      <div className="options">
        <label>
          Speed{' '}
          <select value={pb.speed} onChange={(e) => pb.setSpeed(Number(e.target.value))}>
            {SPEEDS.map((s) => (
              <option key={s} value={s}>
                {s}×
              </option>
            ))}
          </select>
        </label>
        <label>
          Follow{' '}
          <select value={follow} onChange={(e) => setFollow(e.target.value)}>
            <option value="">Nobody</option>
            {(['us', 'them'] as const).flatMap((team) =>
              play.players
                .filter((p) => p.team === team)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {playerName(p)}
                  </option>
                )),
            )}
          </select>
        </label>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={pb.pauseAfterEachStep}
            onChange={(e) => pb.setPauseAfterEachStep(e.target.checked)}
          />
          Stop after each step
        </label>
        {speech ? (
          <label className="checkbox">
            <input type="checkbox" checked={readAloud} onChange={(e) => setRead(e.target.checked ? 'on' : 'off')} />
            Read each step aloud
          </label>
        ) : null}
        <button
          type="button"
          className="btn btn--small"
          onClick={() => setOverride(orientation === 'landscape' ? 'portrait' : 'landscape')}
        >
          Turn the pool
        </button>
      </div>

      <ol className="steps">
        {play.steps.map((s, i) => (
          <li key={i} className={i === stepIdx ? 'steps__item steps__item--current' : 'steps__item'}>
            <button
              type="button"
              className="steps__btn"
              onClick={() => {
                pb.seek(s.t0);
                pb.play();
                revealPool();
              }}
            >
              <span className="steps__num">{firstIsStart ? (i === 0 ? '•' : i) : i + 1}</span>
              <span>{s.title}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
