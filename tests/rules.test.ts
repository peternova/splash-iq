import { describe, expect, it } from 'vitest';
import { CLIPS, clipById, clipFor } from '../src/content/clips';
import { POOL_FEATURES, featuresFor, poolFeatureById } from '../src/content/pool-features';
import { RULES, ruleById, rulesFor } from '../src/content/rules';
import { SIGNALS, signalById, signalsFor } from '../src/content/signals';
import { sourceById } from '../src/content/sources';
import type { Words } from '../src/content/types';
import { MARGIN } from '../src/pool/coords';
import { GAMES, GAME_IDS } from '../src/games/games';
import { inGame, toGame, words } from '../src/games/mapping';
import { HAND_REACH, HEAD, VIEW, cycleLength, figure, keyPose, poseAt, REST } from '../src/referee/figure';
import { capsSwimThrough, capsTooClose, outOfPool } from './animation-checks';

function expectSources(ids: string[], where: string) {
  expect(ids.length, where).toBeGreaterThan(0);
  for (const s of ids) expect(sourceById(s), `${where}: ${s}`).toBeDefined();
}

/** The words for a game: never missing, never left blank by mistake. */
function said(w: Words, game: string, where: string): string {
  const s = words(w, game as never);
  expect(typeof s, where).toBe('string');
  expect(s.trim().length, `${where} (${game})`).toBeGreaterThan(0);
  return s;
}

describe('rules cards', () => {
  it('have unique ids, sources and words for every game they are in', () => {
    expect(new Set(RULES.map((r) => r.id)).size).toBe(RULES.length);
    for (const r of RULES) {
      expect(ruleById(r.id)).toBe(r);
      expectSources(r.sources, r.id);
      for (const g of GAME_IDS.filter((g) => inGame(r, g))) {
        said(r.title, g, `${r.id} title`);
        said(r.rule, g, `${r.id} rule`);
      }
    }
  });

  it('every game has plenty of rules, in every group', () => {
    for (const g of GAMES) {
      const rules = rulesFor(g.id);
      expect(rules.length, g.id).toBeGreaterThanOrEqual(15);
      for (const group of ['play', 'restarts', 'fouls']) {
        expect(rules.some((r) => r.group === group), `${g.id} ${group}`).toBe(true);
      }
    }
  });

  it('link to clips, signals and places that exist', () => {
    for (const r of RULES) {
      const games = GAME_IDS.filter((g) => inGame(r, g));
      for (const id of r.clips ?? []) expect(clipById(id), `${r.id}: ${id}`).toBeDefined();
      for (const id of r.signals ?? []) expect(signalById(id), `${r.id}: ${id}`).toBeDefined();
      for (const id of r.places ?? []) {
        const f = poolFeatureById(id);
        expect(f, `${r.id}: ${id}`).toBeDefined();
        expect(games.some((g) => inGame(f!, g)), `${r.id}: ${id} isn't in any of its games`).toBe(true);
      }
      // A card with clips or signals shows at least one in every game it's in.
      for (const g of games) {
        if (r.clips) expect(clipFor(r.clips, g), `${r.id} has no clip for ${g}`).toBeDefined();
        if (r.signals) {
          const shown = r.signals.map(signalById).filter((s) => s && inGame(s, g));
          expect(shown.length, `${r.id} has no signal for ${g}`).toBeGreaterThan(0);
        }
      }
    }
  });
});

