import type { GameId } from '../../games/types';
import { inGame } from '../../games/mapping';
import { BOTH_TEAMS, blue, inTheirGoal, rect, white } from '../plays/helpers';
import type { RuleClip } from '../types';

/*
 * Short looping clips for the rules cards. Drawn on the full water polo pool
 * (25 × 20 m) and fitted to each game's pool, like the moves.
 */

const FLIPPA_LIKE: GameId[] = ['flippa', 'mini'];

/** Both teams lined up on their own goal lines. */
const LINE_UP = {
  w1: { x: 0.5, y: 10 },
  w2: { x: 0.5, y: 2.5 },
  w3: { x: 0.5, y: 5 },
  w4: { x: 0.5, y: 7.5 },
  w5: { x: 0.5, y: 12.5 },
  w6: { x: 0.5, y: 15 },
  w7: { x: 0.5, y: 17.5 },
  b1: { x: 24.5, y: 10 },
  b2: { x: 24.5, y: 2.5 },
  b3: { x: 24.5, y: 5 },
  b4: { x: 24.5, y: 7.5 },
  b5: { x: 24.5, y: 12.5 },
  b6: { x: 24.5, y: 15 },
  b7: { x: 24.5, y: 17.5 },
};

const startFlippa: RuleClip = {
  id: 'clip-start-flippa',
  title: 'Starting the game',
  games: FLIPPA_LIKE,
  defaultFollow: 'w4',
  players: BOTH_TEAMS,
  keyframes: [
    { t: 0, pos: LINE_UP, ball: { at: { x: 12.5, y: 10 } } },
    { t: 2, pos: {} },
    {
      t: 5.6,
      pos: {
        w1: { x: 1.2, y: 10 },
        w2: { x: 8, y: 3 },
        w3: { x: 9.5, y: 6 },
        w4: { x: 12, y: 9.6 },
        w5: { x: 9.5, y: 13.6 },
        w6: { x: 8, y: 16.6 },
        w7: { x: 10.4, y: 18.2 },
        b1: { x: 23.8, y: 10 },
        b2: { x: 17, y: 3 },
        b3: { x: 15.5, y: 6 },
        b4: { x: 13.8, y: 10.6 },
        b5: { x: 15.5, y: 13.6 },
        b6: { x: 17, y: 16.6 },
        b7: { x: 14.6, y: 18.2 },
      },
      ball: { with: 'w4' },
    },
    { t: 6, pos: {} },
    { t: 7.4, pos: {}, ball: { with: 'w3' } },
    { t: 9, pos: {} },
  ],
  steps: [
    { t0: 0, t1: 2, title: 'Line up', caption: 'Everyone starts on their own goal line. The ball is at halfway.' },
    { t0: 2, t1: 6, title: 'Go!', caption: 'Whistle! Everyone moves in. White 4 gets to the ball first.' },
    { t0: 6, t1: 9, title: 'Pass backwards', caption: 'The first pass must go backwards, to a teammate.' },
  ],
  annotations: [{ kind: 'pass', from: { x: 12, y: 9.6 }, to: { x: 9.5, y: 6 }, t0: 6, t1: 9 }],
};

const startPolo: RuleClip = {
  id: 'clip-start-polo',
  title: 'The sprint',
  games: ['polo'],
  defaultFollow: 'w4',
  players: BOTH_TEAMS,
  keyframes: [
    { t: 0, pos: LINE_UP, ball: { at: { x: 12.5, y: 10 } } },
    { t: 2, pos: {} },
    {
      t: 5.6,
      pos: {
        w1: { x: 1, y: 10 },
        w2: { x: 7.5, y: 3 },
        w3: { x: 8.5, y: 6.5 },
        w4: { x: 12, y: 10.2 },
        w5: { x: 8.5, y: 13.5 },
        w6: { x: 7, y: 15.8 },
        w7: { x: 9.5, y: 18.4 },
        b1: { x: 24, y: 10 },
        b2: { x: 18, y: 3 },
        b3: { x: 17, y: 6.5 },
        b4: { x: 13.4, y: 9.4 },
        b5: { x: 17, y: 13.5 },
        b6: { x: 18, y: 15.8 },
        b7: { x: 16.5, y: 18.4 },
      },
      ball: { with: 'w4' },
    },
    { t: 6, pos: {} },
    { t: 7.4, pos: { w3: { x: 9.5, y: 6.8 } }, ball: { with: 'w3' } },
    { t: 9, pos: {} },
  ],
  steps: [
    { t0: 0, t1: 2, title: 'Line up', caption: 'Everyone starts on their own goal line. The ball is at halfway.' },
    { t0: 2, t1: 6, title: 'The sprint!', caption: 'Whistle! The fastest swimmer from each team races for the ball.' },
    { t0: 6, t1: 9, title: 'Pass back', caption: 'White 4 wins it and passes back to a teammate. The attack begins.' },
  ],
  annotations: [{ kind: 'pass', from: { x: 12, y: 10.2 }, to: { x: 9.5, y: 6.8 }, t0: 6, t1: 9 }],
};

