import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead } from "@/ui";
import { getMoment, listMoments } from "@/domain/lab/service";
import { CallTicket } from "./CallTicket";
import { MomentViewed } from "../_components/LabEvents";
import "../lab.css";

export const dynamicParams = false;
export function generateStaticParams(): { momentId: string }[] {
  return listMoments().map((m) => ({ momentId: m.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ momentId: string }> }): Promise<{ title: string }> {
  const m = getMoment((await params).momentId);
  return { title: m ? `${m.battingTeam} need ${m.runsRequired} off ${m.ballsLeft}` : "Decision Lab" };
}

export default async function MomentPage({ params }: { params: Promise<{ momentId: string }> }): Promise<React.JSX.Element> {
  const m = getMoment((await params).momentId);
  if (!m) notFound();
  return (
    <main className="crew-page">
      <PageHead size="slim" picture="frozen" kicker={<Link href="/lab">Decision Lab</Link>} title={`${m.battingTeam} v ${m.bowlingTeam}`} lead={`IPL ${m.season} · ${m.venue} · chasing ${m.target}`}>
        {m.decisionType === "next-over-intent" && <p className="lab-note" data-testid="over-call"><Link href="/roster/opener">Over Call</Link> · The Opener’s signature tool</p>}
      </PageHead>
      <CallTicket moment={m} />
      <MomentViewed momentId={m.id} />
    </main>
  );
}
