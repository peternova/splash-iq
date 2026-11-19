import type { GameId } from '../../games/types';
import { playsInGame } from '../../games/mapping';
import type { PlayGroup, PoolPlay } from '../types';
import { counterAttack } from './counter-attack';
import { goalSide } from './goal-side';
import { spreadOut } from './spread-out';

/** In teaching order. */
export const PLAYS: PoolPlay[] = [spreadOut, goalSide, counterAttack];

export function playById(id: string): PoolPlay | undefined {
  return PLAYS.find((p) => p.id === id);
}

export function playsFor(game: GameId): PoolPlay[] {
  return PLAYS.filter((p) => playsInGame(p, game));
}

export const GROUP_LABEL: Record<PlayGroup, string> = {
  attack: 'Attack',
  defence: 'Defence',
  counter: 'Counter attack',
};

export const GROUP_ORDER: PlayGroup[] = ['attack', 'defence', 'counter'];
