import { formationsFor, positionsIn } from '../../content/positions';
import type { BallSide, Formation, FormationId, Position } from '../../content/types';
import { words } from '../../games/mapping';
import type { GameId } from '../../games/types';
import { useSetting } from '../../lib/settings';

/** Flippa Ball has two formations: the one you last looked at is remembered on this device. */
export const FORMATION_KEY = 'splash-flippa-formation';

export function useFormation(game: GameId): [Formation, (id: FormationId) => void] {
  const [pref, setPref] = useSetting(FORMATION_KEY);
  const options = formationsFor(game);
  const f = options.find((o) => o.id === pref) ?? options[0];
  return [f, (id) => setPref(id)];
}

/** Everything on a position's page, in this game's words. */
export function positionText(p: Position, game: GameId) {
  const w = (x: Parameters<typeof words>[0]) => words(x, game) ?? '';
  return {
    name: w(p.name),
    oneLiner: w(p.oneLiner),
    where: { attack: w(p.where.attack), defend: w(p.where.defend) } as Record<BallSide, string>,
    jobs: { attack: p.jobs.attack.map(w), defend: p.jobs.defend.map(w) } as Record<BallSide, string[]>,
    tip: w(p.tip),
    watchOut: w(p.watchOut),
    coachNote: w(p.coachNote),
  };
}

/** The labels to show on a position's little caps: "A", "1 5", or "U" for utility. */
export function capLabels(p: Position, f: Formation): string[] {
  if (p.anySpot) return ['U'];
  return [...new Set(p.spots.map((id) => f.spots.find((s) => s.id === id)?.label ?? '?'))];
}

/** The position each spot belongs to (utility players are listed, not drawn). */
export function spotOwners(f: Formation): Record<string, Position> {
  const owners: Record<string, Position> = {};
  for (const p of positionsIn(f)) if (!p.anySpot) for (const s of p.spots) owners[s] = p;
  return owners;
}
