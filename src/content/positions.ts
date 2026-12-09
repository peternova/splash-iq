import type { Vec } from '../engine/types';
import type { GameId } from '../games/types';
import type { Formation, FormationId, FormationSpot, Oval, Position } from './types';

/*
 * Positions for each game. Formations are drawn on the reference pool
 * (25 × 20 m: x from our goal to theirs, y from our left) and fitted to each
 * game's pool, like the moves.
 *
 * Flippa Ball: the 2-2-2 and 3-3 systems in the NZ Water Polo Flippa Ball
 * Manual ("Game formations"). Water polo: the manual's "Player positions in
 * water polo", with the usual numbering of spots 1–6 (Wikipedia, SwimOutlet).
 * Everything is in our own words.
 */

const W = 20;

function oval(x: number, y: number, rx: number, ry: number): Oval {
  return { x, y, rx, ry };
}

/** The same spot on the other side of the pool (left ↔ right). */
function mirror(s: FormationSpot, id: string, label = s.label): FormationSpot {
  const flip = (v: Vec): Vec => ({ x: v.x, y: W - v.y });
  const flipOval = (o: Oval): Oval => ({ ...o, y: W - o.y });
  return {
    ...s,
    id,
    label,
    attack: flip(s.attack),
    defend: flip(s.defend),
    zone: { attack: flipOval(s.zone.attack), defend: flipOval(s.zone.defend) },
    ...(s.them
      ? {
          them: {
            ...(s.them.attack ? { attack: flip(s.them.attack) } : {}),
            ...(s.them.defend ? { defend: flip(s.them.defend) } : {}),
          },
        }
      : {}),
  };
}

const FLIPPA_GOALIE: FormationSpot = {
  id: 'g',
  label: 'G',
  goalie: true,
  attack: { x: 1.4, y: 10 },
  defend: { x: 0.8, y: 10 },
  zone: { attack: oval(2.4, 10, 2.2, 3.4), defend: oval(0.95, 10, 0.9, 2.4) },
};

/* ---------- Flippa Ball, starting out: 2-2-2 ---------- */

const attackerL: FormationSpot = {
  id: 'a-l',
  label: 'A',
  attack: { x: 21.5, y: 5.5 },
  defend: { x: 19.6, y: 6 },
  zone: { attack: oval(20.4, 5.2, 2.6, 4), defend: oval(18.8, 5.6, 2.8, 4) },
};

const midfielderL: FormationSpot = {
  id: 'm-l',
  label: 'M',
  attack: { x: 13.5, y: 4.5 },
  defend: { x: 11, y: 5 },
  zone: { attack: oval(13.5, 5, 3.6, 4.2), defend: oval(10.8, 5.2, 3.4, 4.2) },
};

const defenderL: FormationSpot = {
  id: 'd-l',
  label: 'D',
  attack: { x: 5, y: 6.5 },
  defend: { x: 2.6, y: 6.8 },
  zone: { attack: oval(5.2, 6.4, 2.8, 4), defend: oval(3, 6.6, 2.2, 3.6) },
};

/* ---------- Flippa Ball, older players: 3-3 ---------- */

const frontMidL: FormationSpot = {
  id: 'fm-l',
  label: 'M',
  attack: { x: 17.8, y: 4.2 },
  defend: { x: 13.6, y: 4.6 },
  zone: { attack: oval(17.6, 4.4, 2.8, 3.6), defend: oval(13.4, 4.6, 2.8, 3.6) },
};

const backMidL: FormationSpot = {
  id: 'bm-l',
  label: 'M',
  attack: { x: 11, y: 4 },
  defend: { x: 6.4, y: 4.4 },
  zone: { attack: oval(11, 4.4, 2.8, 3.6), defend: oval(6.6, 4.6, 2.4, 3.6) },
};

/* ---------- Water polo: spots 1 to 6 ---------- */

