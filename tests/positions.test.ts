import { describe, expect, it } from 'vitest';
import { playById } from '../src/content/plays';
import {
  FORMATIONS,
  POSITIONS,
  formationById,
  formationFor,
  formationsFor,
  gamesFor,
  positionById,
  positionsIn,
} from '../src/content/positions';
import { ruleById } from '../src/content/rules';
import { sourceById } from '../src/content/sources';
import type { Words } from '../src/content/types';
import type { Vec } from '../src/engine/types';
import { GAMES, GAME_IDS, gameById } from '../src/games/games';
import { inGame, mapVec, words } from '../src/games/mapping';
import { BALL_SIDES, boardAt, fitOval, zoneAt } from '../src/positions/board';

function said(w: Words, game: string, where: string): string {
  const s = words(w, game as never);
  expect(typeof s, where).toBe('string');
  expect(s.trim().length, `${where} (${game})`).toBeGreaterThan(0);
  return s;
}

/** Every formation, on the pool of every game it's played in. */
const BOARDS = FORMATIONS.flatMap((f) => f.games.map((g) => ({ f, game: gameById(g)! })));

describe('formations', () => {
  it('have unique ids, a goalie and six field players, and sources', () => {
    expect(new Set(FORMATIONS.map((f) => f.id)).size).toBe(FORMATIONS.length);
    for (const f of FORMATIONS) {
      expect(formationById(f.id)).toBe(f);
      expect(new Set(f.spots.map((s) => s.id)).size, f.id).toBe(f.spots.length);
      expect(f.spots.filter((s) => s.goalie), f.id).toHaveLength(1);
      expect(f.spots.filter((s) => !s.goalie), f.id).toHaveLength(6);
      for (const s of f.sources) expect(sourceById(s), `${f.id}: ${s}`).toBeDefined();
      expect(f.spots.some((s) => s.id === f.ball.attack), f.id).toBe(true);
      expect(f.spots.some((s) => s.id === f.ball.defend && !s.goalie), f.id).toBe(true);
    }
  });

  it('every game has at least one formation, and Flippa Ball has both', () => {
    for (const g of GAME_IDS) expect(formationsFor(g).length, g).toBeGreaterThan(0);
    expect(formationsFor('flippa').map((f) => f.id)).toEqual(['f222', 'f33']);
  });

  it('every spot belongs to a position, and only utility shares one', () => {
    for (const f of FORMATIONS) {
      const positions = positionsIn(f);
      expect(positions).toHaveLength(f.positions.length);
      for (const s of f.spots) {
        const owners = positions.filter((p) => !p.anySpot && p.spots.includes(s.id));
        expect(owners.map((p) => p.id), `${f.id} spot ${s.id}`).toHaveLength(1);
      }
    }
  });

  it('water polo spots go 1 to 5 round the arc from the left wing, with 6 in front of the goal', () => {
    const polo = formationById('polo')!;
    const at = (id: string) => polo.spots.find((s) => s.id === id)!.attack;
    // Our left is y = 0: spot 1 is the left wing, spot 5 the right wing.
    expect(at('1').y).toBeLessThan(at('2').y);
    expect(at('2').y).toBeLessThan(at('3').y);
    expect(at('3').y).toBeLessThan(at('4').y);
    expect(at('4').y).toBeLessThan(at('5').y);
    // Wings and the centre forward on the 2 m line; the point furthest out.
    for (const id of ['1', '5', '6']) expect(25 - at(id).x, id).toBeLessThanOrEqual(2.7);
    for (const id of ['1', '2', '4', '5', '6']) expect(at('3').x, id).toBeLessThan(at(id).x);
  });
});

describe('positions', () => {
  it('have unique ids, three jobs each way, and words for every game they are in', () => {
    expect(new Set(POSITIONS.map((p) => p.id)).size).toBe(POSITIONS.length);
    for (const p of POSITIONS) {
      expect(positionById(p.id)).toBe(p);
      for (const s of p.sources) expect(sourceById(s), `${p.id}: ${s}`).toBeDefined();
      const games = gamesFor(p);
      expect(games.length, p.id).toBeGreaterThan(0);
      for (const g of games) {
        for (const w of [p.name, p.oneLiner, p.where.attack, p.where.defend, p.tip, p.watchOut, p.coachNote]) said(w, g, p.id);
        for (const side of BALL_SIDES) {
          expect(p.jobs[side], `${p.id} ${side}`).toHaveLength(3);
          p.jobs[side].forEach((j, i) => said(j, g, `${p.id} ${side} job ${i + 1}`));
        }
      }
    }
  });

  it('every position is listed in its formations, and its spots are there', () => {
    for (const p of POSITIONS) {
      for (const fid of p.formations) {
        const f = formationById(fid);
        expect(f, `${p.id}: ${fid}`).toBeDefined();
        expect(f!.positions, `${p.id} in ${fid}`).toContain(p.id);
        for (const s of p.spots) expect(f!.spots.some((x) => x.id === s), `${p.id}: ${s} in ${fid}`).toBe(true);
      }
    }
  });

  it('link to moves and rules that exist in their games', () => {
    for (const p of POSITIONS) {
      const games = gamesFor(p);
      for (const id of p.plays ?? []) expect(playById(id), `${p.id}: ${id}`).toBeDefined();
      for (const id of p.rules ?? []) {
        const r = ruleById(id);
        expect(r, `${p.id}: ${id}`).toBeDefined();
        expect(games.some((g) => inGame(r!, g)), `${p.id}: ${id} isn't in any of its games`).toBe(true);
      }
    }
  });

  it('the goalie page shows the formation for the game, keeping the one you picked in Flippa Ball', () => {
    const goalie = positionById('goalie')!;
    expect(formationFor(goalie, 'polo')!.id).toBe('polo');
    expect(formationFor(goalie, 'mini')!.id).toBe('f33');
    expect(formationFor(goalie, 'flippa')!.id).toBe('f222');
    expect(formationFor(goalie, 'flippa', 'f33')!.id).toBe('f33');
    expect(formationFor(goalie, 'mini', 'f222')!.id).toBe('f33');
  });
});

