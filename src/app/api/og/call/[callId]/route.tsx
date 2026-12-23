import { ImageResponse } from "next/og";
import { NextResponse } from "next/server";
import { shareCard } from "@/domain/lab/service";
import { clientIp, RateLimiter } from "@/providers/rateLimit";
import { OgCard } from "@/ui/ogCard";

const limiter = new RateLimiter({ limit: 30, windowMs: 60_000 });

// "Called it" share card (F-C-03): a graded call as a 1200×630 image. Display name only; no prize language.
export async function GET(req: Request, ctx: { params: Promise<{ callId: string }> }): Promise<Response> {
  if (!limiter.hit(clientIp(req.headers)).ok) return NextResponse.json({ code: "RATE_LIMITED", message: "Too many requests." }, { status: 429 });
  const { callId } = await ctx.params;
  const card = await shareCard(callId);
  if (!card) return NextResponse.json({ code: "NOT_FOUND", message: "No graded call here." }, { status: 404 });
  return new ImageResponse(
    (
      <OgCard tag={card.heading} title={card.title} foot={card.displayName} small={card.calibration} end={card.grade}>
        <div style={{ fontSize: 32 }}>{card.confidence}</div>
        <div style={{ fontSize: 26 }}>{card.moment}</div>
      </OgCard>
    ),
    // a graded review never changes, so the image can be cached
    { width: 1200, height: 630, headers: { "Cache-Control": "public, max-age=86400, immutable" } },
  );
}
