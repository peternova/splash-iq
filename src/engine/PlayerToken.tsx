import type { Team, Vec } from './types';

interface Props {
  at: Vec; // screen coordinates
  team: Team;
  label: string;
  /** Cap radius in metres. */
  r: number;
  goalie?: boolean;
  highlighted?: boolean;
  dimmed?: boolean;
  hasBall?: boolean;
  title?: string;
}

/**
 * A water polo cap seen from above: the number on top and an ear guard on
 * each side. "Us" wear white caps and "them" dark blue caps, so the teams
 * differ in brightness as well as colour (colour-blind safe). Goalies wear
 * red caps with a thick ring in their team's colour.
 */
export function PlayerToken({ at, team, label, r, goalie, highlighted, dimmed, hasBall, title }: Props) {
  const cls = [
    'token',
    `token--${team}`,
    goalie ? 'token--goalie' : '',
    highlighted ? 'token--highlight' : '',
    dimmed ? 'token--dimmed' : '',
    hasBall ? 'token--has-ball' : '',
  ].join(' ');
  const ear = r * 0.36;
  return (
    <g className={cls} transform={`translate(${at.x} ${at.y})`}>
      {title ? <title>{title}</title> : null}
      {highlighted ? <circle className="token__halo" r={r * 1.75} strokeWidth={r * 0.2} /> : null}
      <circle className="token__ear" cx={-r * 0.92} cy={0} r={ear} strokeWidth={r * 0.1} />
      <circle className="token__ear" cx={r * 0.92} cy={0} r={ear} strokeWidth={r * 0.1} />
      <circle className="token__body" r={r} strokeWidth={r * (goalie ? 0.3 : 0.12)} />
      <text
        className="token__label"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={label.length > 1 ? r * 1.05 : r * 1.25}
      >
        {label}
      </text>
    </g>
  );
}
