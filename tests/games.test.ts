import { describe, expect, it } from 'vitest';
import { PLAYS, playById, playsFor } from '../src/content/plays';
import { sourceById } from '../src/content/sources';
import { duration, frameAt, resolveKeyframes } from '../src/engine/interpolate';
import { GAMES, REFERENCE_POOL, gameById } from '../src/games/games';
import { KEEP_NEAR_GOAL, mapX, mapY, playsInGame, toGame, words } from '../src/games/mapping';
import type { Play, Vec } from '../src/engine/types';

const flippa = gameById('flippa')!;
const polo = gameById('polo')!;

describe('games', () => {
  it('has Flippa Ball, Mini Polo and water polo, each with sources', () => {
    expect(GAMES.map((g) => g.id)).toEqual(['flippa', 'mini', 'polo']);
    for (const g of GAMES) {
      expect(g.sources.length, g.id).toBeGreaterThan(0);
      for (const s of g.sources) expect(sourceById(s), `${g.id}: ${s}`).toBeDefined();
      for (const l of g.pool.lines) expect(l.at).toBeLessThan(g.pool.length / 2);
    }
  });

  it('Flippa Ball is shallow, the others are deep', () => {
    expect(GAMES.filter((g) => g.pool.shallow).map((g) => g.id)).toEqual(['flippa']);
  });
});

describe('fitting a play to a pool', () => {
  it('keeps distances near each goal the same on every pool', () => {
    for (const x of [0, 2, 5, KEEP_NEAR_GOAL]) expect(mapX(x, flippa.pool)).toBe(x);
    for (const d of [0, 2, 5, KEEP_NEAR_GOAL]) {
      expect(mapX(REFERENCE_POOL.length - d, flippa.pool)).toBeCloseTo(flippa.pool.length - d);
    }
  });

  it('stretches the middle evenly and keeps halfway at halfway', () => {
    expect(mapX(REFERENCE_POOL.length / 2, flippa.pool)).toBeCloseTo(flippa.pool.length / 2);
    expect(mapX(9, flippa.pool)).toBeLessThan(mapX(10, flippa.pool));
    expect(mapY(REFERENCE_POOL.width / 2, flippa.pool)).toBe(flippa.pool.width / 2);
    expect(mapY(0, flippa.pool)).toBe(0);
    expect(mapY(REFERENCE_POOL.width, flippa.pool)).toBe(flippa.pool.width);
  });

  it('leaves the water polo pool exactly as drawn', () => {
    const p = toGame(PLAYS[0], polo);
    expect(p.keyframes).toEqual(PLAYS[0].keyframes);
  });

  it('picks the words for each game', () => {
    const w = { all: 'Swim', flippa: 'Walk or swim' };
    expect(words(w, 'flippa')).toBe('Walk or swim');
    expect(words(w, 'mini')).toBe('Swim');
    expect(words('Same', 'polo')).toBe('Same');
  });
});

/** Every player and the ball, sampled through the whole play. */
function samples(play: Play): Array<{ t: number; id: string; at: Vec }> {
  const kfs = resolveKeyframes(play.players, play.keyframes);
  const out: Array<{ t: number; id: string; at: Vec }> = [];
  const end = duration(play);
  for (let t = 0; t <= end + 1e-9; t += 0.1) {
    const f = frameAt(play.players, kfs, t);
    for (const [id, at] of Object.entries(f.players)) out.push({ t, id, at });
    out.push({ t, id: 'ball', at: f.ball });
  }
  return out;
}

describe('plays', () => {
  it('have unique ids, sources and steps that cover the play', () => {
    expect(new Set(PLAYS.map((p) => p.id)).size).toBe(PLAYS.length);
    for (const p of PLAYS) {
      expect(playById(p.id)).toBe(p);
      expect(p.sources.length, p.id).toBeGreaterThan(0);
      for (const s of p.sources) expect(sourceById(s), `${p.id}: ${s}`).toBeDefined();
      expect(p.steps[0].t0, p.id).toBe(0);
      for (let i = 1; i < p.steps.length; i++) expect(p.steps[i].t0, `${p.id} step ${i + 1}`).toBe(p.steps[i - 1].t1);
      const ids = new Set(p.players.map((x) => x.id));
      expect(ids.size, p.id).toBe(p.players.length);
      if (p.defaultFollow) expect(ids.has(p.defaultFollow), p.id).toBe(true);
      for (const k of p.keyframes) for (const id of Object.keys(k.pos)) expect(ids.has(id), `${p.id}: ${id}`).toBe(true);
    }
  });

  it('every game has some plays', () => {
    for (const g of GAMES) expect(playsFor(g.id).length, g.id).toBeGreaterThan(0);
  });

  for (const g of GAMES) {
    it(`stay in the ${g.name} pool (the ball may go into a goal)`, () => {
      for (const p of PLAYS.filter((x) => playsInGame(x, g.id))) {
        const shown = toGame(p, g);
        for (const s of samples(shown)) {
          const where = `${p.id} ${s.id} at ${s.t.toFixed(1)}s`;
          const slack = s.id === 'ball' ? 0.6 : 0;
          expect(s.at.x, where).toBeGreaterThanOrEqual(-slack);
          expect(s.at.x, where).toBeLessThanOrEqual(g.pool.length + slack);
          expect(s.at.y, where).toBeGreaterThanOrEqual(0);
          expect(s.at.y, where).toBeLessThanOrEqual(g.pool.width);
        }
        // Words resolved for this game.
        for (const st of shown.steps) {
          expect(typeof st.title).toBe('string');
          expect(st.caption.length, `${p.id}: ${st.title}`).toBeGreaterThan(0);
        }
      }
    });

    it(`caps don't sit on top of each other at the start and end of each step in ${g.name}`, () => {
      // Allow a little overlap (players do bump), never one cap hiding another.
      const tooClose: string[] = [];
      for (const p of PLAYS.filter((x) => playsInGame(x, g.id))) {
        const shown = toGame(p, g);
        const kfs = resolveKeyframes(shown.players, shown.keyframes);
        for (const st of shown.steps) {
          for (const t of [st.t0, st.t1]) {
            const pts = Object.entries(frameAt(shown.players, kfs, t).players);
            for (let i = 0; i < pts.length; i++) {
              for (let j = i + 1; j < pts.length; j++) {
                const d = Math.hypot(pts[i][1].x - pts[j][1].x, pts[i][1].y - pts[j][1].y);
                if (d <= g.pool.capRadius * 1.6) {
                  tooClose.push(`${p.id} at ${t}s: ${pts[i][0]} and ${pts[j][0]} ${d.toFixed(2)} m apart`);
                }
              }
            }
          }
        }
      }
      expect(tooClose).toEqual([]);
    });

    it(`caps never swim through each other in ${g.name}`, () => {
      const through = new Set<string>();
      for (const p of PLAYS.filter((x) => playsInGame(x, g.id))) {
        const shown = toGame(p, g);
        const kfs = resolveKeyframes(shown.players, shown.keyframes);
        for (let t = 0; t <= duration(shown); t += 0.1) {
          const pts = Object.entries(frameAt(shown.players, kfs, t).players);
          for (let i = 0; i < pts.length; i++) {
            for (let j = i + 1; j < pts.length; j++) {
              const d = Math.hypot(pts[i][1].x - pts[j][1].x, pts[i][1].y - pts[j][1].y);
              if (d < g.pool.capRadius * 1.1) through.add(`${p.id} around ${t.toFixed(1)}s: ${pts[i][0]} and ${pts[j][0]}`);
            }
          }
        }
      }
      expect([...through]).toEqual([]);
    });
  }
});
