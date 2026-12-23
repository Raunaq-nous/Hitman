import { linePath, scale, swings, type WpPoint } from "./geometry";

export interface SeismographProps {
  title: string;
  points: WpPoint[];
  /** Scenario model estimate for the option not taken: drawn dashed, labelled as an estimate, never as fact. */
  ghost?: WpPoint[];
  /** Swings at or above this size get a marker (default 0.15 = 15 points). */
  swingThreshold?: number;
  /** Format the time axis value for the data table (e.g. legal balls → "17.4"). */
  formatT?: (t: number) => string;
  /** Put the reader’s ball on the first point: where they stood when they called. */
  you?: boolean;
  width?: number;
  height?: number;
}

const pct = (wp: number): string => `${Math.round(wp * 100)}%`;

/** Swing Seismograph: the win-probability trace with swing markers and an optional counterfactual ghost line. */
export function SwingSeismograph({ title, points, ghost, swingThreshold = 0.15, formatT = String, you = false, width = 960, height = 300 }: SeismographProps): React.JSX.Element {
  const box = { width, height, pad: 28 };
  const domain = ghost ? [...points, ...ghost] : points;
  const { x, y } = scale(domain.length ? domain : [{ t: 0, wp: 0.5 }], box);
  const big = swings(points, swingThreshold);
  const desc = points.length ? `Win probability from ${pct(points[0].wp)} to ${pct(points[points.length - 1].wp)}; ${big.length} swing${big.length === 1 ? "" : "s"} of ${Math.round(swingThreshold * 100)} points or more.` : "No data yet.";
  return (
    <figure className="ui-seis on-field">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${title}. ${desc}`}>
        <rect x={0} y={0} width={width} height={height / 3} fill="var(--lane-3)" />
        <rect x={0} y={height / 3} width={width} height={height / 3} fill="var(--lane-1)" />
        <rect x={0} y={(height / 3) * 2} width={width} height={height / 3} fill="var(--lane-3)" />
        <line x1={box.pad} x2={width - box.pad} y1={y(0.5)} y2={y(0.5)} stroke="var(--mist)" strokeDasharray="2 8" />
        {ghost && ghost.length > 0 && <path d={linePath(ghost, box, domain)} fill="none" stroke="var(--mist)" strokeWidth={3} strokeDasharray="10 8" data-testid="ghost" />}
        <path d={linePath(points, box, domain)} fill="none" stroke="var(--chalk)" strokeWidth={4} strokeLinejoin="round" />
        {big.map((s) => (
          <line key={`${s.from.t}-${s.to.t}`} x1={x(s.to.t)} x2={x(s.to.t)} y1={y(s.from.wp)} y2={y(s.to.wp)} stroke="var(--chalk)" strokeWidth={11} strokeLinecap="round" opacity={0.55} data-testid="swing" />
        ))}
        {you && points.length > 0 && (
          <g transform={`translate(${x(points[0].t)} ${y(points[0].wp)})`}>
            <circle r={17} fill="var(--ball)" />
            <path d="M-4 -16Q5 0 -4 16M2 -16.5Q11 0 2 16.5" fill="none" stroke="var(--ball-seam)" strokeWidth={1.6} strokeDasharray="3 2" />
          </g>
        )}
      </svg>
      <figcaption>
        <span>{title}</span>
        {you && <span>The ball is where you called it. The dotted line is an even chance.</span>}
        {ghost && <span>Dashed: scenario model estimate (not what happened)</span>}
      </figcaption>
      <details>
        <summary>Data table</summary>
        <table className="tabular">
          <thead><tr><th scope="col">Time</th><th scope="col">Win probability</th></tr></thead>
          <tbody>{points.map((p) => <tr key={p.t}><td>{formatT(p.t)}</td><td>{pct(p.wp)}</td></tr>)}</tbody>
        </table>
      </details>
    </figure>
  );
}