const leftWing: FormationSpot = {
  id: '1',
  label: '1',
  attack: { x: 23, y: 5 },
  defend: { x: 1.6, y: 5.8 },
  zone: { attack: oval(22.2, 4.6, 1.4, 2.2), defend: oval(2.2, 5.2, 1.6, 2.4) },
  // Their wing is just in front of ours, so the pair swim the length side by side.
  them: { defend: { x: 3.2, y: 5.6 } },
};

const leftDriver: FormationSpot = {
  id: '2',
  label: '2',
  attack: { x: 20, y: 7 },
  defend: { x: 4, y: 7.6 },
  zone: { attack: oval(19.8, 6.8, 1.6, 2.2), defend: oval(4.2, 7.2, 1.6, 2) },
};

export const FORMATIONS: Formation[] = [
  {
    id: 'f222',
    name: '2-2-2',
    label: '2-2-2 (beginners)',
    games: ['flippa'],
    blurb:
      'For young players and beginners: two attackers, two midfielders and two defenders, plus the goalie. Each pair has one player on each side of the pool.',
    spots: [
      FLIPPA_GOALIE,
      defenderL,
      mirror(defenderL, 'd-r'),
      midfielderL,
      mirror(midfielderL, 'm-r'),
      attackerL,
      mirror(attackerL, 'a-r'),
    ],
    theirGoalie: { attack: { x: 24.2, y: 10 }, defend: { x: 23.4, y: 10 } },
    ball: { attack: 'm-l', defend: 'm-r' },
    positions: ['f222-attacker', 'f222-midfielder', 'f222-defender', 'goalie'],
    sources: ['nzwp-flippa-manual'],
  },
  {
    id: 'f33',
    name: '3-3',
    label: '3-3 (older)',
    games: ['flippa', 'mini'],
    blurb:
      'For older players: three in their half (a centre forward and two midfielders) and three in ours (two midfielders and a centre back), plus the goalie.',
    spots: [
      FLIPPA_GOALIE,
      {
        id: 'cb',
        label: 'CB',
        attack: { x: 4.6, y: 10 },
        defend: { x: 2.2, y: 10 },
        zone: { attack: oval(4.6, 10, 2, 3), defend: oval(2.2, 10, 1.2, 2.6) },
      },
      backMidL,
      mirror(backMidL, 'bm-r'),
      frontMidL,
      mirror(frontMidL, 'fm-r'),
      {
        id: 'cf',
        label: 'CF',
        attack: { x: 21.8, y: 10 },
        defend: { x: 19.8, y: 10 },
        zone: { attack: oval(21.4, 10, 1.6, 3.2), defend: oval(19.6, 10, 2, 3.2) },
      },
    ],
    theirGoalie: { attack: { x: 24.2, y: 10 }, defend: { x: 23.4, y: 10 } },
    ball: { attack: 'fm-l', defend: 'bm-r' },
    positions: ['f33-centre-forward', 'f33-midfielder', 'f33-centre-back', 'goalie'],
    sources: ['nzwp-flippa-manual'],
  },
  {
    id: 'polo',
    name: 'Spots 1 to 6',
    label: 'Spots 1 to 6',
    games: ['polo'],
    blurb: 'Five players make an arc round their goal, with the centre forward in the middle. Each spot has a number.',
    spots: [
      {
        id: 'g',
        label: 'G',
        goalie: true,
        attack: { x: 1.4, y: 10 },
        // Towards the ball side; the centre back is in front, on the other side.
        defend: { x: 0.5, y: 10.5 },
        zone: { attack: oval(1.6, 10, 1.4, 2.6), defend: oval(0.8, 10, 0.75, 2) },
      },
      leftWing,
      leftDriver,
      {
        id: '3',
        label: '3',
        attack: { x: 18.3, y: 10 },
        defend: { x: 2.2, y: 9.5 },
        zone: { attack: oval(18.2, 10, 1.6, 2.2), defend: oval(2.2, 10, 1.2, 2.2) },
      },
      mirror(leftDriver, '4', '4'),
      mirror(leftWing, '5', '5'),
      {
        id: '6',
        label: '6',
        attack: { x: 22.4, y: 10 },
        defend: { x: 5.4, y: 10 },
        zone: { attack: oval(22.1, 10, 0.9, 2.4), defend: oval(5.6, 10, 1.4, 2.2) },
        // Their centre back plays beside our centre forward, with their goalie behind.
        them: { attack: { x: 23.5, y: 11.2 } },
      },
    ],
    theirGoalie: { attack: { x: 24.4, y: 9.6 }, defend: { x: 23.6, y: 10 } },
    ball: { attack: '3', defend: '6' },
    positions: ['wing', 'driver', 'point', 'centre-forward', 'goalie', 'utility'],
    note: 'The numbers are spots in the pool, not cap numbers. Your goalie wears cap 1, but spot 1 is the left wing.',
    sources: ['nzwp-flippa-manual', 'wiki-water-polo', 'swimoutlet-positions'],
  },
];

