import { useGame } from '../../games/useGame';
import { href } from '../../lib/router';
import { GamePicker } from './GamePicker';

export function GamePage() {
  const [game, setGame] = useGame();
  return (
    <section className="page">
      <header className="page__header">
        <h1>Which game do you play?</h1>
        <p className="lede">The pool and the rules change with the game. You can change this any time.</p>
      </header>
      <GamePicker
        current={game?.id}
        onPick={(id) => {
          setGame(id);
          window.location.hash = href();
        }}
      />
    </section>
  );
}
