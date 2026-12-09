import { clipFor } from '../../content/clips';
import { RULE_GROUP_LABEL, RULE_GROUP_ORDER, rulesFor } from '../../content/rules';
import { words } from '../../games/mapping';
import { href } from '../../lib/router';
import { GameSwitch, useShownGame } from '../game/GameSwitch';
import { GAME_IDS, nameInSentence } from '../../games/games';
import { AskYourCoach, MiniPoloNote } from './notes';
import { RulesTabs } from './RulesTabs';

export function RulesList() {
  const [game, setGame] = useShownGame();
  const rules = rulesFor(game.id);
  return (
    <section className="page">
      <RulesTabs current="rules" />
      <header className="page__header">
        <h1>Rules made simple</h1>
        <p className="lede">The rules of {nameInSentence(game)}, one card at a time.</p>
      </header>
      <GameSwitch label="Rules for" games={GAME_IDS} value={game.id} onChange={setGame} />
      <MiniPoloNote game={game} />

      {RULE_GROUP_ORDER.map((g) => {
        const inGroup = rules.filter((r) => r.group === g);
        if (inGroup.length === 0) return null;
        return (
          <section key={g}>
            <h2>{RULE_GROUP_LABEL[g]}</h2>
            <ul className="card-grid card-grid--rules">
              {inGroup.map((r) => (
                <li key={r.id}>
                  <a className="card card--rule" href={href('rules', r.id)}>
                    <span className="card__title">{words(r.title, game.id)}</span>
                    <span className="card__text">{firstSentence(words(r.rule, game.id))}</span>
                    {clipFor(r.clips, game.id) ? <span className="card__watch">▶ Watch it</span> : null}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      <AskYourCoach />
    </section>
  );
}

function firstSentence(s: string): string {
  const m = s.match(/^.*?[.!?](\s|$)/);
  return m ? m[0].trim() : s;
}