const offside: RuleClip = {
  id: 'clip-offside',
  title: 'Offside',
  view: 'attack',
  defaultFollow: 'w7',
  players: [white(4), white(7), blue(1, 'Goalie'), blue(7)],
  keyframes: [
    {
      t: 0,
      pos: {
        w4: { x: 15.5, y: 10.5 },
        w7: { x: 23.8, y: 11.4 },
        b1: { x: 24.4, y: 9.6 },
        b7: { x: 22, y: 11 },
      },
      ball: { with: 'w4' },
    },
    { t: 2.5, pos: {} },
    { t: 4.6, pos: { w7: { x: 21.4, y: 12.6 }, b7: { x: 21, y: 10.8 } } },
    { t: 5, pos: {} },
    { t: 5.8, pos: { w4: { x: 16.6, y: 10.4 } } },
    { t: 6.8, pos: { w7: { x: 22.4, y: 12.2 }, b7: { x: 21.6, y: 10.4 } }, ball: { with: 'w7' } },
    { t: 7.5, pos: {} },
    { t: 8.3, pos: { b1: { x: 24.4, y: 10.6 } }, ball: { at: inTheirGoal(1) } },
    { t: 9.5, pos: {} },
  ],
  steps: [
    {
      t0: 0,
      t1: 2.5,
      title: 'Waiting by the goal?',
      caption: {
        all: 'White 7 is waiting in the 2 m zone without the ball. That’s offside!',
        polo: 'White 7 is waiting in the goal area, ahead of the ball. That’s offside!',
      },
    },
    { t0: 2.5, t1: 5, title: 'Wait outside', caption: 'White 7 swims out and waits just outside.' },
    { t0: 5, t1: 7.5, title: 'Meet the pass', caption: 'Now White 7 swims in to meet the pass.' },
    { t0: 7.5, t1: 9.5, title: 'Shoot!', caption: 'Catch and shoot. Goal!' },
  ],
  annotations: [
    {
      kind: 'zone',
      games: FLIPPA_LIKE,
      points: rect(23, 0, 25, 20),
      label: 'Offside!',
      labelAt: { x: 24.6, y: 16 },
      tone: 'danger',
      t0: 0,
      t1: 2.5,
    },
    {
      kind: 'zone',
      games: ['polo'],
      points: rect(23, 6.42, 25, 13.58),
      label: 'Offside!',
      labelAt: { x: 24.6, y: 15.4 },
      tone: 'danger',
      t0: 0,
      t1: 2.5,
    },
    { kind: 'run', from: { x: 23.8, y: 11.4 }, to: { x: 21.4, y: 12.6 }, t0: 2.5, t1: 5 },
    { kind: 'pass', from: { x: 16.6, y: 10.4 }, to: { x: 22.4, y: 12.2 }, t0: 5, t1: 7.5 },
  ],
};

