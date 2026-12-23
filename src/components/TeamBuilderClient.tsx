"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import "./match.css";
import { ROLE_LIMITS, MAX_CREDITS } from "@/lib/fantasyRules";

type Stat = { season: number; matches: number; runs: number; wickets: number; avg: number };
type Player = { id: string; name: string; team: string; role: string; credits: number; isPlaying: boolean; stats: Stat[]; subRole?: string };

// Sub-role classification helper
function getSubRole(player: Player): string {
  const name = player.name.toLowerCase();
  if (player.role === "BATSMAN") {
    // Known openers
    const openers = ["ruturaj gaikwad", "rohit sharma", "yashasvi jaiswal", "shubman gill",
      "travis head", "kl rahul", "shreyas iyer", "virat kohli", "aiden markram",
      "ajinkya rahane", "prabhsimran singh", "priyansh arya", "ayush mhatre", "finn allen"];
    if (openers.some(o => name.includes(o))) return "Opener";
    return "Middle order";
  }
  if (player.role === "BOWLER") {
    const spinners = ["yuzvendra chahal", "rashid khan", "noor ahmad", "ravi bishnoi",
      "varun chakaravarthy", "kuldeep yadav", "shreyas gopal", "rahul chahar",
      "wanindu hasaranga", "m. siddharth", "manav suthar", "suyash sharma"];
    const paceFast = ["jasprit bumrah", "jofra archer", "pat cummins", "mitchell starc",
      "trent boult", "mohammad shami", "arshdeep singh", "josh hazlewood",
      "mohammed siraj", "kagiso rabada", "anrich nortje", "lockie ferguson",
      "matt henry", "marco jansen", "mayank yadav", "umran malik", "matheesha pathirana",
      "nathan ellis", "nandre burger", "kwena maphaka", "lungisani ngidi"];
    if (spinners.some(s => name.includes(s))) return "Spin";
    if (paceFast.some(p => name.includes(p))) return "Fast pace";
    return "Medium pace";
  }
  if (player.role === "ALL_ROUNDER") return "All-rounder";
  if (player.role === "WICKETKEEPER") return "Wicketkeeper";
  return player.role;
}

type RoleFilter = "ALL" | "BATSMAN" | "BOWLER" | "ALL_ROUNDER" | "WICKETKEEPER";

const ROLE_REQUIREMENTS = {
  BATSMAN: { ...ROLE_LIMITS.BATSMAN, label: "Batters", one: "batter" },
  BOWLER: { ...ROLE_LIMITS.BOWLER, label: "Bowlers", one: "bowler" },
  ALL_ROUNDER: { ...ROLE_LIMITS.ALL_ROUNDER, label: "All-rounders", one: "all-rounder" },
  WICKETKEEPER: { ...ROLE_LIMITS.WICKETKEEPER, label: "Wicketkeepers", one: "wicketkeeper" },
};

