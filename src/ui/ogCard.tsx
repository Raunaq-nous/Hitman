import { tokenValues } from "./tokenValues";

/** The frame every share image uses: the night field, mown lanes and the ball. Literal token values, because next/og can't read CSS variables. */
export function OgCard({ tag, title, children, foot, end, small }: { tag: string; title: string; children: React.ReactNode; foot: string; end: string; small: string }): React.JSX.Element {
  const t = tokenValues(["ink-night", "chalk", "mist", "call", "call-ink", "ball", "ball-seam", "lane-1", "lane-2", "lane-3"]);
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: t["ink-night"], color: t.chalk, fontFamily: "sans-serif" }}>
      <div style={{ display: "flex", flexDirection: "column", flexGrow: 1, justifyContent: "space-between", padding: "44px 64px 32px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 32 }}>
          <span>ALTER EGO</span>
          <span style={{ background: t.call, color: t["call-ink"], padding: "10px 20px" }}>{tag}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ fontSize: title.length > 40 ? 56 : 80, letterSpacing: -2, lineHeight: 1.04 }}>{title}</div>
          {children}
        </div>
      </div>
      <div style={{ display: "flex", position: "relative", height: 184, flexShrink: 0, flexDirection: "column" }}>
        {[t["lane-3"], t["lane-2"]].map((c, i) => <div key={c} style={{ display: "flex", height: i ? 158 : 22, background: c, borderTop: `2px solid ${t.mist}` }} />)}
        <div style={{ display: "flex", position: "absolute", left: 64, right: 64, top: 24, bottom: 0, alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
            <svg width="112" height="112" viewBox="0 0 100 100"><circle cx="50" cy="50" r="49" fill={t.ball} /><path d="M40 4Q62 50 40 96M52 2Q76 50 52 98" stroke={t["ball-seam"]} strokeWidth="3.4" strokeDasharray="5 3" fill="none" /></svg>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}><span style={{ fontSize: 36 }}>{foot}</span><span style={{ fontSize: 24 }}>{small}</span></div>
          </div>
          <span style={{ fontSize: 72, letterSpacing: -3 }}>{end}</span>
        </div>
      </div>
    </div>
  );
}
