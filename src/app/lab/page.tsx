import Link from "next/link";
import { listMoments } from "@/domain/lab/service";
import { PageHead } from "@/ui";
import { LabNav } from "./_components/LabNav";
import "./lab.css";

export const metadata = { title: "The Decision Lab" };

const PHASE: Record<string, string> = { powerplay: "Powerplay", middle: "Middle overs", death: "Death overs" };

export default function LabPage(): React.JSX.Element {
  const moments = listMoments();
  return (
    <main className="crew-page">
      <PageHead picture="frozen" title="The Decision Lab" lead="Real moments from IPL chases, stopped just before the decision. Make the call, say how sure you are, lock it — your read is graded on what was reasonable beforehand, not on how it turned out.">
        <LabNav here="moments" />
      </PageHead>
      <section className="stack" aria-labelledby="pick-h">
        <div className="sec-head">
          <h2 id="pick-h">Pick a moment</h2>
          <p className="crew-lead">The ball shows how far into the chase you are. The dots are the wickets they have left.</p>
        </div>
        <ol className="moments" data-testid="moments">
          {moments.map((m) => (
            <li key={m.id}>
              <Link className="moment" href={`/lab/${m.id}`}>
                <span className="moment-words">
                  <span className="moment-title">{m.battingTeam} need {m.runsRequired} off {m.ballsLeft}</span>
                  <span className="moment-meta">v {m.bowlingTeam} · IPL {m.season} · {PHASE[m.phase]} · {m.wicketsInHand} {m.wicketsInHand === 1 ? "wicket" : "wickets"} in hand</span>
                </span>
                <span className="moment-state" aria-hidden="true">
                  <span className="moment-track" style={{ ["--at" as string]: `${((120 - m.ballsLeft) / 120) * 100}%` }}><i /></span>
                  <span className="wkts">{Array.from({ length: 10 }, (_, i) => <i key={i} data-in={i < m.wicketsInHand ? "" : undefined} />)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
        <p className="lab-note">Moments from Cricsheet ball-by-ball data (cricsheet.org), 2024–2026 seasons.</p>
      </section>
    </main>
  );
}
