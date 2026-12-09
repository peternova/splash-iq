import { playById } from './content/plays';
import { poolFeatureById } from './content/pool-features';
import { positionById } from './content/positions';
import { ruleById } from './content/rules';
import { GamePage } from './features/game/GamePage';
import { Home } from './features/home/Home';
import { InstallPage } from './features/install/InstallPage';
import { PwaStatus } from './features/install/PwaStatus';
import { PlayPage } from './features/plays/PlayPage';
import { PlaysList } from './features/plays/PlaysList';
import { PoolExplorer } from './features/pool/PoolExplorer';
import { PositionPage } from './features/positions/PositionPage';
import { PositionsPage } from './features/positions/PositionsPage';
import { RulePage } from './features/rules/RulePage';
import { RulesList } from './features/rules/RulesList';
import { SignalsPage, knownSignal } from './features/signals/SignalsPage';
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
  if (section === 'positions' && !id) return <PositionsPage />;
  if (section === 'positions' && id) {
    const position = positionById(id);
    return position ? <PositionPage key={position.id} position={position} /> : <NotFound />;
  }
  if (section === 'plays' && !id) return <PlaysList />;
  if (section === 'plays' && id) {
    const play = playById(id);
    return play ? <PlayPage key={play.id} play={play} /> : <NotFound />;
  }
  if (section === 'rules' && !id) return <RulesList />;
  if (section === 'rules' && id) {
    const rule = ruleById(id);
    return rule ? <RulePage key={rule.id} rule={rule} /> : <NotFound />;
  }
  if (section === 'pool') {
    if (id && !poolFeatureById(id)) return <NotFound />;
    return <PoolExplorer initial={id} />;
  }
  if (section === 'signals') {
    if (id && !knownSignal(id)) return <NotFound />;
    return <SignalsPage initial={id} />;
  }
  if (section === 'install') return <InstallPage />;
  return <NotFound />;
}

const NAV = [
  { section: '', label: 'Home' },
  { section: 'positions', label: 'Positions' },
  { section: 'plays', label: 'Moves' },
  { section: 'rules', label: 'Rules' },
];

/** The Rules tab covers the rules, the pool and the signals. */
const RULES_SECTIONS = ['rules', 'pool', 'signals'];

export function App() {
  const parts = useHashPath();
  const current = RULES_SECTIONS.includes(parts[0] ?? '') ? 'rules' : (parts[0] ?? '');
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
            {game ? (
              <>
                <span className="game-chip__long">{game.name}</span>
                <span className="game-chip__short">{game.short}</span>
              </>
            ) : (
              <>
                <span className="game-chip__long">Pick a game</span>
                <span className="game-chip__short">Game</span>
              </>
            )}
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
