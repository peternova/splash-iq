import { useState } from 'react';
import { LAYERS, featuresFor, poolFeatureById } from '../../content/pool-features';
import { ruleById } from '../../content/rules';
import type { PoolFeature, PoolLayer, PoolShape } from '../../content/types';
import { GAME_IDS } from '../../games/games';
import { inGame, words } from '../../games/mapping';
import type { GameId } from '../../games/types';
import { ReadAloud } from '../../lib/ReadAloud';
import { href } from '../../lib/router';
import { useAutoOrientation } from '../../lib/useMedia';
import { Pool } from '../../pool/Pool';
import { stageProps } from '../../engine/view';
import { GameSwitch, useShownGame } from '../game/GameSwitch';
import { AskYourCoach, MiniPoloNote } from '../rules/notes';
import { RulesTabs } from '../rules/RulesTabs';

function shapePath(s: PoolShape): string {
  return s.kind === 'line'
    ? `M ${s.x1} ${s.y1} L ${s.x2} ${s.y2}`
    : `M ${s.x} ${s.y} h ${s.w} v ${s.h} h ${-s.w} Z`;
}

function size(shapes: PoolShape[]): number {
  return shapes.reduce((a, s) => a + (s.kind === 'rect' ? s.w * s.h : 0), 0);
}

/** One line or area of the pool, drawn in pool coordinates (inside the Pool underlay). */
function FeatureShape({ f, shapes, on, onSelect }: { f: PoolFeature; shapes: PoolShape[]; on: boolean; onSelect?: () => void }) {
  return (
    <g className={`pf pf--${f.draw}${on ? ' pf--on' : ''}`} onClick={onSelect} aria-hidden="true">
      {shapes.map((s, i) => {
        const d = shapePath(s);
        return (
          <g key={i}>
            <path className="pf__shape" d={d} />
            {/* A wider invisible target, so thin lines and small boxes are easy to tap */}
            {f.draw !== 'area' ? <path className="pf__hit" d={d} /> : null}
          </g>
        );
      })}
    </g>
  );
}

function text(f: PoolFeature, game: GameId) {
  return {
    name: words(f.name, game),
    what: words(f.what, game),
    rules: f.rules.map((r) => words(r, game)).filter(Boolean),
  };
}

export function PoolExplorer({ initial }: { initial?: string }) {
  const [game, setGame] = useShownGame();
  const orientation = useAutoOrientation();
  const stage = stageProps(orientation, game.pool);
  const features = featuresFor(game.id);
  const first = features.find((f) => f.id === initial) ?? features[0];
  const [pick, setPick] = useState<{ id: string; layer: PoolLayer }>({ id: first.id, layer: first.layer });
  // After switching game, a place that isn't in this pool falls back to the first one on the same layer.
  const picked = poolFeatureById(pick.id);
  const selected =
    features.find((f) => f.id === pick.id) ??
    features.find((f) => f.id === picked?.alt) ??
    features.find((f) => f.layer === pick.layer) ??
    features[0];
  const layer = selected.layer;
  const layers = LAYERS.filter((l) => features.some((f) => f.layer === l.id));
  const inLayer = features.filter((f) => f.layer === layer);
  // Big areas underneath, so the small ones on top stay tappable.
  const ordered = [...inLayer].sort((a, b) => size(b.shapes(game.pool)) - size(a.shapes(game.pool)));
  const t = text(selected, game.id);
  const cards = (selected.ruleCards ?? []).map(ruleById).filter((r) => r && inGame(r, game.id));

  function select(f: PoolFeature) {
    setPick({ id: f.id, layer: f.layer });
    try {
      // Update the address so the page can be shared, without re-rendering the route.
      window.history.replaceState(null, '', href('pool', f.id));
    } catch {
      /* ignore (e.g. sandboxed previews) */
    }
  }

  function chooseLayer(l: PoolLayer) {
    const f = features.find((x) => x.layer === l);
    if (f) select(f);
  }

  return (
    <article className="page">
      <RulesTabs current="pool" />
      <header className="page__header">
        <h1>The pool</h1>
        <p className="lede">Tap a line or a part of the pool to find out what it’s for.</p>
      </header>
      <GameSwitch label="Pool for" games={GAME_IDS} value={game.id} onChange={setGame} />
      <MiniPoloNote game={game} />

      <div className="explorer">
        <div className="explorer__pool">
          <div className="seg-group" role="group" aria-label="Show">
            {layers.map((l) => (
              <button
                key={l.id}
                type="button"
                className={l.id === layer ? 'chip chip--on' : 'chip'}
                aria-pressed={l.id === layer}
                onClick={() => chooseLayer(l.id)}
              >
                {l.label}
              </button>
            ))}
          </div>
          <div className="explorer__direction muted small" aria-hidden="true">
            {orientation === 'portrait' ? 'We attack ↑' : 'We attack →'}
          </div>
          <div className={`${stage.className} explorer__stage`} style={stage.style}>
            <Pool
              pool={game.pool}
              orientation={orientation}
              ariaLabel={`${game.name} pool, with the ${t.name} picked out`}
              underlay={
                <g className={`explorer__layer explorer__layer--${layer}`}>
                  {ordered.map((f) => (
                    <FeatureShape key={f.id} f={f} shapes={f.shapes(game.pool)} on={false} onSelect={() => select(f)} />
                  ))}
                  <g className="pf-overlay">
                    <FeatureShape f={selected} shapes={selected.shapes(game.pool)} on />
                  </g>
                </g>
              }
            />
          </div>
          <ul className="chips explorer__list" aria-label={layers.find((l) => l.id === layer)?.label}>
            {inLayer.map((f) => (
              <li key={f.id}>
                <button
                  type="button"
                  className={f.id === selected.id ? 'chip chip--on' : 'chip'}
                  aria-pressed={f.id === selected.id}
                  onClick={() => select(f)}
                >
                  {words(f.name, game.id)}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <section className="explorer__info" aria-live="polite" aria-labelledby="feature-name">
          <h2 id="feature-name">{t.name}</h2>
          {selected.aka ? <p className="aka">Also called: {selected.aka.join(' · ')}</p> : null}
          <p className="explorer__what">{t.what}</p>
          {t.rules.length ? (
            <>
              <h3>What happens here</h3>
              <ul className="bullets">
                {t.rules.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </>
          ) : null}
          <ReadAloud key={`${selected.id}-${game.id}`} text={[t.name, t.what, ...t.rules].join('. ').replace(/\.\./g, '.')} />
          {cards.length ? (
            <>
              <h3>Read the rule</h3>
              <ul className="chips">
                {cards.map((r) => (
                  <li key={r!.id}>
                    <a className="chip" href={href('rules', r!.id)}>
                      {words(r!.title, game.id)}
                    </a>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </section>
      </div>

      <AskYourCoach />
      <details className="note note--details grown-ups">
        <summary>For coaches and parents</summary>
        <p>
          {game.id === 'polo'
            ? 'Water polo pool from the World Aquatics Water Polo Rules 2026 (articles 20–21): 25 × 20 m and at least 2 m deep. Junior games often use a smaller pool.'
            : `Flippa Ball pool from the NZ Water Polo Flippa Ball Manual: about 15–20 m long and 10 m wide.${game.id === 'mini' ? ' Mini Polo is shown in the same pool, deep, until we have the league’s rules.' : ' About 1 m deep.'}`}
        </p>
        <p>Not checked by a coach yet.</p>
      </details>
    </article>
  );
}
