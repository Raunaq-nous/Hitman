import Link from "next/link";

const PLACES = [
  { key: "moments", href: "/lab", label: "Moments" },
  { key: "notebook", href: "/lab/notebook", label: "Notebook and Read Rating" },
  { key: "alter-ego", href: "/lab/alter-ego", label: "Your Alter Ego" },
  { key: "season-file", href: "/lab/season-file", label: "Season File" },
] as const;

/** The four places in the Decision Lab, on every one of its pages. */
export function LabNav({ here }: { here: (typeof PLACES)[number]["key"] }): React.JSX.Element {
  return (
    <nav className="places sf-noprint" aria-label="Decision Lab">
      {PLACES.map((p) => <Link key={p.key} href={p.href} aria-current={p.key === here ? "page" : undefined}>{p.label}</Link>)}
    </nav>
  );
}
