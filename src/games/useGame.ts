import { useSetting } from '../lib/settings';
import { gameById } from './games';
import type { Game, GameId } from './types';

const KEY = 'splash.game';

/** The game this child plays, chosen on the first visit. */
export function useGame(): [Game | undefined, (id: GameId) => void] {
  const [id, set] = useSetting(KEY);
  return [gameById(id), (g: GameId) => set(g)];
}
