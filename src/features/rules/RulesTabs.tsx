import { href } from '../../lib/router';

export type RulesSection = 'rules' | 'pool' | 'signals';

const TABS: Array<{ id: RulesSection; label: string }> = [
  { id: 'rules', label: 'Rules' },
  { id: 'pool', label: 'The pool' },
  { id: 'signals', label: 'Signals' },
];

/** Rules · The pool · Signals */
export function RulesTabs({ current }: { current: RulesSection }) {
  return (
    <nav className="tabs" aria-label="Rules, pool and signals">
      {TABS.map((t) => (
        <a key={t.id} className="tabs__tab" href={href(t.id)} aria-current={t.id === current ? 'page' : undefined}>
          {t.label}
        </a>
      ))}
    </nav>
  );
}