const shootHalf: RuleClip = {
  id: 'clip-shoot-half',
  title: 'Shoot from their half',
  games: FLIPPA_LIKE,
  defaultFollow: 'w5',
  players: [white(4), white(5), blue(1, 'Goalie'), blue(4), blue(5)],
  keyframes: [
    {
      t: 0,
      pos: {
        w4: { x: 8, y: 10 },
        w5: { x: 15.5, y: 13.5 },
        b1: { x: 24.4, y: 10 },
        b4: { x: 9.8, y: 9.4 },
        b5: { x: 16.6, y: 12 },
      },
      ball: { with: 'w4' },
    },
    { t: 2.5, pos: {} },
    { t: 4, pos: { w5: { x: 16.5, y: 14 } }, ball: { with: 'w5' } },
    { t: 4.5, pos: {} },
    { t: 7, pos: { w5: { x: 19.5, y: 12.5 }, b5: { x: 18.2, y: 11 } } },
    { t: 7.8, pos: { b1: { x: 24.4, y: 9.4 } }, ball: { at: inTheirGoal(-0.8) } },
    { t: 9, pos: {} },
  ],
  steps: [
    {
      t0: 0,
      t1: 2.5,
      title: 'In our half?',
      caption: 'White 4 has the ball in our half. Too far to shoot, and it’s not allowed.',
      think: 'What should White 4 do?',
    },
    { t0: 2.5, t1: 4.5, title: 'Pass forward', caption: 'Pass to White 5, who is in their half.' },
    { t0: 4.5, t1: 7, title: 'Get closer', caption: 'White 5 swims in with the ball.' },
    { t0: 7, t1: 9, title: 'Shoot!', caption: 'In their half, close to the goal. Shoot!' },
  ],
  annotations: [
    {
      kind: 'zone',
      points: rect(0, 0, 12.5, 20),
      label: 'Our half: pass',
      labelAt: { x: 3, y: 2.4 },
      tone: 'danger',
      t0: 0,
      t1: 4.5,
    },
    {
      kind: 'zone',
      points: rect(12.5, 0, 25, 20),
      label: 'Their half: shoot',
      labelAt: { x: 22, y: 17.6 },
      tone: 'space',
      t0: 0,
      t1: 9,
    },
    { kind: 'pass', from: { x: 8, y: 10 }, to: { x: 16.5, y: 14 }, t0: 2.5, t1: 4.5 },
  ],
};

const corner: RuleClip = {
  id: 'clip-corner',
  title: 'Corner throw',
  view: 'attack',
  defaultFollow: 'w6',
  players: [white(5), white(6), white(7), blue(1, 'Goalie'), blue(5), blue(7)],
  keyframes: [
    {
      t: 0,
      pos: {
        w5: { x: 19.5, y: 12.5 },
        w6: { x: 21, y: 17 },
        w7: { x: 21.6, y: 8.6 },
        b1: { x: 24.4, y: 10 },
        b5: { x: 20.6, y: 13.6 },
        b7: { x: 22.6, y: 9.4 },
      },
      ball: { with: 'w5' },
    },
    { t: 0.8, pos: {} },
    { t: 1.4, pos: { b1: { x: 24.4, y: 11 } }, ball: { at: { x: 24.3, y: 11.6 } } },
    { t: 2.2, pos: {}, ball: { at: { x: 25.5, y: 13.4 } } },
    { t: 2.5, pos: {} },
    { t: 4.6, pos: { w6: { x: 23, y: 19.4 }, b1: { x: 24.4, y: 10 } }, ball: { with: 'w6' } },
    { t: 5, pos: {} },
    { t: 6, pos: { w7: { x: 21.2, y: 10.8 } } },
    { t: 6.5, pos: {}, ball: { with: 'w7' } },
    { t: 7.3, pos: { b1: { x: 24.4, y: 10.6 } }, ball: { at: inTheirGoal(-0.6) } },
    { t: 8.5, pos: {} },
  ],
  steps: [
    {
      t0: 0,
      t1: 2.5,
      title: 'Saved!',
      caption: {
        all: 'White 5 shoots. The goalie knocks it out over the goal line.',
        polo: 'White 5 shoots. The goalie touches it, and it goes out over the goal line.',
      },
    },
    {
      t0: 2.5,
      t1: 5,
      title: 'Corner throw',
      caption: {
        all: 'Corner throw to White! It’s taken from the side, next to the red 2 m cone.',
        polo: 'Corner throw to White! It’s taken from the side, at the 2 m line.',
      },
    },
    { t0: 5, t1: 8.5, title: 'Pass in', caption: 'White 6 passes to White 7, who shoots.' },
  ],
  annotations: [
    { kind: 'run', from: { x: 21, y: 17 }, to: { x: 23, y: 19.4 }, t0: 2.5, t1: 5 },
    { kind: 'pass', from: { x: 23, y: 19.4 }, to: { x: 21.2, y: 10.8 }, t0: 5, t1: 6.6 },
  ],
};

