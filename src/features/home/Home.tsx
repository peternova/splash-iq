import { GROUP_LABEL, playsFor } from '../../content/plays';
import { positionsIn } from '../../content/positions';
import { nameInSentence } from '../../games/games';
import { words } from '../../games/mapping';
import { useGame } from '../../games/useGame';
import { isStandalone } from '../../lib/pwa';
import { href } from '../../lib/router';
import { GamePicker } from '../game/GamePicker';
import { capLabels, useFormation } from '../positions/formation';
import { CapIcon } from '../positions/FormationBoard';

export function Home() {
  const [game, setGame] = useGame();
  // Hooks run before the early return: the formation for your game (any game while none is picked).
  const [formation] = useFormation(game?.id ?? 'flippa');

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
          You play <strong>{nameInSentence(game)}</strong>. <a href={href('game')}>Change</a>
        </p>
      </header>

      <h2>Find your position</h2>
      <ul className="position-list position-list--home">
        {positionsIn(formation).map((p) => (
          <li key={p.id}>
            <a className="position-card" href={href('positions', p.id)}>
              <CapIcon labels={capLabels(p, formation)} goalie={p.spots.includes('g')} />
              <span className="position-card__words">
                <span className="card__title">{words(p.name, game.id)}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p className="home__more">
        <a href={href('positions')}>See where everyone goes →</a>
      </p>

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

      <h2>Learn the rules</h2>
      <ul className="card-grid">
        <li>
          <a className="card card--learn" href={href('rules')}>
            <span className="card__title">Rules made simple</span>
            <span className="card__text">The rules of {nameInSentence(game)}, one card at a time.</span>
          </a>
        </li>
        <li>
          <a className="card card--learn" href={href('pool')}>
            <span className="card__title">The pool</span>
            <span className="card__text">Tap a line or a part of the pool to find out what it’s for.</span>
          </a>
        </li>
        <li>
          <a className="card card--learn" href={href('signals')}>
            <span className="card__title">Referee signals</span>
            <span className="card__text">What the referee’s arms are telling you.</span>
          </a>
        </li>
      </ul>

      <p className="muted home__soon">More coming soon: more moves, words and a quiz.</p>

      {isStandalone() ? null : (
        <a className="card card--install" href={href('install')}>
          <span className="card__title">Put it on your phone</span>
          <span className="card__text">Add Splash IQ to the home screen, so it works at the pool with no signal.</span>
        </a>
      )}
    </section>
  );
}
