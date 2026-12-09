import { useState } from 'react';
import { formationsFor, positionsIn } from '../../content/positions';
import { SourceList } from '../../content/SourceList';
import type { BallSide } from '../../content/types';
import { GAME_IDS } from '../../games/games';
import { words } from '../../games/mapping';
import { href } from '../../lib/router';
import { usePrefersReducedMotion } from '../../lib/useMedia';
import { useTween } from '../../lib/useTween';
import { GameSwitch, useShownGame } from '../game/GameSwitch';
import { AskYourCoach, MiniPoloNote } from '../rules/notes';
import { capLabels, spotOwners, useFormation } from './formation';
import { CapIcon, FormationBoard, SideSwitch } from './FormationBoard';

export const SWAP_MS = 1300;
export const POSITIONS_ASK = 'Every coach does positions a bit differently: ask yours.';
export const MINI_POSITIONS =
  'We haven’t got the Mini Polo rules yet, so this is the Flippa Ball 3-3 in a deep pool. Check with your coach.';

export function PositionsPage() {
  const [game, setGame] = useShownGame();
  const [formation, setFormation] = useFormation(game.id);
  const options = formationsFor(game.id);
  const [side, setSide] = useState<BallSide>('attack');
  const reduced = usePrefersReducedMotion();
  const u = useTween(side === 'attack' ? 0 : 1, SWAP_MS, reduced);
  const positions = positionsIn(formation);
  const owners = spotOwners(formation);
  const names = Object.fromEntries(Object.entries(owners).map(([spot, p]) => [spot, words(p.name, game.id)]));

  return (
    <article className="page">
      <header className="page__header">
        <h1>Positions</h1>
        <p className="lede">Where do you go in the pool? Tap a cap to find out.</p>
      </header>
      <GameSwitch label="Positions for" games={GAME_IDS} value={game.id} onChange={setGame} />
      <MiniPoloNote game={game} text={MINI_POSITIONS} />

      {options.length > 1 ? (
        <div className="show-in" role="group" aria-label="Team shape">
          <span className="show-in__label">Team shape</span>
          <span className="seg-group">
            {options.map((f) => (
              <button
                key={f.id}
                type="button"
                className={f.id === formation.id ? 'chip chip--on' : 'chip'}
                aria-pressed={f.id === formation.id}
                onClick={() => setFormation(f.id)}
              >
                {f.label}
              </button>
            ))}
          </span>
        </div>
      ) : null}

      <div className="positions">
        <div className="positions__board">
          <SideSwitch side={side} onChange={setSide} />
          <FormationBoard
            formation={formation}
            game={game}
            u={u}
            names={names}
            onPick={(spot) => {
              const p = owners[spot];
              if (p) window.location.hash = href('positions', p.id);
            }}
            label={`${game.name}, ${formation.name}: ${side === 'attack' ? 'where everyone goes when we have the ball' : 'where everyone goes when they have the ball'}.`}
          />
          <p className="positions__blurb">{formation.blurb}</p>
          {formation.note ? <p className="muted small positions__note">{formation.note}</p> : null}
        </div>

        <section className="positions__list" aria-labelledby="pick-position">
          <h2 id="pick-position">Pick your position</h2>
          <ul className="position-list">
            {positions.map((p) => (
              <li key={p.id}>
                <a className="position-card" href={href('positions', p.id)}>
                  <CapIcon labels={capLabels(p, formation)} goalie={p.spots.includes('g')} />
                  <span className="position-card__words">
                    <span className="card__title">{words(p.name, game.id)}</span>
                    <span className="card__text">{words(p.oneLiner, game.id)}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <AskYourCoach text={POSITIONS_ASK} />
      <details className="note note--details grown-ups">
        <summary>For coaches and parents</summary>
        {game.id === 'polo' ? (
          <p>
            Spots are numbered the usual way: 1 is the left wing (on the goalie’s right), round the arc through 2, 3 and 4
            to the right wing at 5, with the centre forward at 6. When the other team has the ball, everyone swims back
            down their own side and guards the player there; the point is often first back and guards the centre forward.
            Teams vary, so this is a starting point, not the only way.
          </p>
        ) : (
          <p>
            The 2-2-2 and 3-3 systems come from the NZ Water Polo Flippa Ball Manual (“Game formations”): 2-2-2 for young
            and beginner teams, 3-3 for older and more experienced players as a step towards water polo positions. The
            pictures follow the manual’s: each player marks one player from the other team, goal side.
          </p>
        )}
        <p>Not checked by a coach yet.</p>
        <h3>Sources</h3>
        <SourceList ids={formation.sources} />
      </details>
    </article>
  );
}