describe('rule clips', () => {
  it('have unique ids, steps that cover the clip, and only real players', () => {
    expect(new Set(CLIPS.map((c) => c.id)).size).toBe(CLIPS.length);
    for (const c of CLIPS) {
      expect(c.steps[0].t0, c.id).toBe(0);
      for (let i = 1; i < c.steps.length; i++) expect(c.steps[i].t0, `${c.id} step ${i + 1}`).toBe(c.steps[i - 1].t1);
      const ids = new Set(c.players.map((p) => p.id));
      if (c.defaultFollow) expect(ids.has(c.defaultFollow), c.id).toBe(true);
      for (const k of c.keyframes) for (const id of Object.keys(k.pos)) expect(ids.has(id), `${c.id}: ${id}`).toBe(true);
    }
  });

  it('every clip is used by a rules card', () => {
    const used = new Set(RULES.flatMap((r) => r.clips ?? []));
    for (const c of CLIPS) expect(used.has(c.id), c.id).toBe(true);
  });

  for (const g of GAMES) {
    const clips = CLIPS.filter((c) => inGame(c, g.id)).map((c) => toGame(c, g));

    it(`stay in the ${g.name} pool (players may wait in the re-entry area)`, () => {
      expect(clips.flatMap((c) => outOfPool(c, g.pool))).toEqual([]);
      for (const c of clips) for (const s of c.steps) said(s.caption, g.id, `${c.id} ${s.title}`);
    });

    it(`caps don't sit on top of each other or swim through each other in ${g.name}`, () => {
      expect(clips.flatMap((c) => capsTooClose(c, g.pool.capRadius))).toEqual([]);
      expect(clips.flatMap((c) => capsSwimThrough(c, g.pool.capRadius))).toEqual([]);
    });
  }

  it('leaves out annotations that are for another game', () => {
    const offside = clipById('clip-offside')!;
    const zones = (game: (typeof GAMES)[number]) => toGame(offside, game).annotations!.filter((a) => a.kind === 'zone');
    expect(zones(GAMES[0])).toHaveLength(1);
    expect(zones(GAMES[2])).toHaveLength(1);
    expect(zones(GAMES[0])[0]).not.toEqual(zones(GAMES[2])[0]);
  });
});

describe('referee signals', () => {
  it('have unique ids, sources, words and links to real rules', () => {
    expect(new Set(SIGNALS.map((s) => s.id)).size).toBe(SIGNALS.length);
    for (const s of SIGNALS) {
      expect(signalById(s.id)).toBe(s);
      expectSources(s.sources, s.id);
      for (const g of GAME_IDS.filter((g) => inGame(s, g))) {
        said(s.name, g, `${s.id} name`);
        said(s.means, g, `${s.id} means`);
        said(s.looks, g, `${s.id} looks`);
      }
      for (const r of s.rules ?? []) expect(ruleById(r), `${s.id}: ${r}`).toBeDefined();
    }
  });

  it('every game has the main signals', () => {
    for (const g of GAME_IDS) {
      const ids = signalsFor(g).map((s) => s.id);
      for (const id of ['start', 'free-throw', 'goal', 'exclusion', 'two-metres']) expect(ids, g).toContain(id);
      expect(ids.length, g).toBeGreaterThanOrEqual(14);
    }
    expect(signalsFor('polo').map((s) => s.id)).toContain('penalty');
    expect(signalsFor('flippa').map((s) => s.id)).not.toContain('penalty');
  });

  it('the referee stays inside the picture all the way through every signal', () => {
    const outside: string[] = [];
    for (const s of SIGNALS) {
      const total = cycleLength(s.motion);
      for (let ms = 0; ms < total; ms += 20) {
        const f = figure(poseAt(s.motion, ms));
        // Hands need room for the fingers; elbows, knees and feet for the thick lines.
        const check = (p: { x: number; y: number }, m: number) => {
          if (p.x < m || p.x > VIEW.w - m || p.y < m || p.y > VIEW.h - m) {
            outside.push(`${s.id} at ${ms} ms: (${p.x.toFixed(0)}, ${p.y.toFixed(0)})`);
          }
        };
        for (const p of [f.armL.end, f.armR.end]) check(p, HAND_REACH);
        for (const p of [f.armL.joint, f.armR.joint, f.legL.joint, f.legR.joint, f.legL.end, f.legR.end]) check(p, 5);
      }
    }
    expect([...new Set(outside.map((o) => o.split(' at ')[0]))], outside.slice(0, 5).join('\n')).toEqual([]);
  });

  it('hands raised straight up clear the head', () => {
    const f = figure(keyPose(signalById('two-metres')!.motion));
    expect(f.armR.end.y).toBeLessThan(HEAD.y - HEAD.r);
  });

  it('a still picture shows the signal, not the referee standing at rest', () => {
    for (const s of SIGNALS) {
      const k = keyPose(s.motion);
      const atRest = k.armL[0] === REST.armL[0] && k.armR[0] === REST.armR[0] && k.armL[1] === REST.armL[1] && k.armR[1] === REST.armR[1] && !k.legL && !k.legR;
      expect(atRest, s.id).toBe(false);
    }
  });

  it('a hand going round in circles keeps turning the same way', () => {
    const m = signalById('shot-clock')!.motion;
    let last = figure(poseAt(m, 520)).armR.d;
    let turns = 0;
    for (let ms = 540; ms < 520 + 8 * 240; ms += 20) {
      const d = figure(poseAt(m, ms)).armR.d;
      turns += Math.sign(last.x * d.y - last.y * d.x);
      last = d;
    }
    // All (or nearly all) small steps turn the same way.
    expect(Math.abs(turns)).toBeGreaterThan(80);
  });
});

