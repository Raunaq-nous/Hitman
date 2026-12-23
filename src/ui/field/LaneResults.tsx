export interface LaneResult { id: string; label: string; value: number; yours: boolean; best: boolean }

/**
 * The options as mown lanes: how far a lane runs is how often it works. The ball sits at the end of your lane and the
 * better read is yellow. One image with a text summary; the page lists the same numbers as text.
 */
export function LaneResults({ lanes, label }: { lanes: LaneResult[]; label: string }): React.JSX.Element {
  const pct = (v: number): string => `${(v * 100).toFixed(1)}%`;
  return (
    <div className="lanes" role="img" aria-label={`${label}. ${lanes.map((l) => `${l.label}: ${pct(l.value)}${l.best ? ", the better read" : ""}${l.yours ? ", your call" : ""}`).join("; ")}.`}>
      {lanes.map((l) => (
        <div key={l.id} className="lane-row" data-yours={l.yours ? "" : undefined} data-best={l.best ? "" : undefined} style={{ ["--w" as string]: `${l.value * 100}%` }}>
          <span className="lane-name">{l.label}</span>
          <span className="lane-track"><i /><em className="tabular">{pct(l.value)}</em></span>
        </div>
      ))}
    </div>
  );
}
