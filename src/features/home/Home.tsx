import { GROUP_LABEL, playsFor } from '../../content/plays';
import { words } from '../../games/mapping';
import { useGame } from '../../games/useGame';
import { isStandalone } from '../../lib/pwa';
import { href } from '../../lib/router';
import { GamePicker } from '../game/GamePicker';

export function Home() {
  const [game, setGame] = useGame();

  if (!game) {
    return (
      <section className="page home">
        <header className="page__header home__hero">
          <h1>Splash IQ</h1>
          <p className="lede">Water polo moves you can watch, stop and play again.</p>
        </header>
        <h2>Which game do you play?</h2>
        <GamePicker onPick={setGame} />
      </section>
    );
  }

  const plays = playsFor(game.id);
  return (
    <section className="page home">
      <header className="page__header home__hero">
        <h1>Splash IQ</h1>
        <p className="lede">Water polo moves you can watch, stop and play again.</p>
        <p className="home__game">
          You play <strong>{game.name}</strong>. <a href={href('game')}>Change</a>
        </p>
      </header>

      <h2>Watch a move</h2>
      <ul className="card-grid">
        {plays.map((p) => (
          <li key={p.id}>
            <a className="card card--play" href={href('plays', p.id)}>
              <span className="eyebrow">{GROUP_LABEL[p.group]}</span>
              <span className="card__title">{p.title}</span>
              <span className="card__text">{words(p.summary, game.id)}</span>
            </a>
          </li>
        ))}
      </ul>

      <p className="muted home__soon">More coming soon: the pool, the rules, positions and a quiz.</p>

      {isStandalone() ? null : (
        <a className="card card--install" href={href('install')}>
          <span className="card__title">Put it on your phone</span>
          <span className="card__text">Add Splash IQ to the home screen, so it works at the pool with no signal.</span>
        </a>
      )}
    </section>
  );
}
