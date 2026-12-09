import type { Game, GameId, Pool } from './types';

/**
 * Plays are drawn once, on a full water polo pool (25 × 20 m), and fitted to
 * each game's pool by `toGame` in mapping.ts.
 */
export const REFERENCE_POOL: Pool = {
  length: 25,
  width: 20,
  goalWidth: 3,
  lines: [
    { at: 2, colour: 'red', name: '2 m line' },
    { at: 5, colour: 'red', name: '5 m line' },
    { at: 6, colour: 'yellow', name: '6 m line' },
  ],
  ropes: true,
  shallow: false,
  goalAreaWidth: 7.16,
  reentry: true,
  capRadius: 0.7,
};

export const GAMES: Game[] = [
  {
    id: 'flippa',
    name: 'Flippa Ball',
    short: 'Flippa',
    who: 'Years 4–6',
    blurb: 'Shallow pool. You can stand on the bottom.',
    // NZ Water Polo Flippa Ball Manual: 15–20 m × 10 m, about 1 m deep,
    // goals about 2 m wide, a red cone at 2 m.
    pool: {
      length: 20,
      width: 10,
      goalWidth: 2,
      lines: [{ at: 2, colour: 'red', name: '2 m line' }],
      ropes: false,
      shallow: true,
      reentry: false,
      capRadius: 0.42,
    },
    confirmed: false,
    sources: ['nzwp-flippa-rules', 'nzwp-flippa-manual'],
  },
  {
    id: 'mini',
    name: 'Mini Polo',
    short: 'Mini',
    who: 'Years 5–6',
    blurb: 'Deep pool. You tread water the whole game.',
    // Not yet checked: assumed to be Flippa Ball's pool and rules in deep
    // water (Balmoral School: "played in a deep pool, treading water").
    pool: {
      length: 20,
      width: 10,
      goalWidth: 2,
      lines: [{ at: 2, colour: 'red', name: '2 m line' }],
      ropes: false,
      shallow: false,
      reentry: false,
      capRadius: 0.42,
    },
    confirmed: false,
    sources: ['balmoral-flippa-mini', 'nzwp-flippa-rules'],
  },
  {
    id: 'polo',
    name: 'Water polo',
    short: 'Polo',
    who: 'Year 7 and up',
    blurb: 'Full pool, deep water, all the rules.',
    pool: REFERENCE_POOL,
    confirmed: false,
    sources: ['wa-rules-2026', 'nz-aims-wp'],
  },
];

export function gameById(id: string | null | undefined): Game | undefined {
  return GAMES.find((g) => g.id === id);
}

export const GAME_IDS: GameId[] = GAMES.map((g) => g.id);

/** The game's name in the middle of a sentence: "the rules of water polo", but "of Flippa Ball". */
export function nameInSentence(g: Game): string {
  return g.id === 'polo' ? g.name.toLowerCase() : g.name;
}
