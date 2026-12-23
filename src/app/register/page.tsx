"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { FieldImage } from "@/ui";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, ageConfirmed }),
      });

      if (res.ok) {
        // sign straight in and continue where the visitor was heading (e.g. an invite link)
        await signIn("credentials", { email, password, redirect: false });
        const next = new URLSearchParams(window.location.search).get("callbackUrl");
        const dest = next && next.startsWith("/") && !next.startsWith("//") ? next : "/crews";
        router.push(`/onboarding?next=${encodeURIComponent(dest)}`);
        router.refresh();
      } else {
        const data = await res.json();
        setError(data.message || "Failed to register");
        setLoading(false);
      }
    } catch {
      setError("An unexpected error occurred.");
      setLoading(false);
    }
  };

  return (
    <main className="gate">
      <div className="gate-pic" aria-hidden="true"><FieldImage name="tunnel" sizes="(min-width:900px) 52vw, 100vw" priority /></div>
      <div className="gate-in">
        <h1>Join ALTER EGO</h1>
        <p className="gate-lead">Make calls, get graded on the decision, and compare reads with your crew.</p>
        <form onSubmit={handleSubmit}>
          {error && <p role="alert" className="err">{error}</p>}
          <div className="f">
            <label htmlFor="f-full-name">Full Name</label>
            <input id="f-full-name" type="text" value={name} onChange={(e) => setName(e.target.value)} required placeholder="The name your crew will see" autoComplete="name" />
          </div>
          <div className="f">
            <label htmlFor="f-email">Email</label>
            <input id="f-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" autoComplete="email" />
          </div>
          <div className="f">
            <label htmlFor="f-password">Password</label>
            <input id="f-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="At least 10 characters" minLength={10} autoComplete="new-password" />
          </div>
          <div className="age">
            <input id="f-age" className="ballbox" type="checkbox" required checked={ageConfirmed} onChange={(e) => setAgeConfirmed(e.target.checked)} aria-describedby="f-age-help" />
            <div>
              <label htmlFor="f-age">I am 18 or over</label>
              <p id="f-age-help">The ALTER EGO beta is open to adults only while we finish safety and legal reviews. It’s free and involves no money.</p>
            </div>
          </div>
          <button type="submit" className="btn" disabled={loading || !ageConfirmed}>{loading ? "Creating your account…" : "Create Account"}</button>
        </form>
        <p className="gate-foot">Already have an account? <Link href="/login">Sign in</Link></p>
      </div>
    </main>
  );
}
