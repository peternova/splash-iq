import { GROUP_LABEL, GROUP_ORDER, playsFor } from '../../content/plays';
import { words } from '../../games/mapping';
import { useGame } from '../../games/useGame';
import { GAMES, nameInSentence } from '../../games/games';
import { href } from '../../lib/router';

export function PlaysList() {
  const [chosen] = useGame();
  const game = chosen ?? GAMES[GAMES.length - 1];
  const plays = playsFor(game.id);
  return (
    <section className="page">
      <header className="page__header">
        <h1>Moves</h1>
        <p className="lede">
          Shown in a {nameInSentence(game)} pool. <a href={href('game')}>Change game</a>
        </p>
      </header>
      {GROUP_ORDER.map((g) => {
        const inGroup = plays.filter((p) => p.group === g);
        if (inGroup.length === 0) return null;
        return (
          <section key={g}>
            <h2>{GROUP_LABEL[g]}</h2>
            <ul className="card-grid">
              {inGroup.map((p) => (
                <li key={p.id}>
                  <a className="card card--play" href={href('plays', p.id)}>
                    <span className="card__title">{p.title}</span>
                    <span className="card__text">{words(p.summary, game.id)}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </section>
  );
}
