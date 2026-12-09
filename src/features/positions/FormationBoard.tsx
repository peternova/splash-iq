import type { BallSide, Formation } from '../../content/types';
import { PlayerToken } from '../../engine/PlayerToken';
import { stageProps } from '../../engine/view';
import type { Game } from '../../games/types';
import { useAutoOrientation } from '../../lib/useMedia';
import { project } from '../../pool/coords';
import { Pool } from '../../pool/Pool';
import { boardAt, zoneAt } from '../../positions/board';

interface Props {
  formation: Formation;
  game: Game;
  /** 0 = we have the ball, 1 = they have it; in between while everyone swims. */
  u: number;
  /** Spots picked out with a halo (the others are faded). */
  highlight?: string[];
  /** Show the highlighted spots' zones. */
  zones?: boolean;
  /** Names for the caps, by spot ID (shown on hover). */
  names?: Record<string, string>;
  /** Tap a cap (the list under the picture does the same for keyboards and screen readers). */
  onPick?: (spotId: string) => void;
  label: string;
}

/** The whole team in a formation, with the other team next to them, on this game's pool. */
export function FormationBoard({ formation, game, u, highlight, zones, names, onPick, label }: Props) {
  const orientation = useAutoOrientation();
  const pool = game.pool;
  const stage = stageProps(orientation, pool);
  const frame = boardAt(formation, pool, u);
  const r = pool.capRadius;
  const picked = new Set(highlight ?? []);
  const shown = zones ? formation.spots.filter((s) => picked.has(s.id)) : [];
  const at = (p: { x: number; y: number }) => project(p, orientation, pool);
  const ball = at(frame.ball);

  return (
    <div className="formation">
      <div className="explorer__direction muted small" aria-hidden="true">
        {orientation === 'portrait' ? 'We attack ↑' : 'We attack →'}
      </div>
      <div className={`${stage.className} formation__stage`} style={stage.style}>
        <Pool
          pool={pool}
          orientation={orientation}
          ariaLabel={label}
          className={onPick ? 'formation__pool formation__pool--pick' : 'formation__pool'}
          underlay={
            <g className="formation__zones">
              {shown.map((s) => (
                <polygon
                  key={s.id}
                  className="formation__zone"
                  points={zoneAt(s, pool, u)
                    .map((p) => `${p.x},${p.y}`)
                    .join(' ')}
                />
              ))}
            </g>
          }
        >
          <g className="formation__them">
            {formation.spots
              .filter((s) => !s.goalie)
              .map((s) => (
                <PlayerToken key={s.id} at={at(frame.theirs[s.id])} team="them" label="" r={r} />
              ))}
            <PlayerToken at={at(frame.theirGoalie)} team="them" label="" r={r} goalie />
          </g>
          {formation.spots.map((s) => {
            const token = (
              <PlayerToken
                at={at(frame.ours[s.id])}
                team="us"
                label={s.label}
                r={r}
                goalie={s.goalie}
                highlighted={picked.has(s.id)}
                dimmed={picked.size > 0 && !picked.has(s.id)}
                title={names?.[s.id]}
              />
            );
            if (!onPick) return <g key={s.id}>{token}</g>;
            const p = at(frame.ours[s.id]);
            return (
              <g key={s.id} className="formation__pick" onClick={() => onPick(s.id)} aria-hidden="true">
                {token}
                {/* A bigger invisible target, so small caps are easy to tap */}
                <circle className="formation__hit" cx={p.x} cy={p.y} r={r * 1.9} />
              </g>
            );
          })}
          <circle className="ball" cx={ball.x} cy={ball.y} r={0.3} />
        </Pool>
      </div>
    </div>
  );
}

/** "We have the ball | They have the ball" */
export function SideSwitch({ side, onChange }: { side: BallSide; onChange: (s: BallSide) => void }) {
  const options: Array<{ id: BallSide; label: string }> = [
    { id: 'attack', label: 'We have the ball' },
    { id: 'defend', label: 'They have the ball' },
  ];
  return (
    <div className="side-switch" role="group" aria-label="Who has the ball?">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          className={`side-switch__btn side-switch__btn--${o.id}`}
          aria-pressed={side === o.id}
          onClick={() => onChange(o.id)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** A little cap (or two) for a position in a list. */
export function CapIcon({ labels, goalie }: { labels: string[]; goalie?: boolean }) {
  const r = 0.8;
  const step = 2.4;
  const w = step * labels.length + 0.3;
  return (
    <svg className="cap-icon" viewBox={`${-step / 2 - 0.15} -1.2 ${w} 2.4`} style={{ width: `${(w / 2.4) * 2.2}rem`, height: '2.2rem' }} aria-hidden="true">
      {labels.map((l, i) => (
        <PlayerToken key={l} at={{ x: i * step, y: 0 }} team="us" label={l} r={r} goalie={goalie} />
      ))}
    </svg>
  );
}
