"use client";

import Link from "next/link";
import { useState } from "react";

const CHOICES = [
  { id: "attack", label: "Attack", detail: "Go for the boundary now" },
  { id: "rotate", label: "Rotate", detail: "Take the singles and wait" },
  { id: "defend", label: "Defend", detail: "Keep the wicket safe" },
];

/** What a call feels like, without data: pick a lane and your ball rolls to it. No grade, because nothing here is real. */
export function TryLanes(): React.JSX.Element {
  const [pick, setPick] = useState<string | null>(null);
  return (
    <section className="try on-field" aria-labelledby="try-h">
      <div className="try-head">
        <h2 id="try-h">One ball to come. What would you do?</h2>
        <p>The red ball is always you. Put it on a lane.</p>
      </div>
      <div role="radiogroup" aria-labelledby="try-h">
        {CHOICES.map((c) => (
          <label key={c.id} className="ui-option">
            <input type="radio" name="try" checked={pick === c.id} onChange={() => setPick(c.id)} />
            <span>{c.label}<small>{c.detail}</small></span>
          </label>
        ))}
      </div>
      <p className="try-foot" aria-live="polite">
        <span>{pick ? "That’s a call. In the Lab, the moment is real, you lock it before you see what happened, and we grade the choice." : "In the Lab, every moment comes from a real match."}</span>
        <Link className="btn btn-call" href="/lab">Make a real call</Link>
      </p>
    </section>
  );
}
