import { describe, expect, it } from 'vitest';
import { GAMES } from '../src/games/games';
import { MARGIN, project, unproject, viewBox, viewRect } from '../src/pool/coords';

describe('pool coordinates', () => {
  const polo = GAMES.find((g) => g.id === 'polo')!.pool;
  const flippa = GAMES.find((g) => g.id === 'flippa')!.pool;

  it('shows the whole pool plus the deck around it', () => {
    expect(viewBox('landscape', polo)).toBe(`${-MARGIN} ${-MARGIN} ${25 + 2 * MARGIN} ${20 + 2 * MARGIN}`);
    expect(viewRect('portrait', flippa)).toEqual({ x: -MARGIN, y: -MARGIN, w: 10 + 2 * MARGIN, h: 20 + 2 * MARGIN });
  });

  it('puts our attack at the top in portrait, and round-trips', () => {
    // The goal we attack (x = length) is at the top of the screen.
    expect(project({ x: polo.length, y: 0 }, 'portrait', polo)).toEqual({ x: 0, y: 0 });
    expect(project({ x: 0, y: polo.width }, 'portrait', polo)).toEqual({ x: polo.width, y: polo.length });
    for (const o of ['portrait', 'landscape'] as const) {
      const p = { x: 7.5, y: 3.25 };
      expect(unproject(project(p, o, flippa), o, flippa)).toEqual(p);
    }
  });
});
