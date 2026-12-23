"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { CircleDot, DoorOpen, Mic2, Newspaper, Users } from "lucide-react";
import Navbar from "@/components/Navbar";
import { useLang } from "@/components/LangToggle";
import { Ball } from "@/ui";
import { t } from "@/i18n";

const THUMB = [
  { href: "/lab", label: "nav.lab", Icon: CircleDot },
  { href: "/desk", label: "nav.desk", Icon: Newspaper },
  { href: "/rooms", label: "nav.rooms", Icon: DoorOpen },
  { href: "/crews", label: "nav.crews", Icon: Users },
  { href: "/roster", label: "nav.roster", Icon: Mic2 },
] as const;

/** One shell for every route: the night-green bar, the page, the footer and, on phones, a bar under the thumb. */
export default function AppShell({ children }: { children: React.ReactNode }): React.JSX.Element {
  const pathname = usePathname();
  const lang = useLang();
  return (
    <div className="shell">
      <Navbar />
      <div id="main" className="shell-main" tabIndex={-1}>{children}</div>
      <footer className="shell-foot on-field">
        <div className="shell-foot-in">
          <div className="stack">
            <span className="nav-brand"><Ball size={26} /> ALTER EGO</span>
            <p>Free to play. No money, ever. Beta for ages 18+. The analysts are AI characters. No affiliation with or endorsement by any athlete, team or league is implied.</p>
          </div>
          <nav aria-label="Legal">
            <Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link><Link href="/attributions">Attributions</Link><Link href="/ai">How AI is used</Link>
          </nav>
        </div>
      </footer>
      <nav className="thumb on-field" aria-label="Quick">
        {THUMB.map(({ href, label, Icon }) => (
          <Link key={href} href={href} aria-current={pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined}><Icon aria-hidden="true" />{t(lang, label)}</Link>
        ))}
      </nav>
    </div>
  );
}
