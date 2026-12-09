import { useEffect, useState } from 'react';
import { playById } from '../../content/plays';
import { formationFor, formationsFor, gamesFor, positionsIn } from '../../content/positions';
import { ruleById } from '../../content/rules';
import { SourceList } from '../../content/SourceList';
import type { BallSide, Position } from '../../content/types';
import { nameInSentence } from '../../games/games';
import { inGame, playsInGame, words } from '../../games/mapping';
import { ReadAloud } from '../../lib/ReadAloud';
import { href } from '../../lib/router';
import { useSetting } from '../../lib/settings';
import { usePrefersReducedMotion } from '../../lib/useMedia';
import { useTween } from '../../lib/useTween';
import { GameSwitch, useShownGame } from '../game/GameSwitch';
import { AskYourCoach, MiniPoloNote } from '../rules/notes';
import { FORMATION_KEY, positionText } from './formation';
import { FormationBoard, SideSwitch } from './FormationBoard';
import { MINI_POSITIONS, POSITIONS_ASK, SWAP_MS } from './PositionsPage';

const SIDE_TITLE: Record<BallSide, string> = {
  attack: 'When we have the ball',
  defend: 'When they have the ball',
};

function sentence(s: string): string {
  return /[.!?]$/.test(s) ? s : `${s}.`;
}

export function PositionPage({ position }: { position: Position }) {
  const games = gamesFor(position);
  const [game, setGame] = useShownGame(games);
  const [pref, setPref] = useSetting(FORMATION_KEY);
  const formation = formationFor(position, game.id, pref)!;
  const [side, setSide] = useState<BallSide>('attack');
  const reduced = usePrefersReducedMotion();
  const u = useTween(side === 'attack' ? 0 : 1, SWAP_MS, reduced);
  const text = positionText(position, game.id);

  // Opening a 3-3 position in Flippa Ball makes "All positions" show the 3-3 too.
  useEffect(() => {
    if (position.formations.length === 1 && formationsFor(game.id).length > 1 && pref !== formation.id) {
      setPref(formation.id);
    }
  }, [position, game.id, formation.id, pref, setPref]);

  const order = positionsIn(formation);
  const at = order.findIndex((p) => p.id === position.id);
  const prev = at > 0 ? order[at - 1] : undefined;
  const next = at >= 0 && at < order.length - 1 ? order[at + 1] : undefined;
  const plays = (position.plays ?? []).map(playById).filter((p) => p && playsInGame(p, game.id));
  const rules = (position.rules ?? []).map(ruleById).filter((r) => r && inGame(r, game.id));

  const spoken = [
    text.name,
    text.oneLiner,
    `${SIDE_TITLE.attack}: ${text.where.attack}`,
    ...text.jobs.attack,
    `${SIDE_TITLE.defend}: ${text.where.defend}`,
    ...text.jobs.defend,
    `Top tip: ${text.tip}`,
    `Watch out! ${text.watchOut}`,
  ]
    .map(sentence)
    .join(' ');

  return (
    <article className="page position-page">
      <a className="back-link" href={href('positions')}>
        ← All positions
      </a>
      <header className="page__header">
        <div className="eyebrow">
          {game.name} · {formation.name}
          {!position.reviewed ? (
            <span className="badge badge--draft" title="Not checked by a coach yet">
              Draft
            </span>
          ) : null}
        </div>
        <h1>{text.name}</h1>
        <p className="lede">{text.oneLiner}</p>
        {position.aka ? <p className="aka">Also called: {position.aka.join(' · ')}</p> : null}
      </header>

      <GameSwitch games={games} value={game.id} onChange={setGame} />
      <MiniPoloNote game={game} text={MINI_POSITIONS} />

      <div className="position-layout">
        <div className="position-layout__board">
          <SideSwitch side={side} onChange={setSide} />
          <FormationBoard
            formation={formation}
            game={game}
            u={u}
            highlight={position.spots}
            zones={!position.anySpot}
            label={`${text.name}, ${SIDE_TITLE[side].toLowerCase()}: ${text.where[side]}`}
          />
          <p className="position-where" aria-live="polite">
            <strong>{SIDE_TITLE[side]}:</strong> {text.where[side]}
          </p>
          {formation.note ? <p className="muted small">{formation.note}</p> : null}
        </div>

        <div className="position-layout__words">
          <ReadAloud key={`${position.id}-${game.id}`} text={spoken} />
          <div className="jobs">
            {(['attack', 'defend'] as BallSide[]).map((s) => (
              <section key={s} className={s === side ? 'jobs__col jobs__col--on' : 'jobs__col'}>
                <h2>
                  <button type="button" className="jobs__show" onClick={() => setSide(s)} aria-pressed={s === side}>
                    {SIDE_TITLE[s]}
                  </button>
                </h2>
                <ul className="bullets">
                  {text.jobs[s].map((j) => (
                    <li key={j}>{j}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          <p className="rule-card__box rule-card__box--tip">
            <strong>Top tip:</strong> {text.tip}
          </p>
          <p className="rule-card__box rule-card__box--ifnot">
            <strong>Watch out!</strong> {text.watchOut}
          </p>
        </div>
      </div>

      {plays.length ? (
        <section>
          <h2>Watch it in a move</h2>
          <ul className="chips">
            {plays.map((p) => (
              <li key={p!.id}>
                <a className="chip" href={href('plays', p!.id)}>
                  ▶ {p!.title}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {rules.length ? (
        <section>
          <h2>Rules to know</h2>
          <ul className="chips">
            {rules.map((r) => (
              <li key={r!.id}>
                <a className="chip" href={href('rules', r!.id)}>
                  {words(r!.title, game.id)}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <AskYourCoach text={POSITIONS_ASK} />

      <nav className="prev-next" aria-label="More positions">
        {prev ? (
          <a className="prev-next__link" href={href('positions', prev.id)}>
            <span className="muted small">← Back</span>
            <span>{words(prev.name, game.id)}</span>
          </a>
        ) : (
          <span />
        )}
        {next ? (
          <a className="prev-next__link prev-next__link--next" href={href('positions', next.id)}>
            <span className="muted small">Next →</span>
            <span>{words(next.name, game.id)}</span>
          </a>
        ) : null}
      </nav>

      <details className="note note--details grown-ups">
        <summary>For coaches and parents</summary>
        <p>{text.coachNote}</p>
        <p>
          The coloured area shows where this player usually is, not a line they can’t cross. The picture is drawn once
          and fitted to each game’s pool{game.confirmed ? '.' : `; the ${nameInSentence(game)} pool size is a guess from the sources below.`}
        </p>
        {!position.reviewed ? <p>Not checked by a coach yet.</p> : null}
        <h3>Sources</h3>
        <SourceList ids={[...position.sources, ...game.sources]} />
      </details>
    </article>
  );
}
