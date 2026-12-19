"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Logo } from "./Logo";
import { ButtonLink } from "./Button";
import { PreferencesMenu } from "./PreferencesMenu";
import { cn } from "./cn";
import { NAV_LINKS } from "./nav-links";


export function SiteNav({ overlay = false }: { overlay?: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <header
      className={cn(
        "z-40 w-full border-b border-line",
        overlay ? "absolute inset-x-0 top-0 bg-transparent" : "sticky top-0 bg-obsidian/85 backdrop-blur-md",
      )}
    >
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" aria-label="HumanFirewall home" className="shrink-0">
          <Logo />
        </Link>
        <ul className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((l) => {
            const active = pathname === l.href || pathname.startsWith(`${l.href}/`);
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-full px-3.5 py-2 text-sm transition-colors",
                    active ? "text-cream" : "text-muted hover:text-cream",
                  )}
                >
                  {l.label}
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="flex items-center gap-2">
          <PreferencesMenu />
          <ButtonLink href="/simulation" size="sm" className="hidden sm:inline-flex">
            Start training
          </ButtonLink>
          <button
            type="button"
            className="grid size-9 place-items-center rounded-full border border-line text-muted md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-4" aria-hidden /> : <Menu className="size-4" aria-hidden />}
          </button>
        </div>
      </nav>
      {open && (
        <div className="border-t border-line bg-obsidian px-4 pb-4 md:hidden">
          <ul className="flex flex-col py-2">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={() => setOpen(false)} className="block py-3 text-cream">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <ButtonLink href="/simulation" className="w-full">
            Start training
          </ButtonLink>
        </div>
      )}
    </header>
  );
}
