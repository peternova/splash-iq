import { useMemo } from 'react';
import { GROUP_LABEL } from '../../content/plays';
import type { PoolPlay } from '../../content/types';
import { PlayViewer } from '../../engine/PlayViewer';
import { GAMES, nameInSentence } from '../../games/games';
import { playsInGame, toGame, words } from '../../games/mapping';
import { href } from '../../lib/router';
import { SourceList } from '../../content/SourceList';
import { GameSwitch, useShownGame } from '../game/GameSwitch';

export function PlayPage({ play }: { play: PoolPlay }) {
  const shownIn = GAMES.filter((g) => playsInGame(play, g.id)).map((g) => g.id);
  // "Show it in" changes the pool on this page only, not the game you picked.
  const [game, setGameId] = useShownGame(shownIn);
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

      <GameSwitch games={shownIn} value={game.id} onChange={setGameId} />

      <PlayViewer key={game.id} play={shown} pool={game.pool} />

      <details className="note note--details grown-ups">
        <summary>For coaches and parents</summary>
        {coachNote ? <p>{coachNote}</p> : null}
        <p>
          The same move is drawn on each game’s pool. Distances near the goals stay the same, and the middle of the pool
          stretches or shrinks to fit.
          {game.confirmed
            ? null
            : ` The ${nameInSentence(game)} pool size is a guess from the sources below: your league may use a different size.`}
        </p>
        {!play.reviewed ? <p>Not checked by a coach yet.</p> : null}
        <h3>Sources</h3>
        <SourceList ids={[...play.sources, ...game.sources]} />
      </details>
    </article>
  );
}