describe('formation pictures', () => {
  const inPool = (p: Vec, L: number, Wd: number, slack = 0) => p.x >= -slack && p.x <= L + slack && p.y >= -slack && p.y <= Wd + slack;

  for (const { f, game } of BOARDS) {
    const pool = game.pool;
    const r = pool.capRadius;

    it(`${f.name} in ${game.name}: everyone and every zone is in the pool`, () => {
      const out: string[] = [];
      for (const u of [0, 0.5, 1]) {
        const b = boardAt(f, pool, u);
        const all: Array<[string, Vec]> = [
          ...Object.entries(b.ours).map(([k, v]) => [`ours ${k}`, v] as [string, Vec]),
          ...Object.entries(b.theirs).map(([k, v]) => [`theirs ${k}`, v] as [string, Vec]),
          ['their goalie', b.theirGoalie],
          ['ball', b.ball],
        ];
        // Caps need room for their ear guards, inside the pool edge.
        for (const [k, v] of all) if (!inPool(v, pool.length, pool.width, -r * 0.5)) out.push(`${k} at u=${u}`);
        for (const s of f.spots) for (const p of zoneAt(s, pool, u)) if (!inPool(p, pool.length, pool.width, 0.001)) out.push(`zone ${s.id} at u=${u}`);
      }
      expect([...new Set(out)]).toEqual([]);
    });

    it(`${f.name} in ${game.name}: each player is inside their own zone`, () => {
      for (const side of BALL_SIDES) {
        for (const s of f.spots) {
          // Checked on this game's pool, where the zone is fitted as a smooth oval.
          const o = fitOval(s.zone[side], pool);
          const p = mapVec(s[side], pool);
          const k = ((p.x - o.x) / o.rx) ** 2 + ((p.y - o.y) / o.ry) ** 2;
          expect(k, `${s.id} ${side}`).toBeLessThanOrEqual(1);
        }
      }
    });

    it(`${f.name} in ${game.name}: caps never sit on top of each other`, () => {
      const close: string[] = [];
      for (let i = 0; i <= 20; i++) {
        const u = i / 20;
        const b = boardAt(f, pool, u);
        const caps = [
          ...Object.entries(b.ours).map(([k, v]) => [`ours ${k}`, v] as const),
          ...Object.entries(b.theirs).map(([k, v]) => [`theirs ${k}`, v] as const),
          ['their goalie', b.theirGoalie] as const,
        ];
        for (let a = 0; a < caps.length; a++) {
          for (let c = a + 1; c < caps.length; c++) {
            const d = Math.hypot(caps[a][1].x - caps[c][1].x, caps[a][1].y - caps[c][1].y);
            // Still pictures need clear space; on the way, caps may brush past.
            const min = u === 0 || u === 1 ? 1.6 * r : 1.1 * r;
            if (d < min) close.push(`${caps[a][0]} / ${caps[c][0]} at u=${u}: ${d.toFixed(2)} m`);
          }
        }
      }
      expect(close).toEqual([]);
    });

    it(`${f.name} in ${game.name}: nobody waits offside when we have the ball`, () => {
      const b = boardAt(f, pool, 0);
      const areaHalf = (pool.goalAreaWidth ?? pool.width) / 2;
      for (const s of f.spots) {
        const p = b.ours[s.id];
        const inArea = p.x > pool.length - 2 + 0.01 && Math.abs(p.y - pool.width / 2) < areaHalf;
        expect(inArea, `${s.id} at (${p.x.toFixed(1)}, ${p.y.toFixed(1)})`).toBe(false);
      }
    });

    it(`${f.name} in ${game.name}: the goalie stays in our half`, () => {
      const g = f.spots.find((s) => s.goalie)!;
      for (const side of BALL_SIDES) {
        expect(mapVec(g[side], pool).x).toBeLessThan(pool.length / 2);
        for (const p of zoneAt(g, pool, side === 'attack' ? 0 : 1)) expect(p.x).toBeLessThan(pool.length / 2);
      }
    });
  }

  it('covers every game', () => {
    expect(new Set(BOARDS.map((b) => b.game.id))).toEqual(new Set(GAMES.map((g) => g.id)));
  });
});