describe('pool explorer', () => {
  it('has unique ids, words for every game and links to real rules', () => {
    expect(new Set(POOL_FEATURES.map((f) => f.id)).size).toBe(POOL_FEATURES.length);
    for (const f of POOL_FEATURES) {
      for (const g of GAME_IDS.filter((g) => inGame(f, g))) {
        said(f.name, g, `${f.id} name`);
        said(f.what, g, `${f.id} what`);
        expect(f.rules.map((r) => words(r, g)).filter(Boolean).length, `${f.id} (${g})`).toBeGreaterThan(0);
      }
      for (const r of f.ruleCards ?? []) expect(ruleById(r), `${f.id}: ${r}`).toBeDefined();
      if (f.alt) {
        const alt = poolFeatureById(f.alt);
        expect(alt, `${f.id}: ${f.alt}`).toBeDefined();
        // The stand-in is for the games this one isn't in.
        expect(GAME_IDS.some((g) => !inGame(f, g) && inGame(alt!, g)), `${f.id} → ${f.alt}`).toBe(true);
      }
    }
  });

  it('every game has lines, areas and things around the pool', () => {
    for (const g of GAME_IDS) {
      for (const layer of ['lines', 'areas', 'around']) {
        expect(featuresFor(g).some((f) => f.layer === layer), `${g} ${layer}`).toBe(true);
      }
    }
  });

  it('every shape is inside the picture of each pool', () => {
    for (const g of GAMES) {
      const p = g.pool;
      for (const f of featuresFor(g.id)) {
        for (const s of f.shapes(p)) {
          const xs = s.kind === 'line' ? [s.x1, s.x2] : [s.x, s.x + s.w];
          const ys = s.kind === 'line' ? [s.y1, s.y2] : [s.y, s.y + s.h];
          for (const x of xs) expect(x >= -MARGIN && x <= p.length + MARGIN, `${f.id} in ${g.id}`).toBe(true);
          for (const y of ys) expect(y >= -MARGIN && y <= p.width + MARGIN, `${f.id} in ${g.id}`).toBe(true);
        }
      }
    }
  });

  it('the goal area is narrower than the pool at water polo, and Flippa Ball has the full-width 2 m zone', () => {
    const polo = GAMES.find((g) => g.id === 'polo')!;
    const area = poolFeatureById('goal-area')!.shapes(polo.pool)[0];
    expect(area.kind === 'rect' && area.h).toBeCloseTo(7.16);
    const flippa = GAMES.find((g) => g.id === 'flippa')!;
    const zone = poolFeatureById('two-metre-zone')!.shapes(flippa.pool)[0];
    expect(zone.kind === 'rect' && zone.h).toBe(flippa.pool.width);
  });
});
