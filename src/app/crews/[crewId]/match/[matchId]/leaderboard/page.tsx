import { pageUserId, orNotFound } from "@/providers/page";
import { contestEntries } from "@/domain/contests/service";
import { PageHead } from "@/ui";
import "@/components/match.css";
import Link from "next/link";

export default async function MatchLeaderboardPage({ params }: { params: Promise<{ crewId: string; matchId: string }> }) {
  const { crewId, matchId } = await params;
  const userId = await pageUserId();
  const { match, entries } = await orNotFound(contestEntries(userId, crewId, matchId));
  const teams = entries.map((e) => ({ ...e.team, user: e.user }));

  const lead = (t: (typeof teams)[number], id: string | null): string | undefined => t.players.find((p) => p.playerId === id)?.player.name;
  const STATUS: Record<string, string> = { UPCOMING: "Not started", IN_PROGRESS: "In play", COMPLETED: "Finished" };

  return (
    <main className="crew-page">
      <PageHead picture="board" kicker={<Link href={`/crews/${crewId}`}>Back to your crew</Link>} title={`${match.team1} v ${match.team2}`}
        lead={match.status === "UPCOMING" ? "Points post once the real scorecard is in." : "Match leaderboard"}>
        <span className="ui-badge">{STATUS[match.status] ?? match.status}</span>
      </PageHead>
      <section aria-labelledby="lb-h">
        <h2 id="lb-h">Match leaderboard</h2>
        {teams.length === 0 ? <p className="crew-empty ui-card">No teams submitted for this match yet.</p> : (
          <ol className="ui-tower">
            {teams.map((team, i) => (
              <li key={team.id} className="ui-tower-row" data-you={team.user.id === userId ? "" : undefined}>
                <span className="ui-tower-rank tabular">{i + 1}</span>
                <span className="ui-tower-who">
                  <span className="ui-tower-name">{team.user.name}’s team</span>
                  <span className="ui-tower-meta">{team.players.length} players picked</span>
                  {match.status === "COMPLETED" && <span className="lb-cap">Captain (2×): {lead(team, team.captainId)} · Vice-captain (1.5×): {lead(team, team.viceCaptainId)}</span>}
                </span>
                <span className="ui-tower-score"><span className="ui-tower-rating tabular">{team.totalPoints.toFixed(1)}</span> pts</span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </main>
  );
}
