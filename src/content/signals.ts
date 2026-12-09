import type { GameId } from '../games/types';
import { REST, type Motion } from '../referee/figure';
import type { Words } from './types';

export type SignalGroup = 'restarts' | 'minor' | 'major';

export interface Signal {
  id: string;
  name: Words;
  group: SignalGroup;
  games?: GameId[];
  /** What it means, in one or two short sentences. */
  means: Words;
  /** What the referee does (our own words). */
  looks: Words;
  motion: Motion;
  /** Rules cards that use this signal. */
  rules?: string[];
  sources: string[];
}

export const SIGNAL_GROUP_LABEL: Record<SignalGroup, string> = {
  restarts: 'Starting and restarting',
  minor: 'Minor fouls: a free throw',
  major: 'Major fouls: going out',
};

export const SIGNAL_GROUP_ORDER: SignalGroup[] = ['restarts', 'minor', 'major'];

const FLIPPA_LIKE: GameId[] = ['flippa', 'mini'];
const BOTH = ['nzwp-flippa-manual', 'wa-rules-2026'];

/*
 * Sources: NZ Water Polo Flippa Ball Manual, Appendix 6 (hand signals for
 * referees and officials) and World Aquatics Water Polo Rules, Appendix 2
 * (signals). The pictures are our own simple drawings.
 */
