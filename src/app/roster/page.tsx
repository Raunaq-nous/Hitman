import Link from "next/link";
import { FieldImage, PageHead, PersonaChip } from "@/ui";
import { PERSONAS, PERSONA_SLUGS } from "@/personas";
import { switchboard } from "@/domain/roster/service";
import { Switchboard } from "./Switchboard";

export const metadata = { title: "The roster" };

export default function RosterPage(): React.JSX.Element {
  const sb = switchboard();
  return (
    <main className="crew-page">
      <PageHead picture="five" title="The roster" lead="Five original AI analysts, one per sport. They phrase verified facts in their own style; they never add facts and never imitate real athletes." />
      <ul className="five">
        {PERSONA_SLUGS.map((s) => (
          <li key={s}>
            <Link className="whole" href={`/roster/${s}`} style={{ ["--c" as string]: `var(${PERSONAS[s].colorToken})` }}>
              <span className="five-pic" aria-hidden="true"><FieldImage name={s} sizes="(min-width:1000px) 20vw, 40vw" /></span>
              <span className="five-body">
                <PersonaChip persona={s} />
                <span className="crew-tile-meta">{PERSONAS[s].sport} · {PERSONAS[s].skillDomain[0] + PERSONAS[s].skillDomain.slice(1).toLowerCase()} · {PERSONAS[s].signatureTool}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Switchboard voicings={sb.voicings} label={sb.label} />
    </main>
  );
}
