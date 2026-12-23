import Link from "next/link";
import { SPORTS } from "@/domain/facts/types";
import { sportRooms } from "@/domain/rooms/service";
import { DataStateBadge, FieldImage, PageHead } from "@/ui";
import { SPORT_PICTURE } from "./pictures";
import "./rooms.css";

export const metadata = { title: "Event Rooms" };

const SPORT: Record<string, string> = { cricket: "Cricket", football: "Football", f1: "Formula 1", basketball: "Basketball", tennis: "Tennis" };

export default function RoomsPage(): React.JSX.Element {
  return (
    <main className="crew-page">
      <PageHead picture="stadium" title="Event Rooms" lead="One room per recorded match, for five sports. Sports without a licensed source say so." />
      <ul className="five" data-testid="sports">
        {SPORTS.map((s) => {
          const r = sportRooms(s);
          return (
            <li key={s}>
              <Link className="whole" href={`/rooms/${s}`} style={{ ["--c" as string]: `var(--${SPORT_PICTURE[s]})` }}>
                <span className="five-pic" aria-hidden="true"><FieldImage name={SPORT_PICTURE[s]} sizes="(min-width:1000px) 20vw, 40vw" /></span>
                <span className="five-body">
                <span className="crew-tile-name">{SPORT[s]}</span>
                <span className="crew-tile-meta">{r.events.length ? `${r.events.length} recorded ${r.events.length === 1 ? "event" : "events"}` : <DataStateBadge state="source-pending" label="Source pending" />}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
