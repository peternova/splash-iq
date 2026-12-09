import type { Game } from '../../games/types';

const ASK = 'Your league might do this a bit differently: ask your coach.';

/** Every rules page ends with this: junior leagues often change the rules a little. */
export function AskYourCoach({ text = ASK }: { text?: string }) {
  return <p className="note ask-coach">{text}</p>;
}

const MINI = 'We haven’t got the Mini Polo rules yet, so these are the Flippa Ball rules in a deep pool. Check with your coach.';

/** Mini Polo's rules aren't written down anywhere we've found yet. */
export function MiniPoloNote({ game, text = MINI }: { game: Game; text?: string }) {
  if (game.id !== 'mini') return null;
  return <p className="note note--unsure">{text}</p>;
}