/** The start of both exclusion clips: Blue 5 pulls White 5 back. */
const EXCLUSION_START = {
  w4: { x: 16, y: 10 },
  w5: { x: 19.5, y: 13.6 },
  w6: { x: 20, y: 6 },
  b1: { x: 24.4, y: 10 },
  b5: { x: 20.6, y: 13.2 },
  b6: { x: 21, y: 6.8 },
};
const EXCLUSION_PLAYERS = [white(4), white(5), white(6), blue(1, 'Goalie'), blue(5), blue(6)];

const exclusionFlippa: RuleClip = {
  id: 'clip-exclusion-flippa',
  title: 'Going out',
  games: FLIPPA_LIKE,
  view: 'attack',
  defaultFollow: 'b5',
  players: EXCLUSION_PLAYERS,
  keyframes: [
    { t: 0, pos: EXCLUSION_START, ball: { with: 'w4' } },
    { t: 1.5, pos: { b5: { x: 20.5, y: 12.9 } } },
    { t: 2.5, pos: {} },
    { t: 5.5, pos: { b5: { x: 24.2, y: 1.6 } } },
    { t: 6, pos: {} },
    { t: 7.4, pos: { w5: { x: 19.8, y: 13 } }, ball: { with: 'w5' } },
    { t: 8.4, pos: { b1: { x: 24.4, y: 10.8 } }, ball: { at: inTheirGoal(1.2) } },
    { t: 9, pos: {} },
    { t: 11.5, pos: { b5: { x: 21.6, y: 4.2 } } },
    { t: 12, pos: {} },
  ],
  steps: [
    { t0: 0, t1: 2.5, title: 'Major foul!', caption: 'Blue 5 pulls White 5 back. Whistle!' },
    { t0: 2.5, t1: 6, title: 'Go to your corner', caption: 'Blue 5 goes to their team’s corner and waits.' },
    { t0: 6, t1: 9, title: 'One extra player', caption: 'White has one more player now. White 5 is free: pass and shoot!' },
    { t0: 9, t1: 12, title: 'Back in', caption: 'After 20 seconds, or when the referee waves, Blue 5 comes back in.' },
  ],
  annotations: [
    { kind: 'zone', points: rect(23.4, 0, 25, 3.2), label: 'Their corner', labelAt: { x: 22.8, y: 1.6 }, tone: 'cover', t0: 2.5, t1: 12 },
    { kind: 'run', from: { x: 20.5, y: 12.9 }, to: { x: 24.2, y: 1.6 }, team: 'them', t0: 2.5, t1: 6 },
    { kind: 'pass', from: { x: 16, y: 10 }, to: { x: 19.8, y: 13 }, t0: 6, t1: 7.6 },
  ],
};

