import type { Signal } from '../../content/signals';
import { words } from '../../games/mapping';
import type { GameId } from '../../games/types';
import { Referee } from '../../referee/Referee';

/** A small picture of a signal with its name (held still). */
export function SignalFace({ signal, game }: { signal: Signal; game: GameId }) {
  return (
    <>
      <span className="signal-tile__fig" aria-hidden="true">
        <Referee motion={signal.motion} />
      </span>
      <span className="signal-tile__name">{words(signal.name, game)}</span>
    </>
  );
}
