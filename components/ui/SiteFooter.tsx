import Link from "next/link";
import { Logo } from "./Logo";
import { NAV_LINKS } from "./nav-links";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-obsidian">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Learn to think before you click. HumanFirewall is an open-access educational simulator. Every message,
            person, organization and link in it is fictional, and nothing you do here leaves your browser.
          </p>
        </div>
        <div>
          <p className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-faint">Platform</p>
          <ul className="mt-3 space-y-2 text-sm">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-muted hover:text-cream">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-faint">Privacy</p>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            No accounts, analytics or tracking. Progress is stored locally and can be erased from the{" "}
            <Link href="/dashboard#privacy" className="underline underline-offset-4 hover:text-cream">
              dashboard
            </Link>
            .
          </p>
          <p className="mt-3 text-xs text-faint">v0.1 · Educational prototype · Not a security product</p>
        </div>
      </div>
    </footer>
  );
}
