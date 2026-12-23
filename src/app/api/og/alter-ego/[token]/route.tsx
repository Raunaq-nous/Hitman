import { ImageResponse } from "next/og";
import { NextResponse } from "next/server";
import { alterEgoCardByToken } from "@/domain/lab/service";
import { clientIp, RateLimiter } from "@/providers/rateLimit";
import { OgCard } from "@/ui/ogCard";

const limiter = new RateLimiter({ limit: 30, windowMs: 60_000 });

// Alter Ego share card (F-R-04), behind the fan's opt-in, revocable share token: display name, persona and the lead
// evidence. No personal data beyond the display name; reads existing grades only.
export async function GET(req: Request, ctx: { params: Promise<{ token: string }> }): Promise<Response> {
  if (!limiter.hit(clientIp(req.headers)).ok) return NextResponse.json({ code: "RATE_LIMITED", message: "Too many requests." }, { status: 429 });
  const card = await alterEgoCardByToken((await ctx.params).token);
  if (!card) return NextResponse.json({ code: "NOT_FOUND", message: "No revealed Alter Ego here." }, { status: 404 });
  return new ImageResponse(
    (
      <OgCard tag="REVEALED" title={card.label} foot={card.displayName} small={`${card.graded} graded calls · ${card.calibration}`} end="">
        <div style={{ fontSize: 30 }}>{card.evidence}</div>
      </OgCard>
    ),
    { width: 1200, height: 630, headers: { "Cache-Control": "public, max-age=3600" } },
  );
}
