"use client";

import { useState, useEffect, useRef } from "react";
import "./match.css";

type LiveData = {
  source: string;
  status: string;
  score: string;
  overs: string;
  recentBalls: string[];
  currentBatsmen: { name: string; runs: number; balls: number; isOnStrike: boolean }[];
  currentBowler: { name: string; overs: string; wickets: number; runs: number; economy: number } | null;
  nextBatsman: string | null;
  lastUpdated: string;
};

export default function LiveScoreWidget({ matchId, onExpand }: { matchId: string; onExpand?: () => void }) {
  const [data, setData] = useState<LiveData | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const fetchLive = async () => {
    try {
      const res = await fetch(`/api/live-score?matchId=${matchId}`);
      const json = await res.json();
      if (json.success && json.data) {
        setData(json.data);
      }
    } catch (e) {
      console.error("Live score error:", e);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetchLive sets state only after an awaited fetch, never synchronously
    fetchLive();
    if (autoRefresh) {
      intervalRef.current = setInterval(fetchLive, 10000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [autoRefresh]);

  const last = (name: string): string => name.split(" ").pop() ?? name;
  return (
    <section className="sc-head on-field" aria-label="Live match">
      <div className="sc-top">
        <div><span className="ui-badge" data-state="live">Live match</span></div>
        <div>
          <button type="button" aria-pressed={autoRefresh} onClick={() => setAutoRefresh(!autoRefresh)}>{autoRefresh ? "Updating itself" : "Paused"}</button>
          <button type="button" onClick={fetchLive}>Refresh</button>
        </div>
      </div>
      {data ? (
        <>
          <p className="sc-inn" data-now=""><span className="sc-runs">{data.score}</span></p>
          <p className="sc-status">{data.status}</p>
          {data.currentBatsmen?.length > 0 && (
            <p>
              {data.currentBatsmen.map((b) => `${last(b.name)} ${b.runs} (${b.balls})${b.isOnStrike ? ", on strike" : ""}`).join(" · ")}
              {data.currentBowler && ` · Bowling: ${last(data.currentBowler.name)} ${data.currentBowler.overs}-${data.currentBowler.wickets}-${data.currentBowler.runs}`}
            </p>
          )}
          {data.recentBalls.length > 0 && <div><p>This over</p><div className="balls">{data.recentBalls.map((ball, i) => <span key={i} data-b={ball}>{ball}</span>)}</div></div>}
          <p className="sc-foot"><span>Source: {data.source}</span><span>Updated: {new Date(data.lastUpdated).toLocaleTimeString("en-IN")}</span></p>
          {onExpand && <button type="button" onClick={onExpand}>Full scorecard</button>}
        </>
      ) : <p className="sc-status">Connecting to the scores…</p>}
    </section>
  );
}
