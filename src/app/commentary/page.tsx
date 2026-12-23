import LiveMatchCenter from "@/components/LiveMatchCenter";
import { PageHead } from "@/ui";

export const metadata = { title: "Cricket scores" };

export default function CommentaryPage(): React.JSX.Element {
  return (
    <main className="crew-page">
      <PageHead picture="board" title="Cricket scores" lead="From CricketData.org, a third-party aggregator. This is not a licensed live feed: scores can lag, and each update shows when we fetched it." />
      <LiveMatchCenter />
    </main>
  );
}