const MANUAL = ['nzwp-flippa-manual'];
const POLO = ['nzwp-flippa-manual', 'wiki-water-polo', 'swimoutlet-positions'];

export const POSITIONS: Position[] = [
  /* ---------- 2-2-2 ---------- */
  {
    id: 'f222-attacker',
    formations: ['f222'],
    name: 'Attacker',
    spots: ['a-l', 'a-r'],
    oneLiner: 'There are two attackers, one on each side. You play up near their goal, ready to shoot.',
    where: {
      attack: 'Up near their goal, on your side of the pool. Stay out of their 2 m zone unless you’re following the ball.',
      defend: 'Still up near their goal. Mark one of their defenders, between them and our goal.',
    },
    jobs: {
      attack: [
        'Keep moving to get away from your defender.',
        'Make space: don’t stand next to the other attacker.',
        'Shoot, or pass across to the other attacker if they’re more free.',
      ],
      defend: [
        'Mark one of their defenders. Stay between them and our goal.',
        'Watch for a pass to your player, and try to get to it first.',
        'When we win the ball, get free fast.',
      ],
    },
    tip: 'Look at the other attacker before you shoot. A pass across the goal can beat the goalie.',
    watchOut: 'Don’t wait in their 2 m zone. That’s offside.',
    plays: ['spread-out', 'counter-attack'],
    rules: ['offside', 'shoot-half'],
    coachNote:
      'The 2-2-2 system is the Flippa Ball Manual’s suggestion for young and beginner teams. Attackers keep moving and make space, to get the ball close to the goal for a shot or a cross pass for a shot. Players will sometimes need to swap positions as the game moves.',
    sources: MANUAL,
    reviewed: false,
  },
  {
    id: 'f222-midfielder',
    formations: ['f222'],
    name: 'Midfielder',
    spots: ['m-l', 'm-r'],
    oneLiner: 'There are two midfielders, one on each side. You play in the middle of the pool and help in attack and in defence.',
    where: {
      attack: 'Around halfway, out wide on your side. Move up to help the attackers.',
      defend: 'Back into our half. Mark one of their midfielders, between them and our goal.',
    },
    jobs: {
      attack: [
        'Get free, so a defender or the goalie can pass to you.',
        'Pass forward to a free attacker.',
        'Once you’re past halfway and free, you can shoot.',
      ],
      defend: [
        'Get back fast. Keep your head up so you can see the ball.',
        'Mark one of their midfielders, between them and our goal.',
        'If one of their attackers gets free, help your defenders.',
      ],
    },
    tip: 'Fast swimmers make great midfielders, because you cover the most water.',
    watchOut: 'Don’t forget to come back! If you stay up the front, our defenders are on their own.',
    plays: ['counter-attack', 'goal-side'],
    rules: ['shoot-half', 'walk-swim'],
    coachNote:
      'From the Flippa Ball Manual’s 2-2-2 system: midfielders help in both attack and defence, and fast swimmers suit this position because they can cover a larger area of the pool.',
    sources: MANUAL,
    reviewed: false,
  },
  {
    id: 'f222-defender',
    formations: ['f222'],
    name: 'Defender',
    spots: ['d-l', 'd-r'],
    oneLiner: 'There are two defenders, one on each side. You stay back near our goal and stop their attackers.',
    where: {
      attack: 'Back in our half, ready for a pass from the goalie.',
      defend: 'Close to our goal. Mark one of their attackers, between them and the goal.',
    },
    jobs: {
      attack: [
        'Get free for a pass from the goalie, out to the side.',
        'Pass forward to a midfielder.',
        'Stay back, in case they win the ball.',
      ],
      defend: [
        'Mark one of their attackers. Stay between them and our goal.',
        'The attacker closest to our goal is the most dangerous. Swap players if you need to.',
        'Jump up to block at the same time as they shoot.',
      ],
    },
    tip: 'Stand where you can see the ball and your attacker at the same time.',
    watchOut: 'No touching! In Flippa Ball, go for the ball, never the player.',
    plays: ['goal-side', 'counter-attack'],
    rules: ['no-contact', 'corner-throw'],
    coachNote:
      'From the Flippa Ball Manual’s 2-2-2 system and its defence tips: defenders mark closely and switch to whichever attacker is most dangerous (closest to the goal). Defend goal side first; ball side is a later step. To block a shot, jump at the same time as the shooter.',
    sources: MANUAL,
    reviewed: false,
  },

  /* ---------- 3-3 ---------- */
  {
    id: 'f33-centre-forward',
    formations: ['f33'],
    name: 'Centre forward',
    spots: ['cf'],
    oneLiner: 'You play in front of their goal, about 3 m out. Centre forwards score lots of goals.',
    where: {
      attack: 'In the middle, about 3 m from their goal. Not in their 2 m zone!',
      defend: 'Stay up the other end. Mark their centre back, between them and our goal.',
    },
    jobs: {
      attack: [
        'Hold your spot in front of their goal, and put a hand up for the ball.',
        'Your team passes to you on the water, beside you, away from your defender.',
        'Turn and shoot fast, or pass back out if you’re blocked.',
      ],
      defend: [
        'Stay up the other end and mark their centre back.',
        'Keep between them and our goal, so they can’t get free for a pass.',
        'When we win the ball, get back to your spot fast.',
      ],
    },
    tip: 'Keep your eyes on the ball, even with your back to the goal.',
    watchOut: 'Don’t go into their 2 m zone ahead of the ball. That’s offside.',
    plays: ['spread-out'],
    rules: ['offside', 'no-contact'],
    coachNote:
      'The Flippa Ball Manual suggests the 3-3 system for older, more experienced players, as a step towards water polo positions. The centre forward plays about 3 m from the goal in the centre, takes passes on the water, often scores many goals, and is marked by the other team’s centre back. The manual’s picture shows the centre forwards staying up when their team defends, each marking the other team’s centre back.',
    sources: MANUAL,
    reviewed: false,
  },
  {
    id: 'f33-midfielder',
    formations: ['f33'],
    name: 'Midfielder',
    spots: ['fm-l', 'fm-r', 'bm-l', 'bm-r'],
    oneLiner: 'There are four midfielders: two in their half and two in ours. You help in attack and in defence.',
    where: {
      attack: 'Out wide. The front two are in their half, the back two are near halfway in ours.',
      defend: 'Everyone moves back. Mark a player, between them and our goal.',
    },
    jobs: {
      attack: [
        'Spread out wide, so there’s space in the middle for the centre forward.',
        'Pass to the centre forward, on the water beside them.',
        'Shoot from 4 m or further out.',
      ],
      defend: [
        'Get back fast, with your head up so you can see the ball.',
        'Mark one player. Stay between them and our goal.',
        'Watch their centre forward, and help your centre back.',
      ],
    },
    tip: 'Fast swimmers make great midfielders, because you cover the most water.',
    watchOut: 'Don’t all crowd round the ball. Spread out!',
    plays: ['spread-out', 'counter-attack', 'goal-side'],
    rules: ['shoot-half', 'walk-swim', 'no-standing'],
    coachNote:
      'From the Flippa Ball Manual’s 3-3 system: midfielders help in attack and defence, fast swimmers suit the position, and they should be able to shoot and score from at least 4 m out. The manual’s picture has two midfielders in each half.',
    sources: MANUAL,
    reviewed: false,
  },
  {
    id: 'f33-centre-back',
    formations: ['f33'],
    name: 'Centre back',
    spots: ['cb'],
    oneLiner: 'You guard their centre forward, the player right in front of our goal.',
    where: {
      attack: 'Stay back, in front of our goal, ready for a pass from the goalie.',
      defend: 'In front of our goal, between their centre forward and the goal.',
    },
    jobs: {
      attack: [
        'Stay back. You’re the last player in front of our goalie.',
        'Get free for a pass from the goalie.',
        'Pass forward to a free midfielder.',
      ],
      defend: [
        'Stay close to their centre forward, between them and our goal.',
        'Try to catch or knock away passes to them.',
        'Hand up to block their shot.',
      ],
    },
    tip: 'Watch the passer’s eyes. They often look where they’re going to pass.',
    watchOut: 'No touching! Go for the ball, never the player, or it’s a major foul.',
    plays: ['goal-side'],
    rules: ['no-contact', 'fouls'],
    coachNote:
      'From the Flippa Ball Manual’s 3-3 system: centre backs guard the centre forward closely and try to steal the ball as it is passed in, but must be careful not to give away a major foul.',
    sources: MANUAL,
    reviewed: false,
  },

  /* ---------- Every game ---------- */
  {
    id: 'goalie',
    formations: ['f222', 'f33', 'polo'],
    name: 'Goalie',
    aka: ['goalkeeper'],
    spots: ['g'],
    oneLiner: {
      all: 'You guard the goal. You’re the only player who can use two hands.',
      polo: 'You guard the goal. You wear a red cap, and inside the 6 m area you can use two hands.',
    },
    where: {
      attack: {
        all: 'Out in front of your goal, ready to pass. Never past halfway.',
        polo: 'Out in front of your goal, ready to pass.',
      },
      defend: 'Half a metre to a metre out from your goal, moving across to stay in line with the ball.',
    },
    jobs: {
      attack: [
        'Pass out to a free player, to the side and not across your goal.',
        {
          all: 'Move forward out of the goal before you pass, so you can’t score an own goal.',
          flippa: 'Take two steps forward before you pass, so you can’t score an own goal.',
        },
        'Shout to your team: tell them who’s free.',
      ],
      defend: [
        'Move across your goal as the ball moves, so you’re always in line with it.',
        'Hands up, fingers wide. Push the ball down onto the water in front of you.',
        'Talk! You can see the whole pool, so tell your team who to mark.',
      ],
    },
    tip: 'Don’t try to catch hard shots. Block them down onto the water in front of you.',
    watchOut: 'Don’t come too far out of your goal, or they can lob the ball over your head.',
    plays: ['counter-attack'],
    rules: ['goalie'],
    coachNote: {
      all: 'From the Flippa Ball Manual’s goalie pages: stand half a metre to a metre out of the goal, keep the hands out of the water, block shots down onto the water rather than catching, take two steps forward before passing to avoid own goals, and give every player a turn in goal. Flippa Ball rule 16: a goalie who goes into their attacking half is offside.',
      polo: 'In water polo the goalie can’t touch the bottom in deep water, so a strong eggbeater and breaststroke kick matter most (Flippa Ball Manual, “Player positions in water polo”). Goalie privileges inside the 6 m area: World Aquatics 8.2.11.',
    },
    sources: [...MANUAL, 'nzwp-flippa-rules', 'wa-rules-2026'],
    reviewed: false,
  },

  /* ---------- Water polo ---------- */
  {
    id: 'wing',
    formations: ['polo'],
    name: 'Wing',
    spots: ['1', '5'],
    oneLiner: 'Wings play at spots 1 and 5: out wide on the 2 m line, one on each side of their goal.',
    where: {
      attack: 'Out wide, on their 2 m line. The left wing is spot 1 and the right wing is spot 5.',
      defend: 'Swim back down your side. Guard the wing on your side, between them and our goal.',
    },
    jobs: {
      attack: [
        'Stay wide, so the middle stays open for the centre forward.',
        'When you’re free, shoot, or pass in to the centre forward.',
        'On a counter attack, sprint down your side to be first to their 2 m line.',
      ],
      defend: [
        'Swim back fast down your side of the pool.',
        'Guard the wing on your side, between them and our goal.',
        'Keep a hand up to stop passes in to their centre forward.',
      ],
    },
    tip: 'Left-handers are great at right wing (spot 5): they get a better angle to shoot.',
    watchOut: 'Don’t drift into the middle. Stay wide and keep the space open.',
    plays: ['spread-out', 'counter-attack'],
    rules: ['offside'],
    coachNote:
      'Spots are usually numbered round the arc: 1 is the left wing (on the goalie’s right), then 2, 3 and 4 to the right wing at 5, with the centre forward at 6. Wings play on or near the 2 m line, outside the posts. Left-handed players are often used on the right side. Teams number spots in slightly different ways, so check with your coach.',
    sources: POLO,
    reviewed: false,
  },
  {
    id: 'driver',
    formations: ['polo'],
    name: 'Driver',
    aka: ['flat'],
    spots: ['2', '4'],
    oneLiner: 'Drivers play at spots 2 and 4, about 5 m out. You swim hard at the goal to get free and shoot.',
    where: {
      attack: 'About 5 m out, in line with a goal post. The left driver is spot 2 and the right driver is spot 4.',
      defend: 'Swim back and guard the driver on your side, between them and our goal.',
    },
    jobs: {
      attack: [
        'Drive: swim hard towards the goal to get away from your defender.',
        'If you get free, call for the ball and shoot.',
        'If you’re not free, get out of the way and let the next player drive.',
      ],
      defend: [
        'Swim back fast and find your player.',
        'Stay between your player and our goal.',
        'Drop back to help stop passes in to their centre forward.',
      ],
    },
    tip: 'Drivers are often the quickest swimmers. A fast start wins you free water.',
    watchOut: 'After you drive, don’t stop in the goal area ahead of the ball. That’s offside.',
    plays: ['counter-attack', 'spread-out'],
    rules: ['offside', 'exclusion'],
    coachNote:
      'From the Flippa Ball Manual: drivers create movement, are usually the smaller, quicker players, work hard to beat their defender, earn exclusions and take outside shots. Drivers (also called flats) sit on or near the 5 m line, roughly in line with the posts.',
    sources: POLO,
    reviewed: false,
  },
  {
    id: 'point',
    formations: ['polo'],
    name: 'Point',
    aka: ['top', 'centre back (in defence)', 'hole D'],
    spots: ['3'],
    oneLiner: 'The point plays at spot 3, at the top of the attack. In defence you’re often the centre back.',
    where: {
      attack: 'In the middle, just behind the 5 m line, facing the goal.',
      defend: 'You’re first back, so you often guard their centre forward, right in front of our goal.',
    },
    jobs: {
      attack: [
        'You can see everyone, so tell your team what to do.',
        'Pass in to the centre forward when they’re free.',
        'If nobody comes to guard you, shoot from outside.',
      ],
      defend: [
        'Be first back, and get to their centre forward fast.',
        'Stay between their centre forward and our goal.',
        'Use strong eggbeater legs to keep your spot. No holding or sinking: that’s an exclusion.',
      ],
    },
    tip: 'Keep your head up. You see the whole attack from the point.',
    watchOut: 'A lazy pass from the point can start their counter attack. Only pass to a free player.',
    plays: ['goal-side'],
    rules: ['contact-polo', 'exclusion'],
    coachNote:
      'The point sits just behind the 5 m line, in the middle. Being furthest from the goal they attack, they’re often first back on defence and so play centre back (the hole defender, or “hole D”), who guards the other team’s centre forward. Centre backs need to be strong and careful not to give away a major foul (Flippa Ball Manual).',
    sources: POLO,
    reviewed: false,
  },
  {
    id: 'centre-forward',
    formations: ['polo'],
    name: 'Centre forward',
    aka: ['hole set', 'set', '2 m player'],
    spots: ['6'],
    oneLiner: 'The centre forward plays at spot 6, right in front of their goal. You score goals and win exclusions.',
    where: {
      attack: 'In the middle, on or near their 2 m line, with your back to the goal.',
      defend: 'You’re usually last back, so you guard whoever is free, often their point.',
    },
    jobs: {
      attack: [
        'Hold your spot in front of the goal with strong eggbeater legs.',
        'Show your team where you want the pass: on the water, away from your defender.',
        'Turn and shoot, or win a foul or an exclusion.',
      ],
      defend: [
        'Swim back hard. You’re usually the last one back.',
        'Pick up the free player, often their point.',
        'Stay between your player and our goal.',
      ],
    },
    tip: 'Strong eggbeater legs make a great centre forward. Practise them at every training.',
    watchOut: 'Don’t wait in the goal area ahead of the ball. That’s offside.',
    plays: ['spread-out'],
    rules: ['offside', 'exclusion', 'contact-polo'],
    coachNote:
      'From the Flippa Ball Manual: centre forwards (hole sets) play about 3 m from the goal in the centre, usually score many goals, and are marked by the other team’s centre back. Both positions are very physical, so a strong eggbeater is a must. Being furthest up the pool, the centre forward is often last back on defence; who they pick up varies from team to team.',
    sources: POLO,
    reviewed: false,
  },
  {
    id: 'utility',
    formations: ['polo'],
    name: 'Utility',
    spots: ['1', '2', '3', '4', '5', '6'],
    anySpot: true,
    oneLiner: 'A utility player can play lots of spots. Your coach puts you where the team needs you.',
    where: {
      attack: 'Any spot. Often centre forward, or out at the point.',
      defend: 'Wherever you’re needed. Often centre back.',
    },
    jobs: {
      attack: [
        'Learn every spot, so you always know where to go.',
        'Work on a good shot from outside, 5 m or further.',
        'Swap in at centre forward when they need a rest.',
      ],
      defend: [
        'Guard anyone: big players and fast ones.',
        'Fill in at centre back.',
        'Tell your team who you’re guarding.',
      ],
    },
    tip: 'Learning every position makes you a better player, wherever you end up.',
    watchOut: 'When you swap spots, check that two players aren’t at the same one. Talk to each other.',
    plays: ['spread-out', 'goal-side', 'counter-attack'],
    rules: ['fouls'],
    coachNote:
      'From the Flippa Ball Manual: utility players are versatile, can often play centre forward or centre back when needed, and usually have a good outside shot.',
    sources: POLO,
    reviewed: false,
  },
];

