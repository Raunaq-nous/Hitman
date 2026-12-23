"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FieldImage } from "@/ui";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (res?.error) {
      setError(/too many/i.test(res.error) ? res.error : "Invalid credentials");
      setLoading(false);
    } else {
      // only same-site paths, never an external redirect
      const next = new URLSearchParams(window.location.search).get("callbackUrl");
      router.push(next && next.startsWith("/") && !next.startsWith("//") ? next : "/crews");
      router.refresh();
    }
  };

  return (
    <main className="gate">
      <div className="gate-pic" aria-hidden="true"><FieldImage name="tunnel" sizes="(min-width:900px) 52vw, 100vw" priority /></div>
      <div className="gate-in">
        <h1>Welcome back</h1>
        <p className="gate-lead">Sign in to ALTER EGO</p>
        <form onSubmit={handleSubmit}>
          {error && <p role="alert" className="err">{error}</p>}
          <div className="f">
            <label htmlFor="f-email">Email</label>
            <input id="f-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" autoComplete="email" />
          </div>
          <div className="f">
            <label htmlFor="f-password">Password</label>
            <input id="f-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••••" autoComplete="current-password" />
          </div>
          <button type="submit" className="btn" disabled={loading}>{loading ? "Signing in…" : "Sign In"}</button>
        </form>
        <p className="gate-foot">Don’t have an account? <Link href="/register">Create an account</Link></p>
      </div>
    </main>
  );
}
