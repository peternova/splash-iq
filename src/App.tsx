import { playById } from './content/plays';
import { GamePage } from './features/game/GamePage';
import { Home } from './features/home/Home';
import { InstallPage } from './features/install/InstallPage';
import { PwaStatus } from './features/install/PwaStatus';
import { PlayPage } from './features/plays/PlayPage';
import { PlaysList } from './features/plays/PlaysList';
import { useGame } from './games/useGame';
import { href, useHashPath } from './lib/router';

function NotFound() {
  return (
    <section className="page">
      <h1>Not found</h1>
      <p>
        <a href={href()}>Back to the start</a>
      </p>
    </section>
  );
}

function Route({ parts }: { parts: string[] }) {
  const [section, id] = parts;
  if (!section) return <Home />;
  if (section === 'game') return <GamePage />;
  if (section === 'plays' && !id) return <PlaysList />;
  if (section === 'plays' && id) {
    const play = playById(id);
    return play ? <PlayPage key={play.id} play={play} /> : <NotFound />;
  }
  if (section === 'install') return <InstallPage />;
  return <NotFound />;
}

const NAV = [
  { section: '', label: 'Home' },
  { section: 'plays', label: 'Moves' },
];

export function App() {
  const parts = useHashPath();
  const current = parts[0] ?? '';
  const [game] = useGame();
  return (
    <>
      <header className="topbar">
        <a className="brand" href={href()}>
          <svg className="brand__mark" viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="10" cy="10" r="8.5" />
            <path d="M3 8.5 C 7 6.5, 13 6.5, 17 8.5 M3.4 12.6 C 7 14.4, 13 14.4, 16.6 12.6 M10 1.5 C 7.6 6, 7.6 14, 10 18.5" />
          </svg>
          <span className="brand__name">Splash IQ</span>
        </a>
        <nav className="nav" aria-label="Main">
          {NAV.map((n) => (
            <a
              key={n.section}
              className={n.section === '' ? 'nav__home' : undefined}
              href={n.section ? href(n.section) : href()}
              aria-current={current === n.section ? 'page' : undefined}
            >
              {n.label}
            </a>
          ))}
          <a className="game-chip" href={href('game')} aria-current={current === 'game' ? 'page' : undefined}>
            {game ? game.name : 'Pick a game'}
            <span className="game-chip__arrow" aria-hidden="true">
              ▾
            </span>
          </a>
        </nav>
      </header>
      <main>
        <PwaStatus />
        <Route parts={parts} />
      </main>
    </>
  );
}
