import type { PoolPlay } from '../types';
import { BOTH_TEAMS, inTheirGoal, ring } from './helpers';

/**
 * Spread out on attack (NZ Flippa Ball Manual, "Team Attacking Tips":
 * spread out, move with and without the ball, safe passes to free players).
 */
export const spreadOut: PoolPlay = {
  id: 'spread-out',
  title: 'Spread out!',
  summary: 'When everyone crowds round the ball, nobody is free. Spread out and someone always will be.',
  group: 'attack',
  defaultFollow: 'w6',
  players: BOTH_TEAMS,
  keyframes: [
    {
      // Crowded round the ball: each defender right next to their player.
      t: 0,
      pos: {
        w1: { x: 2, y: 10 },
        w2: { x: 19.4, y: 5.8 },
        w3: { x: 17.8, y: 7.8 },
        w4: { x: 15.2, y: 10 },
        w5: { x: 17.8, y: 12.2 },
        w6: { x: 19.4, y: 14.2 },
        w7: { x: 20.3, y: 10 },
        b1: { x: 24.4, y: 9.6 },
        b2: { x: 20.6, y: 6.8 },
        b3: { x: 19.1, y: 8.8 },
        b4: { x: 16.8, y: 10.2 },
        b5: { x: 19.1, y: 11.2 },
        b6: { x: 20.6, y: 13.2 },
        b7: { x: 20.3, y: 11.6 },
      },
      ball: { with: 'w4' },
    },
    { t: 3.2, pos: {} },
    {
      t: 7,
      pos: {
        w2: { x: 21.2, y: 3.6 },
        w3: { x: 18.8, y: 6.6 },
        w4: { x: 16, y: 10 },
        w5: { x: 18.8, y: 13.4 },
        w6: { x: 21.2, y: 16.4 },
        w7: { x: 22.6, y: 10 },
        b2: { x: 22.3, y: 4.6 },
        b3: { x: 20, y: 7.2 },
        b4: { x: 17.6, y: 10 },
        b5: { x: 19.9, y: 12.9 },
        b6: { x: 17.2, y: 14.6 },
        b7: { x: 23.4, y: 11.2 },
      },
    },
    { t: 9.5, pos: { b6: { x: 17.5, y: 14.8 } } },
    { t: 10.5, pos: { b6: { x: 18.6, y: 15.2 } }, ball: { with: 'w6' } },
    { t: 12, pos: { b6: { x: 20.2, y: 15.4 }, w6: { x: 21.6, y: 16 } } },
    { t: 12.5, pos: {} },
    { t: 13.2, pos: { b1: { x: 24.4, y: 10.4 } }, ball: { at: inTheirGoal(-1.3) } },
    { t: 15, pos: {} },
  ],
  steps: [
    {
      t0: 0,
      t1: 3.2,
      title: 'Everyone goes to the ball',
      caption:
        'Everybody wants the ball, so everybody is in the same spot. It’s crowded, and any pass will be blocked.',
      think: 'Where is the empty water?',
    },
    {
      t0: 3.2,
      t1: 7.5,
      title: 'Spread out!',
      caption: {
        all: 'Swim away from the ball into empty water. Make a big shape, with space between you.',
        flippa: 'Move away from the ball into empty water. Make a big shape, with space between you.',
      },
    },
    {
      t0: 7.5,
      t1: 9.5,
      title: 'Who’s free?',
      caption: 'Now each defender can only mark one player. Look up: White 6 has nobody near them.',
    },
    {
      t0: 9.5,
      t1: 12.5,
      title: 'Pass to the free player',
      caption: 'Make eye contact, then pass. Their defender has to swim all the way across, but it’s too late.',
    },
    {
      t0: 12.5,
      t1: 15,
      title: 'Shoot!',
      caption: 'Aim for the corner, away from the goalie. Goal!',
    },
  ],
  annotations: [
    {
      kind: 'zone',
      points: ring({ x: 18.2, y: 10 }, 4.4),
      label: 'Crowded!',
      labelAt: { x: 12.4, y: 10 },
      tone: 'danger',
      t0: 0,
      t1: 3.2,
    },
    { kind: 'run', from: { x: 19.4, y: 5.8 }, to: { x: 21.2, y: 3.6 }, t0: 3.2, t1: 7, team: 'us' },
    { kind: 'run', from: { x: 17.8, y: 7.8 }, to: { x: 18.8, y: 6.6 }, t0: 3.2, t1: 7, team: 'us' },
    { kind: 'run', from: { x: 17.8, y: 12.2 }, to: { x: 18.8, y: 13.4 }, t0: 3.2, t1: 7, team: 'us' },
    { kind: 'run', from: { x: 19.4, y: 14.2 }, to: { x: 21.2, y: 16.4 }, t0: 3.2, t1: 7, team: 'us' },
    { kind: 'run', from: { x: 20.3, y: 10 }, to: { x: 22.6, y: 10 }, t0: 3.2, t1: 7, team: 'us' },
    {
      kind: 'zone',
      points: ring({ x: 21.2, y: 16.4 }, 2),
      label: 'Free!',
      labelAt: { x: 23.4, y: 17.6 },
      tone: 'space',
      t0: 7.5,
      t1: 10.5,
    },
    { kind: 'pass', from: { x: 16.7, y: 10.3 }, to: { x: 21.2, y: 16.4 }, t0: 9.5, t1: 10.5 },
    { kind: 'pass', from: { x: 22.3, y: 16.3 }, to: { x: 25.2, y: 8.7 }, t0: 12.5, t1: 13.2 },
  ],
  coachNote:
    'From the NZ Flippa Ball Manual’s attacking tips: spread out, move with and without the ball, only make safe passes to a free player, and make eye contact before passing.',
  sources: ['nzwp-flippa-manual'],
  reviewed: false,
};