export function formationById(id: string): Formation | undefined {
  return FORMATIONS.find((f) => f.id === id);
}

export function positionById(id: string): Position | undefined {
  return POSITIONS.find((p) => p.id === id);
}

export function formationsFor(game: GameId): Formation[] {
  return FORMATIONS.filter((f) => f.games.includes(game));
}

/** Positions in a formation, in the order they're listed. */
export function positionsIn(f: Formation): Position[] {
  return f.positions.map((id) => positionById(id)!).filter(Boolean);
}

/** The games a position is in: every game of every formation it's part of. */
export function gamesFor(p: Position): GameId[] {
  const ids = new Set(p.formations.flatMap((f) => formationById(f)?.games ?? []));
  return (['flippa', 'mini', 'polo'] as GameId[]).filter((g) => ids.has(g));
}

/** The formation to show for a position in a game (the preferred one when it's in more than one). */
export function formationFor(p: Position, game: GameId, preferred?: FormationId | string | null): Formation | undefined {
  const options = p.formations.map(formationById).filter((f): f is Formation => Boolean(f && f.games.includes(game)));
  return options.find((f) => f.id === preferred) ?? options[0];
}

/** A spot by ID, in a formation. */
export function spotIn(f: Formation, id: string): FormationSpot | undefined {
  return f.spots.find((s) => s.id === id);
}
