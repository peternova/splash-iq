import { useMemo } from 'react';
import { clipFor } from '../../content/clips';
import { poolFeatureById } from '../../content/pool-features';
import { RULE_GROUP_LABEL, RULE_GROUP_ORDER, rulesFor } from '../../content/rules';
import { signalById } from '../../content/signals';
import { SourceList } from '../../content/SourceList';
import type { RuleCard } from '../../content/types';
import { ClipViewer } from '../../engine/ClipViewer';
import { GAMES } from '../../games/games';
import { inGame, toGame, words } from '../../games/mapping';
import type { GameId } from '../../games/types';
import { ReadAloud } from '../../lib/ReadAloud';
import { href } from '../../lib/router';
import { GameSwitch, useShownGame } from '../game/GameSwitch';
import { SignalFace } from '../signals/SignalTile';
import { AskYourCoach, MiniPoloNote } from './notes';
import { RulesTabs } from './RulesTabs';

/** Every line of the card in this game's words, without the points that don't apply. */
export function ruleText(r: RuleCard, game: GameId) {
  const w = (x: Parameters<typeof words>[0]) => words(x, game) ?? '';
  return {
    title: w(r.title),
    rule: w(r.rule),
    points: (r.points ?? []).map(w).filter(Boolean),
    ifNot: w(r.ifNot),
    tip: w(r.tip),
    coachNote: w(r.coachNote),
  };
}

/** Cards in reading order for this game. */
function inOrder(game: GameId): RuleCard[] {
  const all = rulesFor(game);
  return RULE_GROUP_ORDER.flatMap((g) => all.filter((r) => r.group === g));
}

export function RulePage({ rule }: { rule: RuleCard }) {
  const shownIn = GAMES.filter((g) => inGame(rule, g.id)).map((g) => g.id);
  const [game, setGame] = useShownGame(shownIn);
  const text = ruleText(rule, game.id);
  const clip = clipFor(rule.clips, game.id);
  const shownClip = useMemo(() => (clip ? toGame(clip, game) : undefined), [clip, game]);
  const signals = (rule.signals ?? []).map(signalById).filter((s) => s && inGame(s, game.id));
  const places = (rule.places ?? []).map(poolFeatureById).filter((f) => f && inGame(f, game.id));

  const order = inOrder(game.id);
  const at = order.findIndex((r) => r.id === rule.id);
  const prev = at > 0 ? order[at - 1] : undefined;
  const next = at >= 0 && at < order.length - 1 ? order[at + 1] : undefined;

  const spoken = [
    text.title,
    text.rule,
    ...text.points,
    text.ifNot ? `If you break it: ${text.ifNot}` : '',
    text.tip ? `Tip: ${text.tip}` : '',
  ]
    .filter(Boolean)
    .map((s) => (/[.!?]$/.test(s) ? s : `${s}.`))
    .join(' ');

  return (
    <article className="page rule-page">
      <RulesTabs current="rules" />
      <a className="back-link" href={href('rules')}>
        ← All rules
      </a>
      <header className="page__header">
        <div className="eyebrow">
          {RULE_GROUP_LABEL[rule.group]}
          {!rule.reviewed ? (
            <span className="badge badge--draft" title="Not checked by a coach yet">
              Draft
            </span>
          ) : null}
        </div>
        <h1>{text.title}</h1>
      </header>

      <GameSwitch games={shownIn} value={game.id} onChange={setGame} />
      <MiniPoloNote game={game} />

      <div className={shownClip ? 'rule-card rule-card--clip' : 'rule-card'}>
        {shownClip && clip ? (
          <ClipViewer key={`${game.id}-${clip.id}`} play={shownClip} pool={game.pool} part={clip.view} />
        ) : null}
        <div className="rule-card__words">
          <p className="rule-card__rule">{text.rule}</p>
          {text.points.length ? (
            <ul className="rule-card__points">
              {text.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          ) : null}
          {text.ifNot ? (
            <p className="rule-card__box rule-card__box--ifnot">
              <strong>If you break it:</strong> {text.ifNot}
            </p>
          ) : null}
          {text.tip ? (
            <p className="rule-card__box rule-card__box--tip">
              <strong>Tip:</strong> {text.tip}
            </p>
          ) : null}
          <ReadAloud key={game.id} text={spoken} />
        </div>
      </div>

      {signals.length ? (
        <section>
          <h2>{signals.length > 1 ? 'Referee signals' : 'Referee signal'}</h2>
          <ul className="signal-grid signal-grid--small">
            {signals.map((s) => (
              <li key={s!.id}>
                <a className="signal-tile" href={href('signals', s!.id)}>
                  <SignalFace signal={s!} game={game.id} />
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {places.length ? (
        <section>
          <h2>Where in the pool</h2>
          <ul className="chips">
            {places.map((f) => (
              <li key={f!.id}>
                <a className="chip" href={href('pool', f!.id)}>
                  {words(f!.name, game.id)}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <AskYourCoach />

      <nav className="prev-next" aria-label="More rules">
        {prev ? (
          <a className="prev-next__link" href={href('rules', prev.id)}>
            <span className="muted small">← Back</span>
            <span>{words(prev.title, game.id)}</span>
          </a>
        ) : (
          <span />
        )}
        {next ? (
          <a className="prev-next__link prev-next__link--next" href={href('rules', next.id)}>
            <span className="muted small">Next →</span>
            <span>{words(next.title, game.id)}</span>
          </a>
        ) : null}
      </nav>

      <details className="note note--details grown-ups">
        <summary>For coaches and parents</summary>
        {text.coachNote ? <p>{text.coachNote}</p> : null}
        {!rule.reviewed ? <p>Not checked by a coach yet.</p> : null}
        <h3>Sources</h3>
        <SourceList ids={rule.sources} />
      </details>
    </article>
  );
}
