"use client";

import Link from "next/link";
import { ArrowRight, Clock, Lock, UserRound } from "lucide-react";
import { LogoMark } from "@/components/ui/Logo";
import { FigLabel } from "@/components/ui/FigLabel";
import { PERSONA } from "./constants";

export function StartScreen({ onStart, sessionLength, returning, difficulty, onDifficulty }: { onStart: () => void; sessionLength: number; returning: boolean; difficulty: "standard" | "impossible"; onDifficulty: (d: "standard" | "impossible") => void }) {
  return (
    <div className="flex min-h-[100svh] items-center bg-obsidian bg-grid-dark px-4 py-16 text-cream sm:px-6">
      <div className="mx-auto w-full max-w-2xl">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted hover:text-cream">
          <LogoMark className="h-5" /> HumanFirewall
        </Link>
        <FigLabel className="mt-10">Simulation Lab · email workspace</FigLabel>
        <fieldset className="mt-6 inline-flex items-center gap-1 rounded-full border border-line p-1 text-sm" aria-label="Difficulty">
          {(["standard", "impossible"] as const).map((mode) => <button key={mode} type="button" aria-pressed={difficulty === mode} onClick={() => onDifficulty(mode)} className={`rounded-full px-3 py-1.5 ${difficulty === mode ? mode === "impossible" ? "bg-[#5b2720] text-[#ffb09a]" : "bg-white/10 text-cream" : "text-muted"}`}>{mode === "standard" ? "Standard" : "⚠ Impossible"}</button>)}
        </fieldset>
        <h1 className="mt-4 text-4xl font-semibold leading-[1.05] tracking-[-0.04em] sm:text-6xl">
          {returning ? "Ready for another inbox?" : "Step into someone else's inbox."}
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-muted">
          For this session you are <span className="text-cream">{PERSONA.name}</span>, a {PERSONA.role.charAt(0).toLowerCase() + PERSONA.role.slice(1)}. {sessionLength} messages are waiting. Some are genuine, some are not. Inspect them as carefully as you like, verify through trusted contacts when unsure, then decide.
        </p>
        <ul className="mt-8 grid gap-3 text-sm sm:grid-cols-3">
          <li className="flex items-start gap-2 text-muted">
          <Clock className="mt-0.5 size-4 shrink-0 text-signal" aria-hidden /> {difficulty === "impossible" ? "15 seconds per decision." : "No timer. About 1–2 minutes per message."}
          </li>
          <li className="flex items-start gap-2 text-muted">
            <UserRound className="mt-0.5 size-4 shrink-0 text-signal" aria-hidden /> Fictional people, companies and links.
          </li>
          <li className="flex items-start gap-2 text-muted">
            <Lock className="mt-0.5 size-4 shrink-0 text-signal" aria-hidden /> Never asks for real information. Stays in your browser.
          </li>
        </ul>
        <button type="button" onClick={onStart} className="mt-10 inline-flex h-12 items-center gap-2 rounded-full bg-signal px-6 font-medium text-obsidian hover:bg-[#ff7a4f]">
          Open the inbox <ArrowRight className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}
