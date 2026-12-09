import type { GameId, Pool } from '../games/types';
import { inGame } from '../games/mapping';
import type { PoolFeature, PoolLayer, PoolShape } from './types';

/*
 * The pool explorer: tap a line, an area or something around the pool to see
 * what it is. Shapes are worked out from each game's pool, so they're right
 * for every pool size. Sources: NZ Water Polo Flippa Ball Rules; World
 * Aquatics Water Polo Rules 2026, articles 20–21 (field of play).
 */

const FLIPPA_LIKE: GameId[] = ['flippa', 'mini'];

function across(x: number, p: Pool): PoolShape {
  return { kind: 'line', x1: x, y1: 0, x2: x, y2: p.width };
}

/** The same line at both ends of the pool, `d` metres from each goal line. */
function bothEnds(d: number, p: Pool): PoolShape[] {
  return [across(d, p), across(p.length - d, p)];
}

/** A strip `d` metres deep at both ends, `w` wide (the whole width when left out). */
function endStrips(d: number, p: Pool, w = p.width): PoolShape[] {
  const y = (p.width - w) / 2;
  return [
    { kind: 'rect', x: 0, y, w: d, h: w },
    { kind: 'rect', x: p.length - d, y, w: d, h: w },
  ];
}

export const LAYERS: Array<{ id: PoolLayer; label: string }> = [
  { id: 'lines', label: 'Lines' },
  { id: 'areas', label: 'Areas' },
  { id: 'around', label: 'Around the pool' },
];

