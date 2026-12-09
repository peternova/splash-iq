import { useEffect, useRef, useState } from 'react';
import { GAMES, gameById } from '../../games/games';
import { useGame } from '../../games/useGame';
import type { Game, GameId } from '../../games/types';

/*
 * "Show it in" lets you look at another game's version of a page without
 * changing the game you picked. The choice is shared by every page until the
 * app is closed (it isn't saved), and is cleared when you pick a new game.
 */
let shownOverride: GameId | null = null;
const EVENT = 'splash-shown-game';

function setOverride(id: GameId | null) {
  shownOverride = id;
  window.dispatchEvent(new Event(EVENT));
}

/** Picking your game (even the same one again) goes back to showing your own game everywhere. */
export function clearShownGame() {
  if (shownOverride !== null) setOverride(null);
}

/**
 * The game to show on a page: the one you switched to, else your own game,
 * else the last game the page has (water polo, the full version).
 */
export function useShownGame(available: GameId[] = GAMES.map((g) => g.id)): [Game, (id: GameId) => void] {
  const [mine] = useGame();
  const mineId = mine?.id;
  const [override, setLocal] = useState(shownOverride);

  useEffect(() => {
    const on = () => setLocal(shownOverride);
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, []);

  // Picking a new game clears "Show it in".
  const lastMine = useRef(mineId);
  useEffect(() => {
    if (lastMine.current === mineId) return;
    lastMine.current = mineId;
    setOverride(null);
  }, [mineId]);

  const pick = [override, mineId].find((g): g is GameId => Boolean(g && available.includes(g)));
  const id = pick ?? available[available.length - 1];
  return [gameById(id)!, (g: GameId) => setOverride(g === mineId ? null : g)];
}

/** "Show it in: Flippa Ball | Mini Polo | Water polo" */
export function GameSwitch({
  label = 'Show it in',
  games,
  value,
  onChange,
}: {
  label?: string;
  games: GameId[];
  value: GameId;
  onChange: (id: GameId) => void;
}) {
  if (games.length < 2) return null;
  return (
    <div className="show-in" role="group" aria-label={label}>
      <span className="show-in__label">{label}</span>
      <span className="seg-group">
        {games.map((id) => (
          <button
            key={id}
            type="button"
            className={id === value ? 'chip chip--on' : 'chip'}
            aria-pressed={id === value}
            onClick={() => onChange(id)}
          >
            {gameById(id)?.name}
          </button>
        ))}
      </span>
    </div>
  );
}
