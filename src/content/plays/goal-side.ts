import type { PoolPlay } from '../types';
import { BOTH_TEAMS, rect } from './helpers';

/**
 * Goal side defending (NZ Flippa Ball Manual, "Team Defense Tips": stay
 * between your player and your own goal; the attacker closest to the goal
 * is the most dangerous).
 */
export const goalSide: PoolPlay = {
  id: 'goal-side',
  title: 'Get goal side',
  summary: 'When they have the ball, stay between your player and our goal.',
  group: 'defence',
  defaultFollow: 'w3',
  players: BOTH_TEAMS,
  keyframes: [
    {
      t: 0,
      pos: {
        w1: { x: 0.6, y: 9.5 },
        w2: { x: 5.6, y: 3 },
        w3: { x: 8.6, y: 5.4 },
        w4: { x: 10.2, y: 10.3 },
        w5: { x: 8.6, y: 14.6 },
        w6: { x: 5.6, y: 17 },
        w7: { x: 1.7, y: 10.5 },
        b1: { x: 24.4, y: 10 },
        b2: { x: 4, y: 3.5 },
        b3: { x: 7, y: 6 },
        b4: { x: 8.6, y: 10 },
        b5: { x: 7, y: 14 },
        b6: { x: 4, y: 16.5 },
        b7: { x: 3, y: 10 },
      },
      ball: { with: 'b4' },
    },
    { t: 2.4, pos: { b4: { x: 8.8, y: 10.2 }, b2: { x: 4.2, y: 3.4 }, b6: { x: 4.1, y: 16.7 } } },
    { t: 3, pos: {} },
    {
      // Round the inside of their player, never through them.
      t: 4.4,
      pos: {
        w2: { x: 4.6, y: 5 },
        w3: { x: 7.6, y: 7.4 },
        w4: { x: 9, y: 11.9 },
        w5: { x: 7.6, y: 12.6 },
        w6: { x: 4.6, y: 15 },
      },
    },
    {
      t: 5.6,
      pos: {
        w2: { x: 2.6, y: 4.3 },
        w3: { x: 5.5, y: 6.7 },
        w4: { x: 7.2, y: 10 },
        w5: { x: 5.5, y: 13.3 },
        w6: { x: 2.6, y: 15.7 },
      },
    },
    { t: 6, pos: {} },
    { t: 8.6, pos: { b3: { x: 3.4, y: 7.4 }, w3: { x: 2.2, y: 8 } } },
    { t: 9, pos: {} },
    { t: 10.4, pos: { b4: { x: 9, y: 10.4 } } },
    { t: 11, pos: { w1: { x: 0.6, y: 9.7 } }, ball: { with: 'w1' } },
    { t: 12, pos: {} },
    { t: 14, pos: {} },
  ],
  steps: [
    {
      t0: 0,
      t1: 3,
      title: 'Who are you marking?',
      caption:
        'They have the ball. Each of us marks one player. But look: they’re closer to our goal than we are. We’re on the wrong side!',
      think: 'Where should you be?',
    },
    {
      t0: 3,
      t1: 6,
      title: 'Get goal side!',
      caption: {
        all: 'Swim to the spot between your player and our goal. That’s called goal side.',
        flippa: 'Move to the spot between your player and our goal. That’s called goal side.',
      },
    },
    {
      t0: 6,
      t1: 9,
      title: 'Stay goal side',
      caption: {
        all: 'Their 3 swims towards our goal. Our 3 swims too, staying between them and the goal.',
        flippa: 'Their 3 moves towards our goal. Our 3 moves too, staying between them and the goal.',
      },
      think: 'Which of their players is the most dangerous now?',
    },
    {
      t0: 9,
      t1: 12,
      title: 'No easy pass',
      caption:
        'The player closest to our goal is the most dangerous, and they’re covered. Everyone is covered, so they shoot from far away. That’s an easy save for our goalie.',
    },
    {
      t0: 12,
      t1: 14,
      title: 'Our ball!',
      caption: 'Good defending! Our goalie has the ball. Time to counter attack.',
    },
  ],
  annotations: [
    { kind: 'run', from: { x: 4.6, y: 5 }, to: { x: 2.6, y: 4.3 }, t0: 3, t1: 6, team: 'us' },
    { kind: 'run', from: { x: 7.6, y: 7.4 }, to: { x: 5.5, y: 6.7 }, t0: 3, t1: 6, team: 'us' },
    { kind: 'run', from: { x: 9, y: 11.9 }, to: { x: 7.2, y: 10 }, t0: 3, t1: 6, team: 'us' },
    { kind: 'run', from: { x: 7.6, y: 12.6 }, to: { x: 5.5, y: 13.3 }, t0: 3, t1: 6, team: 'us' },
    { kind: 'run', from: { x: 4.6, y: 15 }, to: { x: 2.6, y: 15.7 }, t0: 3, t1: 6, team: 'us' },
    { kind: 'run', from: { x: 7, y: 6 }, to: { x: 3.4, y: 7.4 }, t0: 6, t1: 9, team: 'them' },
    {
      kind: 'zone',
      points: rect(0, 5.5, 4.2, 14.5),
      label: 'Danger!',
      labelAt: { x: 0.4, y: 13.2 },
      tone: 'danger',
      t0: 6,
      t1: 12,
    },
    { kind: 'pass', from: { x: 8.3, y: 10.1 }, to: { x: 0.9, y: 9.8 }, t0: 10.4, t1: 11 },
  ],
  coachNote:
    'From the NZ Flippa Ball Manual’s defence tips. Goal side defending means staying between the player you mark and your own goal. Ball side defending, between your player and the ball, is a later step. The attacker closest to the goal is the most dangerous, so defenders may need to switch players. Coming back on defence, swim head-up backstroke to see the play, and swim straight towards the goal, not at the player.',
  sources: ['nzwp-flippa-manual'],
  reviewed: false,
};
