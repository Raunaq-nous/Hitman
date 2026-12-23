import Link from "next/link";
import { PageHead } from "@/ui";
import { pageUserId, orNotFound } from "@/providers/page";
import { builderPlayers, getContest } from "@/domain/contests/service";
import TeamBuilderClient from "@/components/TeamBuilderClient";
import LiveMatchCenter from "@/components/LiveMatchCenter";
import MatchContestTabs from "@/components/MatchContestTabs";

export default async function MatchContestPage({
  params
}: {
  params: Promise<{ crewId: string; matchId: string }>
}) {
  const { crewId, matchId } = await params;
  const userId = await pageUserId();
  const { match, myTeam: existingTeam, memberCount } = await orNotFound(getContest(userId, crewId, matchId));

  const crewLink = <Link href={`/crews/${crewId}`}>Back to your crew</Link>;
  const title = `${match.team1} v ${match.team2}`;

  // once your team is in, the page shows it beside the score
  if (existingTeam) {
    return (
      <main className="crew-page">
        <PageHead picture="eleven" kicker={crewLink} title={title} lead="Locked in. Your team can’t change now.">
          <div className="btns"><Link className="btn" href={`/crews/${crewId}/match/${matchId}/leaderboard`}>Match leaderboard</Link></div>
        </PageHead>
        <MatchContestTabs existingTeam={existingTeam} captainId={existingTeam.captainId} viceCaptainId={existingTeam.viceCaptainId} />
      </main>
    );
  }

  const allPlayers = await builderPlayers(userId, crewId, matchId);
  return (
    <main className="crew-page">
      <PageHead picture="eleven" kicker={crewLink} title={title} lead={`Pick 11 players for ${memberCount === 1 ? "your team" : `your team. ${memberCount} of you are in this crew`}. Then choose who leads them.`}>
        {match.status === "IN_PROGRESS" && <span className="ui-badge" data-state="live">Match is live</span>}
      </PageHead>
      <TeamBuilderClient players={allPlayers} matchId={match.id} crewId={crewId} tossCompleted={match.tossCompleted} />
      <LiveMatchCenter compact />
    </main>
  );
}
