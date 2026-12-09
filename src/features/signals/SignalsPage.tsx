import { useRef, useState } from 'react';
import { ruleById } from '../../content/rules';
import { SIGNAL_GROUP_LABEL, SIGNAL_GROUP_ORDER, signalById, signalsFor } from '../../content/signals';
import { GAME_IDS } from '../../games/games';
import { inGame, words } from '../../games/mapping';
import { ReadAloud } from '../../lib/ReadAloud';
import { href } from '../../lib/router';
import { useMediaQuery, usePrefersReducedMotion } from '../../lib/useMedia';
import { Referee } from '../../referee/Referee';
import { GameSwitch, useShownGame } from '../game/GameSwitch';
import { AskYourCoach, MiniPoloNote } from '../rules/notes';
import { RulesTabs } from '../rules/RulesTabs';
import { SignalFace } from './SignalTile';

export function SignalsPage({ initial }: { initial?: string }) {
  const [game, setGame] = useShownGame();
  const signals = signalsFor(game.id);
  const [chosen, setChosen] = useState(initial);
  const shown = (chosen && signals.find((s) => s.id === chosen)) || signals[0];
  const panel = useRef<HTMLElement>(null);
  const stacked = useMediaQuery('(max-width: 979px)');
  const reduced = usePrefersReducedMotion();

  function select(id: string) {
    setChosen(id);
    try {
      // Update the address so the signal can be shared, without re-rendering the route.
      window.history.replaceState(null, '', href('signals', id));
    } catch {
      /* ignore (e.g. sandboxed previews) */
    }
    // On a phone the big picture is above the list: bring it into view.
    const el = panel.current;
    if (stacked && el && el.getBoundingClientRect().top < 0) {
      el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }
  }

  const name = words(shown.name, game.id);
  const means = words(shown.means, game.id);
  const looks = words(shown.looks, game.id);
  const rules = (shown.rules ?? []).map(ruleById).filter((r) => r && inGame(r, game.id));

  return (
    <article className="page">
      <RulesTabs current="signals" />
      <header className="page__header">
        <h1>Referee signals</h1>
        <p className="lede">What the referee’s arms are telling you. Tap a signal to see it move.</p>
      </header>
      <GameSwitch label="Signals for" games={GAME_IDS} value={game.id} onChange={setGame} />
      <MiniPoloNote game={game} />

      <div className="signals">
        <section ref={panel} className="signal-show" aria-live="polite" aria-labelledby="signal-name">
          <div className="signal-show__fig">
            <Referee key={shown.id} motion={shown.motion} animate label={`Referee signal: ${name}. ${looks}`} />
          </div>
          <div className="signal-show__head">
            <div className="eyebrow">{SIGNAL_GROUP_LABEL[shown.group]}</div>
            <h2 id="signal-name">{name}</h2>
            <p className="signal-show__means">{means}</p>
          </div>
          <div className="signal-show__more">
            <p>
              <strong>What the referee does:</strong> {looks}
            </p>
            <ReadAloud key={`${shown.id}-${game.id}`} text={`${name}. ${means} ${looks}`} />
            {rules.length ? (
              <>
                <h3>The rule</h3>
                <ul className="chips">
                  {rules.map((r) => (
                    <li key={r!.id}>
                      <a className="chip" href={href('rules', r!.id)}>
                        {words(r!.title, game.id)}
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </div>
        </section>

        <div className="signals__list">
          {SIGNAL_GROUP_ORDER.map((g) => {
            const inGroup = signals.filter((s) => s.group === g);
            if (inGroup.length === 0) return null;
            return (
              <section key={g}>
                <h2 className="signals__group">{SIGNAL_GROUP_LABEL[g]}</h2>
                <ul className="signal-grid">
                  {inGroup.map((s) => (
                    <li key={s.id}>
                      <button
                        type="button"
                        className={s.id === shown.id ? 'signal-tile signal-tile--on' : 'signal-tile'}
                        aria-pressed={s.id === shown.id}
                        onClick={() => select(s.id)}
                      >
                        <SignalFace signal={s} game={game.id} />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </div>

      <AskYourCoach />
      <details className="note note--details grown-ups">
        <summary>For coaches and parents</summary>
        <p>
          Our own simple drawings of the signals in the NZ Water Polo Flippa Ball Manual (Appendix 6) and the World
          Aquatics Water Polo Rules (Appendix 2). Referees also show the cap number of the player who fouled, with their
          fingers.
        </p>
        <p>Not checked by a coach yet.</p>
      </details>
    </article>
  );
}

/** For links from elsewhere: a signal ID that exists, or nothing. */
export function knownSignal(id: string | undefined): string | undefined {
  return id && signalById(id) ? id : undefined;
}
