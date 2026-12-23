import type { CSSProperties } from "react";
import Link from "next/link";
import { TryLanes } from "./TryLanes";
import { HOW, IN_DEVELOPMENT, LIVE_NOW, PRINCIPLES, ROSTER_COPY } from "@/content/landing";
import { PERSONAS, PERSONA_SLUGS } from "@/personas";
import { FieldImage, PageHead } from "@/ui";

const tint = (name: string): CSSProperties => ({ "--c": `var(${name})` }) as unknown as CSSProperties;

export default function Landing(): React.JSX.Element {
  return (
    <main className="crew-page home">
      <PageHead size="tall" picture="hero" title="Every legend has an alter ego. Earn yours."
        lead="ALTER EGO is where fans practise sporting judgement. Make a call before the outcome, get graded on the decision rather than the luck, and compare reads with your crew. Free to play, with no money involved, ever.">
        <div className="btns">
          <Link className="btn btn-call" href="/lab">Make your first call</Link>
          <Link className="btn btn-ghost" href="/onboarding">See how it works</Link>
          <Link className="btn btn-ghost" href="/register">Start a crew</Link>
        </div>
      </PageHead>

      <div className="bleed home-try"><TryLanes /></div>

      <section aria-labelledby="how-h">
        <h2 id="how-h" className="big">How it works</h2>
        <ol className="how">
          {HOW.map((h) => (
            <li key={h.title}>
              <div className="how-pic" aria-hidden="true"><FieldImage name={h.picture} sizes="(min-width:760px) 33vw, 100vw" /></div>
              <h3>{h.title}</h3>
              <p>{h.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="now" aria-labelledby="now-h">
        <h2 id="now-h" className="big">Live now</h2>
        <div className="tiles">
          {LIVE_NOW.map((x) => (
            <Link className="tile on-field" key={x.title} href={x.href}>
              <FieldImage name={x.picture} sizes="(min-width:760px) 50vw, 100vw" />
              <span className="tile-in">
                <b>{x.title}</b>
                <span>{x.body}</span>
                <em>{x.cta}</em>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section id="roster" aria-labelledby="roster-h">
        <div className="sec-head">
          <h2 id="roster-h" className="big">The roster</h2>
          <p className="crew-lead">Five original AI analysts, one per sport. They are characters with their own way of reading the game, not impressions of real athletes.</p>
        </div>
        <div className="five">
          {PERSONA_SLUGS.map((key) => {
            const p = PERSONAS[key];
            const r = ROSTER_COPY[key];
            return (
              <article id={`r-${key}`} key={key} style={tint(p.colorToken)}>
                <div className="five-pic" aria-hidden="true"><FieldImage name={key} sizes="(min-width:1000px) 20vw, 40vw" /></div>
                <div className="five-body">
                  <h3><Link href={`/roster/${key}`}>{p.name}</Link></h3>
                  <p className="card-sport">{p.sport} · AI analyst</p>
                  <dl>
                    <div><dt>Mentality</dt><dd>{r.mentality}</dd></div>
                    <div><dt>Signature tool</dt><dd>{r.tool}</dd></div>
                  </dl>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section id="next" aria-labelledby="next-h" className="split">
        <div className="stack">
          <h2 id="next-h" className="big">In development</h2>
          <p className="crew-lead">Not available yet. We’ll open each one when it works with real, sourced data.</p>
        </div>
        <ul className="ruled">
          {IN_DEVELOPMENT.map((s) => <li key={s.title}><h3>{s.title}</h3><p>{s.body}</p></li>)}
        </ul>
      </section>

      <section aria-labelledby="pr-h" className="split">
        <h2 id="pr-h" className="big">What we hold to</h2>
        <ul className="ruled">
          {PRINCIPLES.map((p) => <li key={p.title}><h3>{p.title}</h3><p>{p.body}</p></li>)}
        </ul>
      </section>
    </main>
  );
}
