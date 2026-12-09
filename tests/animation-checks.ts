import { duration, frameAt, resolveKeyframes } from '../src/engine/interpolate';
import type { Play, Vec } from '../src/engine/types';
import type { Pool } from '../src/games/types';

/** Every player and the ball, sampled through the whole animation. */
export function samples(play: Play): Array<{ t: number; id: string; at: Vec }> {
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

/** In the re-entry area behind a goal line (water polo only). */
function inReentry(at: Vec, pool: Pool): boolean {
  if (!pool.reentry) return false;
  const behind = (at.x >= -1.1 && at.x <= 0) || (at.x >= pool.length && at.x <= pool.length + 1.1);
  return behind && at.y >= 0 && at.y <= 2.1;
}

/** Where a player or the ball left the pool (the ball may go into a goal; players into the re-entry area). */
export function outOfPool(play: Play, pool: Pool): string[] {
  const out: string[] = [];
  for (const s of samples(play)) {
    const slack = s.id === 'ball' ? 0.6 : 0;
    const inside =
      s.at.x >= -slack && s.at.x <= pool.length + slack && s.at.y >= 0 && s.at.y <= pool.width;
    if (!inside && !(s.id !== 'ball' && inReentry(s.at, pool))) {
      out.push(`${play.id} ${s.id} at ${s.t.toFixed(1)}s (${s.at.x.toFixed(2)}, ${s.at.y.toFixed(2)})`);
    }
  }
  return out;
}

function pairs(play: Play, t: number, kfs: ReturnType<typeof resolveKeyframes>) {
  const pts = Object.entries(frameAt(play.players, kfs, t).players);
  const out: Array<[string, string, number]> = [];
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      out.push([pts[i][0], pts[j][0], Math.hypot(pts[i][1].x - pts[j][1].x, pts[i][1].y - pts[j][1].y)]);
    }
  }
  return out;
}

/** Caps nearly on top of each other at the start or end of a step (a little overlap is fine: players bump). */
export function capsTooClose(play: Play, capRadius: number): string[] {
  const kfs = resolveKeyframes(play.players, play.keyframes);
  const out: string[] = [];
  for (const st of play.steps) {
    for (const t of [st.t0, st.t1]) {
      for (const [a, b, d] of pairs(play, t, kfs)) {
        if (d <= capRadius * 1.6) out.push(`${play.id} at ${t}s: ${a} and ${b} ${d.toFixed(2)} m apart`);
      }
    }
  }
  return out;
}

/** Caps passing through each other at any moment. */
export function capsSwimThrough(play: Play, capRadius: number): string[] {
  const kfs = resolveKeyframes(play.players, play.keyframes);
  const out = new Set<string>();
  for (let t = 0; t <= duration(play); t += 0.1) {
    for (const [a, b, d] of pairs(play, t, kfs)) {
      if (d < capRadius * 1.1) out.add(`${play.id} around ${t.toFixed(1)}s: ${a} and ${b}`);
    }
  }
  return [...out];
}
