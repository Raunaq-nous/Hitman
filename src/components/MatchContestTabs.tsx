"use client";

import { useState } from "react";
import "./match.css";
import LiveMatchCenter from "@/components/LiveMatchCenter";

type PlayerInfo = {
  id: string;
  playerId: string;
  player: {
    name: string;
    role: string;
    credits: number;
  };
};

type ExistingTeam = {
  id: string;
  captainId: string;
  viceCaptainId: string;
  totalPoints: number;
  players: PlayerInfo[];
};

type TabKey = "TEAM" | "LIVE";

const ROLES: [string, string][] = [["BATSMAN", "Batters"], ["ALL_ROUNDER", "All-rounders"], ["WICKETKEEPER", "Wicketkeepers"], ["BOWLER", "Bowlers"]];

/** Your locked XI on the field, beside the score of the match it plays in. */
export default function MatchContestTabs({ existingTeam, captainId, viceCaptainId }: { existingTeam: ExistingTeam; captainId: string; viceCaptainId: string }): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<TabKey>("TEAM");
  return (
    <div className="stack">
      <div className="segs" role="group" aria-label="Match">
        <button type="button" aria-pressed={activeTab === "TEAM"} onClick={() => setActiveTab("TEAM")}>Your team</button>
        <button type="button" aria-pressed={activeTab === "LIVE"} onClick={() => setActiveTab("LIVE")}>Match score</button>
      </div>
      {activeTab === "TEAM" && (
        <>
          <h2 style={{ margin: 0 }}>Your playing XI</h2>
          {existingTeam.totalPoints > 0 && <p className="xi-count"><span><b className="tabular">{existingTeam.totalPoints}</b> total points</span></p>}
          <div className="xi-field">
            {ROLES.map(([role, label]) => {
              const inRole = existingTeam.players.filter((fp) => fp.player.role === role);
              return inRole.length === 0 ? null : (
                <div className="xi-row" key={role}>
                  <div className="xi-row-head"><span>{label}</span><span className="tabular">{inRole.length}</span></div>
                  <ul>
                    {inRole.map((fp) => (
                      <li key={fp.id}>
                        <span className="xi-spot">{fp.playerId === captainId ? <abbr title="Captain">C</abbr> : fp.playerId === viceCaptainId ? <abbr title="Vice-captain">VC</abbr> : null}</span>
                        {fp.player.name}
                        <span className="tabular">{fp.player.credits} credits</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
          <p className="crew-lead">C is your captain (2× points). VC is your vice-captain (1.5× points).</p>
        </>
      )}
      {activeTab === "LIVE" && <LiveMatchCenter />}
    </div>
  );
}
