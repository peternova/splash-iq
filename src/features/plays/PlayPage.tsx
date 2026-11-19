import { useMemo, useState } from 'react';
import { GROUP_LABEL } from '../../content/plays';
import { sourceById } from '../../content/sources';
import type { PoolPlay } from '../../content/types';
import { PlayViewer } from '../../engine/PlayViewer';
import { GAMES, gameById } from '../../games/games';
import { playsInGame, toGame, words } from '../../games/mapping';
import { useGame } from '../../games/useGame';
import type { GameId } from '../../games/types';
import { href } from '../../lib/router';

export function PlayPage({ play }: { play: PoolPlay }) {
  const [mine] = useGame();
  const shownIn = GAMES.filter((g) => playsInGame(play, g.id));
  const start = mine && playsInGame(play, mine.id) ? mine.id : shownIn[shownIn.length - 1].id;
  // "Show it in" changes the pool on this page only, not the game you picked.
  const [gameId, setGameId] = useState<GameId>(start);
  const game = gameById(gameId)!;
  const shown = useMemo(() => toGame(play, game), [play, game]);
  const coachNote = words(play.coachNote, game.id);

  return (
    <article className="page">
      <a className="back-link" href={href('plays')}>
        ← All moves
      </a>
      <header className="page__header">
        <div className="eyebrow">
          {GROUP_LABEL[play.group]}
          {!play.reviewed ? (
            <span className="badge badge--draft" title="Not checked by a coach yet">
              Draft
            </span>
          ) : null}
        </div>
        <h1>{play.title}</h1>
        <p className="lede">{shown.summary}</p>
      </header>

      {shownIn.length > 1 ? (
        <div className="show-in" role="group" aria-label="Show it in">
          <span className="show-in__label">Show it in</span>
          <span className="seg-group">
            {shownIn.map((g) => (
              <button
                key={g.id}
                type="button"
                className={g.id === gameId ? 'chip chip--on' : 'chip'}
                aria-pressed={g.id === gameId}
                onClick={() => setGameId(g.id)}
              >
                {g.name}
              </button>
            ))}
          </span>
        </div>
      ) : null}

      <PlayViewer key={game.id} play={shown} pool={game.pool} />

      <details className="note note--details grown-ups">
        <summary>For coaches and parents</summary>
        {coachNote ? <p>{coachNote}</p> : null}
        <p>
          The same move is drawn on each game’s pool. Distances near the goals stay the same, and the middle of the pool
          stretches or shrinks to fit.
          {game.confirmed
            ? null
            : ` The ${game.name} pool size is a guess from the sources below: your league may use a different size.`}
        </p>
        {!play.reviewed ? <p>Not checked by a coach yet.</p> : null}
        <h3>Sources</h3>
        <ul>
          {[...new Set([...play.sources, ...game.sources])].map((id) => {
            const s = sourceById(id);
            if (!s) return <li key={id}>{id}</li>;
            return (
              <li key={id}>
                {s.url ? (
                  <a href={s.url} target="_blank" rel="noreferrer">
                    {s.title}
                  </a>
                ) : (
                  s.title
                )}
              </li>
            );
          })}
        </ul>
      </details>
    </article>
  );
}