export default function TeamBuilderClient({
  players,
  matchId,
  crewId,
  tossCompleted
}: {
  players: Player[];
  matchId: string;
  crewId: string;
  tossCompleted: boolean;
}) {
  const router = useRouter();
  const [selectedPlayers, setSelectedPlayers] = useState<Player[]>([]);
  const [captainId, setCaptainId] = useState<string | null>(null);
  const [viceCaptainId, setViceCaptainId] = useState<string | null>(null);
  const [step, setStep] = useState<"SELECT" | "CAPTAIN">("SELECT");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("ALL");
  const currentCredits = selectedPlayers.reduce((sum, p) => sum + p.credits, 0);

  const roleCount: Record<string, number> = {
    BATSMAN: selectedPlayers.filter(p => p.role === "BATSMAN").length,
    BOWLER: selectedPlayers.filter(p => p.role === "BOWLER").length,
    ALL_ROUNDER: selectedPlayers.filter(p => p.role === "ALL_ROUNDER").length,
    WICKETKEEPER: selectedPlayers.filter(p => p.role === "WICKETKEEPER").length,
  };

  const togglePlayer = (player: Player) => {
    const isSelected = selectedPlayers.some(p => p.id === player.id);
    if (isSelected) {
      setSelectedPlayers(prev => prev.filter(p => p.id !== player.id));
      if (captainId === player.id) setCaptainId(null);
      if (viceCaptainId === player.id) setViceCaptainId(null);
    } else {
      if (selectedPlayers.length >= 11) return setError("Your XI is full. Take someone out first.");
      if (currentCredits + player.credits > MAX_CREDITS) return setError("Not enough credits left for this player.");
      const req = ROLE_REQUIREMENTS[player.role as keyof typeof ROLE_REQUIREMENTS];
      if (req && roleCount[player.role] >= req.max) return setError(`You can have ${req.max} ${req.label.toLowerCase()} at most.`);
      setError("");
      setSelectedPlayers(prev => [...prev, player]);
    }
  };

  const isRoleValid = () => {
    return (
      selectedPlayers.length === 11 &&
      roleCount.BATSMAN >= 3 &&
      roleCount.BOWLER >= 3 &&
      roleCount.ALL_ROUNDER >= 1 &&
      roleCount.WICKETKEEPER >= 1
    );
  };

  const handleNext = () => {
    if (selectedPlayers.length < 11) return setError("Pick exactly 11 players.");
    if (roleCount.BATSMAN < 3) return setError("You need at least 3 batters.");
    if (roleCount.BOWLER < 3) return setError("You need at least 3 bowlers.");
    if (roleCount.ALL_ROUNDER < 1) return setError("You need at least 1 all-rounder.");
    if (roleCount.WICKETKEEPER < 1) return setError("You need at least 1 wicketkeeper.");
    setError("");
    setStep("CAPTAIN");
  };

  const handleSubmit = async () => {
    if (!captainId) return setError("Pick a captain (2× points).");
    if (!viceCaptainId) return setError("Pick a vice-captain (1.5× points).");
    if (captainId === viceCaptainId) return setError("Captain and vice-captain must be different players.");

    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          matchId,
          playerIds: selectedPlayers.map(p => p.id),
          captainId,
          viceCaptainId
        })
      });

      if (res.ok) {
        router.push(`/crews/${crewId}`);
        router.refresh();
      } else {
        const data = await res.json();
        setError(data.message || "Failed to submit team.");
        setSubmitting(false);
      }
    } catch {
      setError("Couldn’t reach the server. Try again.");
      setSubmitting(false);
    }
  };

  // Filter players by role tab
  const filteredPlayers = roleFilter === "ALL"
    ? players
    : players.filter(p => p.role === roleFilter);

  // Sort: playing XI first, then by credits desc
  const sortedPlayers = [...filteredPlayers].sort((a, b) => {
    if (tossCompleted) {
      if (a.isPlaying && !b.isPlaying) return -1;
      if (!a.isPlaying && b.isPlaying) return 1;
    }
    return b.credits - a.credits;
  });

  const left = MAX_CREDITS - currentCredits;
  const roles = Object.entries(ROLE_REQUIREMENTS) as [keyof typeof ROLE_REQUIREMENTS, (typeof ROLE_REQUIREMENTS)[keyof typeof ROLE_REQUIREMENTS]][];
  const surname = (name: string): string => name.split(" ").pop() ?? name;
  const mark = (id: string): string => (captainId === id ? "C" : viceCaptainId === id ? "VC" : "");

  return (
    <div className="xi">
      <div className="xi-side">
        <h2 style={{ margin: 0 }}>{step === "SELECT" ? "Your XI" : "Captain and vice-captain"}</h2>
        <div className="xi-count">
          <div><b className="tabular">{selectedPlayers.length} / 11</b><span>players</span></div>
          <div><b className="tabular">{left.toFixed(1)}</b><span>credits left of {MAX_CREDITS}</span></div>
        </div>
        <div className="xi-meter" aria-hidden="true"><i style={{ width: `${(left / MAX_CREDITS) * 100}%` }} /></div>

        <div className="xi-field">
          {roles.map(([role, req]) => {
            const inRole = selectedPlayers.filter((p) => p.role === role);
            const isMax = inRole.length >= req.max;
            return (
              <div className="xi-row" key={role}>
                <div className="xi-row-head"><span>{req.label}</span><span className="tabular">{inRole.length} picked · {req.min} to {req.max}{isMax ? " · full" : inRole.length >= req.min ? " · enough" : ""}</span></div>
                <ul>
                  {inRole.map((p) => (
                    <li key={p.id}>
                      {step === "SELECT"
                        ? <button type="button" className="plain" onClick={() => togglePlayer(p)}><span className="xi-spot" aria-hidden="true" />{surname(p.name)}<span className="sr-only">: take {p.name} out ({p.credits} credits)</span></button>
                        : <><span className="xi-spot">{mark(p.id)}</span>{surname(p.name)}</>}
                    </li>
                  ))}
                  {Array.from({ length: Math.max(0, req.min - inRole.length) }, (_, i) => <li key={i} className="xi-empty" aria-hidden="true"><span className="xi-spot" /></li>)}
                </ul>
              </div>
            );
          })}
        </div>

        {step === "SELECT" ? (
          <button type="button" className="xi-next" onClick={handleNext} disabled={!isRoleValid()}>Continue to captains</button>
        ) : (
          <>
            <dl className="kv">
              <dt>Captain (2× points)</dt><dd>{selectedPlayers.find((p) => p.id === captainId)?.name ?? "Not set"}</dd>
              <dt>Vice-captain (1.5× points)</dt><dd>{selectedPlayers.find((p) => p.id === viceCaptainId)?.name ?? "Not set"}</dd>
            </dl>
            <button type="button" className="xi-next xi-confirm" onClick={handleSubmit} disabled={submitting || !captainId || !viceCaptainId}>{submitting ? "Locking your team…" : "Confirm team"}</button>
            <button type="button" className="crew-small" onClick={() => setStep("SELECT")}>Back to the players</button>
          </>
        )}
        {error && <p className="xi-msg" role="alert">{error}</p>}
      </div>

      <div className="xi-main">
        {step === "SELECT" ? (
          <>
            <div className="xi-main-head">
              <h2>Players</h2>
              <span className="ui-badge" data-state={tossCompleted ? "live" : "delayed"}>{tossCompleted ? "Toss done: playing XIs are in" : "Waiting for the toss"}</span>
            </div>
            <div className="segs" role="group" aria-label="Show players by role">
              {(["ALL", "BATSMAN", "BOWLER", "ALL_ROUNDER", "WICKETKEEPER"] as RoleFilter[]).map((role) => {
                const label = role === "ALL" ? "All" : ROLE_REQUIREMENTS[role].label;
                const count = role === "ALL" ? players.length : players.filter((p) => p.role === role).length;
                const selected = role === "ALL" ? selectedPlayers.length : roleCount[role] || 0;
                return <button key={role} type="button" aria-pressed={roleFilter === role} onClick={() => setRoleFilter(role)}>{label} ({selected}/{count})</button>;
              })}
            </div>
            <div className="pl" tabIndex={0} role="region" aria-label="Player list">
              {sortedPlayers.map((p) => {
                const isSelected = selectedPlayers.some((sp) => sp.id === p.id);
                const avg = p.stats.length > 0 ? (p.stats.reduce((a, s) => a + s.avg, 0) / p.stats.length).toFixed(1) : "0";
                return (
                  <button key={p.id} type="button" className={`plain${tossCompleted && !p.isPlaying ? " pl-out" : ""}`} aria-pressed={isSelected} onClick={() => togglePlayer(p)}>
                    <span className="pl-dot" aria-hidden="true">{isSelected ? "" : "+"}</span>
                    <span>
                      <span className="pl-name">{p.name}</span>
                      <span className="pl-sub">{p.team} · {getSubRole(p)}{tossCompleted ? (p.isPlaying ? " · playing" : " · on the bench") : ""}</span>
                    </span>
                    <span className="pl-num"><b className="tabular">{p.credits}</b><span>credits · avg {avg}</span></span>
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <>
            <h2 style={{ margin: 0 }}>Who leads your team?</h2>
            <p className="crew-lead">Your captain earns 2× points and your vice-captain 1.5×. Press C or VC beside a player.</p>
            <div className="pl" tabIndex={0} role="region" aria-label="Player list">
              {selectedPlayers.map((p) => (
                <div key={p.id} className="pl-row">
                  <span className="pl-dot" aria-hidden="true" />
                  <span><span className="pl-name">{p.name}</span><span className="pl-sub">{p.team} · {getSubRole(p)} · {p.credits} credits</span></span>
                  <span className="pl-cap">
                    <button type="button" aria-pressed={captainId === p.id} aria-label={`Captain: ${p.name}`} onClick={() => { if (viceCaptainId === p.id) setViceCaptainId(null); setCaptainId((prev) => (prev === p.id ? null : p.id)); }}>C</button>
                    <button type="button" aria-pressed={viceCaptainId === p.id} aria-label={`Vice-captain: ${p.name}`} onClick={() => { if (captainId === p.id) setCaptainId(null); setViceCaptainId((prev) => (prev === p.id ? null : p.id)); }}>VC</button>
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
