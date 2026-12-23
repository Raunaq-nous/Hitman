import Link from "next/link";
import { PageHead } from "@/ui";

export const metadata = { title: "Page not found" };

export default function NotFound(): React.JSX.Element {
  return (
    <main className="crew-page">
      <PageHead size="tall" picture="lost" title="Lost ball." lead="This page isn’t here. The link may be old, or it may belong to a crew you’re not in.">
        <div className="btns">
          <Link className="btn" href="/">Go to the start</Link>
          <Link className="btn btn-ghost" href="/lab">Open the Decision Lab</Link>
        </div>
      </PageHead>
    </main>
  );
}
