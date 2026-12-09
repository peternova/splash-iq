import { GAMES } from '../../games/games';
import type { GameId } from '../../games/types';
import { Pool } from '../../pool/Pool';
import { clearShownGame } from './GameSwitch';

/** Three big cards: Flippa Ball, Mini Polo, water polo, each with its pool. */
export function GamePicker({ current, onPick }: { current?: GameId; onPick: (id: GameId) => void }) {
  return (
    <ul className="games" role="list">
      {GAMES.map((g) => (
        <li key={g.id}>
          <button
            type="button"
            className={g.id === current ? 'game-card game-card--on' : 'game-card'}
            aria-pressed={g.id === current}
            onClick={() => {
              clearShownGame();
              onPick(g.id);
            }}
          >
            <span className="game-card__pool" aria-hidden="true">
              <Pool pool={g.pool} orientation="landscape" />
            </span>
            <span className="game-card__name">{g.name}</span>
            <span className="game-card__who">{g.who}</span>
            <span className="game-card__blurb">{g.blurb}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
