"use client";

import { Fragment, useState, useEffect, useRef } from "react";
import { completedOvers, runRate, tryParseOvers } from "@/engine/legalBalls";
import "./match.css";

// Run rates use legal balls: "10.4" overs is 64 balls, never 10.4 overs.
const rateOf = (runs: number, overs: string): number | null => {
  const balls = tryParseOvers(overs);
  return balls === null ? null : runRate(runs, balls);
};
const formatRate = (runs: number, overs: string): string => rateOf(runs, overs)?.toFixed(2) ?? "–";

type ScoreEntry = {
  runs: number; wickets: number; overs: string; inning: string;
};
type TeamData = {
  name: string; shortName: string; img?: string;
};
type InningsData = {
  battingTeam: string; bowlingTeam: string; totalRuns: number; totalWickets: number;
  overs: string; runRate: number; isCompleted: boolean;
  extras: { wides: number; noBalls: number; byes: number; legByes: number; total: number; };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- legacy untyped API payload; replaced by typed DTOs in F-F-03
  batsmen: any[]; bowlers: any[]; fallOfWickets: any[]; partnerships: any[];
};
type MatchData = {
  source: string; matchId: string; matchName: string; matchType: string;
  score: string; status: string; overs: string; isLive: boolean; dataLabel?: string;
  matchStarted: boolean; matchEnded: boolean;
  teams: TeamData[]; scores: ScoreEntry[];
  target: number | null; currentInnings: number;
  lastUpdated: string; innings1: InningsData | null; innings2: InningsData | null;
  matchResult: string | null; venue: string; date: string;
  tossDecision: string;
};
type APIResponse = {
  primary: MatchData | null;
  iplMatches: MatchData[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- legacy untyped API payload; replaced by typed DTOs in F-F-03
  allMatches: any[];
  apiInfo: { hitsToday: number; hitsLimit: number; hitsUsed: number; };
};

const teamOf = (s: ScoreEntry): string => (s.inning ?? "").split(" Inning")[0].replace(/,.*/, "");

/** Twenty overs, filled as they are bowled. */
function OversBar({ overs }: { overs: string }): React.JSX.Element {
  const done = completedOvers(tryParseOvers(overs) ?? 0);
  return <div className="oversbar" role="img" aria-label={`${overs} of 20 overs bowled`}>{Array.from({ length: 20 }, (_, i) => <i key={i} data-on={i < done ? "" : undefined} data-now={i === done ? "" : undefined} />)}</div>;
}

type TabKey = "LIVE" | "SCORECARD" | "MATCHES" | "INFO";

export default function LiveMatchCenter({ compact = false }: { compact?: boolean }) {
  const [data, setData] = useState<APIResponse | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>("LIVE");
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMatchIdx, setSelectedMatchIdx] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const fetchLive = async () => {
    try {
      const res = await fetch("/api/live-score");
      const json = await res.json();
      if (json.success && json.data) {
        setError(null);
        setData(json.data);
      } else {
        setError(json.error || "Failed to fetch");
      }
    } catch (e) {
      setError("Couldn’t reach the scores. Trying again…");
      console.error("Live score error:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // first fetch on the next tick: state updates belong to the response, not to the effect itself
    const first = setTimeout(fetchLive, 0);
    if (autoRefresh) {
      intervalRef.current = setInterval(fetchLive, 30000); // Every 30 seconds
    }
    return () => { clearTimeout(first); if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [autoRefresh]);

  const tabs: { key: TabKey; label: string }[] = [
    { key: "LIVE", label: "Score" },
    { key: "SCORECARD", label: "Scorecard" },
    { key: "MATCHES", label: "All matches" },
    { key: "INFO", label: "Info" },
  ];

  if (loading) return <div className="sc-empty on-field" role="status"><p className="big-line">Loading scores…</p></div>;

  if (error && !data) {
    return (
      <div className="sc-empty on-field">
        <p className="big-line">Scores aren’t available right now</p>
        <p>{error}</p>
        <button type="button" onClick={fetchLive}>Try again</button>
      </div>
    );
  }

  if (!data?.primary) {
    return (
      <div className="sc-empty on-field">
        <p className="big-line">No live IPL match right now</p>
        <p>Scores appear here as soon as the next match starts. We never show simulated scores as live.</p>
      </div>
    );
  }

  const match = data.iplMatches[selectedMatchIdx] || data.primary;
  const time = new Date(match.lastUpdated).toLocaleTimeString("en-IN");
  const isNow = (i: number): boolean => i === match.scores.length - 1 && match.isLive;

  return (
    <section className={`sc${compact ? " sc-compact" : ""}`} aria-label="Match centre">
      <div className="sc-head on-field">
        <div className="sc-top">
          <div>
            <span className="ui-badge" data-state={match.isLive ? "live" : undefined}>{match.isLive ? match.dataLabel ?? "In progress" : match.matchEnded ? "Result" : "Upcoming"}</span>
            <span>{match.source}</span>
          </div>
          <div>
            <button type="button" aria-pressed={autoRefresh} onClick={() => setAutoRefresh(!autoRefresh)}>{autoRefresh ? "Updating itself" : "Paused"}</button>
            <button type="button" onClick={fetchLive}>Refresh</button>
          </div>
        </div>
        <p>{match.matchName}</p>
        {match.scores.map((s, i) => (
          <div key={i} className="sc-inn" data-now={isNow(i) ? "" : undefined}>
            <span className="sc-team">{teamOf(s)}</span>
            <span className="sc-runs tabular">{s.runs}/{s.wickets}</span>
            <span>{isNow(i) ? "Batting" : ""}</span>
            <span className="tabular">{s.overs} overs</span>
          </div>
        ))}
        <p className="sc-status">{match.status}{match.target && match.isLive ? ` · Target ${match.target}` : ""}</p>
      </div>

      {data.iplMatches.length > 1 && (
        <div className="segs" role="group" aria-label="Choose a match">
          {data.iplMatches.map((m, i) => <button key={m.matchId} type="button" aria-pressed={i === selectedMatchIdx} onClick={() => setSelectedMatchIdx(i)}>{m.teams.map((t) => t.shortName).join(" v ")}{m.isLive ? " · in play" : ""}</button>)}
        </div>
      )}

      <div className="segs" role="group" aria-label="Match centre sections">
        {tabs.map((tab) => <button key={tab.key} type="button" aria-pressed={activeTab === tab.key} onClick={() => setActiveTab(tab.key)}>{tab.label}</button>)}
      </div>

      {activeTab === "LIVE" && (
        <>
          <div className="sc-cols">
            {match.scores.map((s, i) => (
              <div key={i} className="sc-card">
                <h3>{teamOf(s)}</h3>
                <p className="sc-line tabular"><b>{s.runs}/{s.wickets}</b> <span>{s.overs} overs</span> <span>{formatRate(s.runs, s.overs)} an over</span></p>
                <OversBar overs={s.overs} />
                <div className="scale-ends" aria-hidden="true"><span>0 overs</span><span>10</span><span>20</span></div>
              </div>
            ))}
          </div>
          <p className="crew-lead">Updates every 30 seconds · {data.apiInfo.hitsUsed || 0} of {data.apiInfo.hitsLimit || 100} score requests used today</p>
        </>
      )}

      {activeTab === "SCORECARD" && (match.scores.length === 0
        ? <p>The match hasn’t started yet. The scorecard appears here once it begins.</p>
        : (
          <div className="sc-cols">
            {match.scores.map((s, i) => (
              <div key={i} className="sc-card">
                <h3>{teamOf(s)}, innings {i + 1}</h3>
                <p className="sc-line tabular"><b>{s.runs}/{s.wickets}</b> <span>{s.overs} overs</span> <span>{formatRate(s.runs, s.overs)} an over</span></p>
                <span>Wickets lost</span>
                <div className="outs" role="img" aria-label={`${s.wickets} of 10 wickets lost`}>{Array.from({ length: 10 }, (_, wi) => <i key={wi} data-out={wi < s.wickets ? "" : undefined} />)}</div>
                <span>Overs bowled</span>
                <OversBar overs={s.overs} />
              </div>
            ))}
          </div>
        ))}

      {activeTab === "MATCHES" && (
        <div className="sc-cols">
          <div className="sc-match">
            <h3>IPL 2026 matches</h3>
            {data.iplMatches.length === 0 && <p>No IPL matches in the latest update.</p>}
            {data.iplMatches.map((m, i) => (
              <button key={m.matchId} type="button" className="plain" onClick={() => { setSelectedMatchIdx(i); setActiveTab("LIVE"); }}>
                <b>{m.teams.map((t) => t.shortName).join(" v ")}</b>
                <span>{m.isLive ? m.dataLabel ?? "In progress" : m.matchEnded ? "Completed" : "Upcoming"}</span>
                {m.scores.map((s, si) => <span key={si} className="tabular">{teamOf(s)}: {s.runs}/{s.wickets} ({s.overs} overs)</span>)}
                <span>{m.status}</span>
                <span>{m.venue}</span>
              </button>
            ))}
          </div>
          <div className="sc-match">
            <h3>Other matches in progress</h3>
            {data.allMatches.filter((m) => !m.name?.includes("Indian Premier League")).slice(0, 5).map((m, i) => (
              <div key={i} className="sc-other">
                <b>{m.name}</b>
                {m.score?.map((s: ScoreEntry, si: number) => <span key={si} className="tabular">{teamOf(s)}: {s.runs}/{s.wickets} ({s.overs} overs)</span>)}
                <span>{m.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "INFO" && (
        <div className="sc-cols">
          <dl className="kv">
            <dt>Match</dt><dd>{match.matchName}</dd>
            <dt>Venue</dt><dd>{match.venue}</dd>
            <dt>Date</dt><dd>{new Date(match.date).toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</dd>
            {match.tossDecision && <><dt>Toss</dt><dd>{match.tossDecision}</dd></>}
            {match.target && <><dt>Target</dt><dd>{match.target} runs</dd></>}
            <dt>Source</dt><dd>{match.source}</dd>
            <dt>Last update</dt><dd>{time}</dd>
            {match.matchResult && <><dt>Result</dt><dd>{match.matchResult}</dd></>}
          </dl>
          <div className="sc-card">
            <h3>Innings</h3>
            <dl className="kv">{match.scores.map((s, i) => <Fragment key={i}><dt>{teamOf(s)}</dt><dd className="tabular">{s.runs}/{s.wickets} ({s.overs} overs)</dd></Fragment>)}</dl>
            <h3>Score requests used today</h3>
            <div className="xi-meter" aria-hidden="true"><i style={{ width: `${((data.apiInfo.hitsUsed || 0) / (data.apiInfo.hitsLimit || 100)) * 100}%` }} /></div>
            <p className="tabular">{data.apiInfo.hitsUsed || 0} of {data.apiInfo.hitsLimit || 100}</p>
          </div>
        </div>
      )}

      <p className="sc-foot"><span>Source: {match.source}</span><span>Updated: {time}</span></p>
    </section>
  );
}
