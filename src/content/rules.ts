import type { GameId } from '../games/types';
import { inGame } from '../games/mapping';
import type { RuleCard, RuleGroup } from './types';

/*
 * Rules made simple. Our own words, at about an 8-year-old's reading level.
 * Flippa Ball: NZ Water Polo Flippa Ball Rules (rule numbers in the coach
 * notes). Water polo: World Aquatics Water Polo Rules 2026 (article numbers).
 * Mini Polo uses the Flippa Ball rules until we have the league's own sheet.
 * An empty string in `points` leaves that point out for that game.
 */

const FLIPPA_LIKE: GameId[] = ['flippa', 'mini'];
const FLIPPA = ['nzwp-flippa-rules'];
const POLO = ['wa-rules-2026'];
const ALL = [...FLIPPA, ...POLO];

export const RULE_GROUP_LABEL: Record<RuleGroup, string> = {
  play: 'How to play',
  restarts: 'Starting and restarting',
  fouls: 'Fouls and going out',
};

export const RULE_GROUP_ORDER: RuleGroup[] = ['play', 'restarts', 'fouls'];

export const RULES: RuleCard[] = [
  /* ---------- How to play ---------- */
  {
    id: 'one-hand',
    title: 'One hand only',
    group: 'play',
    rule: {
      all: 'Catch, pass and shoot with one hand. Only the goalie may use two hands.',
      polo: 'Catch, pass and shoot with one hand. Only the goalie may use two hands, inside the 6 m area.',
    },
    ifNot: 'The other team gets a free throw.',
    tip: 'Practise catching with both your hands, one at a time.',
    signals: ['two-hands', 'free-throw'],
    places: ['six-metre-area'],
    coachNote: {
      all: 'Flippa Ball rules 7 and 12.',
      polo: 'World Aquatics 8.2.11: touching the ball with two hands at the same time is an ordinary foul, except for the goalie inside the 6 m area. Blocking with two hands outside your own 6 m area is an exclusion foul (10.1.2), and inside it a penalty foul (11.1.2).',
    },
    sources: ALL,
    reviewed: false,
  },
  {
    id: 'walk-swim',
    title: 'No ball? Walk. Got the ball? Swim or pass.',
    group: 'play',
    games: ['flippa'],
    rule: 'The pool is shallow, so you can walk on the bottom when you haven’t got the ball. When you have it, you must swim with it or pass it.',
    ifNot: 'Walking with the ball is a foul. The other team gets a free throw.',
    tip: 'Want to go fast? Pass! The ball is faster than anyone.',
    signals: ['standing'],
    coachNote: 'Flippa Ball rules 7 and 13.',
    sources: FLIPPA,
    reviewed: false,
  },
  {
    id: 'no-standing',
    title: { all: 'Tread water', polo: 'Don’t touch the bottom' },
    group: 'play',
    games: ['mini', 'polo'],
    rule: {
      all: 'The pool is too deep to stand. Tread water the whole game, and don’t hold on to the side or the ropes.',
      polo: 'Tread water the whole game. Don’t stand on the bottom or push off it, and don’t hold on to the side, the ropes or the goal.',
    },
    ifNot: 'The other team gets a free throw.',
    tip: 'Eggbeater kick: your legs go round like a whisk. It keeps your hands free for the ball.',
    signals: ['standing'],
    places: ['side-ropes'],
    coachNote: {
      all: 'Assumed from water polo until we have the Mini Polo rules. World Aquatics 8.2.3 and 8.2.11.3.',
      polo: 'World Aquatics 8.2.3 (holding or pushing off the goal or the sides) and 8.2.11.3 (touching the floor of the pool, except the goalie inside the 6 m area). Both are ordinary fouls.',
    },
    sources: POLO,
    reviewed: false,
  },
  {
    id: 'ball-on-top',
    title: 'Keep the ball on top',
    group: 'play',
    rule: {
      all: 'Don’t push the ball under the water. If two hands are on it, the player whose hand is nearest the ball is the one who took it under.',
      polo: 'Don’t take the ball under the water when someone tackles you.',
    },
    ifNot: {
      all: 'The other team gets a free throw.',
      polo: 'The other team gets a free throw. Near your own goal, it can be a penalty.',
    },
    signals: ['ball-under'],
    coachNote: {
      all: 'Flippa Ball rules 7 and 14.',
      polo: 'World Aquatics 8.2.10 (ordinary foul) and 11.1.1.2 (penalty foul inside your own 6 m area when a goal was likely).',
    },
    sources: ALL,
    reviewed: false,
  },
  {
    id: 'open-hand',
    title: 'Open hand, not a fist',
    group: 'play',
    rule: {
      all: 'Don’t hit the ball with a closed fist. Use an open hand.',
      polo: 'Don’t hit the ball with a closed fist. Use an open hand. The goalie may punch it, inside the 6 m area.',
    },
    ifNot: 'The other team gets a free throw.',
    signals: ['free-throw'],
    coachNote: {
      all: 'Flippa Ball rule 7.',
      polo: 'World Aquatics 8.2.11.1. A field player who plays the ball with a fist inside their own 6 m area gives away a penalty (11.1.2.2).',
    },
    sources: ALL,
    reviewed: false,
  },
  {
    id: 'no-contact',
    title: 'No touching',
    group: 'play',
    games: FLIPPA_LIKE,
    rule: 'This is a no-contact game. Play the ball, not the player.',
    points: [
      'Defenders: don’t touch the player with the ball.',
      'Attackers: don’t push a defender away.',
      'Nobody swims on top of someone’s legs.',
    ],
    ifNot: 'A free throw to the other team. Splashing, sinking, holding or pulling back is a major foul: you go out for 20 seconds.',
    tip: 'Stay close and keep your hands up, ready to block a pass.',
    signals: ['pushing', 'holding', 'sinking', 'pulling-back'],
    coachNote: 'Flippa Ball rules 7, 8 and 15.',
    sources: FLIPPA,
    reviewed: false,
  },
  {
    id: 'contact-polo',
    title: 'Tackling',
    group: 'play',
    games: ['polo'],
    rule: 'You may tackle the player who is holding the ball. If a player hasn’t got the ball, leave them free to swim.',
    points: [
      'Don’t hold, sink or pull back a player who hasn’t got the ball.',
      'Don’t swim or climb on anyone’s back, shoulders or legs.',
      'Never splash water in someone’s face.',
    ],
    ifNot: 'That’s a major foul: you go out (an exclusion) for 18 seconds.',
    signals: ['holding', 'sinking', 'pulling-back', 'impeding'],
    coachNote:
      'World Aquatics 10.1.3 (splashing) and 10.1.4 (impeding an opponent who is dribbling or not holding the ball, including holding, sinking or pulling back). Pushing or pushing off an opponent who isn’t holding the ball is an ordinary foul (8.2.7).',
    sources: POLO,
    reviewed: false,
  },
  {
    id: 'under-elbow',
    title: 'Don’t hide the ball under your arm',
    group: 'play',
    games: FLIPPA_LIKE,
    rule: 'When someone tackles you, don’t squeeze the ball under your arm or elbow. Pass it, or hold it up.',
    ifNot: 'The other team gets the ball.',
    signals: ['under-elbow'],
    coachNote: 'Flippa Ball rule 18.',
    sources: FLIPPA,
    reviewed: false,
  },
  {
    id: 'shoot-half',
    title: 'Shoot from their half',
    group: 'play',
    games: FLIPPA_LIKE,
    rule: 'You can only shoot when you’re in the other team’s half of the pool. In your own half: pass!',
    tip: 'A pass forward to a free player gets you closer, and a closer shot is easier.',
    clips: ['clip-shoot-half'],
    places: ['attacking-half', 'halfway'],
    coachNote: 'Flippa Ball rule 4.',
    sources: FLIPPA,
    reviewed: false,
  },
  {
    id: 'offside',
    title: { all: 'Stay out of the 2 m zone', polo: 'Stay out of the goal area' },
    group: 'play',
    rule: {
      all: 'Don’t wait in the 2 m zone in front of their goal. You can swim in with the ball, and teammates can follow, as long as they stay behind the ball.',
      polo: 'Don’t be in their goal area (2 m in front of the goal) ahead of the ball. You can go in if you stay behind the ball.',
    },
    ifNot: 'Offside! The other team gets a free throw.',
    tip: 'Wait just outside, then swim in to meet the pass.',
    clips: ['clip-offside'],
    signals: ['two-metres'],
    places: ['two-metre-zone', 'goal-area', 'two-metre-line'],
    coachNote: {
      all: 'Flippa Ball rule 16. A goalie is also offside if they go into their attacking half.',
      polo: 'World Aquatics 8.2.8: an attacker in the goal area is offside unless behind the line of the ball. Being past the 2 m line but outside the goal area (wider than 2 m from the posts) is not offside. A player who has the ball in the goal area must leave it without delay after passing or shooting.',
    },
    sources: ALL,
    reviewed: false,
  },
  {
    id: 'goalie',
    title: 'The goalie',
    group: 'play',
    rule: {
      all: 'The goalie may use two hands, but must stay in their own half.',
      polo: 'The goalie wears a red cap. Inside the 6 m area, the goalie may use two hands, punch the ball and stand on the bottom.',
    },
    tip: 'Goalie: arms up, eyes on the ball, and shout to your team!',
    places: ['six-metre-area', 'halfway'],
    coachNote: {
      all: 'Flippa Ball rules 12 and 16.',
      polo: 'World Aquatics 8.2.11 (goalie privileges inside the 6 m area) and 21.4.6 (goalies wear red caps; the starting goalie wears cap 1).',
    },
    sources: ALL,
    reviewed: false,
  },

  /* ---------- Starting and restarting ---------- */
  {
    id: 'start',
    title: 'Starting the game',
    group: 'restarts',
    rule: {
      all: 'Everyone lines up on their own goal line. The referee blows the whistle and drops the ball at halfway. Go! The first pass must go backwards.',
      polo: 'Everyone starts on their own goal line. The referee blows the whistle and drops the ball at halfway. One fast swimmer from each team usually races for it: the sprint.',
    },
    clips: ['clip-start-flippa', 'clip-start-polo'],
    signals: ['start'],
    places: ['goal-line', 'halfway'],
    coachNote: {
      all: 'Flippa Ball rule 3: the team that reaches the ball first gets it, and the first pass must be backwards to a teammate. Teams swap ends at half time.',
      polo: 'World Aquatics 6.1 and 6.5: players start with their heads in line with their own goal line, about 1 m apart, no more than two between the posts. Teams change ends before the third period.',
    },
    sources: ALL,
    reviewed: false,
  },
  {
    id: 'after-goal',
    title: 'After a goal',
    group: 'restarts',
    rule: {
      all: 'Everyone goes back to their own half. The team that let the goal in starts again at halfway, and their first pass must go backwards.',
      polo: 'Everyone goes back to their own half. The team that let the goal in starts again with a free throw at halfway.',
    },
    signals: ['goal', 'start'],
    places: ['halfway'],
    coachNote: { all: 'Flippa Ball rule 5.', polo: 'World Aquatics 6.7.' },
    sources: ALL,
    reviewed: false,
  },
  {
    id: 'free-throw',
    title: 'Free throw',
    group: 'restarts',
    rule: {
      all: 'After a minor foul, the other team gets a free throw, where the foul happened. Pass the ball: you can’t shoot straight from a free throw. Defenders must let you take it.',
      polo: 'After a minor foul, the other team gets a free throw, where the foul happened. Take it quickly. Defenders must move 1 m away. Outside the 6 m line, you may shoot straight away.',
    },
    tip: 'Hold the ball up high so everyone can see you’re taking it, then pass to a free player.',
    signals: ['free-throw', 'shot-allowed'],
    places: ['six-metre-line'],
    coachNote: {
      all: 'Flippa Ball rule 7: taken where the foul happened, or not closer to the attacking goal. The player taking it can’t shoot a goal, and defenders can’t interfere.',
      polo: 'World Aquatics 12 (free throws) and 7.5 (direct shots from a free throw taken without delay behind the 6 m line). A defender who doesn’t move 1 m away, or raises an arm to block before they are 1 m away, commits an exclusion foul (10.1.1.3).',
    },
    sources: ALL,
    reviewed: false,
  },
  {
    id: 'corner-throw',
    title: 'Corner throw',
    group: 'restarts',
    rule: {
      all: 'If a defender or the goalie knocks the ball out over their own goal line, the attackers get a corner throw. It’s taken from the side of the pool, next to the red 2 m cone.',
      polo: 'If the goalie touches the ball last before it goes out over the goal line (not in the goal), the attackers get a corner throw. It’s taken from the side of the pool at the 2 m line.',
    },
    clips: ['clip-corner'],
    signals: ['free-throw'],
    places: ['two-metre-line', 'goal-line'],
    coachNote: {
      all: 'Flippa Ball rule 6.',
      polo: 'World Aquatics 14: also when a defender deliberately plays the ball out over their own goal line. Taken on the side nearest where the ball went out, once no attackers are in the goal area. After a corner throw the attack has 18 seconds (9.10.2).',
    },
    sources: ALL,
    reviewed: false,
  },
  {
    id: 'ball-out',
    title: 'Ball out of the pool',
    group: 'restarts',
    games: ['polo'],
    rule: 'Where the ball goes out decides who gets it.',
    points: [
      'Over the side: the other team gets a free throw.',
      'Over the goal line, last touched by the goalie: a corner throw to the attackers.',
      'Over the goal line, last touched by anyone else: a goal throw to the defenders.',
    ],
    places: ['goal-line', 'side-ropes'],
    coachNote:
      'World Aquatics 12.3.1 (side line), 13 (goal throw) and 14 (corner throw). A shot blocked by a field player that goes out over the side is a free throw to the team that blocked it.',
    sources: POLO,
    reviewed: false,
  },
  {
    id: 'neutral-throw',
    title: 'Neutral throw',
    group: 'restarts',
    rule: {
      all: 'If two players get the ball at the same time, the referee throws it up high between them. Jump and tap it to your team.',
      polo: 'If both teams foul at the same time, or the ball hits the roof, the referee throws the ball in so both teams have a fair go.',
    },
    signals: ['neutral'],
    coachNote: {
      all: 'Flippa Ball rule 17: the two players face the referee near the side, on their goalie’s side.',
      polo: 'World Aquatics 15.',
    },
    sources: ALL,
    reviewed: false,
  },

  /* ---------- Fouls and going out ---------- */
  {
    id: 'fouls',
    title: 'Minor and major fouls',
    group: 'fouls',
    rule: 'There are small fouls and big fouls.',
    points: [
      'Minor foul (like two hands, or ball under): the other team gets a free throw.',
      {
        all: 'Major foul (splashing, sinking, holding or pulling back): you go out for 20 seconds.',
        polo: 'Major foul (like holding, sinking or pulling back): you go out for 18 seconds. This is an exclusion.',
      },
      { all: '', polo: 'Penalty foul (a big foul near the goal that stops a likely goal): a penalty.' },
      'Hitting, or rude words: out for the rest of the game.',
    ],
    signals: ['free-throw', 'exclusion', 'penalty'],
    coachNote: {
      all: 'Flippa Ball rules 7 (minor fouls), 8 (major fouls) and 9 (aggression and abusive language).',
      polo: 'World Aquatics 8 (ordinary fouls), 10 (exclusion fouls), 11 (penalty fouls) and 17 (personal fouls).',
    },
    sources: ALL,
    reviewed: false,
  },
  {
    id: 'exclusion',
    title: 'Going out (exclusion)',
    group: 'fouls',
    rule: {
      all: 'After a major foul, go to your team’s corner of the pool. Wait up to 20 seconds, until the referee waves you back in. Your team has one player fewer until then.',
      polo: 'After a major foul, swim to the re-entry area behind your own goal. Come back after 18 seconds, or sooner if your team wins the ball back. Until then it’s 6 against 5.',
    },
    tip: { all: 'Go quickly, without arguing. Your team needs you back!', polo: 'Go quickly, without arguing, and don’t touch the ball on the way.' },
    clips: ['clip-exclusion-flippa', 'clip-exclusion-polo'],
    signals: ['exclusion'],
    places: ['team-corner', 'reentry'],
    coachNote: {
      all: 'Flippa Ball rule 8: excluded for 20 seconds, or until the referee signals the player back.',
      polo: 'World Aquatics 10.4–10.5: the excluded player leaves through the re-entry area nearest their own goal, and may come back after 18 seconds of play, a goal, or when their team regains possession or is awarded a free throw, goal throw or penalty.',
    },
    sources: ALL,
    reviewed: false,
  },
  {
    id: 'penalty',
    title: 'Penalty',
    group: 'fouls',
    games: ['polo'],
    rule: 'A big foul inside the 6 m area that stops a likely goal gives a penalty. One attacker shoots from the 5 m line. Only the goalie can stop it.',
    tip: 'Shooting a penalty: pick your corner before the whistle, then shoot hard and fast.',
    clips: ['clip-penalty'],
    signals: ['penalty'],
    places: ['five-metre-line', 'six-metre-area'],
    coachNote:
      'World Aquatics 11 (penalty fouls) and 16 (penalty throws). Everyone else must be outside the 6 m area and at least 3 m from the shooter, and the goalie starts on the goal line.',
    sources: POLO,
    reviewed: false,
  },
  {
    id: 'shot-clock',
    title: 'Shot clock',
    group: 'fouls',
    games: ['polo'],
    rule: 'Your team has 28 seconds to shoot. Watch the clock! If time runs out, the other team gets the ball.',
    tip: 'Some junior games use 30 seconds. Ask your coach.',
    signals: ['shot-clock'],
    places: ['officials-table'],
    coachNote:
      'World Aquatics 9: 28 seconds, reset when the other team gains possession or after a shot. After a shot that rebounds to the same team, or a corner throw, the attack has 18 seconds. The NZ AIMS Games (Year 7–8) use a 30-second shot clock.',
    sources: [...POLO, 'nz-aims-wp'],
    reviewed: false,
  },
  {
    id: 'out-of-game',
    title: 'Out for the whole game',
    group: 'fouls',
    rule: {
      all: 'Hitting (or trying to hit) another player, or using rude words, means you’re out for the rest of the game. A sub comes on when the referee says.',
      polo: 'Hitting or kicking someone on purpose, or being rude to anyone, means you’re out for the rest of the game.',
    },
    points: [{ all: '', polo: 'Three major fouls in one game also puts you out. A sub takes your place.' }],
    signals: ['striking', 'kicking'],
    coachNote: {
      all: 'Flippa Ball rules 9 and 15.',
      polo: 'World Aquatics 10.6–10.8 (misconduct and violent action: red card, out for the rest of the match; after violent action the other team also gets a penalty, and a sub may come on after 4 minutes) and 17.3 (three personal fouls).',
    },
    sources: ALL,
    reviewed: false,
  },
  {
    id: 'fair-play',
    title: 'Play fair',
    group: 'fouls',
    rule: 'Good players are good sports.',
    points: [
      'Shake hands and thank the other team and the referees.',
      'Don’t argue with the referee. Tell your coach about it later.',
      'Cheer good play, even by the other team.',
      'Have fun, and help everyone else have fun too!',
    ],
    coachNote: 'From the codes of conduct in the NZ Water Polo Flippa Ball Manual (Appendix 7), in our own words.',
    sources: ['nzwp-flippa-manual'],
    reviewed: false,
  },
];

export function ruleById(id: string): RuleCard | undefined {
  return RULES.find((r) => r.id === id);
}

export function rulesFor(game: GameId): RuleCard[] {
  return RULES.filter((r) => inGame(r, game));
}