export const SIGNALS: Signal[] = [
  {
    id: 'start',
    name: 'Start',
    group: 'restarts',
    means: {
      all: 'Start the game, or start again after a goal.',
      polo: 'Start the game, start again after a goal, or take a penalty.',
    },
    looks: 'The referee blows the whistle and brings one arm down from straight up.',
    motion: {
      hints: [{ d: 'M112 16 A54 54 0 0 1 145 50' }],
      whistle: true,
      poses: [
        { ...REST, hold: 400 },
        { armL: REST.armL, armR: [178, 178], handR: 'open', hold: 500, move: 700 },
        { armL: REST.armL, armR: [95, 95], handR: 'open', hold: 900 },
      ],
    },
    rules: ['start', 'after-goal'],
    sources: BOTH,
  },
  {
    id: 'free-throw',
    name: 'Free throw',
    group: 'restarts',
    means: 'A foul! The team going the way the referee points gets a free throw.',
    looks: 'One arm points the way that team is going. The other hand points to where the free throw is taken.',
    motion: {
      whistle: true,
      poses: [
        { ...REST },
        { armL: [38, 32], armR: [92, 92], handL: 'point', handR: 'point', hold: 1300 },
      ],
    },
    rules: ['free-throw', 'one-hand', 'open-hand', 'corner-throw'],
    sources: BOTH,
  },
  {
    id: 'goal',
    name: 'Goal!',
    group: 'restarts',
    means: 'A goal! Play starts again from halfway.',
    looks: 'The referee blows the whistle and points to the middle of the pool.',
    motion: {
      whistle: true,
      poses: [{ ...REST }, { armL: REST.armL, armR: [90, 90], handR: 'point', hold: 1300 }],
    },
    rules: ['after-goal'],
    sources: BOTH,
  },
  {
    id: 'neutral',
    name: 'Neutral throw',
    group: 'restarts',
    means: 'Nobody gets the ball. The referee throws it up so both teams have a fair go.',
    looks: 'Both thumbs up.',
    motion: {
      poses: [{ ...REST }, { armL: [20, 160], armR: [20, 160], handL: 'thumb', handR: 'thumb', hold: 1300 }],
    },
    rules: ['neutral-throw'],
    sources: BOTH,
  },
  {
    id: 'shot-allowed',
    name: 'You can shoot',
    group: 'restarts',
    games: ['polo'],
    means: 'A free throw outside the 6 m line: you may shoot straight away.',
    looks: 'One hand held up high, palm open.',
    motion: {
      poses: [{ ...REST }, { armL: [176, 178], armR: REST.armR, handL: 'flat', hold: 1300 }],
    },
    rules: ['free-throw'],
    sources: ['wa-rules-2026'],
  },
  {
    id: 'two-metres',
    name: 'Offside (2 m)',
    group: 'minor',
    means: {
      all: 'An attacker was in the 2 m zone without the ball. Free throw to the defenders.',
      polo: 'An attacker was in the goal area ahead of the ball. Free throw to the defenders.',
    },
    looks: 'One arm straight up, showing two fingers: 2 for 2 metres.',
    motion: {
      poses: [{ ...REST }, { armL: REST.armL, armR: [178, 178], handR: 'two', hold: 1300 }],
    },
    rules: ['offside'],
    sources: BOTH,
  },
  {
    id: 'two-hands',
    name: 'Two hands',
    group: 'minor',
    games: FLIPPA_LIKE,
    means: 'Somebody touched the ball with two hands. Only the goalie may do that.',
    looks: 'Both hands held out, as if holding a ball.',
    motion: {
      poses: [{ ...REST }, { armL: [35, -45], armR: [35, -45], handL: 'open', handR: 'open', ball: true, hold: 1300 }],
    },
    rules: ['one-hand'],
    sources: ['nzwp-flippa-manual'],
  },
  {
    id: 'ball-under',
    name: 'Ball under',
    group: 'minor',
    means: 'Somebody pushed the ball under the water.',
    looks: 'One hand, palm down, pushes down from shoulder height.',
    motion: {
      hints: [{ d: 'M151 74 L145 100' }],
      poses: [
        { armL: REST.armL, armR: [90, 90], handR: 'flat', hold: 500 },
        { armL: REST.armL, armR: [62, 35], handR: 'flat', hold: 700 },
      ],
    },
    rules: ['ball-on-top'],
    sources: BOTH,
  },
  {
    id: 'standing',
    name: { all: 'Standing on the bottom', flippa: 'Walking with the ball' },
    group: 'minor',
    means: {
      all: 'Somebody stood on the bottom, or pushed off it.',
      flippa: 'Somebody walked with the ball. With the ball, you must swim or pass.',
    },
    looks: 'The referee lifts one foot and puts it down again.',
    motion: {
      hints: [{ d: 'M38 140 L38 168', both: true }],
      poses: [{ ...REST }, { armL: [20, 15], armR: [20, 15], legL: [48, -6], hold: 600, move: 450 }],
    },
    rules: ['walk-swim', 'no-standing'],
    sources: BOTH,
  },
  {
    id: 'under-elbow',
    name: 'Ball under the arm',
    group: 'minor',
    games: FLIPPA_LIKE,
    means: 'Somebody squeezed the ball under their arm when they were tackled. The other team gets the ball.',
    looks: 'One arm bent at the elbow, swinging forward and back.',
    motion: {
      hints: [{ d: 'M136 78 A30 30 0 0 1 133 110', both: true }],
      poses: [
        { armL: REST.armL, armR: [22, 105], handR: 'fist', hold: 150, move: 420 },
        { armL: REST.armL, armR: [22, 55], handR: 'fist', hold: 150, move: 420 },
      ],
    },
    rules: ['under-elbow'],
    sources: ['nzwp-flippa-manual'],
  },
  {
    id: 'pushing',
    name: 'Pushing',
    group: 'minor',
    means: 'Somebody pushed another player, or pushed off them.',
    looks: 'Both hands push out, away from the body.',
    motion: {
      hints: [{ d: 'M50 50 L20 50' }, { d: 'M110 50 L140 50' }],
      poses: [
        { armL: [60, -40], armR: [60, -40], handL: 'flat', handR: 'flat', hold: 400, move: 350 },
        { armL: [88, 88], armR: [88, 88], handL: 'flat', handR: 'flat', hold: 700 },
      ],
    },
    rules: ['no-contact'],
    sources: BOTH,
  },
  {
    id: 'shot-clock',
    name: 'Out of time',
    group: 'minor',
    games: ['polo'],
    means: 'The shot clock ran out: your team took too long to shoot. The other team gets the ball.',
    looks: 'One hand goes round in a circle two or three times.',
    motion: {
      hints: [{ d: 'M114.7 42 A36 36 0 1 1 78.7 78.5' }],
      poses: [
        { ...REST, hold: 500 },
        ...[100, 190, 280, 10, 100, 190, 280, 10].map((a) => ({
          armL: REST.armL,
          armR: [60, a] as [number, number],
          handR: 'open' as const,
          hold: 0,
          move: 240,
        })),
        { armL: REST.armL, armR: [60, 100], handR: 'open', hold: 400 },
      ],
    },
    rules: ['shot-clock'],
    sources: ['wa-rules-2026'],
  },
  {
    id: 'exclusion',
    name: 'Exclusion: go out',
    group: 'major',
    means: {
      all: 'A major foul. That player must go to their team’s corner until the referee waves them back in.',
      polo: 'A major foul. That player must go to the re-entry area behind their goal.',
    },
    looks: 'The referee points at the player, then swings the arm out to the side of the pool. Then they show the cap number with their fingers.',
    motion: {
      hints: [{ d: 'M148 88 A56 56 0 0 0 140 30' }],
      poses: [
        { ...REST, hold: 400 },
        { armL: REST.armL, armR: [72, 72], handR: 'point', hold: 600, move: 220 },
        { armL: REST.armL, armR: [128, 128], handR: 'open', hold: 900 },
      ],
    },
    rules: ['exclusion', 'fouls'],
    sources: BOTH,
  },
  {
    id: 'holding',
    name: 'Holding',
    group: 'major',
    means: 'Somebody held another player. A major foul.',
    looks: 'One hand holds the wrist of the other.',
    motion: {
      poses: [
        { ...REST },
        { armL: [25, -95], armR: [25, -75], handL: 'fist', handR: 'open', hold: 350, move: 260 },
        { armL: [28, -100], armR: [28, -80], handL: 'fist', handR: 'open', hold: 350, move: 260 },
        { armL: [25, -95], armR: [25, -75], handL: 'fist', handR: 'open', hold: 500 },
      ],
    },
    rules: ['no-contact', 'contact-polo'],
    sources: BOTH,
  },
  {
    id: 'sinking',
    name: 'Sinking',
    group: 'major',
    means: 'Somebody pushed another player under the water. A major foul.',
    looks: 'Both hands, palms down, push down from the chest.',
    motion: {
      hints: [{ d: 'M40 80 L40 110' }, { d: 'M120 80 L120 110' }],
      poses: [
        { armL: [40, -80], armR: [40, -80], handL: 'flat', handR: 'flat', hold: 450 },
        { armL: [15, -30], armR: [15, -30], handL: 'flat', handR: 'flat', hold: 700 },
      ],
    },
    rules: ['no-contact', 'contact-polo'],
    sources: BOTH,
  },
  {
    id: 'pulling-back',
    name: 'Pulling back',
    group: 'major',
    means: 'Somebody pulled another player back. A major foul.',
    looks: 'Both arms reach up, then pull back down towards the body.',
    motion: {
      hints: [{ d: 'M32 18 L38 52' }, { d: 'M128 18 L122 52' }],
      poses: [
        { armL: [168, 174], armR: [168, 174], handL: 'fist', handR: 'fist', hold: 450 },
        { armL: [40, 170], armR: [40, 170], handL: 'fist', handR: 'fist', hold: 700, move: 450 },
      ],
    },
    rules: ['no-contact', 'contact-polo'],
    sources: BOTH,
  },
  {
    id: 'impeding',
    name: 'Getting in the way',
    group: 'major',
    games: ['polo'],
    means: 'Somebody stopped a player who hasn’t got the ball from swimming freely. A major foul.',
    looks: 'One hand crosses over the other in front of the body.',
    motion: {
      poses: [
        { armL: [30, -60], armR: [30, -60], handL: 'flat', handR: 'flat', hold: 450 },
        { armL: [-20, -95], armR: [25, -78], handL: 'flat', handR: 'flat', hold: 800 },
      ],
    },
    rules: ['contact-polo'],
    sources: ['wa-rules-2026'],
  },
  {
    id: 'kicking',
    name: 'Kicking',
    group: 'major',
    means: 'Somebody kicked another player. A major foul, and maybe out for the whole game.',
    looks: 'The referee does a kick.',
    motion: {
      hints: [{ d: 'M104 172 Q128 172 136 152' }],
      poses: [{ ...REST }, { armL: [35, 30], armR: [35, 30], legR: [62, 22], hold: 700, move: 300 }],
    },
    rules: ['out-of-game'],
    sources: BOTH,
  },
  {
    id: 'striking',
    name: 'Hitting',
    group: 'major',
    means: {
      all: 'Somebody hit, or tried to hit, another player. Out for the rest of the game.',
      polo: 'Somebody hit, or tried to hit, another player. A big foul: out for the rest of the game.',
    },
    looks: 'A closed fist punches out from the shoulder.',
    motion: {
      hints: [{ d: 'M110 50 L142 50' }],
      poses: [
        { armL: REST.armL, armR: [85, 172], handR: 'fist', hold: 500, move: 260 },
        { armL: REST.armL, armR: [90, 90], handR: 'fist', hold: 800 },
      ],
    },
    rules: ['out-of-game'],
    sources: BOTH,
  },
  {
    id: 'penalty',
    name: 'Penalty',
    group: 'major',
    games: ['polo'],
    means: 'A penalty! One shot from the 5 m line, against the goalie.',
    looks: 'One arm straight up with all five fingers spread: 5 for the 5 m line.',
    motion: {
      whistle: true,
      poses: [{ ...REST }, { armL: REST.armL, armR: [178, 178], handR: 'five', hold: 1300 }],
    },
    rules: ['penalty'],
    sources: ['wa-rules-2026'],
  },
];

export function signalById(id: string): Signal | undefined {
  return SIGNALS.find((s) => s.id === id);
}

export function signalsFor(game: GameId): Signal[] {
  return SIGNALS.filter((s) => !s.games || s.games.includes(game));
}