const exclusionPolo: RuleClip = {
  id: 'clip-exclusion-polo',
  title: 'Going out',
  games: ['polo'],
  view: 'attack',
  defaultFollow: 'b5',
  players: EXCLUSION_PLAYERS,
  keyframes: [
    { t: 0, pos: EXCLUSION_START, ball: { with: 'w4' } },
    { t: 1.5, pos: { b5: { x: 20.5, y: 12.9 } } },
    { t: 2.5, pos: {} },
    { t: 5, pos: { b5: { x: 24.2, y: 2.6 } } },
    { t: 6, pos: { b5: { x: 25.5, y: 1 } } },
    { t: 7.4, pos: { w5: { x: 19.8, y: 13 } }, ball: { with: 'w5' } },
    { t: 8.4, pos: { b1: { x: 24.4, y: 10.8 } }, ball: { at: inTheirGoal(1.2) } },
    { t: 9, pos: {} },
    { t: 11.5, pos: { b5: { x: 22.2, y: 3.6 } } },
    { t: 12, pos: {} },
  ],
  steps: [
    { t0: 0, t1: 2.5, title: 'Major foul!', caption: 'Blue 5 pulls White 5 back. Whistle: an exclusion!' },
    {
      t0: 2.5,
      t1: 6,
      title: 'Go to the re-entry area',
      caption: 'Blue 5 swims to the re-entry area behind their own goal, and waits.',
    },
    { t0: 6, t1: 9, title: '6 against 5', caption: 'White has one more player now. White 5 is free: pass and shoot!' },
    {
      t0: 9,
      t1: 12,
      title: 'Back in',
      caption: 'After 18 seconds, a goal, or when Blue wins the ball back, Blue 5 comes back in.',
    },
  ],
  annotations: [
    { kind: 'run', from: { x: 20.5, y: 12.9 }, to: { x: 25.3, y: 1.2 }, team: 'them', t0: 2.5, t1: 6 },
    { kind: 'pass', from: { x: 16, y: 10 }, to: { x: 19.8, y: 13 }, t0: 6, t1: 7.6 },
  ],
};

const penalty: RuleClip = {
  id: 'clip-penalty',
  title: 'Penalty',
  games: ['polo'],
  view: 'attack',
  defaultFollow: 'w7',
  players: [white(4), white(5), white(7), blue(1, 'Goalie'), blue(4), blue(5), blue(7)],
  keyframes: [
    {
      t: 0,
      pos: {
        w4: { x: 17.5, y: 8 },
        w5: { x: 18, y: 13 },
        w7: { x: 22.4, y: 10.2 },
        b1: { x: 24.4, y: 10 },
        b4: { x: 18.8, y: 8.4 },
        b5: { x: 19.2, y: 12.4 },
        b7: { x: 21, y: 10.8 },
      },
      ball: { with: 'w7' },
    },
    { t: 1.5, pos: { b7: { x: 21.2, y: 10.7 } } },
    { t: 2.5, pos: {} },
    {
      t: 5.5,
      pos: {
        w4: { x: 17.4, y: 7.6 },
        w5: { x: 18.8, y: 13.6 },
        w7: { x: 20, y: 10 },
        b1: { x: 24.6, y: 10 },
        b4: { x: 19, y: 5.6 },
        b5: { x: 18.4, y: 16 },
        b7: { x: 17.4, y: 12.6 },
      },
    },
    { t: 6, pos: {} },
    { t: 6.8, pos: { b1: { x: 24.5, y: 9.4 } }, ball: { at: inTheirGoal(1.1) } },
    { t: 8.5, pos: {} },
  ],
  steps: [
    {
      t0: 0,
      t1: 2.5,
      title: 'Foul in front of goal',
      caption: 'White 7 is about to score. Blue 7 pulls them back from behind. Whistle!',
    },
    {
      t0: 2.5,
      t1: 6,
      title: 'Penalty!',
      caption: 'White 7 goes to the 5 m line. Everyone else leaves the 6 m area.',
    },
    { t0: 6, t1: 8.5, title: 'Shoot!', caption: 'Whistle! One shot, just White 7 against the goalie.' },
  ],
  annotations: [
    {
      kind: 'zone',
      points: rect(19, 0, 25, 20),
      label: 'Shooter and goalie only',
      labelAt: { x: 24.6, y: 18.4 },
      tone: 'danger',
      t0: 2.5,
      t1: 8.5,
    },
  ],
};

export const CLIPS: RuleClip[] = [
  startFlippa,
  startPolo,
  offside,
  shootHalf,
  corner,
  exclusionFlippa,
  exclusionPolo,
  penalty,
];

export function clipById(id: string): RuleClip | undefined {
  return CLIPS.find((c) => c.id === id);
}

/** The first of these clips that plays in this game. */
export function clipFor(ids: string[] | undefined, game: GameId): RuleClip | undefined {
  return ids?.map(clipById).find((c): c is RuleClip => Boolean(c && inGame(c, game)));
}