export const POOL_FEATURES: PoolFeature[] = [
  /* ---------- Lines ---------- */
  {
    id: 'goal-line',
    name: 'Goal line',
    layer: 'lines',
    draw: 'line',
    shapes: (p) => bothEnds(0, p),
    what: 'The line across each end of the pool. The goals sit on it.',
    rules: [
      'At the start, everyone lines up on their own goal line.',
      'A goal counts when the whole ball goes over the line, between the posts.',
      {
        all: 'If a defender or the goalie knocks the ball out over their own goal line, the attackers get a corner throw.',
        polo: 'Ball out over the goal line (not in the goal): a corner throw or a goal throw.',
      },
    ],
    ruleCards: ['start', 'corner-throw', 'ball-out'],
  },
  {
    id: 'two-metre-line',
    name: { all: '2 m cone', polo: '2 m line (red)' },
    layer: 'lines',
    draw: 'line',
    shapes: (p) => bothEnds(2, p),
    what: {
      all: 'A red cone on each side of the pool, 2 m from each goal line. It marks the 2 m zone.',
      polo: 'Red markers on each side, 2 m from each goal line. The rope is red from the goal line to here.',
    },
    rules: [
      {
        all: 'Attackers can’t go past it into the 2 m zone, unless they have the ball or are following it.',
        polo: 'Attackers can’t be in the goal area ahead of the ball.',
      },
      {
        all: 'Corner throws are taken from the side of the pool, next to the red cone.',
        polo: 'Corner throws are taken from the side of the pool, at the 2 m line.',
      },
    ],
    ruleCards: ['offside', 'corner-throw'],
  },
  {
    id: 'five-metre-line',
    alt: 'two-metre-line',
    name: '5 m line (red)',
    layer: 'lines',
    games: ['polo'],
    draw: 'line',
    shapes: (p) => bothEnds(5, p),
    what: 'Red markers on each side, 5 m from each goal line.',
    rules: ['Penalties are shot from the 5 m line.'],
    ruleCards: ['penalty'],
  },
  {
    id: 'six-metre-line',
    alt: 'two-metre-line',
    name: '6 m line (yellow)',
    layer: 'lines',
    games: ['polo'],
    draw: 'line',
    shapes: (p) => bothEnds(6, p),
    what: 'Yellow markers on each side, 6 m from each goal line. The rope is yellow from 2 m to 6 m.',
    rules: [
      'Got a free throw outside the 6 m line? You may shoot straight away.',
      'Inside it, the goalie may use two hands and stand on the bottom.',
    ],
    ruleCards: ['free-throw', 'goalie', 'penalty'],
  },
  {
    id: 'halfway',
    name: 'Halfway',
    layer: 'lines',
    draw: 'line',
    shapes: (p) => [across(p.length / 2, p)],
    what: {
      all: 'The middle of the pool, marked with a white cone on each side.',
      polo: 'The middle of the pool, marked with white markers on each side.',
    },
    rules: [
      { all: 'The ball is dropped here at the start.', polo: 'The ball is dropped here at the start, for the sprint.' },
      'After a goal, everyone goes back to their own half and play starts again here.',
      { all: 'You can only shoot once you’re past halfway.', polo: '' },
      { all: 'The goalie must stay on their own side of halfway.', polo: '' },
    ],
    ruleCards: ['start', 'after-goal', 'shoot-half'],
  },
  {
    id: 'side-ropes',
    alt: 'two-metre-line',
    name: 'Lane ropes',
    layer: 'lines',
    games: ['polo'],
    draw: 'line',
    shapes: (p) => [
      { kind: 'line', x1: 0, y1: 0, x2: p.length, y2: 0 },
      { kind: 'line', x1: 0, y1: p.width, x2: p.length, y2: p.width },
    ],
    what: 'The ropes along the sides change colour, so you always know where you are.',
    rules: [
      'Red: less than 2 m from the goal line.',
      'Yellow: from 2 m to 6 m.',
      'Green: the middle of the pool.',
      'Don’t hold on to the ropes, the side or the goal.',
    ],
    ruleCards: ['no-standing'],
  },

  /* ---------- Areas ---------- */
  {
    id: 'goal',
    name: 'The goal',
    layer: 'areas',
    draw: 'area',
    shapes: (p) => [
      { kind: 'rect', x: -0.55, y: (p.width - p.goalWidth) / 2, w: 0.55, h: p.goalWidth },
      { kind: 'rect', x: p.length, y: (p.width - p.goalWidth) / 2, w: 0.55, h: p.goalWidth },
    ],
    what: {
      all: 'About 2 m wide. The goalie guards it.',
      polo: '3 m wide, with the crossbar 90 cm above the water.',
    },
    rules: [
      'The whole ball must go over the goal line, between the posts.',
      { all: 'Only shoot from the other team’s half.', polo: 'You can’t score by punching the ball with a closed fist.' },
      {
        all: 'You can’t shoot straight from a free throw: pass first.',
        polo: 'From a free throw, you can shoot straight away only from outside the 6 m line.',
      },
    ],
    ruleCards: ['shoot-half', 'free-throw'],
  },
  {
    id: 'two-metre-zone',
    alt: 'goal-area',
    name: '2 m zone',
    layer: 'areas',
    games: FLIPPA_LIKE,
    draw: 'area',
    shapes: (p) => endStrips(2, p),
    what: 'The water between the goal line and the red cones, all the way across the pool.',
    rules: [
      'Attackers can’t wait in the other team’s 2 m zone.',
      'You can swim in with the ball. Your teammates may follow, as long as they stay behind the ball.',
    ],
    ruleCards: ['offside'],
  },
  {
    id: 'goal-area',
    alt: 'two-metre-zone',
    name: 'Goal area',
    layer: 'areas',
    games: ['polo'],
    draw: 'area',
    shapes: (p) => endStrips(2, p, p.goalAreaWidth ?? p.width),
    what: 'The water 2 m in front of each goal, reaching 2 m past each post. The rope on the goal line is red here.',
    rules: [
      'Attackers can’t be in it ahead of the ball. That’s offside.',
      'Before a corner throw, every attacker must leave it.',
    ],
    ruleCards: ['offside', 'corner-throw'],
  },
  {
    id: 'six-metre-area',
    alt: 'attacking-half',
    name: '6 m area',
    layer: 'areas',
    games: ['polo'],
    draw: 'area',
    shapes: (p) => endStrips(6, p),
    what: 'The water between the goal line and the 6 m line.',
    rules: [
      'The goalie’s special area: here the goalie may use two hands, punch the ball and stand on the bottom.',
      'A defender who blocks with two hands in here gives away a penalty.',
      'A big foul in here that stops a likely goal: a penalty.',
    ],
    ruleCards: ['goalie', 'penalty'],
  },
  {
    id: 'attacking-half',
    alt: 'six-metre-area',
    name: 'Their half',
    layer: 'areas',
    games: FLIPPA_LIKE,
    draw: 'area',
    shapes: (p) => [{ kind: 'rect', x: p.length / 2, y: 0, w: p.length / 2, h: p.width }],
    what: 'The half of the pool with the goal you’re shooting at.',
    rules: ['You can only shoot from here.', 'Your goalie must stay out of it.'],
    ruleCards: ['shoot-half', 'goalie'],
  },

  /* ---------- Around the pool ---------- */
  {
    id: 'team-corner',
    alt: 'reentry',
    name: 'Team corners',
    layer: 'around',
    games: FLIPPA_LIKE,
    draw: 'mark',
    aka: ['exclusion corner'],
    shapes: (p) => [
      { kind: 'rect', x: 0, y: 0, w: 1.6, h: 1.6 },
      { kind: 'rect', x: p.length - 1.6, y: 0, w: 1.6, h: 1.6 },
    ],
    what: 'Each team has a corner of the pool at the end it defends. The coach and the subs are on the side next to it.',
    rules: [
      'After a major foul, go to your team’s corner. Wait up to 20 seconds, until the referee waves you back.',
      'Subs swap here: the player coming off touches the corner first.',
      'Coaches stay between their corner (up to the 2 m cone) and the goal they defend.',
    ],
    ruleCards: ['exclusion'],
  },
  {
    id: 'reentry',
    alt: 'team-corner',
    name: 'Re-entry areas',
    layer: 'around',
    games: ['polo'],
    draw: 'mark',
    aka: ['exclusion area'],
    shapes: (p) => [
      { kind: 'rect', x: -1.05, y: 0, w: 1.05, h: 2 },
      { kind: 'rect', x: p.length, y: 0, w: 1.05, h: 2 },
    ],
    what: 'A small box roped off in red, behind each goal line, on the same side as the team benches.',
    rules: [
      'After a major foul, swim to the one behind your own goal and wait.',
      'Come back in after 18 seconds, or sooner if your team wins the ball back or someone scores.',
      'A sub for an excluded player comes in from here too.',
    ],
    ruleCards: ['exclusion'],
  },
  {
    id: 'benches',
    alt: 'team-corner',
    name: 'Team benches',
    layer: 'around',
    games: ['polo'],
    draw: 'mark',
    shapes: (p) => [
      { kind: 'rect', x: 1, y: -1.5, w: p.length / 2 - 2, h: 0.7 },
      { kind: 'rect', x: p.length / 2 + 1, y: -1.5, w: p.length / 2 - 2, h: 0.7 },
    ],
    what: 'Each team sits beside the half of the pool it defends, on the same side as the re-entry areas.',
    rules: [
      'Teams swap benches at half time, when they change ends.',
      'The coach may walk along the side between the bench and halfway.',
    ],
  },
  {
    id: 'officials-table',
    alt: 'team-corner',
    name: 'Officials’ table',
    layer: 'around',
    games: ['polo'],
    draw: 'mark',
    shapes: (p) => [{ kind: 'rect', x: p.length / 2 - 3, y: p.width + 0.75, w: 6, h: 0.7 }],
    what: 'On the other side from the benches. The timekeepers and secretaries sit here.',
    rules: [
      'They run the game clock and the shot clock, and keep the score.',
      'They time each exclusion and signal when the player can come back.',
    ],
    ruleCards: ['exclusion', 'shot-clock'],
  },
];

export function poolFeatureById(id: string): PoolFeature | undefined {
  return POOL_FEATURES.find((f) => f.id === id);
}

export function featuresFor(game: GameId): PoolFeature[] {
  return POOL_FEATURES.filter((f) => inGame(f, game));
}
